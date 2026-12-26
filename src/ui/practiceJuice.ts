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

/**
 * 飄字（2026-12-26 改版）：毛筆字分「名」同「＋數」，墨化入場（由大而朦一下收實）、輕微歪、
 * 沿弧線向上飄走。唔用任何底框；只靠宣紙光暈令字喺圖上都睇得清。
 */
export function juiceFloat(text: string, x: number, y: number, tone: JuiceTone = 'gain', delay = 0): void {
  if (typeof document === 'undefined') return;
  const el = document.createElement('div');
  el.className = `ink-juice-float is-${tone}`;
  const m = /^(.*?)([＋－+\-]\d[\d,]*)(.*)$/.exec(text);
  if (m && tone !== 'cost') {
    const name = document.createElement('span');
    name.className = 'ink-juice-name';
    name.textContent = m[1]!;
    const num = document.createElement('b');
    num.className = 'ink-juice-num';
    num.textContent = m[2]! + m[3]!;
    el.append(name, num);
  } else {
    el.textContent = text;
  }
  Object.assign(el.style, { left: `${x}px`, top: `${y}px` });
  fxLayer().appendChild(el);
  if (motionReduced()) { window.setTimeout(() => el.remove(), 700); return; }
  const drift = (Math.random() - 0.5) * 40;
  const tilt = (Math.random() - 0.5) * 8;
  const rise = tone === 'big' ? 96 : tone === 'cost' ? 40 : 70;
  const life = tone === 'big' ? 1250 : tone === 'cost' ? 760 : 980;
  animate(el, {
    opacity: [{ to: 1, duration: life * 0.12 }, { to: 1, duration: life * 0.5 }, { to: 0, duration: life * 0.38 }],
    scale: [{ from: tone === 'cost' ? 0.9 : 1.7, to: 0.92, duration: life * 0.14, ease: 'outQuad' }, { to: 1.06, duration: life * 0.08 }, { to: 1, duration: life * 0.1 }],
    filter: [{ from: 'blur(5px)', to: 'blur(0px)', duration: life * 0.14 }],
    rotate: [{ from: tilt * 1.6, to: tilt, duration: life * 0.2 }],
    translateY: [{ to: -10, duration: life * 0.2, ease: 'outQuad' }, { to: -rise, duration: life * 0.8, ease: 'inQuad' }],
    translateX: [{ to: drift * 0.2, duration: life * 0.2 }, { to: drift, duration: life * 0.8, ease: 'outSine' }],
    delay, onComplete: () => el.remove(),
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
