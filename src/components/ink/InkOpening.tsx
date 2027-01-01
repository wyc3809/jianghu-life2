import { useEffect, useState } from 'react';
import { inkArtUrl } from '../../ui/inkAssets';
import { playOpeningDrop, playOpeningSeal } from '../../audio/inkAudio';
import './brand-opening.css';

// 每次冷啟動重新播放。只記住本次執行，回到封面時不重播。
let played = false;
export function shouldPlayOpening() {
  return !played && typeof window !== 'undefined';
}

function markPlayed() { played = true; }

export function InkOpening({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState(false);
  const [logo, setLogo] = useState(false);
  // WebView 可能喺背景預載，等首次可見先開始動畫同計時。
  const [started, setStarted] = useState(() => !document.hidden);
  const ready = started && title && logo;
  useEffect(() => {
    if (!started) {
      const start = () => { if (!document.hidden) setStarted(true); };
      document.addEventListener('visibilitychange', start);
      start();
      return () => document.removeEventListener('visibilitychange', start);
    }
    const finish = () => { markPlayed(); onDone(); };
    const hidden = () => { if (document.hidden) finish(); };
    const timer = window.setTimeout(finish, ready ? 4350 : 1800);
    const drop = ready ? window.setTimeout(playOpeningDrop, 360) : undefined;
    const sound = ready ? window.setTimeout(playOpeningSeal, 3070) : undefined;
    document.addEventListener('visibilitychange', hidden);
    hidden();
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(drop);
      window.clearTimeout(sound);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [started, ready, onDone]);

  return <button type="button" className="wy-opening" data-ready={ready}
    onClick={() => { markPlayed(); onDone(); }} aria-label="略過雲作工作室 Raindrop Studio 及江湖未央片頭">
    <span className="wy-studio">
      <img src={inkArtUrl('art/theme/raindrop.webp')} alt="" onLoad={() => setLogo(true)} onError={() => setLogo(true)} />
      <strong>雲作工作室</strong>
      <span lang="en">Raindrop Studio</span>
    </span>
    <img className="wy-range" src={inkArtUrl('art/gacha/reveal/mountains.webp')} alt="" />
    <img className="wy-bloom" src={inkArtUrl('art/fx/ink-bloom.webp')} alt="" />
    <span className="wy-drop" />
    <img className="wy-title" src={inkArtUrl('art/theme/weiyang-gold.webp')} alt="江湖未央"
      onLoad={() => setTitle(true)} onError={() => { markPlayed(); onDone(); }} />
    <span className="wy-chop" aria-hidden="true">未<br/>央</span>
    <img className="wy-fog" src={inkArtUrl('art/fx/mist.webp')} alt="" />
    <span className="wy-skip">略過 ›</span>
  </button>;
}
