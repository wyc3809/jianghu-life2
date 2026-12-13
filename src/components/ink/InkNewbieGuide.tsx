import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { economyDay } from '@core/life/accountEconomy';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkModal } from './InkModal';
import './newbie-guide.css';

type Scene = 'trial' | 'equip' | 'ready' | 'daily';
type Props = {
  title: string; children: ReactNode; onDismiss?: () => void; action?: ReactNode;
  scene?: Scene; home?: boolean; onClose?: () => void;
};

export function GuidePainting({scene}: {scene: Scene}) {
  return <img className="ink-guide-painting" data-scene={scene} src={inkArtUrl(`art/guide/${scene}.webp`)} alt="" draggable={false} />;
}

/** 讀演武台邊界，永遠唔將提示高度寫入任務欄。 */
function GuideCard({title, children, action, scene = 'equip', home, onDismiss, onClose}: Props) {
  const card = useRef<HTMLElement>(null);
  const [closed, setClosed] = useState(false);
  const close = () => { setClosed(true); onClose?.(); };
  useLayoutEffect(() => {
    const stage = home && document.querySelector<HTMLElement>('.ink-home-scene');
    const dialog = card.current?.parentElement;
    if (!stage || !dialog || closed) return;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      const available = dialog.clientHeight - rect.bottom;
      dialog.dataset.edge = available >= rect.top ? 'bottom' : 'top';
      dialog.style.setProperty('--guide-room', Math.floor(Math.max(available, rect.top)) + 'px');
    };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(dialog);
    const hud = document.querySelector('.ink-hud');
    if (hud) observer.observe(hud);
    measure();
    return () => observer.disconnect();
  }, [home, closed]);
  useEffect(() => {
    if (!home || closed) return;
    const outside = (event: PointerEvent) => {
      if (!card.current?.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('pointerdown',outside,true);
    document.addEventListener('keydown',escape);
    return () => {
      document.removeEventListener('pointerdown',outside,true);
      document.removeEventListener('keydown',escape);
    };
  }, [home,closed,onClose]);
  if (closed) return null;
  const content = (
    <article className="ink-newbie-guide" ref={card}>
      <GuidePainting scene={scene}/>
      <div className="ink-guide-copy"><h2>{title}</h2><p>{children}</p></div>
      <footer>
        {onDismiss && <button type="button" className="ink-guide-later" aria-label={scene === 'daily' ? '不再顯示每日提示' : '略過操作指引'} onClick={() => { close(); onDismiss(); }}>不再顯示</button>}
        {scene !== 'daily' && <span className="ink-guide-progress" aria-label={`第 ${['trial','equip','ready'].indexOf(scene)+1} 步，共 3 步`}>
          {['trial','equip','ready'].map(s => <i key={s} data-active={s === scene}/>)}
        </span>}
        {action && <button type="button" onClick={close}>收起</button>}
        {action ? <span className="ink-guide-action" onClick={close}>{action}</span>
          : <button className="ink-guide-action" type="button" onClick={close}>知道了</button>}
      </footer>
    </article>
  );
  // 台外卡片唔搶焦點，演武台照常繪圖同接收點按。
  return createPortal(home
    ? <aside className="ink-guide-dialog" aria-label={title} aria-live="polite">{content}</aside>
    : <InkModal className="ink-guide-dialog" aria-label={title} onDismiss={close}
        onClick={e => { if (e.target === e.currentTarget) close(); }}>{content}</InkModal>, document.body);
}

/** 父層人物／裝備原生視窗先開，下一幀才疊提示。 */
export function InkNewbieGuide(props: Props) {
  const [ready,setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return ready ? <GuideCard {...props}/> : null;
}

const DAILY_KEY = 'jianghu:guide-day';
const SILENT_KEY = 'jianghu:guide-muted';
export function useDailyGuide(seed: number, home: boolean, covered: boolean) {
  const [open,setOpen] = useState(false);
  const checked = useRef<string | null>(null);
  useEffect(() => {
    if (!home) { checked.current = null; setOpen(false); return; }
    const day = economyDay(Date.now());
    const visit = seed + ':' + day;
    if (checked.current === visit) {
      if (covered) setOpen(false);
      return;
    }
    checked.current = visit;
    try {
      const previous = localStorage.getItem(DAILY_KEY);
      localStorage.setItem(DAILY_KEY, day);
      setOpen(!covered && previous !== null && previous !== day && !localStorage.getItem(SILENT_KEY));
    } catch { setOpen(false); }
  }, [seed,home,covered]);
  return {
    open: open && !covered,
    close: () => setOpen(false),
    mute: () => { try { localStorage.setItem(SILENT_KEY,'1'); } catch { /* 私密瀏覽仍可收起 */ } },
  };
}
