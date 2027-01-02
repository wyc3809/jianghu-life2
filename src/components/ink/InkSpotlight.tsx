import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { inkArtUrl } from '../../ui/inkAssets';
import './spotlight.css';

type Props = {
  /** 要按嗰個掣 */
  target: string;
  children: string;
  onClose: () => void;
  /** 唔再出指引 */
  onSkip: () => void;
};
type Box = { x: number; y: number; w: number; h: number; host: HTMLElement };

/**
 * 指引：成版微暗，只留低要按嗰個掣。掣照常可以按；按其他位置就收起。
 * 圖層固定喺畫面上面，唔佔位、唔推郁任何嘢（.claude/rules/no-layout-shift.md）。
 */
export function InkSpotlight({ target, children, onClose, onSkip }: Props) {
  const [box, setBox] = useState<Box | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0, last = '', steady = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      const el = document.querySelector<HTMLElement>(target);
      const r = el?.getBoundingClientRect();
      // 目標未出、仲喺度郁，或者畀其他彈窗遮住，就唔顯示
      const covered = [...document.querySelectorAll('dialog[open]')].some(d => !d.contains(el));
      const next = r && r.width > 0 && !covered ? [r.x, r.y, r.width, r.height].map(Math.round).join() : '';
      steady = next === last ? steady + 1 : 0;
      last = next;
      if (!next) setBox(old => old && null);
      else if (steady === 8) setBox({ x: r!.x, y: r!.y, w: r!.width, h: r!.height, host: el!.closest('dialog') ?? document.body });
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [target]);
  useEffect(() => {
    if (!box) return;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [box, onClose]);
  // 換裝頁係原生彈窗，要入同一層先喺佢上面
  useLayoutEffect(() => { try { layer.current?.showPopover?.(); } catch { /* 舊瀏覽器用固定圖層 */ } }, [box?.host]);
  if (!box) return null;
  const pad = 10, top = Math.max(0, box.y - pad), left = Math.max(0, box.x - pad);
  const right = Math.min(innerWidth, box.x + box.w + pad), bottom = Math.min(innerHeight, box.y + box.h + pad);
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const ring = Math.max(box.w, box.h) + 34;
  const above = cy > innerHeight / 2;
  const edge = ring / 2 * Math.min(1, (box.h + 34) / ring) + 14;
  const shade = { left: 0, top: 0, right: 0, bottom: 0 };
  return createPortal(
    <div ref={layer} popover="manual" className="ink-spot" role="status" aria-live="polite">
      <div className="ink-spot-shade" aria-hidden style={{ maskImage: `radial-gradient(${box.w / 2 + 26}px ${box.h / 2 + 26}px at ${cx}px ${cy}px, transparent 72%, #000)`, WebkitMaskImage: `radial-gradient(${box.w / 2 + 26}px ${box.h / 2 + 26}px at ${cx}px ${cy}px, transparent 72%, #000)` }} />
      {[{ ...shade, bottom: 'auto', height: top }, { ...shade, top: bottom }, { ...shade, top, bottom: innerHeight - bottom, right: 'auto', width: left }, { ...shade, top, bottom: innerHeight - bottom, left: right }]
        .map((style, i) => <div key={i} className="ink-spot-edge" style={style} onClick={onClose} />)}
      <img className="ink-spot-ring" src={inkArtUrl('art/ui/brush-ring.webp')} alt="" draggable={false}
        style={{ left: cx, top: cy, width: box.w + 34, height: box.h + 34 }} />
      <div className="ink-spot-copy" data-above={above || undefined} style={above ? { bottom: innerHeight - cy + edge } : { top: cy + edge }}>
        <p>{children}</p>
        <button type="button" onClick={onSkip}>略過指引</button>
      </div>
    </div>, box.host);
}
