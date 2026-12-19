import { rankOneProof, rankTitleProof } from '../src/ui/rankOneProof';
import { createNewLife } from '../core/life/gameState';
import { normalPreset } from '../core/life/loadoutPresets';
import type { LifeCharacter } from '../interfaces/lifeEngine';
import { expect, it } from 'vitest';
import { SharedWorldService, type SharedRepository, type SharedWorld, type WorldReceipt } from '../core/online/sharedWorld';
import type { OnlineBattle, OnlineSnapshot } from '../interfaces/online';
const a='00000000-0000-4000-8000-000000000001', b='00000000-0000-4000-8000-000000000002', c='00000000-0000-4000-8000-000000000003';
const client='10000000-0000-4000-8000-000000000001', second='10000000-0000-4000-8000-000000000002';
function fixture(profiles?:Record<string,LifeCharacter|null>) {
 let state:SharedWorld={ revision:0,payload:{world:{version:1,revision:0,players:{},battles:[]},presence:{}} }, now=100_000, fails=0,commits=0;
 const receipts=new Map<string,WorldReceipt>(),battles=new Map<string,OnlineBattle>();
 const repo:SharedRepository={
  ...(profiles?{profile:async(user:string)=>structuredClone(profiles[user]??null)}:{}),
  load:async()=>structuredClone(state),
  receipt:async(user,id)=>structuredClone(receipts.get(user+':'+id)??null),
  history:async user=>structuredClone([...battles.values()].filter(x=>x.attacker===user||x.defender===user).reverse().slice(0,10)),
  confirmed:async user=>[...receipts.values()].filter(r=>r.user_id===user).map(r=>r.request_id),
  save:async(next,expected,updates,receipt)=>{
   if(fails>0){fails--;return false;}
   if(state.revision!==expected)return false;
   commits++;state=structuredClone(next);
   for(const battle of updates)battles.set(battle.id,structuredClone(battle));
   if(receipt)receipts.set(receipt.user_id+':'+receipt.request_id,structuredClone(receipt));
   return true;
  },
 };
 const service=new SharedWorldService(repo,()=>now,()=>({seed:42,battleId:'battle-'+now}));
 const call=(user:string,action:string,data:unknown={},clientId=client)=>service.execute(user,{action,clientId,data});
 const setup=async()=>{await call(a,'register',{name:'甲俠客'});await call(b,'register',{name:'乙俠客'});await call(c,'register',{name:'丙俠客'});};
 return{call,setup,receipts,battles,commits:()=>commits,state:()=>state,advance:(ms:number)=>{now+=ms;},fail:(n:number)=>{fails=n;}};
}
it('test_shared_三人各自入籍_同一世界唔需要房間邀請',async()=>{
 const f=fixture();await Promise.all([f.call(a,'register',{name:'甲俠客'}),f.call(b,'register',{name:'乙俠客'}),f.call(c,'register',{name:'丙俠客'})]);
 const s=await f.call(a,'world') as OnlineSnapshot;
 expect(s.population).toBe(3);expect(s.peers).toHaveLength(3);expect(s).not.toHaveProperty('room');
 expect(new Set(s.peers.map(x=>x.rank)).size).toBe(3);
 const before=structuredClone(s.me);
 await f.call(a,'register',{name:'改名唔生效'});
 const again=await f.call(a,'world') as OnlineSnapshot;
 expect(again.me.character).toEqual(before.character);expect(again.me.rank).toBe(before.rank);
});
it('test_shared_未入籍及冒認身份_拒絕多餘欄位',async()=>{
 const f=fixture();await expect(f.call(a,'heartbeat')).rejects.toMatchObject({status:404});
 await expect(f.call(a,'register',{name:'甲俠客',account:b})).rejects.toThrow();
 await f.call(a,'register',{name:'甲俠客'});
 await expect(f.call(a,'challenge',{requestId:'missing-001'})).rejects.toMatchObject({status:409});
});
it('test_shared_離線防守動態玩家_互換只影響雙方且同一戰報',async()=>{
 const f=fixture();await f.setup();
 const p=f.state().payload.world.players;
 p[c].protectedUntil=1_000_000;
 p[b].character.martial=500;p[b].character.skillRanks={...p[b].character.skillRanks,art_river_fist:7};p[a].character.martial=1;
 await f.call(a,'leave');
 const input={requestId:'challenge-001'};
 const result=await Promise.all([f.call(b,'challenge',input),f.call(b,'challenge',input)]);
 expect(result[0]).toEqual(result[1]);expect(f.battles.size).toBe(1);
 f.advance(2000);
 const sa=await f.call(a,'world') as OnlineSnapshot,sb=await f.call(b,'world') as OnlineSnapshot,sc=await f.call(c,'world') as OnlineSnapshot;
 expect(sa.me.rank).toBe(2);expect(sb.me.rank).toBe(1);expect(sc.me.rank).toBe(3);
 expect(sa.me.rankOneEarned).toBe(false);expect(sb.me.rankOneEarned).toBe(true);
 expect(rankOneProof({...sb,me:{...sb.me,rankOneEarned:undefined}})).toBe(true);
 expect(rankOneProof({...sa,me:{...sa.me,rankOneEarned:undefined}})).toBeUndefined();
 expect(rankOneProof({...sb,me:{...sb.me,rankOneEarned:false}})).toBe(false);
 expect(sc.peers.find(peer => peer.id === b)?.titles).toContain('天下第一');
 delete f.state().payload.world.players[b].rankOneEarned;
 expect((await f.call(b,'world') as OnlineSnapshot).me.rankOneEarned).toBe(true);
 expect(f.state().payload.world.players[b].rankOneEarned).toBe(true);
 expect(sa.battles[0].after).toEqual({[a]:2,[b]:1});expect(sa.battles[0].id).toBe(sb.battles[0].id);expect(sc.battles).toHaveLength(0);
 expect(f.state().payload.world.battles).toHaveLength(0);expect(f.battles.size).toBe(1);
 const character=structuredClone(sb.me.character);await f.call(b,'challenge',input);
 expect(f.battles.size).toBe(1);expect((await f.call(b,'world') as OnlineSnapshot).me.character).toEqual(character);
});
it('test_shared_離線領取重送_收據及世界同時一次入帳',async()=>{
 const f=fixture();await f.setup();await f.call(a,'leave');f.advance(60_000);
 const before=await f.call(a,'world') as OnlineSnapshot;expect(before.me.pendingOffline).toBe(1);
 const data={requestId:'claim-00001'};const result=await Promise.all([f.call(a,'claim',data),f.call(a,'claim',data)]);
 expect(result[0]).toEqual(result[1]);expect((await f.call(a,'world') as OnlineSnapshot).me.silver).toBe(1);expect(f.receipts.size).toBe(1);
 await expect(f.call(a,'challenge',{...data})).rejects.toMatchObject({status:409});
});
it('test_shared_多頁離場_其他租約及離線上限保留',async()=>{
 const f=fixture();await f.setup();await f.call(a,'heartbeat',{},second);await f.call(a,'leave');
 expect((await f.call(b,'world') as OnlineSnapshot).peers.find(p=>p.id===a)?.online).toBe(true);
 await f.call(a,'leave',{},second);f.advance(72*60*60*1000);
 let s=await f.call(a,'world') as OnlineSnapshot;expect(s.me.pendingOffline).toBe(48*60);
 f.advance(60_000);s=await f.call(a,'world') as OnlineSnapshot;expect(s.me.pendingOffline).toBe(48*60);
});
it('test_shared_CAS繁忙_唔提前派獎或保存戰報',async()=>{
 const f=fixture();await f.setup();f.fail(10);
 await expect(f.call(a,'challenge',{requestId:'retry-00001'})).rejects.toMatchObject({status:503});
 expect(f.battles.size).toBe(0);expect(f.receipts.size).toBe(0);
 await f.call(a,'challenge',{requestId:'retry-00001'});expect(f.battles.size).toBe(1);
});

it('test_shared_真實存檔及對戰配搭_離線防守更新且本場快照不變',async()=>{
 const own=createNewLife({seed:42,name:'甲',skipCoach:true}).character;
 const foe=createNewLife({seed:43,name:'真實乙俠',skipCoach:true}).character;
 const profiles:Record<string,LifeCharacter|null>={[a]:own,[b]:foe};const f=fixture(profiles);
 await f.call(a,'register',{name:own.name});await f.call(b,'register',{name:foe.name});await f.call(b,'leave');
 foe.skills.push('art_stone_palm');foe.combatLoadout=normalPreset(foe);foe.combatLoadout.external=['art_stone_palm',null,null,null,null];
 foe.volumes={art_stone_palm:[7]};
 const input={requestId:'profile-0001'};await f.call(a,'challenge',input);
 const first=structuredClone([...f.battles.values()][0]);expect(first.characters[b].equippedArts![0]).toBe('art_stone_palm');
 expect(first.characters[b].volumes?.art_stone_palm).toEqual([7]);expect(first.characters[a].name).toBe('甲');
 foe.combatLoadout.external=[null,null,null,null,null];own.martial=9999;
 await f.call(a,'challenge',input);expect([...f.battles.values()][0]).toEqual(first);expect(f.battles.size).toBe(1);
});
it('test_shared_無已保存角色_不可用測試人物入籍',async()=>{
 const f=fixture({[a]:null});await expect(f.call(a,'register',{name:'甲俠客'})).rejects.toMatchObject({status:409});
 expect(Object.keys(f.state().payload.world.players)).toHaveLength(0);
});

it('test_shared_舊指定對手欄位與收據_仍隨機且重送不另開一場',async()=>{
 const f=fixture();await f.setup();const data={requestId:'compat-0001',target:b};
 const result=await f.call(a,'challenge',data);const old=f.receipts.get(a+':'+data.requestId)!;
 old.input=JSON.stringify({action:'challenge',...data});
 expect(await f.call(a,'challenge',{...data,target:c})).toEqual(result);expect(f.battles.size).toBe(1);
});
it('test_shared_舊版配搭表不被舊雲存檔覆蓋_新版人物配搭仍優先',async()=>{
 const own=createNewLife({seed:42,skipCoach:true}).character,foe=createNewLife({seed:43,skipCoach:true}).character;
 own.skills.push('art_silk_hand');own.flags.cloud_has_duel_preset=false;
 const profiles:Record<string,LifeCharacter|null>={[a]:own,[b]:foe},f=fixture(profiles);
 await f.call(a,'register',{name:'甲俠客'});await f.call(b,'register',{name:'乙俠客'});
 await f.call(a,'loadout',{requestId:'legacy-set-1',external:['art_silk_hand'],internal:null,qinggong:null});
 await f.call(a,'challenge',{requestId:'legacy-fight-1',target:b});
 const first=structuredClone([...f.battles.values()][0]);expect(first.characters[a].equippedArts![0]).toBe('art_silk_hand');
 expect(f.state().payload.world.players[a].character.equippedArts![0]).toBe('art_river_fist');
 f.advance(2000);await f.call(a,'world');own.flags.cloud_has_duel_preset=true;own.combatLoadout=normalPreset(own);
 await f.call(a,'register',{name:'甲俠客'});expect(f.state().payload.world.players[a].character.combatLoadout!.external[0]).toBe('art_river_fist');
 expect([...f.battles.values()][0].characters[a].equippedArts![0]).toBe('art_silk_hand');
});
it('test_profile_repository_舊新雲存檔標記_只讀指定身份且遷移不偽造新配搭',async()=>{
 const {sharedRepository}=await import('../server/online/sharedHttp');const state=createNewLife({seed:42,skipCoach:true}),requests:string[]=[];
 delete state.character.combatLoadout;
 const repo=sharedRepository({url:'https://test.invalid',anonKey:'test-public',serviceKey:'test-service'},async input=>{
  requests.push(String(input));return new Response(JSON.stringify([{payload:{life:state}}]),{status:200});
 });
 const old=await repo.profile!(a);expect(old!.flags.cloud_has_duel_preset).toBe(false);expect(old!.combatLoadout).toBeDefined();
 state.character.combatLoadout=normalPreset(state.character);state.character.appearance={head:'bun',outfit:'scholar',tone:'jade'};const styled=await repo.profile!(a);expect(styled!.flags.cloud_has_duel_preset).toBe(true);expect(styled!.appearance).toEqual(state.character.appearance);
 expect(requests.every(url=>url.includes('saves?user_id=eq.'+a+'&select=payload'))).toBe(true);
});


it('test_shared_一千個並發名冊讀取_零持久寫入且收成只領一次',async()=>{
 const f=fixture();await f.setup();f.advance(120000);
 const before=structuredClone(f.state()),commits=f.commits();
 const rows=await Promise.all(Array.from({length:1000},()=>f.call(a,'world') as Promise<OnlineSnapshot>));
 expect(f.state()).toEqual(before);expect(f.commits()).toBe(commits);
 expect(new Set(rows.map(r=>r.revision)).size).toBe(1);
 const projected=rows[0].me.pendingOffline+rows[0].me.pendingOnline;
 expect(projected).toBeGreaterThan(0);
 const claim={requestId:'readonly-claim-1'};
 expect(await f.call(a,'claim',claim)).toMatchObject({total:projected});
 await f.call(a,'claim',claim);
 expect((await f.call(a,'world') as OnlineSnapshot).me.silver).toBe(projected);
});
it('test_shared_一百個同時讀取到期戰鬥_只提交一次戰果與敗方保護',async()=>{
 const f=fixture();await f.setup();const p=f.state().payload.world.players;
 p[c].protectedUntil=1000000;p[b].character.martial=500;p[a].character.martial=1;
 await f.call(b,'challenge',{requestId:'settle-read-1'});f.advance(2000);
 const before=f.commits(),revision=f.state().revision;
 const rows=await Promise.all(Array.from({length:100},()=>f.call(a,'world') as Promise<OnlineSnapshot>));
 expect(f.commits()).toBe(before+1);expect(f.state().revision).toBe(revision+1);
 expect(new Set(rows.map(r=>r.battles[0].id)).size).toBe(1);
 expect(rows.every(r=>r.me.protectedUntil===rows[0].me.protectedUntil)).toBe(true);
 expect(f.battles.size).toBe(1);
});

it('projects at most three validated titles in order and ignores a forged crown even for an entrant in first', async () => {
 const person = createNewLife({ seed: 11, name: '甲' }).character;
 const profiles: Record<string, LifeCharacter> = { [a]: person, [b]: createNewLife({ seed: 12, name: '乙' }).character };
 person.flags.titles = 'title_number_one,title_blade_scar,title_ink_hand,title_master,title_top4';
 person.flags.equipped_titles = 'title_number_one,title_ink_hand,title_blade_scar,title_ink_hand,title_master,title_top4';
 person.flags.online_rank_one_verified = true;
 person.flags.online_top_four_verified = true;
 const f = fixture(profiles);
 await f.call(a, 'register', { name: person.name });
 await f.call(b, 'register', { name: '乙' });
 const self = await f.call(a, 'world') as OnlineSnapshot;
 expect(self.me.rank).toBe(1);
 expect(self.me.rankOneEarned).toBe(false);
 expect(rankOneProof({...self,me:{...self.me,rankOneEarned:undefined}})).toBeUndefined();
 expect(self.peers.find(peer => peer.id === a)?.titles).toEqual(['墨手', '刀疤客', '一派高手']);
 await expect(f.call(a, 'titles', { rankOneEarned: true })).rejects.toThrow();
 person.flags.equipped_titles = 'title_top4,title_ink_hand';
 await f.call(a, 'titles');
 const after = await f.call(b, 'world') as OnlineSnapshot;
 expect(after.peers.find(peer => peer.id === a)?.titles).toEqual(['墨手']);
 person.flags.equipped_titles = '';
 await f.call(a, 'titles');
 expect((await f.call(b, 'world') as OnlineSnapshot).peers.find(peer => peer.id === a)?.titles).toEqual([]);
});

it('第四席由已結算勝方取得，跌至第五即時停用，舊公服亦只認勝局', async () => {
 const f=fixture();
 await f.setup();
 const p=f.state().payload.world.players;
 p[c].protectedUntil=1_000_000;
 p[a].rank=4;
 p[b].rank=5;
 p[a].topFourWon=true;
 p[a].character.martial=1;
 p[b].character.martial=500;
 p[b].character.skillRanks.art_river_fist=7;
 for(const id of [a,b]) p[id].character.flags.equipped_titles='title_top4';
 await f.call(b,'challenge',{requestId:'challenge-top-four'});
 const pending=await f.call(b,'world') as OnlineSnapshot;
 expect(rankTitleProof(pending).four).toBe(false);
 f.advance(2000);
 const s=await f.call(b,'world') as OnlineSnapshot;
 expect(s.me.rank).toBe(4);
 expect(rankTitleProof(s)).toEqual({crown:false,four:true});
 expect(s.peers.find(v=>v.id===b)?.titles).toEqual(['天下四絕之一']);
 expect(s.peers.find(v=>v.id===a)).toMatchObject({rank:5,titles:[]});
 expect(f.state().payload.world.players[a].topFourWon).toBe(false);
 const legacy={...s,me:{...s.me,topFourWon:undefined}};
 expect(rankTitleProof(legacy).four).toBe(true);
 expect(rankTitleProof({...legacy,battles:[]}).four).toBe(false);
 expect(rankTitleProof({...legacy,me:{...legacy.me,rank:5}}).four).toBe(false);
 expect(rankTitleProof({...legacy,battles:s.battles.map(v=>({...v,settledAt:null}))}).four).toBe(false);
 delete f.state().payload.world.players[b].topFourWon;
 expect((await f.call(b,'world') as OnlineSnapshot).me.topFourWon).toBe(true);
});
