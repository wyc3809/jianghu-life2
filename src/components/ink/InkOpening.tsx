import { useEffect, useState } from 'react';
import { inkArtUrl } from '../../ui/inkAssets';
import { playOpeningSeal } from '../../audio/inkAudio';
import './brand-opening.css';

const seenKey = 'weiyang.opening.v1';
let played = false;
export function shouldPlayOpening() {
  if (played || typeof window === 'undefined') return false;
  try { return window.localStorage.getItem(seenKey) !== '1'; }
  catch { return true; }
}

function markPlayed() {
  played = true;
  try { window.localStorage.setItem(seenKey, '1'); }
  catch { /* Private browsing still gets a session-only guard. */ }
}

export function InkOpening({ onDone }: { onDone: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const finish = () => { markPlayed(); onDone(); };
    const hidden = () => { if (document.hidden) finish(); };
    const timer = window.setTimeout(finish, ready ? 2550 : 1200);
    const sound = ready ? window.setTimeout(playOpeningSeal, 1270) : undefined;
    document.addEventListener('visibilitychange', hidden);
    hidden();
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(sound);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [ready, onDone]);

  return <button type="button" className="wy-opening" data-ready={ready}
    onClick={() => { markPlayed(); onDone(); }} aria-label="略過江湖未央片頭">
    <img className="wy-range" src={inkArtUrl('art/gacha/reveal/mountains.webp')} alt="" />
    <img className="wy-bloom" src={inkArtUrl('art/fx/ink-bloom.webp')} alt="" />
    <span className="wy-drop" />
    <img className="wy-title" src={inkArtUrl('art/theme/weiyang-gold.webp')} alt="江湖未央"
      onLoad={() => setReady(true)} onError={() => { markPlayed(); onDone(); }} />
    <span className="wy-chop" aria-hidden="true">未<br/>央</span>
    <img className="wy-fog" src={inkArtUrl('art/fx/mist.webp')} alt="" />
    <span className="wy-skip">略過 ›</span>
  </button>;
}
