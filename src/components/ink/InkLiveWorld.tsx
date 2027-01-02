import { rankTitleProof } from '../../ui/rankOneProof';
import { InkPopupDetails } from './InkPopupDetails';
import { InkOnlineTitles } from './InkOnlineTitles';
import { inkSeasonMist, motionReduced } from '../../ui/inkMotion';
import { lazy, Suspense, useLayoutEffect, useCallback, useEffect, useRef, useState } from 'react';
import type { OnlinePeer, OnlineSnapshot } from '@interfaces/online';
import type { LiveMessage, LiveMessages, LiveWatch, LiveView } from '@interfaces/live';
import { liveCommand, liveRequest, watchLiveUpdates } from '../../cloud/live';
import { OnlineApiError } from '../../online/client';
import { useLifeStore } from '../../store/lifeStore';
import { AppearanceBadge } from './InkAppearance';
import { InkModal } from './InkModal';
import { InkPersonSheet } from './InkPersonSheet';
import { usePrefersReducedMotion } from '../../hooks/useStillMode';
import './live-world.css';
import './sihai.css';
import { inkArtUrl } from '../../ui/inkAssets';
const FEAST='【四海樓】大宴群俠';
import { organizationRequest } from '../../cloud/organizations';
import { actions, conversation, mentioned, quotePrefix, splitQuote, type ChatTab as Tab, type ChatLine } from './liveChat';
import { chatKey, useLiveScroll, useLiveUnread } from './useLiveChat';
import { LiveBubble } from './LiveBubble';
import { useFriends } from './useFriends';
import { FRIEND_GIFT_ENERGY } from '@data/redesign/friendGiftParams';
import { LiveFriendsSheet } from './LiveFriendsSheet';
import type { LiveFriend } from '@interfaces/live';
import type { GuildSnapshot } from '@interfaces/guild';
import { useBgmScene } from '../../audio/bgm';
import { InkBattleFlow } from './InkBattleFlow';
import { liveWatchFoeWeapon, liveWatchReplay, liveWatchResult, liveWatchVs } from './liveBattleResult';
import { LIVE_ROOMS, LIVE_SAFE_ROOM, SECT_ROOM_PREFIX, WILD_SHADOW, WILD_SILVER_MUL, liveRoom, WILD, luckAt } from '@data/redesign/liveRoomParams';
import {LiveRidge,chooseSeats} from './LiveRidge';
import { ONLINE_TEST } from '@data/redesign/onlineTestParams';
import { CULTIVATION_TIERS } from '@core/life/cultivation';
import { getSectContent } from '@data/content/packs';
import { clearWildPresence, markWildPresence } from '../../cloud/liveBoost';
import { WILD_XP_GRACE_MS } from '@data/redesign/liveRoomParams';
import { SEASON_DROP_TIERS, SEASON_REVENGE_MUL, SEASON_TIERS } from '@data/redesign/seasonParams';
import { FORGE_RARITY_NAME } from '@data/redesign/forgeParams';
import { seasonKey, seasonTierIndex } from '@core/online/season';
import { WILD_BAG_MS, wildBagFull } from '@core/online/wild';
import type { GearRarity } from '@data/equipment/catalog';
import { InkBrushBar } from './InkBrush';
import { SECT_WAR_OPEN } from '@data/redesign/launchFlags';
import { rememberWildBag, rememberWorldHint } from '../../cloud/online';
import { useAncestryStore } from '../../store/ancestryStore';
import { receiveNews } from '../../online/newsFeed';

/** 快語：一撳即發（2026-12-16 聊天室體驗） */
const QUICK_LINES=['抱拳見禮。','久仰大名。','山賊出沒，一起圍剿！','切磋一場如何？','多謝相助。','後會有期。'];
const clock=(t:number)=>new Date(t).toLocaleTimeString('zh-HK',{hour:'2-digit',minute:'2-digit',hour12:false});
// 同遊交手同首領交手用同一套戰鬥畫面（季節水墨背景、墨暈入場、加速、跳過；2026-12-23 玩家要求）
const Battle=lazy(()=>import('./InkAutoBattleView').then(m=>({default:m.InkAutoBattleView})));

const EMPTY_CHAT:LiveMessages & {blockedNames?:Record<string,string>}={messages:[],blocked:[]};
const banners:Record<string,string>={qiandeng:'courtyard',market:'market',bamboo:'bamboo-practice',road:'mountain-road',inn:'rain-inn',fort:'sect-gate'};
type Channel={target?:string;room?:string};
const tierName=(t?:number)=>CULTIVATION_TIERS[Math.max(0,Math.min(CULTIVATION_TIERS.length-1,t??0))]?.name??'';
const liveModes = ['江湖','純聊天'] as const;
const sectMark=(id?:string|null)=>id?getSectContent(id)?.name?.slice(0,1)??'':'';
const roomOf=(p?:{live?:{room?:string}}|null)=>liveRoom(p?.live?.room).id;
/** 本季尚餘日數（下月一日香港凌晨四時換季） */
function seasonDaysLeft(now:number){const [y,m]=seasonKey(now).split('-').map(Number);const next=Date.UTC(y!,m!,1)-4*3600_000;return Math.max(0,Math.ceil((next-now)/86400_000));}

/**
 * 同遊江湖聊天室（2026-11-30 第 105 項）：頻道＝江湖地點，入頻道掛機練功；
 * 同區雙方開紅先可以交手。離線由影子應戰。
 * 畫面只發指令，傷害、保護、名次同收益由伺服器決定。
 */
export default function InkLiveWorld({onBack,backLabel='返回同遊江湖',onActivities}:{onBack:()=>void;backLabel?:string;onActivities?:(target:'guild'|'sectWar'|'opponents'|'history'|'income'|'rules'|'board')=>void}){
 const name=useLifeStore(s=>s.state?.character.name??'江湖旅人');
 const myTier=useLifeStore(s=>s.state?.character.cultivation?.tier??0);
 const [snapshot,setSnapshot]=useState<OnlineSnapshot|null>(null),[loaded,setChat]=useState<LiveMessages & {key?:string;blockedNames?:Record<string,string>}>({messages:[],blocked:[]});
 const [tab,setTab]=useState<Tab>('here'),[pm,setPm]=useState('');
 const [draft,setDraft]=useState(''),[error,setError]=useState(''),[networkError,setNetworkError]=useState(''),[notice,setNotice]=useState('');
 const [pending,setPending]=useState(false),[connected,setConnected]=useState(false);
 const [confirm,setConfirm]=useState<OnlinePeer|null>(null),[watch,setWatch]=useState<LiveWatch|null>(null),[now,setNow]=useState(Date.now());
 const summitRef=useRef<HTMLDivElement>(null);
 const [seasonOpen,setSeasonOpen]=useState(false),[enemiesOpen,setEnemiesOpen]=useState(false),[quickOpen,setQuickOpen]=useState<'actions'|'quick'|null>(null);
 const [rooms,setRooms]=useState(false),[peersOpen,setPeersOpen]=useState(false),[actor,setActor]=useState<{peer:OnlinePeer;message:LiveMessage;menu?:boolean}|null>(null);
 const busy=useRef(false),refreshing=useRef(false),refreshAgain=useRef(false),alive=useRef(true),epoch=useRef(0),offset=useRef(0);
 const joinedRef=useRef(false),renewRequested=useRef(false),entryWanted=useRef(true),nameRef=useRef(name),backRef=useRef(onBack);
 nameRef.current=name;backRef.current=onBack;
 const [mode,setMode]=useState<(typeof liveModes)[number]>('純聊天');
 const tavern=mode==='純聊天';
 const [sheet,setSheet]=useState<'mode'|'red'|'targets'|'income'|'claim'|null>(null);
 const [travel,setTravel]=useState<OnlinePeer|null>(null);
 const [seatIds,setSeats]=useState<string[]>([]);
 const [seatVersion,shuffle]=useState(0);
 const inputRef=useRef<HTMLTextAreaElement>(null);
 const reduced=usePrefersReducedMotion();
 useEffect(()=>{
  if(seasonOpen && !reduced && summitRef.current) return inkSeasonMist(summitRef.current);
 },[seasonOpen,reduced]);
 const me=snapshot?.me,joined=Boolean(me?.live?.joined);
 const {friends,load:loadFriends,wake:wakeFriends,has:hasFriend,gift:friendGift}=useFriends(joined)
 const giftWaiting=friends?.gifts&&friends.gifts.claimed<friends.gifts.cap?friends.gifts.waiting.length:0;
 const friendNews=friends?.incoming.length?friends.incoming.length+' 人想結交':giftWaiting?'有禮可收':'';
 const [friendsOpen,setFriendsOpen]=useState(false),[unfriend,setUnfriend]=useState<LiveFriend|null>(null);
 const myRoom=liveRoom(me?.live?.room??LIVE_SAFE_ROOM);
 const mySect=me?.character.sectId??null;
 // 背景音樂：野外頻道換肅殺曲
 useBgmScene(myRoom.wild?'wild':'live');
 // 目前聊天頻道：此地＝所在地點、江湖＝公頻、門派＝同門、私訊＝指定對象
 // 「此地」用伺服器最新回報（或啱啱換頻道成功）嘅地點，讀取當刻先計，免得換頻道後用舊地點讀
 const hereRoom=useRef(myRoom.id);
 /** 伺服器未部署頻道版（舊版拒絕 room 參數）：退回只有江湖公頻 */
 const [legacy,setLegacy]=useState(false);const legacyRef=useRef(false);legacyRef.current=legacy;
 const [guild,setGuild]=useState<{id:string;name:string;notice?:string}|null>(null);
 const [quote,setQuote]=useState<LiveMessage|null>(null);
 const [panel,setPanel]=useState<'treat'|'activities'|'news'|'bandit'|'guild'|null>(null);
 const pick=useRef({tab,pm,sect:mySect,guild:guild?.id,tavern});pick.current={tab,pm,sect:mySect,guild:guild?.id,tavern};
 const channelNow=():Channel|null=>{const c=pick.current;if(c.tab==='guild')return null;if(legacyRef.current&&(c.tab==='here'||c.tab==='sect'))return {};return c.tab==='here'?{room:c.tavern?'sihai':hereRoom.current}:c.tab==='world'?{}:c.tab==='sect'?(c.sect?{room:SECT_ROOM_PREFIX+c.sect}:null):c.pm?{target:c.pm}:null;};
 const channel=channelNow();
 const options={...pick.current,legacy,room:tavern?'sihai':myRoom.id,me:joined?me!.id:'',name:me?.character.name??name,peers:snapshot?.peers.filter(p=>p.id!==me?.id).map(p=>p.id)??[]};
 const channelKey=chatKey(tab,options);
 const chat=loaded.key===channelKey?loaded:EMPTY_CHAT;
 const currentKey=useRef(channelKey);currentKey.current=channelKey;
 joinedRef.current=joined;
 const refresh=useCallback(async(renew=false)=>{
  if(renew)renewRequested.current=true;
  if(document.hidden)return;
  if(refreshing.current){refreshAgain.current=true;return;}
  refreshing.current=true;
  try{
   do{
    refreshAgain.current=false;const sent=Date.now(),ch=channelNow(),generation=epoch.current;
    const renewNow=renewRequested.current;renewRequested.current=false;
    const entering=entryWanted.current;
    let view:LiveView|null=null;
    if(!entering&&joinedRef.current&&ch){
     try{view=await liveRequest<LiveView>('view',{...ch,...renewNow?{renew:true}:{}});}
     catch(e){
      // 舊伺服器唔認 room：退回江湖公頻，等伺服器更新
      if(ch.room&&e instanceof OnlineApiError&&e.status===400){legacyRef.current=true;setLegacy(true);refreshAgain.current=true;continue;}
      // 伺服器已將我移去另一地點（例如離線回安全頻道）：用最新地點重讀，唔當錯誤
      if(!ch.room||ch.room==='sihai'||ch.room.startsWith(SECT_ROOM_PREFIX))throw e;
      const fresh=await liveRequest<OnlineSnapshot>('world');
      if(roomOf(fresh.me)===ch.room)throw e;
      hereRoom.current=roomOf(fresh.me);refreshAgain.current=true;continue;
     }
    }
    // 直接沿用會先保存本世配搭的加入指令；初次身份亦毋須先查名冊。
    const s=entering?await liveRequest<OnlineSnapshot>('liveEnter',{name:nameRef.current}):view?.snapshot??await liveRequest<OnlineSnapshot>(renewNow&&joinedRef.current?'liveHeartbeat':'world');
    if(!alive.current)break;
    if(s.me.live?.joined)entryWanted.current=false;
    else if(!entering){backRef.current();break;}
    if(generation!==epoch.current){refreshAgain.current=true;continue;}
    joinedRef.current=Boolean(s.me.live?.joined);
    // 伺服器確認身處野外：續期修為加成；否則即停
    if(s.me.live?.joined&&liveRoom(s.me.live.room).wild)markWildPresence(Date.now()+WILD_XP_GRACE_MS);else clearWildPresence();
    useLifeStore.getState().receiveRankTitles(rankTitleProof(s));
    offset.current=s.serverNow-(sent+Date.now())/2;setSnapshot(previous=>!previous||s.revision>=previous.revision?s:previous);setConnected(true);setNetworkError('');
    // 2026-12-20 修正：只用同遊嘅玩家都要收伺服器派嘅玉石（勝場、季末、補發）同江湖快報；之前只有舊江湖頁先入帳
    {const w=s.me.wild,inWild=s.me.live?.joined&&liveRoom(s.me.live.room).wild;rememberWildBag(w&&(inWild||w.elapsed>=WILD_BAG_MS)?Date.now()+Math.max(0,WILD_BAG_MS-w.elapsed):null);}
    if(s.me.live?.joined){rememberWorldHint();useAncestryStore.getState().receiveOnlineJade(`public:${s.me.id}`,s.me.jadeEarnedTotal??0,s.me.paidJadeGrantTotal??0);receiveNews(s);}
    if(s.me.live?.joined){
     // 伺服器話我身處嘅地點換咗（例如離線回安全頻道），此地頻道跟住重讀
     const serverRoom=roomOf(s.me);
     if(hereRoom.current!==serverRoom){hereRoom.current=serverRoom;if(pick.current.tab==='here'){refreshAgain.current=true;continue;}}
     const latest=channelNow();
     const messages=pick.current.tab==='guild'&&pick.current.guild
      ?await organizationRequest<LiveMessages>('messages',{kind:'guild',group:pick.current.guild})
      :view?.chat??(latest?await liveRequest<LiveMessages>('messages',latest):null);
     if(alive.current&&generation===epoch.current)setChat({...messages??EMPTY_CHAT,key:currentKey.current});
    }
   }while(refreshAgain.current&&alive.current);
  }catch(e){if(alive.current){setConnected(false);setNetworkError(e instanceof Error?e.message:'同遊暫時未能連線。');}}
  finally{refreshing.current=false;}
 },[]);
 useEffect(()=>()=>clearWildPresence(),[]);
 useEffect(()=>{alive.current=true;void refresh();const timer=setInterval(()=>setNow(Date.now()+offset.current),1000);
  const reconnect=()=>{if(!document.hidden&&!joinedRef.current)void refresh();};
  window.addEventListener('online',reconnect);document.addEventListener('visibilitychange',reconnect);
  return()=>{alive.current=false;clearInterval(timer);window.removeEventListener('online',reconnect);document.removeEventListener('visibilitychange',reconnect);};},[refresh]);
 useEffect(()=>{
  if(!joined)return;
  let disposed=false,stop=()=>{};
  void watchLiveUpdates(()=>{void refresh();wakeFriends();}).then(clean=>{if(disposed)clean();else stop=clean;}).catch(()=>{});
  const heartbeat=()=>{if(!document.hidden)void refresh(true);};
  const timer=setInterval(heartbeat,5000),visibility=()=>{if(!document.hidden)heartbeat();};
  document.addEventListener('visibilitychange',visibility);window.addEventListener('online',heartbeat);
  return()=>{disposed=true;stop();clearInterval(timer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('online',heartbeat);void liveRequest('leave').catch(()=>{});};
 },[joined,refresh,wakeFriends]);
 useLayoutEffect(()=>{
  epoch.current++;setChat({messages:[],blocked:[]});setQuote(null);setDraft('');setActor(null);
  if(joined)void refresh();
 },[channelKey,joined,refresh]);
 // 季末獎勵：鍛造台按賽季鍵領一次（玉石已由伺服器入帳）
 useEffect(()=>{const lines=useLifeStore.getState().seasonRewardClaim(snapshot?.me.seasonRewards);if(lines.length)setNotice(lines.join(' '));},[snapshot?.me.seasonRewards]);
 // 頻道山賊獎勵：伺服器按 seq 記錄，前端高水位領一次（銀兩、修為）
 useEffect(()=>{const lines=useLifeStore.getState().banditRewardClaim(snapshot?.me.banditRewards);if(lines.length)setNotice(lines.join(' '));},[snapshot?.me.banditRewards]);
 // 浮層提示幾秒後自動收起
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),4200);return()=>clearTimeout(t);},[notice]);
 const run=async(fn:()=>Promise<void>)=>{
  if(busy.current)return;busy.current=true;setPending(true);setError('');setNotice('');
  try{await fn();await refresh();}catch(e){if(alive.current){
   if(e instanceof OnlineApiError&&(!e.status||e.status>=500)){setNetworkError(e.message);setConnected(false);}
   else setError(e instanceof Error?e.message:'暫時未能處理。');
  }}
  finally{busy.current=false;if(alive.current)setPending(false);}
 };
 const peers=snapshot?.peers.filter(p=>p.live?.joined)??[];
 const here=peers.filter(p=>roomOf(p)===myRoom.id);
 const inHall=peers.filter(p=>p.online&&p.id!==me?.id);
 const roster=tavern?inHall:here.filter(p=>p.id!==me?.id);
 const hallCount=inHall.length+Number(joined);
 const hereOnline=here.filter(p=>p.online).length;
 const hereShadow=myRoom.wild?here.length-hereOnline:0;
 const bandit=myRoom.wild?snapshot?.bandit??null:null;
 const strikeWait=bandit?Math.max(0,Math.ceil((bandit.nextStrikeAt-now)/1000)):0;
 const peerOf=(id:string)=>snapshot?.peers.find(p=>p.id===id);
 const protection=me?Math.max(0,Math.ceil((me.protectedUntil-now)/1000)):0;
 // 野外影子（2026-12-20）：離線玩家留喺野外，照樣可以挑戰（用佢保存咗嘅配搭應戰）
 const isTarget=(p:OnlinePeer)=>p.id!==me?.id&&p.live?.red&&liveRoom(p.live.room).wild&&liveRoom(p.live.room).minTier<=myTier&&!p.busy&&p.protectedUntil<=now&&(p.online||WILD_SHADOW);
 const power=peerOf(me?.id??'')?.power??0;
 const distance=(p:OnlinePeer)=>Math.abs((p.power??0)-power);
 const targets=peers.filter(isTarget).sort((a,b)=>distance(a)-distance(b));
 const local=targets.filter(p=>roomOf(p)===myRoom.id);
 const away=targets.filter(p=>roomOf(p)!==myRoom.id);
 const activeFight=snapshot?.liveBattles?.find(b=>(b.attacker===me?.id||b.defender===me?.id)&&b.endsAt>now);
 const wild=me?.wild,elapsed=wild?.elapsed??0,bagFull=wildBagFull(wild),nextLuck=WILD.steps.find(([min])=>min*60000>elapsed);
 const countdown=new Date(protection*1000).toISOString().slice(11,19);
 const canFight=(p:OnlinePeer)=>me?.live?.red&&!(me.wildShield&&me.wildShield>now)&&p.live?.red&&myRoom.wild&&roomOf(p)===myRoom.id&&p.id!==me?.id&&!me?.busy&&!p.busy&&(p.online||WILD_SHADOW)&&p.protectedUntil<=now;
 const rate=ONLINE_TEST.onlineSilverPerMinute*(myRoom.wild?WILD_SILVER_MUL:1);
 const season=me?.season,seasonTier=seasonTierIndex(season?.points??0),nextTier=SEASON_TIERS[seasonTier+1];
 const enemies=(me?.enemies??[]).filter(e=>!e.used&&e.until>now);
 const closeWatch=()=>{setWatch(null);void refresh();};
 const nameById=(id:string)=>peerOf(id)?.name??'俠客';
 // 傳聞：此地正在進行嘅交鋒
 const fights=(snapshot?.liveBattles??[]).filter(b=>[b.attacker,b.defender].some(id=>roomOf(peerOf(id))===myRoom.id||id===me?.id));
 /** 結交掣：名帖同名冊共用；已是好友就唔顯示。 */
 const askFriend=(p:OnlinePeer)=>friends&&!hasFriend('friends',p.id)&&<button type="button" className="online-frame" disabled={pending||hasFriend('outgoing',p.id)||chat.blocked.includes(p.id)} onClick={()=>friendDo('friendAsk',{target:p.id},friend=>friend?'已與'+p.name+'結為好友。':'已向'+p.name+'提出結交。')}>{hasFriend('incoming',p.id)?'答應結交':hasFriend('outgoing',p.id)?'等候答覆':'結為好友'}</button>;
 const openPm=(id:string)=>{setPm(id);setTab('pm');setActor(null);setPeersOpen(false);focusInput();};
 // 幫會分頁（2026-12-20）：讀一次幫會名冊，有幫先開

 useEffect(()=>{let live=true;void organizationRequest<GuildSnapshot>('overview').then(v=>{if(live&&v.guild)setGuild({id:v.guild.id,name:v.guild.name,notice:v.guild.notice});}).catch(()=>{});return()=>{live=false;};},[]);
 const tabs:{id:Tab;label:string;disabled?:boolean}[]=[{id:'here',label:tavern?'酒樓':'此地'},{id:'world',label:'江湖'},{id:'sect',label:'門派',disabled:!mySect},{id:'guild',label:'幫會',disabled:!guild},{id:'pm',label:'私訊'}];

 const group=tab==='guild'&&guild?{kind:'guild',group:guild.id}:null;
 const writable=!!(channel||group);
 const news=snapshot?.news??[];
 const events:Extract<ChatLine,{kind:'event'}>[]=[];
 if(tab==='here'||tab==='world'){
  for(const n of (tavern?news.slice(-4,-1).filter((n,i,list)=>n.text!==news.at(-1)?.text&&!list.slice(i+1).some(next=>next.text===n.text)):news))events.push({kind:'event',key:'n'+n.seq,at:n.at,seal:{duel:'戰',revenge:'仇',bandit:'剿',season:'晉',huashan:'劍'}[n.kind],text:n.text});
  for(const b of tab==='here'?fights:snapshot?.liveBattles??[])if(b.id!==activeFight?.id)events.push({kind:'event',key:b.id,at:b.startedAt,seal:'戰',text:b.names.join(' 對陣 ')+' · 觀戰',watch:b.id});
 }
 const rows=conversation(chat.messages,events);
 const {badge,privateCount}=useLiveUnread(options,chat.messages);
 const {log,scroll,follow,unread}=useLiveScroll(joined?channelKey:'',chat.messages,events.at(-1)?.key??'',inputRef);
 function focusInput(){requestAnimationFrame(()=>inputRef.current?.focus({preventScroll:true}));}
 function jump(seq:number){
  const el=log.current?.querySelector<HTMLElement>(`[data-seq="${seq}"]`);
  if(!el||!log.current){setNotice('原句已不在本頁。');return;}
  log.current.scrollTop+=el.getBoundingClientRect().top-log.current.getBoundingClientRect().top-36;
  el.classList.add('is-found');window.setTimeout(()=>el.classList.remove('is-found'),1600);
 }
 const prefix=quote?quotePrefix(quote):'';
 function mention(who:string){
  const value=draft.replace(/@$/,'')+'@'+who+' ';
  if(value.length+prefix.length<=300)setDraft(value);else setNotice('字數太多。');
  focusInput();
 }
 function send(text:string,typed=false){
  if(!text.trim()||!writable||!connected)return;
  const body=prefix+text,generation=epoch.current;
  if(channel?.room==='sihai'&&/^【四海樓】(大宴群俠|飲酒#\d+)$/.test(body.trim())){setNotice('請用酒席按鈕。');return;}
  if(body.length>300){setNotice('連同引文字數太多。');return;}
  void run(async()=>{
   if(group)await organizationRequest('send',{...group,body});else await liveCommand('send',{body,...channel});
   if(generation!==epoch.current)return;
   setQuote(null);if(typed)setDraft(last=>last===text?'':last);follow();
  });
 }
 function block(target:string,blocked:boolean){
  void run(async()=>{
   if(group)await organizationRequest('block',{...group,target,blocked});else await liveRequest('block',{target,blocked});
   setActor(null);setNotice(blocked?'已屏蔽對話。':'已解除屏蔽。');
  });
 }
 /** 好友指令：成功後重讀名冊，提示寫明結果 */
 function friendDo(action:'friendAsk'|'friendAnswer'|'friendRemove',data:{target:string;accept?:boolean},done:(friend:boolean)=>string){
  void run(async()=>{const r=await liveRequest<{friend:boolean}>(action,data);await loadFriends();setActor(null);setUnfriend(null);setNotice(done(r.friend));});
 }
 const blockedList=!!chat.blocked.length&&<InkPopupDetails title="已屏蔽對話" label={<>已屏蔽對話 · {chat.blocked.length} 人</>}>{chat.blocked.map(id=><button key={id} className="online-frame" disabled={pending} onClick={()=>block(id,false)}>解除屏蔽 · {chat.blockedNames?.[id]??nameById(id)}</button>)}</InkPopupDetails>;
 const seated=useRef('');
 useEffect(()=>{
  if(!me||!joined||(loaded.key!==channelKey&&writable))return;
  const key=me.id+':'+myRoom.id+':'+seatVersion;
  if(seated.current===key)return;
  seated.current=key;
  setSeats(chooseSeats(here,local,tab==='here'?[...chat.messages].reverse().map(m=>m.sender):[],me.id));
 },[me,joined,loaded.key,channelKey,myRoom.id,seatVersion,writable]);
 const spectate=()=>{if(activeFight)void run(async()=>setWatch(await liveRequest<LiveWatch>('watch',{id:activeFight.id})));};
 function go(room:string){
  void run(async()=>{const done=await liveCommand<{room:string}>('room',{room});
   hereRoom.current=done.room;setMode('江湖');setRooms(false);setTravel(null);setSheet(null);setTab('here');setChat(prev=>({messages:[],blocked:prev.blocked}));
  });
 }
 function opponent(p:OnlinePeer){
  return <button key={p.id} className="live-room-row" disabled={pending||!!me?.busy||Boolean(me?.wildShield&&me.wildShield>now&&roomOf(p)===myRoom.id)} onClick={()=>{
   setSheet(null);
   if(roomOf(p)!==myRoom.id)setTravel(p);
   else if(!me?.live?.red)setSheet('red');
   else setConfirm(p);
  }}><strong>{p.name} · {p.online?'在線':'影子'}</strong>
   <small>{liveRoom(p.live?.room).name}　戰力 {p.power?.toLocaleString()??'—'}</small>
   <em>{roomOf(p)!==myRoom.id?'前往':me?.live?.red?'挑戰':'先開紅'}</em></button>;
 }
 const choices=(tavern&&tab==='here'?inHall:here).filter(p=>p.online&&p.id!==me?.id);
 const openActor=(message:LiveMessage,menu=false)=>setActor({message,menu,peer:peerOf(message.sender)??{id:message.sender,name:message.name,online:false,rank:0,busy:null,protectedUntil:0}});

 return <section className="ink-panel ink-online ink-live" aria-label="同遊江湖">
  {tavern?<header className="live-heading hall-head">
   <button className="live-back" onClick={onBack} aria-label={backLabel}>‹</button>
   <h2>四海樓</h2>
   {joined&&<><button className="hall-count" onClick={()=>setPeersOpen(true)}>同場 {hallCount} 人</button>
    <button className="hall-red" disabled={pending||!connected||legacy} onClick={()=>setPanel('treat')}>請客</button>
    <button className="live-more" aria-label={'同遊活動'+(friendNews?'，'+friendNews:'')} onClick={()=>setPanel('activities')}>⋯{!!friendNews&&<sup>{(friends?.incoming.length??0)+giftWaiting}</sup>}</button></>}
  </header>:<header className="live-heading ridge-head">
   <button className="live-back" onClick={onBack} aria-label={backLabel}>‹</button>
   <div><h2>同遊江湖</h2>
    {joined&&<div><button aria-label={'換頻道 · '+myRoom.name} disabled={pending||!!me?.busy||legacy} onClick={()=>setRooms(true)}>{myRoom.name} ▾</button>
    <button aria-label={'畫面模式 · 野外實景'} onClick={()=>setSheet('mode')}>野外實景 ▾</button></div>}</div>
   {joined&&<><button onClick={()=>setSheet('targets')}>對手 <b>{targets.length}</b></button>
    <button className="ridge-red" disabled={!connected||pending||!!me?.busy} onClick={()=>setSheet('red')}>{me?.live?.red?'開紅中':'開紅'}</button>
    <button className="live-more" aria-label={'同遊活動'+(friendNews?'，'+friendNews:'')} onClick={()=>setPanel('activities')}>⋯{!!friendNews&&<sup>{(friends?.incoming.length??0)+giftWaiting}</sup>}</button></>}
  </header>}
  {(error||networkError)&&<div role="alert" className="live-toast is-alert">{error||networkError} <button onClick={()=>{setError('');void refresh();}}>重試</button><button onClick={()=>{setError('');setNetworkError('');}}>收起</button></div>}
  {notice&&!friendsOpen&&<div role="status" className="live-toast">{notice}</div>}
  {!joined?<div className="live-intro" role="status">正在走入同遊江湖……</div>:<>
   {mode==='江湖'&&<div className="ridge-wrap">
    {!!protection&&!activeFight&&<small className="ridge-protection">戰敗保護　{countdown}</small>}
    <LiveRidge art={'ai/banners/banner-'+banners[myRoom.id]+'.webp'} seats={seatIds.map(id=>here.find(p=>p.id===id))} reduced={reduced} fight={activeFight} watch={spectate} offset={offset.current} battle={snapshot?.battles.find(b=>b.id===activeFight?.id)}
     inspect={p=>{if(p.id===me?.id)setPeersOpen(true);else setActor({peer:p,message:{id:'',seq:0,sender:p.id,name:p.name,body:'',created_at:'',recipient:null}});}}/>
   </div>}
   {tavern&&!!(activeFight||protection||myRoom.wild)&&<button className="ridge-status" onClick={activeFight?spectate:()=>setPeersOpen(true)}>{activeFight?activeFight.names.join(' 對 ')+'　觀戰 ›':protection?'戰敗保護 '+countdown+(myRoom.wild?' · 氣運繼續累積':' · 安全區'):myRoom.name+(me?.live?.red?' · 開紅中':'')+' · '+hereOnline+' 人在線 · '+hereShadow+' 道影子'}</button>}
   {(!tavern||myRoom.wild||bagFull)&&<button className={`ridge-income${bagFull?' is-full':''}`} onClick={()=>setSheet('income')}>{bagFull?<span><b>行囊已滿</b> · 領取後繼續累積</span>:<><span>氣運 <b>×{luckAt(elapsed)}</b></span>│<span>銀兩 <b>{(wild?.silver??0).toLocaleString()}</b></span>│<span>修為 <b>{(wild?.xp??0).toLocaleString()}</b></span></>}›</button>}
   <div className="live-tabs" role="tablist" aria-label="聊天頻道">{tabs.map(t=>{
    const mark=t.id===tab&&unread?{count:unread,ping:chat.messages.slice(-unread).some(m=>mentioned(m.body,options.name))}:badge(t.id);
    return <button key={t.id} role="tab" aria-selected={tab===t.id} disabled={t.disabled} onClick={()=>{if(t.id==='pm'&&tab==='pm')setPm('');setTab(t.id);}}>{t.label}
     {!!mark?.count&&<sup>{mark.ping?'@':''}{mark.count>99?'99+':mark.count}</sup>}</button>;
   })}</div>
   {tavern&&<button className="hall-news" onClick={()=>setPanel('news')}><b>風聞</b><span>{news.at(-1)?.text||'酒香初起，江湖快報尚未送到。'}</span>›</button>}
   <div className="live-log-wrap">
    <div ref={log} onScroll={scroll} className="live-chat" role="log" aria-label="對話紀錄" aria-relevant="additions">
     {tab==='here'&&(!tavern||legacy)&&<div className="live-sys"><i>入</i>{legacy?'頻道尚待更新，暫用江湖公頻。':'你已抵達'+myRoom.name+'，掛機練功中。'}</div>}
     {group&&<button className="live-sys" onClick={()=>setPanel('guild')}><i>令</i>{guild?.name} · {guild?.notice||'幫主公告'}</button>}
     {tab==='pm'&&(pm?<button className="live-sys" onClick={()=>setPm('')}>與{nameById(pm)}傳書 · 更換收信人</button>:<div className="live-pm-pick">{snapshot?.peers.filter(p=>p.id!==me!.id).sort((a,b)=>Number(hasFriend('friends',b.id))-Number(hasFriend('friends',a.id))).map(p=><button key={p.id} className="online-frame" onClick={()=>openPm(p.id)}>{p.name}{privateCount(p.id)?' · '+privateCount(p.id)+' 封':''}</button>)}{!options.peers.length&&'暫無其他俠客入席。'}</div>)}
     {rows.map(row=>{
      if(row.kind==='event')return <button className="live-sys" key={row.key} onClick={()=>row.watch?void run(async()=>{const value=await liveRequest<LiveWatch>('watch',{id:row.watch});setWatch(value);}):setPanel('news')}><i>{row.seal}</i>{row.text}</button>;
      const m=row.messages[0],self=m.sender===me!.id,p=peerOf(m.sender);
      return <article key={m.id} className={'live-msg'+(self?' is-self':'')}>
       <div className="live-msg-body">
        <header>{(!self||m.feast)&&<><button aria-label={m.name+'的名帖'} onClick={()=>openActor(m,!!m.feast)}>{m.name}</button>
         {(p||self)&&<span className={/天下第一|四絕/.test(p?.titles?.[0]??'')?'legend':p?.titles?.length?'jade':''}>{p?.titles?.[0]||tierName(self?myTier:p?.tier)}</span>}</>}
         <time dateTime={m.created_at}>{clock(Date.parse(m.created_at))}</time></header>
        {row.messages.map(line=>line.feast&&tavern&&tab==='here'?
         <WineBanner key={line.id} line={line} feast={line.feast} now={now} self={self} disabled={pending||!connected}
          drink={()=>void run(async()=>{await liveCommand('send',{room:'sihai',body:'【四海樓】飲酒#'+line.seq});setNotice('飲過一杯，謝過'+line.name+'！');})}/>:
         <LiveBubble key={line.id} message={line} name={options.name} jump={jump} open={()=>openActor(line,true)}/>)}
       </div>
      </article>;
     })}
     {writable&&!chat.messages.length&&<div className="live-chat-empty">{tab==='pm'?'尚無往來書信。':'茶香正暖，向同道打個招呼。'}</div>}
    </div>
    {!!unread&&<button className="live-new" onClick={follow}>有 {unread} 則新訊息 ↓</button>}
   </div>
   <form className="live-compose" onSubmit={e=>{e.preventDefault();send(draft,true);}}>
    <div className="live-float">
     {quote&&<button type="button" onClick={()=>setQuote(null)}>取消回覆 · {quote.name}：{splitQuote(quote.body).text}</button>}
     {draft.endsWith('@')&&<div>{choices.map(p=><button type="button" key={p.id} onMouseDown={e=>e.preventDefault()} onClick={()=>mention(p.name)}>{p.name}</button>)}<button type="button" onClick={()=>setDraft(draft.slice(0,-1))}>{choices.length?'取消':'此地暫無其他人在線 · 收起'}</button></div>}
    </div>
    <button type="button" aria-haspopup="dialog" disabled={pending||!connected||!writable} onClick={()=>setQuickOpen('actions')} aria-label="表情及快語">＋</button>
    <textarea ref={inputRef} id="live-message" aria-label="發言" maxLength={300-prefix.length} rows={1} value={draft} onFocus={follow} onChange={e=>setDraft(e.target.value)} placeholder={!writable?'先選一位俠客':tab==='pm'?'傳書給'+nameById(pm)+'……':'寫下你想說的話…'} disabled={!writable}/>
    <button type="button" aria-label="快語" disabled={pending||!connected||!writable} onClick={()=>setQuickOpen('quick')}>☺︎</button>
    <button type="submit" onMouseDown={e=>e.preventDefault()} disabled={pending||!draft.trim()||!connected||!writable}>{tab==='pm'?'傳書':'傳話'}</button>
   </form>
  </>}
  {sheet&&<InkPersonSheet className={sheet==='mode'?'chat-sheet live-mode-sheet':'chat-sheet'} title={{mode:'畫面模式',targets:'尋找對手',red:me?.live?.red?'收紅':'開紅',income:'野外所得',claim:'領取所得'}[sheet]} onClose={()=>setSheet(null)}>
   {sheet==='mode'&&<div className="live-quick">{liveModes.map(m=><button key={m} aria-pressed={mode===m} className={'online-frame'+(mode===m?' is-hot':'')} onClick={()=>{setMode(m);setSheet(null);}}>{m==='純聊天'?'四海樓':'野外實景'}</button>)}</div>}
   {sheet==='targets'&&<div className="live-room-scroll">
    <h3>此地 · {local.length}</h3>
    {!!me?.wildShield&&me.wildShield>now&&<p>戰敗保護 {countdown} · 保護結束後可再交手</p>}{local.map(opponent)}
    {!local.length&&<p>此處暫無可挑戰的對手。</p>}
    {!!away.length&&<details open={!local.length}><summary>其他地點 · {away.length}</summary>{away.map(opponent)}</details>}
    {!targets.length&&<p>雙方在同一野外地點開紅後，方可交手。可先到山道等候。</p>}
    <button className="online-frame" onClick={()=>void run(async()=>{await refresh();shuffle(x=>x+1);setSheet(null);})}>刷新名冊</button>
   </div>}
   {sheet==='red'&&<div className="live-room-scroll">
    <p>{me?.live?.red?'收紅後停止接受野外挑戰，保留氣運及未領所得。':'雙方開紅才可交手。離線後影子留守，照樣累積收益。'}</p>
    <p>野外所得 ×{WILD.normal}，開紅 ×{WILD.red}，再按氣運加成。戰敗扣未領銀兩、修為與玉石各一成，勝方取一半。同一對手每日只可掠奪一次，戰敗保護兩小時。</p>
    {myRoom.wild?<button className="online-frame is-hot" disabled={pending||!!me?.busy} onClick={()=>void run(async()=>{await liveCommand('red',{enabled:!me?.live?.red});setSheet(null);})}>{me?.live?.red?'確認收紅':'確認開紅'}</button>:<button className="online-frame is-hot" onClick={()=>{setSheet(null);setRooms(true);}}>先前往野外</button>}
   </div>}
   {sheet==='income'&&<div className="live-room-scroll">
    <h3>氣運 ×{luckAt(elapsed)}　{myRoom.wild?'所得 ×'+(me?.live?.red?WILD.red:WILD.normal):'安全區 · 暫停累積'}</h3>
    <p>{nextLuck?'再留野外 '+Math.ceil(nextLuck[0]-elapsed/60000)+' 分鐘，新增收益享氣運 ×'+nextLuck[1]:'氣運已滿'}。</p>
    <p>銀兩 {wild?.silver??0}　修為 {wild?.xp??0}　玉石 {wild?.jade??0}</p>
    <p>寶物 · 玉石每累積 {WILD.minutesPerJade} 分鐘基礎收益得一枚，開紅與氣運可加快累積。</p>
    {wild&&wild.offline>=WILD.hoursOffline*3600000&&<p>離線收益已滿，重返野外後繼續累積。</p>}
    <p>行囊 {Math.min(WILD.bagHours,Math.floor(elapsed/3600000))} 時{bagFull?' · 已滿，領取後先再累積':''}</p>
    <p>開紅戰敗損失未領收益一成，入袋財物、裝備及翡翠不受影響。擊敗境界低你兩重或以上的人，搶不到財物，並記「恃強凌弱」一日。</p>
    {!!protection&&<p>戰敗保護 {countdown}</p>}
    <button className="online-frame is-hot" disabled={pending||!!me?.busy||!wild||!(wild.silver||wild.xp||wild.jade)} onClick={()=>setSheet('claim')}>領取所得</button>
    {!myRoom.wild&&<button className="online-frame" onClick={()=>{setSheet(null);setRooms(true);}}>前往野外</button>}
   </div>}
   {sheet==='claim'&&<><p>領取後，氣運將由 ×1 重新累積。</p><div className="live-quick"><button className="online-frame" onClick={()=>setSheet(null)}>繼續累積</button><button className="online-frame is-hot" disabled={pending} onClick={()=>void run(async()=>{const r=await liveCommand<{jade:number}>('wildClaim',{});setSheet(null);setNotice('已領取 · 玉石＋'+r.jade);})}>確認領取</button></div></>}
  </InkPersonSheet>}
  {travel&&<InkModal className="ink-modal ink-live-confirm" aria-label="前往野外" onDismiss={()=>setTravel(null)}><div className="ink-modal-card"><h3>前往{liveRoom(travel.live?.room).name}？</h3><p>到埗後再選對手，不會自動交戰。</p><button className="ink-btn ink-btn--primary" disabled={pending} onClick={()=>go(roomOf(travel))}>確認前往</button><button className="ink-btn" onClick={()=>setTravel(null)}>取消</button></div></InkModal>}
  {panel==='treat'&&<InkPersonSheet className="chat-sheet" title="大宴群俠" onClose={()=>setPanel(null)}>
   <p>免費請四海樓同道飲酒。每席十杯，每人限飲一次。十分鐘後散席，可再請客。</p>
   <p>不扣銀兩，飲酒亦無屬性加成。</p>
   <button className="online-frame is-hot" disabled={pending||!connected} onClick={()=>void run(async()=>{
    await liveCommand('send',{room:'sihai',body:FEAST});setPanel(null);
    if(tab==='here')follow();else setNotice('酒席已擺好，請到酒樓頻道查看。');
   })}>確認請客</button>
  </InkPersonSheet>}
  {panel==='activities'&&<InkPersonSheet className="chat-sheet" title="同遊活動" onClose={()=>setPanel(null)}>
   <div className="live-quick">
    {tavern&&<>
     <button className="online-frame" onClick={()=>{setPanel(null);setSheet('mode');}}>野外實景</button>
     <button className="online-frame" disabled={pending||!!me?.busy||legacy} onClick={()=>{setPanel(null);setRooms(true);}}>前往 · {myRoom.name}</button>
     <button className="online-frame" onClick={()=>{setPanel(null);setSheet('targets');}}>對手 {targets.length}</button>
     <button className="online-frame" disabled={!connected||pending||!!me?.busy} onClick={()=>{setPanel(null);setSheet('red');}}>{me?.live?.red?'開紅中':'開紅'}</button>
     <button className="online-frame" onClick={()=>{setPanel(null);setSheet('income');}}>野外收益</button>
    </>}
    <button className="online-frame" onClick={()=>{setPanel(null);setPeersOpen(true);}}>同場 {tavern?hallCount:hereOnline} 人</button>
    {friends&&<button className="online-frame" onClick={()=>{setPanel(null);void loadFriends();setFriendsOpen(true);}}>好友 {friends.friends.length}{friendNews&&' · '+friendNews}</button>}
    <button className="online-frame" onClick={()=>{setPanel(null);setSeasonOpen(true);}}>{SEASON_TIERS[seasonTier]!.name} · {season?.points??0} 分</button>
    <button className="online-frame" onClick={()=>{setPanel(null);setEnemiesOpen(true);}}>仇敵 {enemies.length}</button>
    {bandit&&<button className="online-frame" onClick={()=>setPanel('bandit')}>{bandit.name}</button>}
   </div>
   {onActivities&&<div className="live-quick">{([['guild','江湖幫會'],...(SECT_WAR_OPEN?[['sectWar','門派會武'] as const]:[]),['opponents','隨機對戰'],['history','江湖戰報'],['income','修行所得'],['board','江湖榜'],['rules','對戰規則']] as const).map(([id,label])=><button className="online-frame" key={id} onClick={()=>{setPanel(null);onActivities(id);}}>{label}</button>)}</div>}
  </InkPersonSheet>}
  {panel==='news'&&<InkPersonSheet className="chat-sheet" title="江湖快報" onClose={()=>setPanel(null)}><div className="live-room-scroll">{!news.length&&<p>暫無新消息。</p>}{[...news].reverse().map(n=><p key={n.seq}>{clock(n.at)} · {n.text}</p>)}</div></InkPersonSheet>}
  {panel==='guild'&&<InkPersonSheet className="chat-sheet" title="幫主公告" onClose={()=>setPanel(null)}><p>{guild?.notice||'暫無公告。'}</p>{blockedList}</InkPersonSheet>}
  {panel==='bandit'&&bandit&&<InkPersonSheet className="chat-sheet" title={bandit.name} onClose={()=>setPanel(null)}>
   <section className="live-bandit" aria-label="頻道山賊">
    <div>{bandit.name}<InkBrushBar pct={bandit.hp/Math.max(1,bandit.maxHp)*100} tone="cinnabar"/><small>{bandit.defeated?clock(bandit.nextSpawnAt)+' 再現':bandit.hp.toLocaleString()}</small></div>
    <button className="online-frame is-hot" disabled={pending||bandit.defeated||strikeWait>0||Boolean(me!.busy)}
      onClick={()=>void run(async()=>{const r=await liveCommand<{damage:number;defeated:boolean}>('bandit',{});setNotice(r.defeated?`你補上最後一擊（${r.damage}），${bandit.name}落荒而逃！獎勵按傷害分派。`:`你出手造成 ${r.damage} 傷害。`);})}>
      {bandit.defeated?'已擊退':strikeWait>0?`調息 ${strikeWait} 秒`:'出手'}</button>
   </section>
   <p>{bandit.defeated?`已被擊退 · ${clock(bandit.nextSpawnAt)} 再現`:`${bandit.fighters} 人圍剿 · ${clock(bandit.nextSpawnAt)} 前未倒便逃走`}</p>
   <p>氣血 {bandit.hp}／{bandit.maxHp} · 你造成 {bandit.myDamage}{bandit.top.length?' · 首位 '+bandit.top[0]!.name:''}</p>
  </InkPersonSheet>}
  {quickOpen&&<InkPersonSheet className="chat-sheet" title="江湖傳情" onClose={()=>setQuickOpen(null)}>
   <div className="live-tabs"><button aria-selected={quickOpen==='actions'} onClick={()=>setQuickOpen('actions')}>表情</button><button aria-selected={quickOpen==='quick'} onClick={()=>setQuickOpen('quick')}>快語</button></div>
   <div className="live-quick">{(quickOpen==='actions'?actions:QUICK_LINES).map(line=><button key={line} className="online-frame" disabled={pending||!writable} onClick={()=>{setQuickOpen(null);send(line);}}>{line}</button>)}</div>
  </InkPersonSheet>}
  {rooms&&me&&<InkPersonSheet className="chat-sheet" title="換頻道" onClose={()=>setRooms(false)}>
   <p className="live-room-note">在野外開紅後，離線影子仍可被挑戰。返回安全區會收紅。</p>
   <div className="live-room-scroll">
   <div className="ridge-map">{LIVE_ROOMS.map((r,i)=><button key={r.id} className={r.wild?'wild':''} style={{left:[22,29,25,70,74,71][i]+'%',top:[78,49,18,66,38,12][i]+'%'}} disabled={pending||myRoom.id===r.id||myTier<r.minTier} onClick={()=>go(r.id)}>{r.name} · {peers.filter(p=>roomOf(p)===r.id&&p.online).length}</button>)}</div>
   {[false,true].map(wild=><section key={String(wild)} className="live-room-group"><h3>{wild?'野外（可開紅）':'安全'}</h3>
    {LIVE_ROOMS.filter(r=>r.wild===wild).map(r=>{const count=peers.filter(p=>roomOf(p)===r.id&&p.online).length,locked=myTier<r.minTier,current=r.id===myRoom.id;
     return <button key={r.id} type="button" className={`live-room-row${current?' is-current':''}`} disabled={pending||current||locked}
      onClick={()=>go(r.id)}>
      <strong>{r.name}<span className={`live-tag${r.wild?' is-wild':''}`}>{r.wild?'野外':'安全'}</span></strong>
      <small>{count} 人在線{r.wild?' · 野外 ×'+WILD.normal+'／開紅 ×'+WILD.red:' · 安全修行'}{r.id===LIVE_SAFE_ROOM?' · 新入同遊由此開始':''}</small>
      <em>{current?'此處':locked?`${tierName(r.minTier)}解鎖`:'前往'}</em>
     </button>;})}
   </section>)}</div>
  </InkPersonSheet>}
  {peersOpen&&me&&<InkPersonSheet className="chat-sheet" title={`${tavern?'四海樓':myRoom.name} · ${tavern?hallCount:hereOnline} 人`} onClose={()=>setPeersOpen(false)}>
   <p className="live-room-note">{me.character.name} · 第 {me.rank} 名{protection?' · 戰敗保護 '+countdown:me.busy?' · 交手中':''} · 原有修行每分鐘銀兩 +{rate}</p>
   {blockedList}
   <div className="live-peer-list">{roster.map(p=><article key={p.id} className="live-peer"><AppearanceBadge character={p} size={44} seasonTier={p.seasonTier}/><div><strong>{sectMark(p.sectId)&&<i className="live-sect">{sectMark(p.sectId)}</i>}{p.name}</strong><InkOnlineTitles titles={p.titles}/><small>{tierName(p.tier)}{p.power!==undefined?` · 戰力 ${p.power.toLocaleString('zh-Hant')}`:''} · 第 {p.rank} 名 · {p.online?'在線':myRoom.wild?'離線 · 影子':'離線'}{p.protectedUntil>now?` · 保護 ${Math.ceil((p.protectedUntil-now)/1000)} 秒`:p.busy?' · 交手中':''}</small></div>
    <div className="live-peer-actions"><button type="button" className="online-frame" onClick={()=>openPm(p.id)}>私訊</button>{askFriend(p)}{myRoom.wild&&roomOf(p)===myRoom.id&&<button type="button" className="online-frame is-hot" disabled={pending||!canFight(p)} onClick={()=>setConfirm(p)}>挑戰</button>}</div></article>)}
    {!roster.length&&<p className="live-chat-empty">此地暫無其他俠客。</p>}</div>
  </InkPersonSheet>}
  {actor&&me&&<InkPersonSheet className="chat-sheet" title={actor.menu?'對話 · '+actor.peer.name:actor.peer.name} onClose={()=>setActor(null)}>
   <InkOnlineTitles titles={actor.peer.titles}/>
   <div className="live-card">
    <AppearanceBadge character={actor.peer} size={64} seasonTier={actor.peer.seasonTier}/>
    <dl>
     <div><dt>境界</dt><dd>{tierName(actor.peer.tier)}</dd></div>
     <div><dt>段位</dt><dd>{SEASON_TIERS[actor.peer.seasonTier??0]!.name}</dd></div>
     <div><dt>戰力</dt><dd>{actor.peer.power!==undefined?actor.peer.power.toLocaleString('zh-Hant'):'—'}</dd></div>
     <div><dt>門派</dt><dd>{actor.peer.sectId?getSectContent(actor.peer.sectId)?.name??'—':'無門無派'}</dd></div>
     <div><dt>名次</dt><dd>第 {actor.peer.rank} 名</dd></div>
     <div><dt>身處</dt><dd>{liveRoom(actor.peer.live?.room).name}{liveRoom(actor.peer.live?.room).wild?'（野外）':''} · {actor.peer.online?'在線':'離線'}</dd></div>
    </dl>
   </div>
   <div className="live-actor-acts">
    {actor.message.id&&<button className="online-frame" onClick={()=>{setQuote(actor.message);setActor(null);focusInput();}}>回覆</button>}
    {actor.peer.id!==me.id&&<>
     <button className="online-frame" onClick={()=>{mention(actor.peer.name);setActor(null);}}>@ 提及</button>
     <button className="online-frame" onClick={()=>openPm(actor.peer.id)}>私訊</button>
     {askFriend(actor.peer)}
     <button className="online-frame is-hot" disabled={pending||!canFight(actor.peer)} onClick={()=>{setConfirm(actor.peer);setActor(null);}}>挑戰</button>
     <button className="online-frame" disabled={pending} onClick={()=>block(actor.peer.id,!chat.blocked.includes(actor.peer.id))}>{chat.blocked.includes(actor.peer.id)?'解除屏蔽':'屏蔽對話'}</button>
     {actor.message.id&&<button className="online-frame" disabled={pending} onClick={()=>void run(async()=>{
      const data={messageId:actor.message.id,reason:'不當內容'};
      if(group)await organizationRequest('reportMessage',{...group,...data});else await liveCommand('report',data);
      setActor(null);setNotice('舉報已收妥。');
     })}>舉報訊息</button>}
    </>}
   </div>
   {!myRoom.wild&&actor.peer.id!==me.id&&<p className="live-room-note">同在野外方可切磋。</p>}
   {myRoom.wild&&!canFight(actor.peer)&&<p className="live-room-note">{roomOf(actor.peer)!==myRoom.id?'對方不在此地。':actor.peer.protectedUntil>now?'對方正受戰敗保護。':actor.peer.busy||me.busy?'其中一方仍在交手。':!me.live?.red?'先在右上角開紅。':!actor.peer.live?.red?'對方尚未開紅。':protection?'戰敗保護 '+countdown:''}</p>}
  </InkPersonSheet>}
  {friendsOpen&&friends&&<LiveFriendsSheet friends={friends} peerOf={peerOf} power={power} pending={pending} letters={privateCount} note={error||notice} onClose={()=>setFriendsOpen(false)}
   onGift={f=>void run(async()=>{await friendGift('giftSend',{target:f.id});setNotice(`已送 ${FRIEND_GIFT_ENERGY} 礦洞精力給${f.name}。`);})}
   onClaim={()=>void run(async()=>{const n=await friendGift('giftClaim');setNotice(n?`礦洞精力＋${n}`:'今日的禮已收下。');})}
   onPm={id=>{setFriendsOpen(false);openPm(id);}} onAnswer={(id,accept)=>friendDo('friendAnswer',{target:id,accept},friend=>friend?'已結為好友。':'已婉拒。')}
   onRemove={f=>hasFriend('friends',f.id)?setUnfriend(f):friendDo('friendRemove',{target:f.id},()=>'已撤回申請。')}/>}
  {unfriend&&<InkModal className="ink-modal ink-live-confirm" aria-label="解除好友" onDismiss={()=>setUnfriend(null)}><div className="ink-modal-card"><h3>與{unfriend.name}解除好友？</h3><p>往來書信會保留。</p><button className="ink-btn ink-btn--primary" disabled={pending} onClick={()=>friendDo('friendRemove',{target:unfriend.id},()=>'已解除好友。')}>確認解除</button><button className="ink-btn" onClick={()=>setUnfriend(null)}>取消</button></div></InkModal>}
  {seasonOpen&&me&&<InkPersonSheet className="chat-sheet" title="賽季段位" onClose={()=>setSeasonOpen(false)}>
   <div ref={summitRef} className="season-ascent">
    <span className="season-haze is-far" aria-hidden="true"><span className="season-mist" /></span>
    <span className="season-haze is-near" aria-hidden="true"><span className="season-mist" /></span>
    <div className="season-standing">
     <strong>{SEASON_TIERS[seasonTier]!.name}</strong>
     <span>{season?.points??0} 分</span>
     <small>{nextTier?nextTier.name+' 尚差 '+(nextTier.min-(season?.points??0))+' 分':'已達最高段位'}</small>
    </div>
   </div>
   <p className="live-room-note">本季 {seasonKey(now)} · 尚餘 {seasonDaysLeft(now)} 日</p>
   <div className="live-room-scroll">
   {snapshot?.seasonBoard&&<section className="live-season-board"><h3>本季排行{snapshot.seasonBoard.myRank?` · 你排第 ${snapshot.seasonBoard.myRank} 名`:' · 你尚未上榜'}</h3>
    {snapshot.seasonBoard.top.length?<ol>{snapshot.seasonBoard.top.map((t,i)=><li key={t.id} className={t.id===me.id?'is-me':''}><span>{i+1}</span><b>{t.name}</b><small>{SEASON_TIERS[seasonTierIndex(t.points)]!.name}</small><em>{t.points}</em></li>)}</ol>:<p className="live-chat-empty">本季尚未有人得分。</p>}
   </section>}
   <ol className="live-season-ladder">{[...SEASON_TIERS].map((t,i)=>({t,i})).reverse().map(({t,i})=><li key={t.name} className={i===seasonTier?'is-current':i<=(season?.best??0)?'is-reached':''}>
    <strong>{t.name}</strong><small>{t.min} 分起</small><em>玉石 {t.jade}{t.table?` ＋ ${FORGE_RARITY_NAME[t.table as GearRarity]}鍛造台`:''}</em></li>)}</ol>
   <p className="live-room-note">同遊野外交手、隨機對戰及復仇均計分：勝者加分、敗者扣分，擊敗段位較高的對手得分更多；復仇得勝 ×{SEASON_REVENGE_MUL}。每月換季，按本季最高段位派獎（玉石即時入帳，鍛造台於下次進入同遊時領取），新季降 {SEASON_DROP_TIERS} 段重新爭奪。</p></div>
  </InkPersonSheet>}
  {enemiesOpen&&me&&<InkPersonSheet className="chat-sheet" title="仇敵" onClose={()=>setEnemiesOpen(false)}>
   <p className="live-room-note">被人擊敗後 24 小時內，可向對方指名復仇一次：不論對方身處哪個頻道、是否受戰敗保護、是否在線。復仇得勝，段位分 ×{SEASON_REVENGE_MUL}。</p>
   <div className="live-peer-list">{enemies.map(e=>{const p=peerOf(e.id);return <article key={e.id} className="live-peer">{p?<AppearanceBadge character={p} size={44} seasonTier={p.seasonTier}/>:<span/>}<div><strong>{e.name}</strong><small>尚餘 {Math.max(1,Math.ceil((e.until-now)/3600_000))} 小時{p?` · ${SEASON_TIERS[p.seasonTier??0]!.name}`:''}{p?.busy?' · 交手中':''}</small></div>
    <div className="live-peer-actions"><button type="button" className="online-frame is-hot" disabled={pending||Boolean(me.busy)||Boolean(p?.busy)} onClick={()=>void run(async()=>{await liveCommand('revenge',{target:e.id});setEnemiesOpen(false);})}>復仇</button></div></article>;})}
    {!enemies.length&&<p className="live-chat-empty">暫無仇敵。</p>}</div>
  </InkPersonSheet>}
  {confirm&&<InkModal className="ink-modal ink-live-confirm" aria-label="確認同遊交手" onDismiss={()=>setConfirm(null)}><div className="ink-modal-card"><h3>與{confirm.name}交手？</h3><p>落敗扣未領收益一成，勝出可得對方損失的一半。每名對手每日限掠一次。</p><button type="button" className="ink-btn ink-btn--primary" disabled={pending||!canFight(peerOf(confirm.id)??confirm)} onClick={()=>void run(async()=>{await liveCommand('attack',{target:confirm.id});setConfirm(null);setPeersOpen(false);})}>確認交手</button><button type="button" className="ink-btn" onClick={()=>setConfirm(null)}>再想想</button></div></InkModal>}
  {watch&&<Suspense fallback={<p role="status">正在展開交鋒……</p>}><InkBattleFlow key={watch.id}
    // 對陣頁同首領交手一樣完整展示；戰果由伺服器定，演出快慢唔影響結果
    vs={{title:'同遊交鋒',...liveWatchVs(watch,snapshot)}}
    renderBattle={finish=><Battle peer={{weaponId:liveWatchFoeWeapon(watch)}} replay={liveWatchReplay(watch,snapshot)} actorLook={watch.look} rewardCoins={0} reduceMotion={reduced||motionReduced()} onDone={finish}/>}
    result={liveWatchResult(watch,snapshot?.me.id,snapshot)}
    onDone={closeWatch}/></Suspense>}
 </section>;
}

function WineBanner({line,feast,now,self,disabled,drink}:{
 line:LiveMessage;feast:NonNullable<LiveMessage['feast']>;now:number;self:boolean;disabled:boolean;drink:()=>void;
}){
 const closed=!feast.left||Date.parse(line.created_at)+600000<=now;

 const label=self?'已請客':feast.drank?'已飲過':'飲一杯';
 return <div className="hall-wine" data-seq={line.seq}>
  <img src={inkArtUrl('art/sihai/wine.webp')} alt=""/>
  <div><strong>{line.name}大宴群俠</strong><small>{closed ? '已散席' : <>尚餘 <b>{feast.left}</b> 杯</>}</small></div>
  {!closed&&<button className="hall-red" disabled={disabled||self||feast.drank} onClick={drink}>{label}</button>}
 </div>;
}
