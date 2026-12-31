import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { cloudConfigured } from '../../cloud/cloud';
import { firstWeek, weekStatus, type Week } from '../../cloud/firstWeek';
import { flushCloudSync, getCloudLastSyncedAt, subscribeCloudSyncStatus } from '../../cloud/sync';
import { useAncestryStore } from '../../store/ancestryStore';
import { useLifeStore } from '../../store/lifeStore';
import { inkArtUrl } from '../../ui/inkAssets';
import { packText } from '@core/life/weekPacks';
import './first-week.css';

export function useFirstWeek() {
  const [week,setWeek]=useState<Week>();
  const [pending,setPending]=useState<number|null>(null);
  const [note,setNote]=useState('');
  const [retry,setRetry]=useState(false);
  const lock=useRef(false);
  const missed=useRef(false);
  const synced=useSyncExternalStore(subscribeCloudSyncStatus,getCloudLastSyncedAt,()=>0);
  const refresh=useCallback(async function update(day=0) {
    if (!cloudConfigured()) return;
    if (lock.current) {missed.current=true;return;}
    lock.current=true;
    setPending(day);
    if (day) setNote('');
    try {
      const result=await firstWeek(day);
      setWeek(result);
      setRetry(false);
      const credited=useLifeStore.getState().collectWeek(result.uid,result.taken,result.packs);
      const wallet=useAncestryStore.getState();
      const source='mail:'+result.uid;
      const jadeDue=result.total>(wallet.meta.economy?.onlineCredited?.[source]??0);
      if (jadeDue) wallet.receiveOnlineJade(source,result.total);
      if (credited || jadeDue) flushCloudSync();
      if (credited) {
        setNote(day ? '已收入囊中，收據見飛鴿傳書。' : '已補發 '+credited+' 份行囊。');
      } else if (day) setNote('已更新領取紀錄。');
    } catch {
      setRetry(true);
    } finally {
      lock.current=false;
      setPending(null);
      if (missed.current) {missed.current=false;void update();}
    }
  },[]);
  const expired=!!week && week.day>7;
  const done=week?.taken.length===7;
  useEffect(()=>{
    if (!expired && !done) void refresh();
  },[refresh,synced,expired,done]);
  useEffect(()=>{
    if (expired) return;
    const reload=()=>{if(!document.hidden)void refresh();};
    const wait=week && !retry ? Math.max(1000,Date.parse(week.next)-Date.parse(week.now)+500) : 60000;
    const timer=window.setTimeout(()=>void refresh(),wait);
    window.addEventListener('online',reload);
    document.addEventListener('visibilitychange',reload);
    return ()=>{
      window.clearTimeout(timer);
      window.removeEventListener('online',reload);
      document.removeEventListener('visibilitychange',reload);
    };
  },[week,refresh,retry,expired,done]);
  const available=!!week && week.names.some((_,i)=>weekStatus(week,i+1)==='ready');
  return {week,available,pending,refresh,note,retry,show:cloudConfigured() && !expired};
}

export type WeekControl=ReturnType<typeof useFirstWeek>;
const goals=['在千燈鎮立卷','演武台累計擊敗 10 人','行走江湖，過一月 3 次','領取掛機收成 1 次','通過演武台第 5 關','首次突破境界','通過演武台第 10 關'];
const numerals='一二三四五六七';

export function WeekPanel({event}:{event:WeekControl}) {
  const {week:w,pending,refresh,retry,note}=event;
  useEffect(()=>{flushCloudSync();void refresh();},[refresh]);
  const [minutes,setMinutes]=useState(0);
  useEffect(()=>{
    setMinutes(0);
    const start=Date.now();
    const tick=window.setInterval(()=>setMinutes(Math.floor((Date.now()-start)/60000)),60000);
    return ()=>window.clearInterval(tick);
  },[w]);
  if(!w) return <p>{retry?'暫時未能讀取活動。':'正在查閱名冊…'}{retry && <button onClick={()=>void refresh()}>重試</button>}</p>;
  const left=Math.max(1,Math.ceil((Date.parse(w.ends)-Date.parse(w.now))/60000)-minutes);
  const end=left>=1440 ? Math.floor(left/1440)+' 日 '+Math.floor(left%1440/60)+' 小時'
    : left>=60 ? Math.floor(left/60)+' 小時 '+left%60+' 分鐘' : left+' 分鐘';

  return <section className="wy-week">
    <header>
      <img src={inkArtUrl('art/theme/town-manhua.webp')} alt=""/>
      <h3>初入江湖</h3>
      <p>第 {w.day} 日 · 已領 {w.taken.length}／7</p>
      <p>七日禮 · 絕品鍛造台</p>
    </header>
    <p>每日解鎖一禮，進度累計，漏領可補。尚餘 {end}。</p>
    <div className="wy-week-note" role="status">
      <span>{retry?'連線未確認，請刷新核對。':note || '按雲端存檔計算進度'}</span>
      <button disabled={pending!==null} onClick={()=>{flushCloudSync();void refresh();}}>刷新</button>
    </div>
    <ol>{w.names.map((name,i)=>{
      const day=i+1;
      const status=weekStatus(w,day);
      return <li key={day} data-status={status}>
        <div><strong>{numerals[i]} · {name}</strong>
          <small>{goals[i]}</small>
          {status==='todo' && <progress value={w.best[i]} max={w.targets[i]} aria-label={name}/>}
        </div>

        {status==='ready'?<button disabled={pending!==null} onClick={()=>void refresh(day)}>{pending===day?'領取中':'領取'}</button>
        : <b>{status==='taken'?'已領':status==='locked'?'待開':w.best[i]+'／'+w.targets[i]}</b>}
        <div className="wy-week-gifts">{packText(w.packs[i]!).map(item=><span key={item}>{item}</span>)}</div>
      </li>;
    })}</ol>
  </section>;
}
