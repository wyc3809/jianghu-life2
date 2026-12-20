import { rankTitleProof } from '../../ui/rankOneProof';
import { InkOnlineTitles } from './InkOnlineTitles';
import { motionReduced } from '../../ui/inkMotion';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { OnlinePeer, OnlineSnapshot } from '@interfaces/online';
import type { LiveMessages, LiveWatch, LiveView } from '@interfaces/live';
import { liveCommand, liveRequest, watchLiveUpdates } from '../../cloud/live';
import { OnlineApiError } from '../../online/client';
import { useLifeStore } from '../../store/lifeStore';
import { AppearanceBadge } from './InkAppearance';
import { InkModal } from './InkModal';
import { InkPersonSheet } from './InkPersonSheet';
import { usePrefersReducedMotion } from '../../hooks/useStillMode';
import './live-world.css';
import { organizationRequest } from '../../cloud/organizations';
import { InkOrganizationChat } from './InkOrganizationChat';
import type { GuildSnapshot } from '@interfaces/guild';
import { useBgmScene } from '../../audio/bgm';
import { InkBattleFlow } from './InkBattleFlow';
import { BATTLE_VS_MS } from '@data/redesign/battleBookendParams';
import { LIVE_ROOMS, LIVE_SAFE_ROOM, SECT_ROOM_PREFIX, WILD_SHADOW, WILD_SILVER_MUL, liveRoom } from '@data/redesign/liveRoomParams';
import { ONLINE_TEST } from '@data/redesign/onlineTestParams';
import { CULTIVATION_TIERS } from '@core/life/cultivation';
import { getSectContent } from '@data/content/packs';
import { clearWildPresence, markWildPresence } from '../../cloud/liveBoost';
import { WILD_XP_GRACE_MS, WILD_XP_MUL } from '@data/redesign/liveRoomParams';
import { SEASON_DROP_TIERS, SEASON_REVENGE_MUL, SEASON_TIERS } from '@data/redesign/seasonParams';
import { FORGE_RARITY_NAME } from '@data/redesign/forgeParams';
import { seasonKey, seasonTierIndex } from '@core/online/season';
import type { GearRarity } from '@data/equipment/catalog';
import { InkBrushBar } from './InkBrush';

/** 快語：一撳即發（2026-12-16 聊天室體驗） */
const QUICK_LINES=['抱拳見禮。','久仰大名。','山賊出沒，一起圍剿！','切磋一場如何？','多謝相助。','後會有期。'];
const clock=(t:number)=>new Date(t).toLocaleTimeString('zh-HK',{hour:'2-digit',minute:'2-digit',hour12:false});
const Battle=lazy(()=>import('./InkAutoBattle').then(m=>({default:m.InkAutoBattle})));

type Tab='here'|'world'|'sect'|'guild'|'pm';
type Channel={target?:string;room?:string};
const tierName=(t?:number)=>CULTIVATION_TIERS[Math.max(0,Math.min(CULTIVATION_TIERS.length-1,t??0))]?.name??'';
const sectMark=(id?:string|null)=>id?getSectContent(id)?.name?.slice(0,1)??'':'';
const roomOf=(p?:{live?:{room?:string}}|null)=>liveRoom(p?.live?.room).id;
/** 本季尚餘日數（下月一日香港凌晨四時換季） */
function seasonDaysLeft(now:number){const [y,m]=seasonKey(now).split('-').map(Number);const next=Date.UTC(y!,m!,1)-4*3600_000;return Math.max(0,Math.ceil((next-now)/86400_000));}

/**
 * 同遊江湖聊天室（2026-11-30 第 105 項）：頻道＝江湖地點，入頻道掛機練功；
 * 標明野外嘅頻道先可以開紅（同頻道互相挑戰），在線銀兩 ×1.5；離線自動回千燈鎮。
 * 畫面只發指令，傷害、保護、名次同收益由伺服器決定。
 */
export default function InkLiveWorld({onBack,backLabel='返回江湖風雲',onActivities}:{onBack:()=>void;backLabel?:string;onActivities?:(target:'guild'|'sectWar'|'opponents'|'main')=>void}){
 const name=useLifeStore(s=>s.state?.character.name??'江湖旅人');
 const myTier=useLifeStore(s=>s.state?.character.cultivation?.tier??0);
 const [snapshot,setSnapshot]=useState<OnlineSnapshot|null>(null),[chat,setChat]=useState<LiveMessages>({messages:[],blocked:[]});
 const [tab,setTab]=useState<Tab>('here'),[pm,setPm]=useState('');
 const [draft,setDraft]=useState(''),[error,setError]=useState(''),[networkError,setNetworkError]=useState(''),[notice,setNotice]=useState('');
 const [pending,setPending]=useState(false),[connected,setConnected]=useState(false);
 const [confirm,setConfirm]=useState<OnlinePeer|null>(null),[watch,setWatch]=useState<LiveWatch|null>(null),[now,setNow]=useState(Date.now());
 const [seasonOpen,setSeasonOpen]=useState(false),[enemiesOpen,setEnemiesOpen]=useState(false),[quickOpen,setQuickOpen]=useState(false);
 const [rooms,setRooms]=useState(false),[peersOpen,setPeersOpen]=useState(false),[actor,setActor]=useState<{peer:OnlinePeer;messageId?:string}|null>(null);
 const busy=useRef(false),refreshing=useRef(false),refreshAgain=useRef(false),alive=useRef(true),epoch=useRef(0),offset=useRef(0);
 const joinedRef=useRef(false),renewRequested=useRef(false),entryWanted=useRef(true),nameRef=useRef(name),backRef=useRef(onBack);
 nameRef.current=name;backRef.current=onBack;
 const watchId=useRef<string|null>(null),dismissed=useRef(new Set<string>()),logRef=useRef<HTMLDivElement>(null),inputRef=useRef<HTMLTextAreaElement>(null);
 const reduced=usePrefersReducedMotion();
 const me=snapshot?.me,joined=Boolean(me?.live?.joined);
 const myRoom=liveRoom(me?.live?.room??LIVE_SAFE_ROOM);
 const mySect=me?.character.sectId??null;
 // 背景音樂：野外頻道換肅殺曲
 useBgmScene(myRoom.wild?'wild':'live');
 // 目前聊天頻道：此地＝所在地點、江湖＝公頻、門派＝同門、私訊＝指定對象
 // 「此地」用伺服器最新回報（或啱啱換頻道成功）嘅地點，讀取當刻先計，免得換頻道後用舊地點讀
 const hereRoom=useRef(myRoom.id);
 /** 伺服器未部署頻道版（舊版拒絕 room 參數）：退回只有江湖公頻 */
 const [legacy,setLegacy]=useState(false);const legacyRef=useRef(false);legacyRef.current=legacy;
 const pick=useRef({tab,pm,sect:mySect});pick.current={tab,pm,sect:mySect};
 const channelNow=():Channel|null=>{const c=pick.current;if(c.tab==='guild')return null;if(legacyRef.current&&(c.tab==='here'||c.tab==='sect'))return {};return c.tab==='here'?{room:hereRoom.current}:c.tab==='world'?{}:c.tab==='sect'?(c.sect?{room:SECT_ROOM_PREFIX+c.sect}:null):c.pm?{target:c.pm}:null;};
 const channel=channelNow();
 const channelKey=JSON.stringify({tab,pm,sect:mySect});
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
      if(!ch.room||ch.room.startsWith(SECT_ROOM_PREFIX))throw e;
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
    if(s.me.live?.joined){
     // 伺服器話我身處嘅地點換咗（例如離線回安全頻道），此地頻道跟住重讀
     const serverRoom=roomOf(s.me);
     if(hereRoom.current!==serverRoom){hereRoom.current=serverRoom;if(pick.current.tab==='here'){refreshAgain.current=true;continue;}}
     const latest=channelNow();
     const messages=view?.chat??(latest?await liveRequest<LiveMessages>('messages',latest):null);
     if(alive.current&&generation===epoch.current)setChat(previous=>messages??{messages:[],blocked:previous.blocked});
     const current=s.liveBattles?.find(b=>b.attacker===s.me.id||b.defender===s.me.id);
     if(current&&!dismissed.current.has(current.id)&&watchId.current!==current.id){
      watchId.current=current.id;
      const value=await liveRequest<LiveWatch>('watch',{id:current.id});if(alive.current)setWatch(value);
     }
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
  void watchLiveUpdates(()=>void refresh()).then(clean=>{if(disposed)clean();else stop=clean;}).catch(()=>{});
  const heartbeat=()=>{if(!document.hidden)void refresh(true);};
  const timer=setInterval(heartbeat,5000),visibility=()=>{if(!document.hidden)heartbeat();};
  document.addEventListener('visibilitychange',visibility);window.addEventListener('online',heartbeat);
  return()=>{disposed=true;stop();clearInterval(timer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('online',heartbeat);void liveRequest('leave').catch(()=>{});};
 },[joined,refresh]);
 useEffect(()=>{epoch.current++;setChat(previous=>({messages:[],blocked:previous.blocked}));if(joined)void refresh();},[channelKey,joined,refresh]);
 // 季末獎勵：鍛造台按賽季鍵領一次（玉石已由伺服器入帳）
 useEffect(()=>{const lines=useLifeStore.getState().seasonRewardClaim(snapshot?.me.seasonRewards);if(lines.length)setNotice(lines.join(' '));},[snapshot?.me.seasonRewards]);
 // 頻道山賊獎勵：伺服器按 seq 記錄，前端高水位領一次（銀兩、修為）
 useEffect(()=>{const lines=useLifeStore.getState().banditRewardClaim(snapshot?.me.banditRewards);if(lines.length)setNotice(lines.join(' '));},[snapshot?.me.banditRewards]);
 // 浮層提示幾秒後自動收起
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),4200);return()=>clearTimeout(t);},[notice]);
 useEffect(()=>{const el=logRef.current;if(el&&el.scrollHeight-el.scrollTop-el.clientHeight<180)el.scrollTop=el.scrollHeight;},[chat.messages]);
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
 const hereOnline=here.filter(p=>p.online).length;
 const hereShadow=myRoom.wild?here.length-hereOnline:0;
 const bandit=myRoom.wild?snapshot?.bandit??null:null;
 const strikeWait=bandit?Math.max(0,Math.ceil((bandit.nextStrikeAt-now)/1000)):0;
 const send=(body:string)=>channel&&run(async()=>{await liveCommand('send',{body,...channel});});
 const peerOf=(id:string)=>snapshot?.peers.find(p=>p.id===id);
 const protection=me?Math.max(0,Math.ceil((me.protectedUntil-now)/1000)):0;
 // 野外影子（2026-12-20）：離線玩家留喺野外，照樣可以挑戰（用佢保存咗嘅配搭應戰）
 const canFight=(p:OnlinePeer)=>myRoom.wild&&roomOf(p)===myRoom.id&&p.id!==me?.id&&!me?.busy&&!p.busy&&(p.online||WILD_SHADOW)&&p.protectedUntil<=now;
 const rate=ONLINE_TEST.onlineSilverPerMinute*(myRoom.wild?WILD_SILVER_MUL:1);
 const season=me?.season,seasonTier=seasonTierIndex(season?.points??0),nextTier=SEASON_TIERS[seasonTier+1];
 const enemies=(me?.enemies??[]).filter(e=>!e.used&&e.until>now);
 const closeWatch=()=>{if(watch)dismissed.current.add(watch.id);setWatch(null);watchId.current=null;void refresh();};
 const nameById=(id:string)=>peerOf(id)?.name??'俠客';
 // 傳聞：此地正在進行嘅交鋒
 const fights=(snapshot?.liveBattles??[]).filter(b=>[b.attacker,b.defender].some(id=>roomOf(peerOf(id))===myRoom.id||id===me?.id));
 const openPm=(id:string)=>{setPm(id);setTab('pm');setActor(null);setPeersOpen(false);inputRef.current?.focus();};
 // 幫會分頁（2026-12-20）：讀一次幫會名冊，有幫先開
 const [guild,setGuild]=useState<{id:string;name:string;notice?:string}|null>(null);
 useEffect(()=>{let live=true;void organizationRequest<GuildSnapshot>('overview').then(v=>{if(live&&v.guild)setGuild({id:v.guild.id,name:v.guild.name,notice:v.guild.notice});}).catch(()=>{});return()=>{live=false;};},[]);
 const tabs:{id:Tab;label:string;disabled?:boolean}[]=[{id:'here',label:'此地'},{id:'world',label:'江湖'},{id:'sect',label:'門派',disabled:!mySect},{id:'guild',label:'幫會',disabled:!guild},{id:'pm',label:'私訊'}];

 return <section className="ink-panel ink-online ink-live" aria-label="同遊江湖">
  <button type="button" className="ink-jianghu-back" onClick={onBack}>{backLabel}</button>
  <header className="live-heading"><h2>同遊江湖</h2>{joined&&<small role="status">{connected?'已連線':'重新連線中'}</small>}</header>
  {(error||networkError)&&<p role="alert" className="live-feedback live-toast is-alert">{error||networkError} <button type="button" onClick={()=>void refresh()}>重新連線</button></p>}
  {notice&&<p role="status" className="live-feedback live-toast">{notice}</p>}
  {!joined?<div className="live-intro"><p role="status">{error||networkError?'未能入席，連線恢復後可再試。':'正在走入同遊江湖……'}</p></div>:<>
   <div className={`live-room${myRoom.wild?' is-wild':''}`}>
    <div className="live-room-main">
     <strong>{myRoom.name}{myRoom.wild?<span className="live-tag is-wild">野外 · 可開紅</span>:<span className="live-tag">安全</span>}</strong>
     <small>此地 <b>{hereOnline}</b> 人在線{hereShadow>0?<> · 影子 <b>{hereShadow}</b></>:''} · 每分鐘銀兩 <b>+{rate}</b>{myRoom.wild?<>（×{WILD_SILVER_MUL}）· 修為 <b>×{WILD_XP_MUL}</b></>:''}</small>
     <small>{me!.character.name} · 第 {me!.rank} 名{protection?` · 戰敗保護 ${protection} 秒`:me!.busy?' · 交手中':''}</small>
     <small className="live-season-line"><button type="button" className="live-season-chip" onClick={()=>setSeasonOpen(true)}><i>段</i>{SEASON_TIERS[seasonTier]!.name} · {season?.points??0} 分</button>
      {enemies.length>0&&<button type="button" className="live-enemy-chip" onClick={()=>setEnemiesOpen(true)}>仇敵 {enemies.length}</button>}</small>
    </div>
    <div className="live-room-acts">
     <button type="button" className="online-frame" disabled={pending||Boolean(me!.busy)||legacy} onClick={()=>setRooms(true)}>換頻道</button>
     <button type="button" className="online-frame" onClick={()=>setPeersOpen(true)}>此地 {hereOnline} 人在線</button>
    </div>
    {legacy&&<p className="live-room-warn">頻道功能待伺服器更新，暫時只開放江湖公頻。</p>}
    {myRoom.wild&&<p className="live-room-warn">身處野外：同頻道俠客可以向你出手，你亦可以挑戰他人。勝負只影響名次，不受傷、不掉裝。離線後，你的影子仍留在此地，同樣可被挑戰。</p>}
   </div>
   {bandit&&<section className={`live-bandit${bandit.defeated?' is-down':''}`} aria-label="頻道山賊">
    <header><strong>{bandit.name}</strong><small>{bandit.defeated?`已被擊退 · ${clock(bandit.nextSpawnAt)} 再現`:`${bandit.fighters} 人圍剿 · ${clock(bandit.nextSpawnAt)} 前未倒便逃走`}</small></header>
    <InkBrushBar pct={bandit.hp/Math.max(1,bandit.maxHp)*100} tone="cinnabar"/>
    <div className="live-bandit-row">
     <small>氣血 {bandit.hp.toLocaleString('zh-Hant')}／{bandit.maxHp.toLocaleString('zh-Hant')} · 你造成 {bandit.myDamage.toLocaleString('zh-Hant')}{bandit.top.length?` · 首位 ${bandit.top[0]!.name}`:''}</small>
     <button type="button" className="online-frame is-hot" disabled={pending||bandit.defeated||strikeWait>0||Boolean(me!.busy)}
      onClick={()=>void run(async()=>{const r=await liveCommand<{damage:number;defeated:boolean}>('bandit',{});setNotice(r.defeated?`你補上最後一擊（${r.damage}），${bandit.name}落荒而逃！獎勵按傷害分派。`:`你出手造成 ${r.damage} 傷害。`);})}>
      {bandit.defeated?'已擊退':strikeWait>0?`調息 ${Math.floor(strikeWait/60)}:${String(strikeWait%60).padStart(2,'0')}`:'出手'}</button>
    </div>
   </section>}
   {onActivities&&<nav className="live-activities" aria-label="同遊活動"><button type="button" className="online-frame" onClick={()=>onActivities('guild')}>江湖幫會</button><button type="button" className="online-frame" onClick={()=>onActivities('sectWar')}>門派會武</button><button type="button" className="online-frame" onClick={()=>onActivities('opponents')}>隨機對戰</button><button type="button" className="online-frame" onClick={()=>onActivities('main')}>修行與戰報</button></nav>}
   <div className="live-tabs" role="tablist" aria-label="聊天頻道">{tabs.map(t=><button key={t.id} type="button" role="tab" aria-selected={tab===t.id} className={tab===t.id?'is-on':''} disabled={t.disabled} onClick={()=>setTab(t.id)}>{t.label}{t.id==='pm'&&pm?` · ${nameById(pm)}`:''}</button>)}</div>
   {tab==='guild'&&guild?<div className="live-guild"><p className="live-guild-notice"><b>幫主公告</b>{guild.notice||'暫無公告。'}</p><InkOrganizationChat key={guild.id} kind="guild" group={guild.id} userId={me!.id} title={`${guild.name} · 幫會頻道`}/></div>:<>
   <div ref={logRef} className="live-chat" role="log" aria-label="對話紀錄" aria-relevant="additions text">
    {tab==='here'&&<p className="live-sys">— 你身處{myRoom.name}{myRoom.wild?'（野外）':''}，掛機練功中 —</p>}
    {tab==='pm'&&!pm&&<div className="live-pm-pick"><p className="live-chat-empty">選一位俠客傳書：</p>{peers.filter(p=>p.id!==me!.id).map(p=><button key={p.id} type="button" className="online-frame" onClick={()=>openPm(p.id)}>{p.name}</button>)}{peers.length<=1&&<p className="live-chat-empty">暫無其他俠客入席。</p>}</div>}
    {channel&&!chat.messages.length&&<p className="live-chat-empty">{tab==='pm'?'尚無往來書信。':'茶香正暖，向同道打個招呼。'}</p>}
    {chat.messages.map(m=>{const self=m.sender===me!.id,peer=peerOf(m.sender);return <article key={m.id} className={`live-msg${self?' is-self':''}`}>
     <button type="button" className="live-av" aria-label={`${m.name}的動作`} disabled={self||!peer} onClick={()=>peer&&setActor({peer,messageId:m.id})}><AppearanceBadge character={peer??me!.character} size={40} seasonTier={self?seasonTier:peer?.seasonTier}/></button>
     <div className="live-msg-body"><header>{peer?.sectId&&<i className="live-sect">{sectMark(peer.sectId)}</i>}<b>{m.name}</b><span>{tierName(peer?.tier)}</span><time dateTime={m.created_at}>{new Date(m.created_at).toLocaleTimeString('zh-HK',{hour:'2-digit',minute:'2-digit',hour12:false})}</time></header><p>{m.body}</p></div>
    </article>;})}
    {tab==='here'&&fights.map(b=><p key={b.id} className="live-fight"><span>⚔ <b>{b.names[0]}</b> 向 <b>{b.names[1]}</b> 出手</span><button type="button" className="ink-btn" disabled={pending} onClick={()=>void run(async()=>{const value=await liveRequest<LiveWatch>('watch',{id:b.id});watchId.current=b.id;setWatch(value);})}>觀戰</button></p>)}
   </div>
   <form className="live-compose" onSubmit={e=>{e.preventDefault();if(!draft.trim()||!channel)return;const body=draft;void run(async()=>{await liveCommand('send',{body,...channel});setDraft('');inputRef.current?.focus();});}}>
    <textarea ref={inputRef} id="live-message" aria-label="發言" maxLength={300} rows={1} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={!channel?'先選一位俠客':tab==='pm'?`傳書給${nameById(pm)}……`:'說點什麼……'} disabled={!channel}/>
    <button type="button" className="ink-btn" aria-haspopup="dialog" disabled={pending||!connected||!channel} onClick={()=>setQuickOpen(true)}>快語</button>
    <button type="submit" className="ink-btn ink-btn--primary" disabled={pending||!draft.trim()||!connected||!channel}>發送</button>
   </form>
   </>}
  </>}
  {quickOpen&&<InkPersonSheet title="快語" onClose={()=>setQuickOpen(false)}>
   <div className="live-quick">{QUICK_LINES.map(line=><button key={line} type="button" className="online-frame" disabled={pending||!channel} onClick={()=>{setQuickOpen(false);void send(line);}}>{line}</button>)}</div>
  </InkPersonSheet>}
  {rooms&&me&&<InkPersonSheet title="換頻道" onClose={()=>setRooms(false)}>
   <p className="live-room-note">頻道即江湖地點。標明「野外」的頻道可以開紅，在線銀兩 ×{WILD_SILVER_MUL}、修為 ×{WILD_XP_MUL}（同遊頁開著時）；離線後影子仍留在野外，同樣可被挑戰，想避戰請先返回安全頻道。</p>
   <div className="live-room-scroll">{[false,true].map(wild=><section key={String(wild)} className="live-room-group"><h3>{wild?'野外（可開紅）':'安全'}</h3>
    {LIVE_ROOMS.filter(r=>r.wild===wild).map(r=>{const count=peers.filter(p=>roomOf(p)===r.id&&p.online).length,locked=myTier<r.minTier,current=r.id===myRoom.id;
     return <button key={r.id} type="button" className={`live-room-row${current?' is-current':''}`} disabled={pending||current||locked}
      onClick={()=>void run(async()=>{const done=await liveCommand<{room:string}>('room',{room:r.id});hereRoom.current=done.room;setRooms(false);setTab('here');setChat(previous=>({messages:[],blocked:previous.blocked}));})}>
      <strong>{r.name}<span className={`live-tag${r.wild?' is-wild':''}`}>{r.wild?'野外':'安全'}</span></strong>
      <small>{count} 人在線 · 銀兩 +{ONLINE_TEST.onlineSilverPerMinute*(r.wild?WILD_SILVER_MUL:1)}／分{r.id===LIVE_SAFE_ROOM?' · 新入同遊由此開始':''}</small>
      <em>{current?'此處':locked?`${tierName(r.minTier)}解鎖`:'前往'}</em>
     </button>;})}
   </section>)}</div>
  </InkPersonSheet>}
  {peersOpen&&me&&<InkPersonSheet title={`${myRoom.name} · ${hereOnline} 人在線`} onClose={()=>setPeersOpen(false)}>
   <div className="live-peer-list">{here.filter(p=>p.id!==me.id).map(p=><article key={p.id} className="live-peer"><AppearanceBadge character={p} size={44} seasonTier={p.seasonTier}/><div><strong>{sectMark(p.sectId)&&<i className="live-sect">{sectMark(p.sectId)}</i>}{p.name}</strong><InkOnlineTitles titles={p.titles}/><small>{tierName(p.tier)}{p.power!==undefined?` · 戰力 ${p.power.toLocaleString('zh-Hant')}`:''} · 第 {p.rank} 名 · {p.online?'在線':myRoom.wild?'離線 · 影子':'離線'}{p.protectedUntil>now?` · 保護 ${Math.ceil((p.protectedUntil-now)/1000)} 秒`:p.busy?' · 交手中':''}</small></div>
    <div className="live-peer-actions"><button type="button" className="online-frame" onClick={()=>openPm(p.id)}>私訊</button>{myRoom.wild&&<button type="button" className="online-frame is-hot" disabled={pending||!canFight(p)} onClick={()=>setConfirm(p)}>切磋</button>}</div></article>)}
    {here.length<=1&&<p className="live-chat-empty">此地暫無其他俠客。</p>}</div>
  </InkPersonSheet>}
  {actor&&me&&<InkPersonSheet title={actor.peer.name} onClose={()=>setActor(null)}>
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
    <button type="button" className="online-frame" onClick={()=>openPm(actor.peer.id)}>私訊</button>
    {myRoom.wild&&<button type="button" className="online-frame is-hot" disabled={pending||!canFight(actor.peer)} onClick={()=>{setConfirm(actor.peer);setActor(null);}}>切磋</button>}
    <button type="button" className="online-frame" disabled={pending} onClick={()=>void run(async()=>{await liveRequest('block',{target:actor.peer.id,blocked:!chat.blocked.includes(actor.peer.id)});setActor(null);})}>{chat.blocked.includes(actor.peer.id)?'解除屏蔽':'屏蔽對話'}</button>
    {actor.messageId&&<button type="button" className="online-frame" disabled={pending} onClick={()=>void run(async()=>{await liveCommand('report',{messageId:actor.messageId!,reason:'不當內容'});setActor(null);setNotice('舉報已收妥。');})}>舉報訊息</button>}
   </div>
   {myRoom.wild&&!canFight(actor.peer)&&<p className="live-room-note">{roomOf(actor.peer)!==myRoom.id?'對方不在此地。':actor.peer.protectedUntil>now?'對方正受戰敗保護。':actor.peer.busy||me.busy?'其中一方仍在交手。':''}</p>}
  </InkPersonSheet>}
  {seasonOpen&&me&&<InkPersonSheet title="賽季段位" onClose={()=>setSeasonOpen(false)}>
   <p className="live-room-note">本季 {seasonKey(now)} · 尚餘 {seasonDaysLeft(now)} 日 · {season?.points??0} 分{nextTier?`，距「${nextTier.name}」尚差 ${nextTier.min-(season?.points??0)} 分`:''}</p>
   <div className="live-room-scroll">
   {snapshot?.seasonBoard&&<section className="live-season-board"><h3>本季排行{snapshot.seasonBoard.myRank?` · 你排第 ${snapshot.seasonBoard.myRank} 名`:' · 你尚未上榜'}</h3>
    {snapshot.seasonBoard.top.length?<ol>{snapshot.seasonBoard.top.map((t,i)=><li key={t.id} className={t.id===me.id?'is-me':''}><span>{i+1}</span><b>{t.name}</b><small>{SEASON_TIERS[seasonTierIndex(t.points)]!.name}</small><em>{t.points}</em></li>)}</ol>:<p className="live-chat-empty">本季尚未有人得分。</p>}
   </section>}
   <ol className="live-season-ladder">{[...SEASON_TIERS].map((t,i)=>({t,i})).reverse().map(({t,i})=><li key={t.name} className={i===seasonTier?'is-current':i<=(season?.best??0)?'is-reached':''}>
    <strong>{t.name}</strong><small>{t.min} 分起</small><em>玉石 {t.jade}{t.table?` ＋ ${FORGE_RARITY_NAME[t.table as GearRarity]}鍛造台`:''}</em></li>)}</ol>
   <p className="live-room-note">同遊野外交手、隨機對戰及復仇均計分：勝者加分、敗者扣分，擊敗段位較高的對手得分更多；復仇得勝 ×{SEASON_REVENGE_MUL}。每月換季，按本季最高段位派獎（玉石即時入帳，鍛造台於下次進入同遊時領取），新季降 {SEASON_DROP_TIERS} 段重新爭奪。</p></div>
  </InkPersonSheet>}
  {enemiesOpen&&me&&<InkPersonSheet title="仇敵" onClose={()=>setEnemiesOpen(false)}>
   <p className="live-room-note">被人擊敗後 24 小時內，可向對方指名復仇一次：不論對方身處哪個頻道、是否受戰敗保護、是否在線。復仇得勝，段位分 ×{SEASON_REVENGE_MUL}。</p>
   <div className="live-peer-list">{enemies.map(e=>{const p=peerOf(e.id);return <article key={e.id} className="live-peer">{p?<AppearanceBadge character={p} size={44} seasonTier={p.seasonTier}/>:<span/>}<div><strong>{e.name}</strong><small>尚餘 {Math.max(1,Math.ceil((e.until-now)/3600_000))} 小時{p?` · ${SEASON_TIERS[p.seasonTier??0]!.name}`:''}{p?.busy?' · 交手中':''}</small></div>
    <div className="live-peer-actions"><button type="button" className="online-frame is-hot" disabled={pending||Boolean(me.busy)||Boolean(p?.busy)} onClick={()=>void run(async()=>{await liveCommand('revenge',{target:e.id});setEnemiesOpen(false);})}>復仇</button></div></article>;})}
    {!enemies.length&&<p className="live-chat-empty">暫無仇敵。</p>}</div>
  </InkPersonSheet>}
  {confirm&&<InkModal aria-label="確認同遊交手" onDismiss={()=>setConfirm(null)}><div className="ink-modal-card"><h3>與{confirm.name}交手？</h3><p>主動出擊會解除自己的戰敗保護。勝負只影響名次，不受傷或掉裝。</p><button type="button" className="ink-btn ink-btn--primary" disabled={pending} onClick={()=>void run(async()=>{await liveCommand('attack',{target:confirm.id});setConfirm(null);setPeersOpen(false);})}>確認交手</button><button type="button" className="ink-btn" onClick={()=>setConfirm(null)}>再想想</button></div></InkModal>}
  {watch&&<Suspense fallback={<p role="status">正在展開交鋒……</p>}><InkBattleFlow key={watch.id}
    // 同遊有共同開戰時間：對陣頁只用開戰前嘅空檔，唔拖慢同步（第 104 項第一期）
    vs={{title:'同遊交鋒',durationMs:Math.min(BATTLE_VS_MS,Math.max(0,watch.startedAt-(Date.now()+offset.current))),
      left:{name:watch.replay.playerName,appearance:watch.replay.playerAppearance},right:{name:watch.replay.foeName,appearance:watch.replay.foeAppearance}}}
    renderBattle={finish=><Battle replay={watch.replay} actorLook={watch.look} rewardCoins={0} unified reduceMotion={reduced||motionReduced()} liveClock={{startedAt:watch.startedAt,endsAt:watch.endsAt,offsetMs:offset.current}} notice={<span>同遊交鋒 · 同步演出 · 離開演出不影響戰果</span>} onDone={finish}/>}
    result={{won:null,heading:watch.replay.outcome==='won'?`${watch.replay.playerName} 勝`:watch.replay.outcome==='lost'?`${watch.replay.foeName} 勝`:'不分勝負',lines:[]}}
    onDone={closeWatch}/></Suspense>}
 </section>;
}
