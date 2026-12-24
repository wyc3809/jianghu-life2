import { WILD } from '../data/redesign/liveRoomParams';
import {expect,it} from 'vitest';
import {SharedWorldService,type SharedWorld,type SharedRepository,type WorldReceipt} from '../core/online/sharedWorld';
import {createNewLife} from '../core/life/gameState';
import type {OnlineBattle,OnlineSnapshot} from '../interfaces/online';
const ids=[1,2,3].map(n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`),client='10000000-0000-4000-8000-000000000001';
const req=(n:number)=>`20000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
function fixture(){
 let state:SharedWorld={revision:0,payload:{world:{version:1,revision:0,players:{},battles:[]},presence:{}}},now=100000,counter=0;
 const receipts=new Map<string,WorldReceipt>(),battles=new Map<string,OnlineBattle>();
 const profiles=Object.fromEntries(ids.map((id,i)=>[id,createNewLife({seed:42+i,name:['測甲','測乙','測丙'][i],skipCoach:true}).character]));
 profiles[ids[0]].martial=5000;profiles[ids[1]].martial=1;
 // 山道（野外）要境界一；測試人物先升到境界二
 for(const id of ids)profiles[id].cultivation={...profiles[id].cultivation,tier:2};
 const repo:SharedRepository={profile:async id=>structuredClone(profiles[id]??null),load:async()=>structuredClone(state),receipt:async(u,r)=>structuredClone(receipts.get(u+r)??null),history:async u=>structuredClone([...battles.values()].filter(b=>b.attacker===u||b.defender===u)),confirmed:async u=>[...receipts.values()].filter(r=>r.user_id===u).map(r=>r.request_id),save:async(next,expected,updates,receipt)=>{if(state.revision!==expected)return false;state=structuredClone(next);updates.forEach(b=>battles.set(b.id,structuredClone(b)));if(receipt)receipts.set(receipt.user_id+receipt.request_id,structuredClone(receipt));return true;}};
 const service=new SharedWorldService(repo,()=>now,()=>({seed:42,battleId:`30000000-0000-4000-8000-${String(++counter).padStart(12,'0')}`}));
 const call=(i:number,action:string,data:unknown={})=>service.execute(ids[i],{action,clientId:client,data});
 const join=async(i:number)=>call(i,'liveEnter',{name:profiles[ids[i]].name});
 let rq=900;
 /** 入同遊再去山道（野外，可開紅） */
 const wild=async(i:number)=>{await join(i);await call(i,'room',{requestId:req(++rq),room:'road'});return call(i,'red',{requestId:req(++rq),enabled:true});};
 return {call,join,wild,profiles,battles,receipts,state:()=>state,advance:(ms:number)=>{now+=ms;},setNow:(n:number)=>{now=n;}};
}
it('test_live_野外影子_離線仍留野外可被挑戰_未入同遊唔可以',async()=>{
 const f=fixture();await f.wild(0);await f.wild(1);await f.call(2,'register',{name:'測丙'});
 await f.call(1,'leave');
 // 2026-12-20 玩家揀野外影子：離線留喺山道，照樣可以被挑戰；未入同遊嘅人唔可以
 expect(f.state().payload.world.players[ids[1]].live?.room).toBe('road');
 await expect(f.call(0,'attack',{requestId:req(3),target:ids[2]})).rejects.toMatchObject({status:409});
 await f.call(0,'attack',{requestId:req(4),target:ids[1]});
 const b=[...f.battles.values()][0];expect(b.defender).toBe(ids[1]);expect(b.mode).toBe('red');expect(b.characters[ids[0]].martial).toBe(5000);
 expect(f.state().payload.world.players[ids[2]].busy).toBe(null);
 // 結算後寫入江湖快報，註明影子應戰
 f.advance(600_000);
 const snap=await f.call(0,'world') as OnlineSnapshot;
 expect(snap.news?.at(-1)?.text).toContain('影子應戰');
 expect(snap.news?.at(-1)?.who).toContain(ids[1]);
});
it('test_live_安全頻道或唔同頻道_唔可以出手',async()=>{
 const f=fixture();await f.join(0);await f.join(1);
 await expect(f.call(0,'attack',{requestId:req(1),target:ids[1]})).rejects.toMatchObject({status:409});
 await f.call(0,'room',{requestId:req(2),room:'road'});
 await expect(f.call(0,'attack',{requestId:req(3),target:ids[1]})).rejects.toMatchObject({status:409});
 // 單方開紅唔夠
 await f.call(0,'red',{requestId:req(4),enabled:true});
 await expect(f.call(0,'attack',{requestId:req(5),target:ids[1]})).rejects.toMatchObject({status:409});
 expect(f.battles.size).toBe(0);
});
it('test_live_換頻道_境界未到或交手中拒絕',async()=>{
 const f=fixture();await f.join(0);
 await expect(f.call(0,'room',{requestId:req(1),room:'fort'})).rejects.toMatchObject({status:409});
 await expect(f.call(0,'room',{requestId:req(2),room:'nowhere'})).rejects.toThrow();
 const ok=await f.call(0,'room',{requestId:req(3),room:'market'}) as {room:string};
 expect(ok.room).toBe('market');expect(f.state().payload.world.players[ids[0]].live?.room).toBe('market');
 await f.wild(1);await f.call(0,'room',{requestId:req(4),room:'road'});await f.call(0,'red',{requestId:req(7),enabled:true});await f.call(1,'attack',{requestId:req(5),target:ids[0]});
 await expect(f.call(0,'room',{requestId:req(6),room:'market'})).rejects.toMatchObject({status:409});
});
it('test_live_野外在線銀兩加倍數_離線部分照舊',async()=>{
 const f=fixture();await f.join(0);await f.wild(1);
 const base=f.state().payload.world.players;const s0=base[ids[0]].pendingOnline,s1=base[ids[1]].pendingOnline;
 f.advance(10_000);await f.join(0);await f.call(1,'liveHeartbeat');
 const w=f.state().payload.world.players;
 const safeGain=w[ids[0]].pendingOnline-s0+w[ids[0]].onlineRemainder/60_000;
 const wildGain=w[ids[1]].pendingOnline-s1+w[ids[1]].onlineRemainder/60_000;
 expect(safeGain).toBeGreaterThan(0);expect(wildGain/safeGain).toBeCloseTo(1.5,5);
});
it('test_live_名冊帶頻道門派同境界',async()=>{
 const f=fixture();await f.wild(0);await f.join(1);
 const s=await f.call(1,'world') as OnlineSnapshot;const peer=s.peers.find(p=>p.id===ids[0])!;
 expect(peer.live?.room).toBe('road');expect(peer.tier).toBe(2);expect(peer).toHaveProperty('sectId');
});
it('test_live_戰敗保護及重新加入_到期依伺服器時間且不重派獎',async()=>{
 const f=fixture();await f.wild(1);await f.wild(0);
 const before=structuredClone(f.profiles);await f.call(0,'attack',{requestId:req(2),target:ids[1]});const b=[...f.battles.values()][0];
 f.setNow(b.endsAt);const s=await f.call(1,'world') as OnlineSnapshot;
 const champion=await f.call(0,'world') as OnlineSnapshot;
 expect(s.me.rank).toBe(2);expect(champion.me.rank).toBe(1);
 expect(champion.me.rankOneEarned).toBe(true);expect(s.me.rankOneEarned).toBe(false);
 expect(s.me.protectedUntil).toBe(b.endsAt+7200000);expect(s.battles[0].jadeAwards).toBeUndefined();
 await f.wild(1);await f.wild(0);expect((await f.call(1,'world') as OnlineSnapshot).me.protectedUntil).toBe(s.me.protectedUntil);
 await expect(f.call(0,'attack',{requestId:req(3),target:ids[1]})).rejects.toMatchObject({status:409});
 f.setNow(s.me.protectedUntil);await f.wild(1);await f.wild(0);await f.call(0,'attack',{requestId:req(3),target:ids[1]});expect(f.battles.size).toBe(2);
 expect(f.profiles).toEqual(before);expect(f.state().payload.world.players[ids[0]].jadeEarnedTotal??0).toBe(0);
});
it('test_live_多人同時挑戰及重送_只開一場且收據鎖定目標',async()=>{
 const f=fixture();for(let i=0;i<3;i++)await f.wild(i);
 const input={requestId:req(3),target:ids[1]};const pair=await Promise.all([f.call(0,'attack',input),f.call(0,'attack',input)]);
 expect(pair[0]).toEqual(pair[1]);expect(f.battles.size).toBe(1);
 await expect(f.call(2,'attack',{requestId:req(4),target:ids[1]})).rejects.toMatchObject({status:409});
 await expect(f.call(0,'attack',{...input,target:ids[2]})).rejects.toMatchObject({status:409});
 const a=await f.call(0,'world') as OnlineSnapshot,b=await f.call(1,'world') as OnlineSnapshot;
 expect(a.battles[0].id).toBe(b.battles[0].id);expect(a.battles[0].startedAt).toBe(b.battles[0].startedAt);
 expect(a.liveBattles).toEqual(b.liveBattles);
});
it('test_live_退出同遊_不冒充免戰或清除敗方保護',async()=>{
 const f=fixture();await f.wild(0);await f.wild(1);
 await f.call(0,'attack',{requestId:req(2),target:ids[1]});
 await expect(f.call(1,'liveLeave')).rejects.toMatchObject({status:409});
 await expect(f.call(0,'loadout',{requestId:'normal-loadout-1',external:[],internal:null,qinggong:null})).rejects.toMatchObject({status:409});
 const battle=[...f.battles.values()][0];f.setNow(battle.endsAt);await f.call(1,'world');await f.call(1,'liveLeave');
 await expect(f.call(0,'attack',{requestId:req(3),target:ids[1]})).rejects.toMatchObject({status:409});
 await f.wild(1);await f.wild(0);
 await expect(f.call(1,'attack',{requestId:req(5),target:ids[0]})).rejects.toMatchObject({status:409});
});
it('test_live_篡改傷害排名及非參與者_在交易前拒絕',async()=>{
 const f=fixture();await f.wild(0);await f.wild(1);
 await expect(f.call(0,'attack',{requestId:req(1),target:ids[1],damage:999999})).rejects.toThrow();
 await expect(f.call(0,'attack',{requestId:req(4),target:ids[0]})).rejects.toMatchObject({status:409});
 expect(f.battles.size).toBe(0);
});
it('test_live_直接重入_保留頻道名次銀兩及敗方保護',async()=>{
 const f=fixture();await f.wild(0);await f.wild(1);
 await f.call(0,'attack',{requestId:req(2),target:ids[1]});
 const battle=[...f.battles.values()][0];f.setNow(battle.endsAt);
 const before=await f.call(1,'world') as OnlineSnapshot;
 const attackerBefore=await f.call(0,'world') as OnlineSnapshot;
 const joined=await f.join(1) as OnlineSnapshot;
 const attackerJoined=await f.join(0) as OnlineSnapshot;
 for(const [old,next]of [[before,joined],[attackerBefore,attackerJoined]]){
  expect(next.me.protectedUntil).toBe(old.me.protectedUntil);
  expect(next.me.rank).toBe(old.me.rank);expect(next.me.silver).toBe(old.me.silver);
  expect(next.me.live).toEqual(old.me.live);expect(next.me.character).toEqual(old.me.character);
 }
 expect(joined.me.protectedUntil).toBeGreaterThan(joined.serverNow);
});
it('test_live_bandit_野外頻道出手經伺服器_收據重試唔會打兩次',async()=>{
 const f=fixture();await f.wild(0);await f.join(1);
 const first=await f.call(0,'bandit',{requestId:req(50)}) as {damage:number};
 const again=await f.call(0,'bandit',{requestId:req(50)}) as {damage:number};
 expect(again).toEqual(first);
 const snap=await f.call(0,'world') as OnlineSnapshot;
 expect(snap.bandit?.myDamage).toBe(first.damage);
 await expect(f.call(1,'bandit',{requestId:req(51)})).rejects.toMatchObject({status:409});
 expect((await f.call(1,'world') as OnlineSnapshot).bandit).toBeNull();
 expect(snap.peers.find(p=>p.id===ids[1])?.power).toBeGreaterThan(0);
});

it('同區都要雙方自願，回鎮自動收紅',async()=>{
 const f=fixture();await f.wild(0);await f.join(1);
 await f.call(1,'room',{room:'road',requestId:req(10)});
 await expect(f.call(0,'attack',{target:ids[1],requestId:req(11)})).rejects.toThrow('雙方都要先開紅');
 await f.call(0,'room',{room:'market',requestId:req(12)});
 expect(f.state().payload.world.players[ids[0]].live?.red).toBe(false);
 await expect(f.call(0,'red',{enabled:true,requestId:req(13)})).rejects.toThrow('野外');
});
it('野外按段累積，離線八小時封頂，領取重送只入帳一次',async()=>{
 const f=fixture();await f.wild(0);await f.call(0,'leave');
 const read=async()=>((await f.call(0,'world')) as OnlineSnapshot).me;
 f.advance(20*60000);
 // 銀兩以每分鐘 WILD.silverPerMinute 計（2026-12-24 減半）
 expect((await read()).wild?.silver).toBe((15+5*1.5)*60*WILD.silverPerMinute/10);
 f.advance(8*3600000);
 const before=(await read()).wild!;
 expect(before.elapsed).toBe(8*3600000);
 f.advance(3600000);expect((await read()).wild).toEqual(before);
 const claim=()=>f.call(0,'wildClaim',{requestId:req(1)});
 const r=await claim();expect(await claim()).toEqual(r);
 const after=await read();
 expect(after.wild?.elapsed).toBe(0);
 expect(after.jadeEarnedTotal).toBe(before.jade);
 expect(after.banditRewards).toHaveLength(1);
 expect(after.banditRewards![0]).toMatchObject({silver:before.silver,wildXp:before.xp});
});
it('離線只扣戰敗當時一成，兩小時保護，重遇同一人唔重扣',async()=>{
 const f=fixture();for(let i=0;i<3;i++)await f.wild(i);
 await f.call(1,'leave');
 f.advance(600000);
 const fight=async(r:number)=>{
  await f.call(0,'attack',{target:ids[1],requestId:req(r)});
  const b=[...f.battles.values()].at(-1)!;
  f.setNow(b.endsAt);
  return (await f.call(1,'world') as OnlineSnapshot).me;
 };
 const a=await fight(22);
 const original=Math.floor(a.wild!.elapsed/1000*WILD.silverPerMinute/10);
 expect(a.wild!.silver).toBe(original-Math.floor(original/10));
 expect(f.state().payload.world.players[ids[0]].banditRewards![0].silver).toBe(Math.floor(original/20));
 f.setNow(a.protectedUntil-1);
 await expect(f.call(2,'attack',{target:ids[1],requestId:req(23)})).rejects.toMatchObject({status:409});
 f.advance(1);
 const b=await fight(24);
 expect(b.wild!.silver).toBeGreaterThan(a.wild!.silver);
 expect(f.state().payload.world.players[ids[0]].banditRewards).toHaveLength(1);
 expect(b.raids?.ids).toEqual([ids[0]]);
});
