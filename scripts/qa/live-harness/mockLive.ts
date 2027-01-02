// QA 專用：唔會打包入遊戲。
/** QA：瀏覽器內行真伺服器邏輯（SharedWorldService＋記憶體資料庫），聊天用記憶體，同 SQL 規則一樣按頻道過濾 */
import { pushNews } from '../../../core/online/news';
import { SharedWorldService, type SharedWorld, type SharedRepository, type WorldReceipt } from '../../../core/online/sharedWorld';
import { createNewLife } from '../../../core/life/gameState';
import type { OnlineBattle, OnlineSnapshot } from '../../../interfaces/online';
import { liveRoom } from '../../../data/redesign/liveRoomParams';
export const ME='00000000-0000-4000-8000-000000000001';
const others=[['蘇晚晴','emei',11,'road'],['沈雲舟','gaibang',9,'road'],['陸鳴劍','shaolin',11,'road'],['柳無言','wudang',6,'qiandeng'],['白衣客','huashan',12,'inn'],['韓七','shaolin',9,'road']] as const;
const ids=others.map((_,i)=>`00000000-0000-4000-8000-00000000001${i}`);
let state:SharedWorld={revision:0,payload:{world:{version:1,revision:0,players:{},battles:[]},presence:{}}};
const receipts=new Map<string,WorldReceipt>(),battles=new Map<string,OnlineBattle>();
const profiles:Record<string,any>={};
export function seedMe(c:any){profiles[ME]=structuredClone(c);}
others.forEach(([name,sect,tier],i)=>{const c=createNewLife({seed:70+i,name,skipCoach:true}).character;c.sectId=sect;c.cultivation={...c.cultivation,tier};c.appearance={head:(['ponytail','bamboo','topknot','short','silver','bun'] as const)[i],tone:i%2?'ink':'jade',outfit:i%2?'traveller':'scholar'};profiles[ids[i]]=c;});
const repo:SharedRepository={profile:async id=>structuredClone(profiles[id]??null),load:async()=>structuredClone(state),receipt:async(u,r)=>structuredClone(receipts.get(u+r)??null),history:async u=>[...battles.values()].filter(b=>b.attacker===u||b.defender===u),confirmed:async()=>[],save:async(next,expected,updates,receipt)=>{if(state.revision!==expected)return false;state=structuredClone(next);updates.forEach(b=>battles.set(b.id,structuredClone(b)));if(receipt)receipts.set(receipt.user_id+receipt.request_id,structuredClone(receipt));return true;}};
let n=0;const svc=new SharedWorldService(repo,()=>Date.now(),()=>({seed:42,battleId:crypto.randomUUID()}));
type Msg={id:string;seq:number;sender:string;recipient:string|null;room:string|null;name:string;body:string;created_at:string};
const msgs:Msg[]=[];let seq=0;
function post(sender:string,body:string,room:string|null,recipient:string|null=null,agoMin=0){msgs.push({id:crypto.randomUUID(),seq:++seq,sender,recipient,room,name:profiles[sender].name,body,created_at:new Date(Date.now()-agoMin*60000).toISOString()});}
let ready:Promise<void>|null=null;
async function boot(){
  for(const [i,id] of ids.entries()){await svc.execute(id,{action:'liveEnter',clientId:crypto.randomUUID(),data:{name:others[i][0]}});await svc.execute(id,{action:'room',clientId:crypto.randomUUID(),data:{requestId:crypto.randomUUID(),room:others[i][3]}});}
  // 山道上嘅俠客先圍剿山賊（頻道山賊演示）
  for(const [i,id] of ids.entries())if(others[i][3]==='road')await svc.execute(id,{action:'bandit',clientId:crypto.randomUUID(),data:{requestId:crypto.randomUUID()}}).catch(()=>{});
  // 江湖快報演示
  {const w=state.payload.world;pushNews(w,Date.now()-600000,'duel','蘇晚晴在山道擊敗沈雲舟（影子應戰）。',[ids[0],ids[1]]);pushNews(w,Date.now()-300000,'season','陸鳴劍晉升「一方豪俠」。',[ids[2]]);pushNews(w,Date.now()-60000,'duel','白衣客在雨夜客棧擊敗高秋水（影子應戰）。',[ids[4],ME]);}
  for(const id of ids)if(liveRoom(state.payload.world.players[id].live?.room).wild)await svc.execute(id,{action:'red',clientId:crypto.randomUUID(),data:{enabled:true,requestId:crypto.randomUUID()}});
  const shadow=state.payload.world.players[ids[5]];
  for(const [key,p] of Object.entries(state.payload.presence))if(p.user===shadow.id)delete state.payload.presence[key];
  shadow.onlineUntil=0;
  // 保持 NPC 在線
  setInterval(()=>{for(const id of ids.slice(0,5))void svc.execute(id,{action:'liveHeartbeat',clientId:'10000000-0000-4000-8000-0000000000'+id.slice(-2),data:{}}).catch(()=>{});},4000);
  post(ids[0],'山道刀匪刷得快，有人一起打黑風寨主嗎？','road',null,6);
  post(ids[1],'剛鍛出一把絕品長劍，誰想試試？','road',null,4);
  post(ids[2],'野外見真章。','road',null,1);
  if(location.search.includes('conversation'))for(let i=0;i<12;i++)post(ids[i%3],['老松樹下見。','先去茶棚歇一會。','等我一盞茶。'][i%3],'road');
  post(ids[3],'千燈鎮今晚有燈會。','qiandeng',null,3);
  post(ids[4],'江湖公頻：明日論劍台見。',null,null,5);
  post(ids[0],'明日一起打世界首領？',null,ME,2);
  if(location.search.includes("conversation")){
    for(let i=0;i<6;i++)post(i%2?ME:ids[3],"燈會散了，橋頭還有人等船。","qiandeng",null,2);
    post(ids[3],"@高秋水 你也去山道嗎？","qiandeng",null,1);
    post(ids[3],"我在石橋旁等你。","qiandeng",null,1);
    post(ME,"好，帶上酒，路上慢慢說。","qiandeng");
  }
}
let mockFriends:any=null;
const clientId='20000000-0000-4000-8000-000000000001';
function room(u:string){return liveRoom((state.payload.world.players[u]?.live as any)?.room).id;}
function visible(u:string,d:any){const t=d.target??null,r=d.room??null;return msgs.filter(m=>t?((m.sender===u&&m.recipient===t)||(m.sender===t&&m.recipient===u)):(m.recipient===null&&m.room===r)).slice(-100);}
function check(u:string,r:string|null){if(!r)return;const me=state.payload.world.players[u] as any;if(r.startsWith('sect:')){if(me.character.sectId!==r.slice(5))throw new Error('只有同門才可進入門派頻道。');}else if(r!=='sihai'&&r!==room(u))throw new Error('你已離開此地，請重新進入頻道。');}
import { OnlineApiError } from '../../../src/online/client';
export async function liveRequest<T>(action:string,data:any={}):Promise<T>{
  ready??=boot();await ready;
  if(location.search.includes('legacy')&&data.room&&(action==='view'||action==='messages'||action==='send'))throw new OnlineApiError('Invalid input',400);
  if(action==='view'){const snapshot=await svc.execute(ME,{action:data.renew?'liveHeartbeat':'world',clientId,data:{}}) as OnlineSnapshot;check(ME,data.room??null);return {snapshot,chat:{messages:visible(ME,data),blocked:[]}} as T;}
  if(action==='messages'){check(ME,data.room??null);return {messages:visible(ME,data),blocked:[]} as T;}
  if(action==='send'){check(ME,data.room??null);post(ME,data.body,data.room??null,data.target??null);return {ok:true} as T;}
  if(action==='friends'){const f=(i:number)=>({id:ids[i],name:others[i][0]});return structuredClone(mockFriends??={friends:[f(0),f(5)],incoming:[f(2)],outgoing:[f(4)]}) as T;}
  if(action.startsWith('friend')){const m=mockFriends!,f={id:data.target,name:profiles[data.target].name},from=m.incoming.some((x:any)=>x.id===f.id);for(const k of ['friends','incoming','outgoing'])m[k]=m[k].filter((x:any)=>x.id!==f.id);
   const yes=from&&(action==='friendAsk'||data.accept);if(yes)m.friends.push(f);else if(action==='friendAsk')m.outgoing.push(f);return {ok:true,friend:!!yes} as T;}
  if(action==='block'||action==='report')return {ok:true} as T;
  if(action==='watch'){const b=[...battles.values()].find(x=>x.id===data.id)!;const c=b.characters[b.attacker];return {id:b.id,startedAt:b.startedAt,endsAt:b.endsAt,serverNow:Date.now(),replay:b.replays[b.attacker],look:{sectId:c.sectId??null,weaponId:c.equipment.weapon??null},attacker:b.attacker,defender:b.defender,winner:b.winner??null,seasonDelta:b.seasonDelta,jadeAwards:b.jadeAwards,characters:b.characters} as T;}
  if(action==='liveEnter'){await svc.execute(ME,{action,clientId,data});
    if(location.search.includes('season')){const me=state.payload.world.players[ME] as any;const key=new Date(Date.now()+4*3600000).toISOString().slice(0,7);me.season={key,points:812,best:2};me.enemies=[{id:ids[2],name:'陸鳴劍',until:Date.now()+20*3600000,used:false}];state.payload.world.players[ids[0]].season={key,points:1930,best:4} as any;}
    return await svc.execute(ME,{action:'world',clientId,data:{}}) as T;}
  return await svc.execute(ME,{action,clientId,data}) as T;
}
export async function liveCommand<T>(action:string,data:Record<string,unknown>):Promise<T>{return liveRequest<T>(action,{...data,requestId:crypto.randomUUID()});}
export async function watchLiveUpdates(_refresh:()=>void):Promise<()=>void>{return()=>{};}
export function incoming(room:string|null){post(ids[3],'@高秋水 來了！',room);}

/** 手機 QA 用：由同區在線俠客主動邀戰，保留真收據、保護及配對檢查。 */
export async function incomingChallenge(){
 return svc.execute(ids[0],{action:'attack',clientId:crypto.randomUUID(),data:{requestId:crypto.randomUUID(),target:ME}});
}
