import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNewsFeed, type NewsLine } from '../../online/newsFeed';
import './news-scroll.css';

/** 每條停留時間 */
const HOLD_MS = 4200;

/**
 * 江湖快報卷軸（2026-12-20 玩家要求：喺畫面上方用卷軸顯示，過一月事件時唔出）。
 * 固定喺頂部浮層，唔佔版面、唔推郁演武台（.claude/rules/no-layout-shift.md）；撳一下即收。
 */
export function InkNewsScroll({ paused }: { paused: boolean }) {
  const queueLen = useNewsFeed(s => s.queue.length);
  const take = useNewsFeed(s => s.take);
  const [line, setLine] = useState<NewsLine | null>(null);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (paused || line || !queueLen) return;
    const t = window.setTimeout(() => { if (!document.querySelector('dialog[open]')) setLine(take()); }, 600);
    return () => window.clearTimeout(t);
  }, [paused, line, queueLen, take]);
  useEffect(() => {
    if (!line) return;
    const roll = window.setTimeout(() => setClosing(true), HOLD_MS);
    return () => window.clearTimeout(roll);
  }, [line]);
  useEffect(() => {
    if (!closing) return;
    const t = window.setTimeout(() => { setLine(null); setClosing(false); }, 420);
    return () => window.clearTimeout(t);
  }, [closing]);
  useEffect(() => { if (paused && line) setClosing(true); }, [paused, line]);
  if (!line) return null;
  // 放 body：避開父層 transform 令 fixed 錯位
  return createPortal(<div className={`ink-news-scroll${closing ? ' is-closing' : ''}${line.mine ? ' is-mine' : ''}`} role="status" aria-live="polite" onClick={() => setClosing(true)}>
    <span className="ink-news-rod" aria-hidden />
    <p><b>江湖快報</b>{line.text}</p>
    <span className="ink-news-rod" aria-hidden />
  </div>, document.body);
}
