import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cloudConfigured } from '../../cloud/cloud';
import { claimable, notice, pendingLetter, post, type Inbox, type Recipient } from '../../cloud/mail';
import { useAncestryStore } from '../../store/ancestryStore';
import { flushCloudSync } from '../../cloud/sync';
import { showModalStable } from '../../ui/stableModal';
import './mailbox.css';

const stamp = (iso: string) => new Date(iso).toLocaleString('zh-HK', {month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
type Run = (action: 'list'|'read'|'claim'|'all'|'audit'|'send'|'withdraw', id?: string, form?: object) => Promise<boolean>;

export function useMailbox() {
  const [box,setBox] = useState<Inbox|null>(null);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const lock = useRef(false);
  const run: Run = useCallback(async (action, id, form) => {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setMessage('');
    try {
      const next = await post(action, id, form);
      setBox(prev => prev?.uid === next.uid && next.gm && !next.audit ? {...next,audit:prev.audit} : next);
      const source = 'mail:' + next.uid;
      const wallet = useAncestryStore.getState();
      const before = wallet.meta.economy?.onlineCredited?.[source] ?? 0;
      if (next.total > before) {
        wallet.receiveOnlineJade(source, next.total);
        flushCloudSync();
      }
      if (action === 'send') setMessage('已發送，可在紀錄核對。');
      if (action === 'withdraw') setMessage('已撤回。已領取的玉石會保留。');
      if (action === 'claim' || action === 'all') {
        const gain = next.total - before;
        setMessage(gain > 0 ? '玉石 ＋' + gain.toLocaleString('zh-HK') : '暫無可領附件，已更新信箱。');
      }
      return true;
    } catch {
      setMessage(action === 'send' ? '未確認發送結果，請先查閱紀錄。' : '暫時未能取得回音，請重新整理。');
      return false;
    } finally { lock.current = false; setBusy(false); }
  }, []);
  useEffect(() => {
    if (!cloudConfigured()) return;
    const refresh = () => { if (!document.hidden) void run('list'); };
    refresh();
    const timer = window.setInterval(refresh, 180000);
    window.addEventListener('online',refresh);
    return () => { clearInterval(timer); window.removeEventListener('online',refresh); };
  }, [run]);
  return {box,run,message,busy,count:box?.letters.filter(pendingLetter).length ?? 0};
}

type MailState = ReturnType<typeof useMailbox>;
function DispatchDesk({box,run,busy}: MailState) {
  const [scope,scopeSet] = useState('one');
  const [uid,setUid] = useState('');
  const [recipient,setRecipient] = useState<Recipient|null>(null);
  const [checking,setChecking] = useState(false);
  const [error,setError] = useState('');
  const [title,setTitle] = useState('');
  const [body,setBody] = useState('');
  const [jade,setJade] = useState('0');
  const [days,setDays] = useState('7');
  const [confirm,setConfirm] = useState('');
  const [review,setReview] = useState(false);
  const key = useRef('');
  const all = scope === 'all';
  const destination = all ? '全服' : recipient?.name;
  const summary = <p>{destination} · {title} · 玉石 {jade} · {days} 天</p>;
  async function lookup() {
    setChecking(true); setRecipient(null); setError('');
    try {
      const match = await post('lookup',uid.trim());
      if (!match) setError('找不到此角色的雲端存檔。');
      else setRecipient(match);
    } catch { setError('請核對 UID 及連線。'); }
    finally { setChecking(false); }
  }
  return <>
    <form onSubmit={e => { e.preventDefault(); if (!destination) return;
      if (!review) { key.current=crypto.randomUUID(); setReview(true); return; }
      void run('send',key.current,{scope,uid:recipient?.uid,name:recipient?.name,title,body,jade:Number(jade),days:Number(days),confirm}).then(ok=>{
        if (ok) { setReview(false); setConfirm(''); setTitle(''); setBody(''); setJade('0'); setRecipient(null); setUid(''); }
      });
    }}>
      <fieldset disabled={review || busy || checking}>
        <label>收件人<select value={scope} onChange={e=>{scopeSet(e.target.value);setConfirm('');}}>
          <option value="one">指定玩家</option><option value="all">全服</option>
        </select></label>
        {!all && <><input placeholder="玩家 UID" aria-label="玩家 UID" value={uid} onChange={e=>{setUid(e.target.value);setRecipient(null);}}/>
          <button type="button" onClick={lookup}>核對角色</button> {recipient?.name || error}</>}
        <label>信題<input required maxLength={40} value={title} onChange={e=>setTitle(e.target.value)}/></label>
        <label>內文<textarea required maxLength={800} value={body} onChange={e=>setBody(e.target.value)}/></label>
        <label>免費玉石（0 至 100,000）<input required type="number" min="0" max="100000" value={jade} onChange={e=>setJade(e.target.value)}/></label>
        <label>有效日數<input required type="number" min="1" max="30" value={days} onChange={e=>setDays(e.target.value)}/></label>
      </fieldset>
      {all && <p>{Number(jade)>0 ? '補償只派給發送時已有的帳戶。' : '全服公告亦會在開卷頁顯示。'}</p>}
      {review && <>{summary}{all && <input placeholder="輸入「全服發送」" aria-label="輸入全服發送" value={confirm} onChange={e=>setConfirm(e.target.value)}/>}
        <button type="button" disabled={busy} onClick={()=>{setReview(false);setConfirm('');}}>返回修改</button></>}
      <button type="submit" disabled={!destination || busy || checking || !title.trim() || !body.trim() || (review && all && confirm!=='全服發送')}>{review?'確認發送':'預覽'}</button>
    </form>
    <h3>最近發送</h3>
    {box?.audit?.map(a=><details key={a.id}><summary>{stamp(a.sent)} · {a.title}</summary>
      <p>{a.recipient || '全服'} · 玉石 {a.jade} · 已領 {a.claims} 人</p><p>{a.body}</p>
      {a.withdrawn ? '已撤回' : Date.parse(a.expires)<=Date.now() ? '已到期' :
        <button disabled={busy} onClick={()=>{if(window.confirm('撤回此信？已領取的玉石會保留。'))void run('withdraw',a.id);}}>撤回</button>}
    </details>)}
  </>;
}

export function InkMailbox({mail,close}:{mail:MailState;close:()=>void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const {box,busy,message,run} = mail;
  const [desk,setDesk] = useState(false);
  const [copied,setCopied] = useState('');
  useEffect(()=>{
    const dialog=ref.current!;
    showModalStable(dialog);
    void run('list');
    return ()=>dialog.close();
  },[run]);
  const letters = box?.letters ?? [];
  return createPortal(<dialog ref={ref} className="wy-panel wy-mail" aria-label="飛鴿傳書" onCancel={e=>{e.preventDefault();close();}}>
    <header><h2>{desk?'發信臺':'飛鴿傳書'}</h2><button onClick={close}>收起</button></header>
    <div className="wy-mail-actions">
      <button disabled={busy} onClick={()=>void run(desk?'audit':'list')}>刷新</button>
      {!desk && <button disabled={busy || !letters.some(claimable)} onClick={()=>void run('all')}>一鍵領取</button>}
      {box?.gm && <button disabled={busy} onClick={()=>{if(!desk)void run('audit');setDesk(!desk);}}>{desk?'信箱':'發信臺'}</button>}
    </div>
    <div role="status">{busy?'飛鴿在途…':message}</div>
    <div className="wy-panel-body">
      {desk && box?.gm ? <DispatchDesk {...mail}/> : <>
        {!letters.length && !busy && box && <p>暫無來信。公告與補償會送到這裏。</p>}
        {letters.map(l=><details key={l.id} onToggle={e=>{if(e.currentTarget.open && !l.read && !busy)void run('read',l.id);}}>
          <summary>{pendingLetter(l) && <i/>}{l.title}<small>{notice(l)?'公告':l.personal?'專函':'全服'} · {l.expired?'已結束':stamp(l.expires)+' 到期'}{l.jade>0 && (' · 玉石 '+l.jade+(l.claimed?' 已領':''))}</small></summary>
          <p>{l.body}</p>
          {claimable(l) && <button disabled={busy} onClick={()=>void run('claim',l.id)}>領取玉石 ＋{l.jade}</button>}
        </details>)}
        {box && <footer>玩家 UID · {box.uid}<button onClick={async()=>{
          try {await navigator.clipboard.writeText(box.uid);setCopied('已複製');} catch {setCopied('請記下上方 UID');}
        }}>{copied || '複製 UID'}</button></footer>}
      </>}
    </div>
  </dialog>,document.body);
}
