/**
 * 背景音樂播放器：按目前畫面揀曲，換曲時淡入淡出，循環播放。
 * 用 <audio> 串流（唔會一次解碼成大檔），經 Web Audio GainNode 控音量（iOS 嘅 audio.volume 唯讀）。
 * 未有音檔嗰首自動跳去 fallback；全部冇就靜音，唔報錯。
 * 第一次觸碰先開聲（瀏覽器自動播放限制）；分頁收埋就暫停。
 */
import { useEffect } from 'react';
import { BGM_CROSSFADE_MS, BGM_MASTER, type BgmScene, type BgmTrack } from '@data/redesign/bgmParams';
import { pickBgmScene, resolveBgmTrack } from './bgmScene';
import { getAudioMix, onAudioMixChange } from './inkAudio';

interface Voice { el: HTMLAudioElement; gain: GainNode | null; track: BgmTrack }

const counts = new Map<BgmScene, number>();
const missing = new Set<string>();
let ctx: AudioContext | null = null;
let current: Voice | null = null;
let unlocked = false;
let started = false;

const musicLevel = () => { const m = getAudioMix(); return m.musicOn ? m.musicLevel / 100 : 0; };
const targetGain = (t: BgmTrack) => BGM_MASTER * t.gain * musicLevel();
const url = (file: string) => `${import.meta.env.BASE_URL || '/'}audio/bgm/${file}`;

function audioCtx(): AudioContext | null {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    ctx = AC ? new AC() : null;
  } catch { ctx = null; }
  return ctx;
}

/** 音量漸變：有 GainNode 用排程，冇就逐格改 element.volume */
function ramp(v: Voice, to: number, ms: number, done?: () => void) {
  if (v.gain && ctx) {
    const g = v.gain.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + ms / 1000);
    if (done) setTimeout(done, ms + 50);
    return;
  }
  const from = v.el.volume, t0 = performance.now();
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / Math.max(1, ms));
    v.el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k < 1) requestAnimationFrame(step); else done?.();
  };
  requestAnimationFrame(step);
}

function makeVoice(track: BgmTrack): Voice {
  const el = new Audio();
  el.src = url(track.file); el.loop = true; el.preload = 'auto'; el.crossOrigin = 'anonymous';
  (el as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;
  let gain: GainNode | null = null;
  const c = audioCtx();
  if (c) {
    try { gain = c.createGain(); gain.gain.value = 0; c.createMediaElementSource(el).connect(gain); gain.connect(c.destination); }
    catch { gain = null; }
  }
  if (!gain) el.volume = 0;
  return { el, gain, track };
}

function stopVoice(v: Voice, ms: number) {
  ramp(v, 0, ms, () => { v.el.pause(); v.el.removeAttribute('src'); v.el.load(); v.gain?.disconnect(); });
}

/** 按目前開住嘅畫面同設定，決定播乜（重複呼叫安全） */
function sync() {
  if (!unlocked || typeof document === 'undefined') return;
  const track = musicLevel() > 0 && !document.hidden ? resolveBgmTrack(pickBgmScene(counts.keys()), missing) : null;
  if (current && (!track || current.track.file !== track.file)) { stopVoice(current, BGM_CROSSFADE_MS); current = null; }
  if (!track) return;
  if (current) { ramp(current, targetGain(track), 300); return; }
  const v = makeVoice(track);
  current = v;
  v.el.addEventListener('error', () => {
    // 未有音檔：記低，改播 fallback
    missing.add(track.file);
    if (current === v) { current = null; v.gain?.disconnect(); sync(); }
  }, { once: true });
  void ctx?.resume().catch(() => {});
  v.el.play().then(() => ramp(v, targetGain(track), BGM_CROSSFADE_MS)).catch(() => {});
}

function start() {
  if (started || typeof window === 'undefined') return;
  started = true;
  const unlock = () => {
    unlocked = true;
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    sync();
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && current) { current.el.pause(); return; }
    if (current) { void ctx?.resume().catch(() => {}); void current.el.play().catch(() => {}); }
    sync();
  });
  onAudioMixChange(sync);
}

/** 畫面開住期間登記場景（可疊；最優先嗰個播） */
export function useBgmScene(scene: BgmScene | null) {
  useEffect(() => {
    start();
    if (!scene) return;
    counts.set(scene, (counts.get(scene) ?? 0) + 1);
    sync();
    return () => {
      const n = (counts.get(scene) ?? 1) - 1;
      if (n > 0) counts.set(scene, n); else counts.delete(scene);
      sync();
    };
  }, [scene]);
}
