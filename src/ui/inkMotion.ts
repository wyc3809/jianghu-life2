/**
 * 水墨動效工具（anime.js v4）：全遊戲 DOM 動畫共用一套節奏同緩動，
 * 唔好喺組件各自亂寫 keyframes。canvas（演武台角色）仍由 src/spar/engine.ts 自己播。
 *
 * - 只 import 用到嘅函數（tree-shake 後約十幾 KB）
 * - 減少動態（系統設定）時全部直接跳到終點，唔播
 * - 所有函數對 null / 已卸載元素安全
 *
 * 設計見 docs/architecture/adr-004-anime-js-ui-motion.md。
 */
import { animate, splitText, stagger, type JSAnimation } from 'animejs';
import { watchVisualActivity } from './visualActivity';

const enteringSurfaces = new WeakMap<HTMLElement, () => void>();

/** 次頁短促揭開，彈窗原位淡入；離場或減少動態立即還原原樣式。 */
export function inkSurfaceIn(target: HTMLElement | null, kind: 'page' | 'sheet' = 'page'): () => void {
  if (!target) return () => {};
  enteringSurfaces.get(target)?.();
  if (motionReduced() || document.hidden) return () => {};
  let stopped = false;
  let animation: JSAnimation | null = null;
  let unwatch = () => {};
  const stop = () => {
    if (stopped) return;
    stopped = true;
    animation?.revert();
    delete target.dataset.inkEntering;
    unwatch();
    enteringSurfaces.delete(target);
  };
  target.classList.add('ink-surface-managed');
  target.dataset.inkEntering = kind;
  enteringSurfaces.set(target, stop);
  animation = animate(target, {
    opacity: [.62, 1],
    ...(kind === 'page' ? { y: [10, 0] } : {}),
    duration: kind === 'sheet' ? 260 : 220,
    ease: 'outCubic',
    onComplete: stop,
  });
  unwatch = watchVisualActivity(active => { if (!active) stop(); }, { reduced: true });
  if (stopped) unwatch();
  return stop;
}

export type InkPressResponse = { release: () => void; cancel: () => void };
const pressResponses = new WeakMap<HTMLElement, InkPressResponse>();
const PRESS_VARS = ['--ink-key-scale','--ink-key-y','--ink-key-light','--ink-key-shadow','position'] as const;

/** 壓下／放手分開播，獨立CSS縮放不覆蓋原定位；快速點按仍有完整短回彈。 */
export function inkControlPress(target: HTMLElement, onSettled: () => void = () => {}): InkPressResponse {
  pressResponses.get(target)?.cancel();
  if (motionReduced() || document.hidden) {
    let settled = false;
    const finish = () => { if (!settled) { settled = true; onSettled(); } };
    return { release: finish, cancel: finish };
  }
  const previous = PRESS_VARS.map(name => [name,target.style.getPropertyValue(name),target.style.getPropertyPriority(name)] as const);
  // 透明命中層反向補償外觀縮放，保留原生按鈕click；不包裹或重排既有子元素。
  let hit = target.querySelector<HTMLElement>(':scope > .ink-key-hit');
  if (!hit) {
    hit = document.createElement('span'); hit.className = 'ink-key-hit'; hit.setAttribute('aria-hidden','true');
    target.appendChild(hit);
  }
  if (getComputedStyle(target).position === 'static') target.style.setProperty('position','relative');
  let animation: JSAnimation | null = null, stopped = false, released = false;
  let unwatch = () => {};
  const stop = () => {
    if (stopped) return;
    stopped = true; animation?.revert(); unwatch();
    for (const [name,value,priority] of previous) {
      if (value) target.style.setProperty(name,value,priority); else target.style.removeProperty(name);
    }
    target.classList.remove('ink-key-response'); delete target.dataset.inkPress;
    pressResponses.delete(target); onSettled();
  };
  const response: InkPressResponse = { cancel: stop, release: () => {
    if (stopped || released) return;
    released = true; animation?.cancel(); target.dataset.inkPress = 'release';
    // 短按亦先到壓低位置，畫面回饋不等待或重發真正click。
    animation = animate(target, {
      '--ink-key-scale': [{to:.94,duration:25},{to:1.022,duration:110},{to:1,duration:105}],
      '--ink-key-y': [{to:'2px',duration:25},{to:'-1px',duration:110},{to:'0px',duration:105}],
      '--ink-key-light': [{to:.9,duration:25},{to:1.035,duration:110},{to:1,duration:105}],
      '--ink-key-shadow': [{to:'0px',duration:25},{to:'3px',duration:110},{to:'0px',duration:105}],
      ease: 'outCubic', onComplete: stop,
    });
  }};
  target.classList.add('ink-key-response'); target.dataset.inkPress = 'down';
  for (const [name,value] of [['--ink-key-scale','1'],['--ink-key-y','0px'],['--ink-key-light','1'],['--ink-key-shadow','0px']]) target.style.setProperty(name!,value!);
  pressResponses.set(target,response);
  animation = animate(target, {
    '--ink-key-scale': .94, '--ink-key-y': '2px', '--ink-key-light': .9,
    duration: 55, ease: 'outQuad',
  });
  unwatch = watchVisualActivity(active => { if (!active) stop(); }, { reduced: true });
  if (stopped) unwatch();
  return response;
}

/** 節奏（毫秒）：同 CSS --motion-* 對齊 */
export const INK_MS = { quick: 200, base: 360, slow: 700, ritual: 1200 } as const;

/** 緩動：落筆（回彈少少）、蓋印（彈性）、墨散（慢收） */
export const INK_EASE = {
  brush: 'outBack(1.4)',
  stamp: 'outElastic(1, .55)',
  settle: 'outExpo',
  soft: 'outQuad',
} as const;

type El = Element | null | undefined;
type Els = El | ArrayLike<Element> | null | undefined;

export function motionReduced(): boolean {
  try {
    return document.documentElement.dataset.inkMotion === 'reduce'
      || (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  } catch {
    return false;
  }
}

function list(t: Els): Element[] {
  if (!t) return [];
  if (t instanceof Element) return [t];
  return Array.from(t as ArrayLike<Element>).filter(Boolean);
}

/** 受擊／扣血：左右震幾下 */
export function inkShake(target: El, px = 4, duration: number = 320): JSAnimation | null {
  if (!target || motionReduced()) return null;
  return animate(target, {
    x: [0, -px, px, -px * 0.6, px * 0.4, 0],
    duration,
    ease: INK_EASE.soft,
  });
}

/** 一組元素落筆式錯開出場（列表、格仔、按鈕） */
export function inkPopIn(targets: Els, opts: { delay?: number; step?: number; y?: number } = {}): JSAnimation | null {
  const els = list(targets);
  if (!els.length || motionReduced()) return null;
  return animate(els, {
    opacity: [0, 1],
    y: [opts.y ?? 12, 0],
    scale: [0.95, 1],
    delay: stagger(opts.step ?? 45, { start: opts.delay ?? 0 }),
    duration: INK_MS.base,
    ease: INK_EASE.brush,
  });
}

/** 題字：逐隻字由模糊墨點凝聚出嚟 */
export function inkRevealChars(target: El, opts: { delay?: number; step?: number } = {}): (() => void) | null {
  if (!target || motionReduced()) return null;
  const splitter = splitText(target as HTMLElement, { chars: true });
  const animation = animate(splitter.chars, {
    opacity: [0, 1],
    y: ['0.5em', '0em'],
    scale: [1.35, 1],
    filter: ['blur(5px)', 'blur(0px)'],
    delay: stagger(opts.step ?? 70, { start: opts.delay ?? 0 }),
    duration: INK_MS.slow,
    ease: INK_EASE.brush,
  });
  return () => { animation.revert(); splitter.revert(); };
}

/** 蓋印：由大縮落、彈一彈 */
export function inkStamp(target: El, delay = 0): JSAnimation | null {
  if (!target || motionReduced()) return null;
  return animate(target, {
    scale: [1.7, 1],
    rotate: [-10, -3],
    opacity: [0, 1],
    delay,
    duration: INK_MS.slow,
    ease: INK_EASE.stamp,
  });
}

/** 裝備結果：小印先落，數字短促回彈，所有動作限制在屬性行內。 */
export function inkEquipmentRowsIn(container: HTMLElement | null): () => void {
  if (!container?.querySelector('[data-stat-stamp]') || motionReduced() || document.hidden) return () => {};
  const selector = (part: string) => container.querySelectorAll<HTMLElement>(`[data-stat-${part}]`);
  const animations = [
    animate(selector('stamp'), {
      opacity: [0, 1], y: [-8, 0], scale: [1.22, 1], rotate: [-6, 0],
      delay: stagger(110), duration: 215, ease: 'outCubic',
    }),
    animate(selector('label'), {
      opacity: [0, 1], x: [-4, 0],
      delay: stagger(110, { start: 38 }), duration: 180, ease: 'outCubic',
    }),
    animate(selector('value'), {
      opacity: [0, 1], scale: [.91, 1], y: [3, 0],
      delay: stagger(110, { start: 70 }), duration: 245, ease: 'outBack(1.8)',
    }),
  ];
  const stop = () => animations.forEach((animation) => animation.revert());
  const unwatch = watchVisualActivity((active) => { if (!active) stop(); }, { reduced: true });
  return () => { unwatch(); stop(); };
}

/** 數字由 from 滾到 to（format 自定，例如 k/m 簡寫） */
export function inkCountTo(
  target: El,
  from: number,
  to: number,
  format: (n: number) => string = (n) => Math.round(n).toLocaleString('en-US'),
  duration: number = INK_MS.slow,
): JSAnimation | null {
  if (!target) return null;
  if (motionReduced() || from === to) {
    target.textContent = format(to);
    return null;
  }
  const o = { v: from };
  return animate(o, {
    v: to,
    duration,
    ease: INK_EASE.settle,
    onUpdate: () => {
      target.textContent = format(o.v);
    },
  });
}

/** 紙張翻入：過月、換頁 */
export function inkPageIn(target: El): JSAnimation | null {
  if (!target || motionReduced()) return null;
  return animate(target, {
    opacity: [0, 1],
    y: [14, 0],
    rotateX: [-16, 0],
    duration: INK_MS.slow,
    ease: INK_EASE.brush,
  });
}

/** 卡由墨點展開：事件卡入場 */
export function inkCardIn(target: El): JSAnimation | null {
  if (!target || motionReduced()) return null;
  return animate(target, {
    opacity: [0, 1],
    scale: [0.82, 1],
    rotate: [-3, 0],
    filter: ['blur(6px)', 'blur(0px)'],
    duration: INK_MS.slow,
    ease: INK_EASE.brush,
  });
}

/** 導航圖示：跳一跳、擺一擺 */
export function inkHop(target: El): JSAnimation | null {
  if (!target || motionReduced()) return null;
  return animate(target, {
    y: [0, -7, 0],
    rotate: [0, -8, 0],
    scale: [1, 1.14, 1],
    duration: INK_MS.slow,
    ease: INK_EASE.soft,
  });
}

/** 任意 CSS 變數由 from 滑到 to（例如血條殘影 --pct） */
export function inkTweenVar(
  target: El,
  name: string,
  from: number,
  to: number,
  opts: { delay?: number; duration?: number } = {},
): JSAnimation | null {
  const el = target as HTMLElement | null | undefined;
  if (!el) return null;
  if (motionReduced()) {
    el.style.setProperty(name, String(to));
    return null;
  }
  const o = { v: from };
  el.style.setProperty(name, String(from));
  return animate(o, {
    v: to,
    delay: opts.delay ?? 0,
    duration: opts.duration ?? INK_MS.slow,
    ease: INK_EASE.soft,
    onUpdate: () => el.style.setProperty(name, o.v.toFixed(2)),
  });
}

/**
 * 貨幣增加：金色掃光由左掃到右（CSS 用 --glint 0→1 定位高光帶，見 `.ink-glint`）。
 * 減少動態時唔播。
 */
export function inkGlint(target: El, delay = 0): JSAnimation | null {
  const el = target as HTMLElement | null | undefined;
  if (!el || motionReduced()) return null;
  el.classList.add('is-glinting');
  const o = { v: 0 };
  el.style.setProperty('--glint', '0');
  return animate(o, {
    v: 1,
    delay,
    duration: INK_MS.slow,
    ease: INK_EASE.soft,
    onUpdate: () => el.style.setProperty('--glint', o.v.toFixed(3)),
    onComplete: () => el.classList.remove('is-glinting'),
  });
}

/** 第26項B：全屏宣紙淡入，再用位圖墨暈揭幕；減少動態只作140ms淡入。 */
export function inkBattleReveal(target: HTMLElement, draw: (progress: number) => void, onComplete: () => void, reduced = false): () => void {
  const quiet = reduced || motionReduced();
  const state = { progress: 0 };
  target.style.opacity = quiet ? '1' : '0';
  draw(0);
  const animation = animate(state, {
    progress: 1,
    duration: quiet ? 140 : 720,
    ease: 'linear',
    onUpdate: () => {
      target.style.opacity = quiet ? '1' : String(Math.min(1, state.progress / .25));
      draw(state.progress);
    },
    onComplete,
  });
  return () => animation.cancel();
}
