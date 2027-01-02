import { useEffect, useRef, useState } from 'react';
import "./title-services.css";
import { inkArtUrl } from '../../ui/inkAssets';
import { notice, post, type Letter } from '../../cloud/mail';
import { APP_VERSION } from '../../version';
import { TITLE_TOOLS, TitleTools, type TitleTool } from './TitleTools';
import { InkPrivacyNote } from './InkPrivacyNote';
import { InkCloudSection } from './InkCloudSection';

const noticeVersion = 'EA0.165.1';

const resources = [
  'theme/raindrop', 'theme/town-manhua', 'theme/weiyang-gold',
  'fx/mist', 'gacha/reveal/mountains', 'fx/ink-bloom',
  ...TITLE_TOOLS.map(([,icon]) => 'icons/ui-' + icon + '-128'),
].map(path => inkArtUrl('art/' + path + '.webp'));

async function refreshImage(url: string, signal: AbortSignal) {
  const response = await fetch(url, { cache: 'reload', signal });
  if (!response.ok) throw new Error('image unavailable');
  const local = URL.createObjectURL(await response.blob());
  try {
    const image = new Image();
    image.src = local;
    await image.decode();
  } finally { URL.revokeObjectURL(local); }
}

function Repair() {
  const [status, setStatus] = useState<'initial'|'working'|'done'|'failed'>('initial');
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  async function repair() {
    if (job.current) return;
    const controller = new AbortController();
    job.current = controller;
    setStatus('working');
    const timer = window.setTimeout(() => controller.abort(), 20000);
    try {
      await Promise.all(resources.map(url => refreshImage(url, controller.signal)));
      setStatus(controller.signal.aborted ? 'failed' : 'done');
    } catch {
      controller.abort();
      setStatus('failed');
    } finally {
      window.clearTimeout(timer);
      job.current = null;
    }
  }
  return <>
    <p>片頭或千燈鎮畫面缺圖時，可重新讀取並檢查這些圖像。角色、玉石和存檔都會保留。</p>
    <p role="status">{status === 'working' ? '正在檢查圖像…' : status === 'failed' ? '部分圖像無法讀取，請檢查網絡後再試。' : status === 'done' ? '圖像檢查完成，請重新載入遊戲。' : ''}</p>
    {status === 'done'
      ? <button className="wy-action" onClick={() => location.reload()}>重新載入</button>
      : <button className="wy-action" disabled={status === 'working'} onClick={repair}>{status === 'failed' ? '再試一次' : '開始修復'}</button>}
  </>;
}

function Help() {
  const [message, setMessage] = useState('');
  return <>
    <details open><summary>換了手機，怎樣找回角色？</summary>
      <p>先在舊機綁定電郵，確認同步完成。新機在「帳戶」選「換機登入」，用同一電郵收取登入連結。未核對進度前，切勿刪除帳戶。</p>
    </details>
    <details><summary>畫面缺圖或讀不到存檔？</summary>
      <p>缺圖可用「修復」。若存檔讀取失敗，請先檢查網絡並重新讀取，保留原裝置上的資料。</p>
    </details>
    <details><summary>遊戲會收集甚麼資料？</summary><InkPrivacyNote /></details>
    <p>如問題仍未解決，可先記下版本、裝置型號及出錯前的操作。</p>
    <button className="wy-action" onClick={async () => {
      try { await navigator.clipboard.writeText('江湖未央 ' + APP_VERSION); setMessage('已複製版本資料'); }
      catch { setMessage('請記下版本 ' + APP_VERSION); }
    }}>複製版本資料</button>
    <p role="status">{message}</p>
  </>;
}

export function TitleServices() {
  const [tab, setTab] = useState<TitleTool | null>(null);
  const [bulletins,setBulletins] = useState<Letter[]>([]);
  useEffect(() => {
    let active = true;
    void post().then(box => {
      if (active) setBulletins(box.letters.filter(notice));
    }).catch(() => { /* 本機仍可閱讀版本公告 */ });
    return () => { active = false; };
  }, [tab]);
  const modal = useRef<HTMLDialogElement>(null);
  const [unread, setUnread] = useState(() => {
    try { return localStorage.getItem('wy.notice') !== noticeVersion; } catch { return true; }
  });
  return <>
    <TitleTools unread={unread || bulletins.some(l => !l.read)} onOpen={item => {
      setTab(item);
      modal.current?.showModal();
      modal.current?.querySelector(".wy-panel-body")?.scrollTo(0, 0);
      if (item[0] === '公告') {
        setUnread(false);
        for (const l of bulletins) if (!l.read) void post('read',l.id).catch(()=>{});
        try { localStorage.setItem('wy.notice', noticeVersion); } catch { /* Session only. */ }
      }
    }} />
    <dialog ref={modal} className="wy-panel" aria-labelledby="wy-panel-title" onClose={() => setTab(null)}>
      <header><h2 id="wy-panel-title">{tab?.[2]}</h2><button type="button" onClick={() => modal.current?.close()}>收起</button></header>
      <div className="wy-panel-body">
        {tab?.[0] === '公告' && <>
          {bulletins.map(l=><section key={l.id}><h3>{l.title}</h3><p style={{whiteSpace:'pre-wrap'}}>{l.body}</p></section>)}
          <h3>七日之約 · {noticeVersion}</h3>
          <p>到「日常 → 七日之約」完成七項任務，共可得 4,600 免費玉石、武學殘卷、淬鐵等物資，第七日另贈絕品鍛造台。新角色從首次建立雲端存檔起算，舊角色從更新後首次進入江湖起算。</p>
          <p>每日解鎖一份。提早完成亦計算，漏領可於七日內補領。</p>
          <h3>開卷新貌 · EA0.162.8</h3>
          <p>雲作工作室的雨滴落入群山，揭開千燈鎮的晨霧。輕觸畫面可略過片頭，點「江湖未央」四字可重播。</p>
          <h3>演武台 · 六段試煉</h3>
          <p>過了二十關，記得添置兵甲。四十一關起，留意首領出招時露出的破綻。遇上強敵，不妨換兩門熟招輪攻。</p>
        </>}
        {tab?.[0] === '帳戶' && <InkCloudSection atTitle />}
        {tab?.[0] === '客服' && <Help />}
        {tab?.[0] === '修復' && <Repair />}
      </div>
    </dialog>
  </>;
}
