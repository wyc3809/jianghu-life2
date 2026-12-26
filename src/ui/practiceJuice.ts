/**
 * 點擊手感（2026-12-26 玩家揀 C「爽快」）：濺墨、飄字、頓悟大印、輕震畫面。
 * 參考點擊類手遊：每下即刻有回饋、數字飄起、連擊有節奏、隔一陣有一下大獎。
 *
 * - 全部用現有點陣墨跡（public/ink/art/fx/tap-*.webp），唔用 SVG、唔用螢光。
 * - 動畫統一經 anime.js；減少動態時只出飄字（唔濺墨、唔震）。
 * - 圖層 position:fixed、pointer-events:none，唔會推動任何版面（no-layout-shift）。
 * 規格見 .claude/skills/tap-feel/SKILL.md。
 */
import { animate } from 'animejs';
import { inkArtUrl } from './inkAssets';
import { motionReduced } from './inkMotion';

let layer: HTMLDivElement | null = null;
function fxLayer(): HTMLDivElement {
  if (layer?.isConnected) return layer;
  layer = document.createElement('div');
  layer.className = 'ink-juice-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  return layer;
}

function sprite(src: string, x: number, y: number, size: number): HTMLImageElement {
  const img = new Image();
  img.src = inkArtUrl(src);
  img.alt = '';
  img.className = 'ink-juice-sprite';
  Object.assign(img.style, { left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` });
  fxLayer().appendChild(img);
  return img;
}

/** 指尖濺墨：一團墨＋幾粒墨點散開；big＝頓悟版（多一層淡墨暈） */
export function juiceSplash(x: number, y: number, big = false): void {
  if (typeof document === 'undefined' || motionReduced()) return;
  const core = sprite('art/fx/tap-core.webp', x, y, big ? 140 : 84);
  animate(core, { scale: [0.3, 1.12], rotate: [0, 22], opacity: [0.78, 0], duration: big ? 520 : 360, ease: 'outCubic', onComplete: () => core.remove() });
  if (big) {
    const wash = sprite('art/fx/tap-wash.webp', x, y, 240);
    animate(wash, { scale: [0.4, 1.25], opacity: [0.45, 0], duration: 700, ease: 'outQuad', onComplete: () => wash.remove() });
  }
  const n = big ? 10 : 5;
  for (let i = 0; i < n; i += 1) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.6;
    const r = (big ? 80 : 44) + Math.random() * 30;
    const s = 7 + Math.random() * 9;
    const speck = sprite('art/fx/tap-speck.webp', x, y, s);
    animate(speck, {
      translateX: [0, Math.cos(a) * r], translateY: [0, Math.sin(a) * r + 16], scale: [1, 0.4], opacity: [0.85, 0],
      duration: 360 + Math.random() * 200, ease: 'outQuad', onComplete: () => speck.remove(),
    });
  }
}

export type JuiceTone = 'gain' | 'cost' | 'big';

/** 飄字：由指尖彈起再向上淡出；cost＝細灰字（扣銀兩） */
export function juiceFloat(text: string, x: number, y: number, tone: JuiceTone = 'gain', delay = 0): void {
  if (typeof document === 'undefined') return;
  const el = document.createElement('div');
  el.className = `ink-juice-float is-${tone}`;
  el.textContent = text;
  Object.assign(el.style, { left: `${x}px`, top: `${y}px` });
  fxLayer().appendChild(el);
  if (motionReduced()) { window.setTimeout(() => el.remove(), 700); return; }
  const drift = (Math.random() - 0.5) * 36;
  animate(el, {
    translateY: [0, -14, tone === 'big' ? -86 : -62], translateX: [0, drift * 0.3, drift],
    scale: [0.6, tone === 'big' ? 1.25 : 1.1, 1], opacity: [0, 1, 0],
    duration: tone === 'big' ? 1100 : 820, delay, ease: 'outCubic', onComplete: () => el.remove(),
  });
}

/** 頓悟大印：朱紅方印由大跌落再淡出 */
export function juiceStamp(char: string): void {
  if (typeof document === 'undefined') return;
  const el = document.createElement('div');
  el.className = 'ink-juice-stamp';
  el.textContent = char;
  fxLayer().appendChild(el);
  if (motionReduced()) { window.setTimeout(() => el.remove(), 700); return; }
  animate(el, {
    scale: [2.1, 0.94, 1, 1], rotate: [-14, -8, -8, -8], opacity: [0, 1, 1, 0],
    duration: 900, ease: 'outCubic', onComplete: () => el.remove(),
  });
}

/** 輕震：只郁指定元素（例如修煉卡），唔震成個畫面 */
export function juiceShake(target: HTMLElement | null, px = 4): void {
  if (!target || motionReduced()) return;
  animate(target, { translateX: [0, -px, px * 0.8, -px * 0.5, px * 0.3, 0], duration: 280, ease: 'outQuad' });
}

/** 合併同名數值行：「武學＋2」「武學＋1」→「武學＋3」；銀兩扣數分開 */
export function mergeDeltaLines(lines: readonly string[]): { gains: string[]; costs: string[] } {
  const sums = new Map<string, number>();
  const order: string[] = [];
  const costs: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    const m = /^(.+?)\s*([＋+－-])\s*(\d+)$/.exec(line);
    if (!m) { if (/熟練 \d+$/.test(line) && !order.includes(line)) { order.push(line); sums.set(line, NaN); } continue; }
    const [, name, sign, num] = m;
    if (name === '銀兩' && (sign === '－' || sign === '-')) { costs.push(`－${num}兩`); continue; }
    const v = Number(num) * (sign === '－' || sign === '-' ? -1 : 1);
    if (!sums.has(name!)) order.push(name!);
    sums.set(name!, (sums.get(name!) ?? 0) + v);
  }
  return { gains: order.map((n) => (Number.isNaN(sums.get(n)) ? n : `${n}${sums.get(n)! >= 0 ? '＋' : '－'}${Math.abs(sums.get(n)!)}`)), costs };
}
