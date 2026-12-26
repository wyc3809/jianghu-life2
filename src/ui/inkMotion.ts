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
import { inkArtUrl } from './inkAssets';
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
const PRESS_VARS = ['--ink-key-scale','--ink-key-sx','--ink-key-sy','--ink-key-y','--ink-key-light','--ink-key-sat','position'] as const;
type PressOptions = {scale:number; dot:boolean; point?:{x:number;y:number}; dark?:boolean};
export function inkDotUrl(){ return inkArtUrl('art/ui/ink-dot.webp'); }

/** 墨跡同回彈各自計時，最後一個完成先回收按鍵狀態。 */
export function inkControlPress(target: HTMLElement, onSettled: () => void = () => {},
  options: PressOptions = {scale:.92,dot:false}): InkPressResponse {
  pressResponses.get(target)?.cancel();
  if (motionReduced() || document.hidden) {
    let settled = false;
    const finish = () => { if (!settled) { settled = true; onSettled(); } };
    return { release: finish, cancel: finish };
  }
  const previous = PRESS_VARS.map(name => [name,target.style.getPropertyValue(name),target.style.getPropertyPriority(name)] as const);
  const style = getComputedStyle(target);
  const rect = options.dot ? target.getBoundingClientRect() : null;
  const rgb = style.backgroundColor?.match(/[\d.]+/g)?.map(Number);
  const dark = options.dark || (rgb && (rgb[3]??1)>.5 && rgb[0]*.3+rgb[1]*.59+rgb[2]*.11<145);
  const scale = options.scale;
  if (style.position === 'static') target.style.setProperty('position','relative');
  const layer = document.createElement('span');
  layer.className = 'ink-key-hit';
  layer.setAttribute('aria-hidden','true');
  target.appendChild(layer);
  let animation: JSAnimation | null = null, bloom: JSAnimation | null = null;
  let stopped = false, released = false, bounced = false;
  let unwatch = () => {};
  const stop = () => {
    if (stopped) return;
    stopped = true; animation?.cancel(); bloom?.cancel(); layer.remove(); unwatch();
    for (const [name,value,priority] of previous) {
      if (value) target.style.setProperty(name,value,priority); else target.style.removeProperty(name);
    }
    target.classList.remove('ink-key-response'); delete target.dataset.inkPress;
    pressResponses.delete(target); onSettled();
  };
  if (rect && rect.width && rect.height) {
    const dot = document.createElement('span');
    dot.className = 'ink-key-dot';
    const size = Math.min(155,Math.max(44,Math.min(rect.width,rect.height)*1.38))*(scale===.9?1.45:1);
    const x = options.point ? options.point.x-rect.left : rect.width/2;
    const y = options.point ? options.point.y-rect.top : rect.height/2;
    Object.assign(dot.style,{left:x-size/2+'px',top:y-size/2+'px',width:size+'px',height:size+'px',
      backgroundColor:dark?'#fff9e9':'#241b14', maskImage:'url("'+inkDotUrl()+'")'});
    layer.appendChild(dot);
    bloom = animate(dot,{scale:[.2,1.6],opacity:[.35,0],duration:420,ease:'linear',
      onComplete:()=>{dot.remove();bloom=null;if(bounced)stop();}});
  }
  const response: InkPressResponse = { cancel: stop, release: () => {
    if (stopped || released) return;
    released = true; animation?.cancel(); target.dataset.inkPress = 'release';
    const frames = (first:number|string,peak:number|string,end:number|string) =>
      [{to:first,duration:25},{to:peak,duration:110},{to:end,duration:105}];
    animation = animate(target, {
      // 2026-12-26 點擊手感加強：放手時壓扁→拉長→回正（squash & stretch），主要掣彈多啲
      ...(scale===1 ? {} : {
        '--ink-key-scale': frames(scale,scale<=.9?1.05:1.03,1),
        '--ink-key-sx': frames(1.04,.97,1),
        '--ink-key-sy': frames(.94,1.04,1),
        '--ink-key-y': frames('2px','-1px','0px'),
      }),
      '--ink-key-light': frames(.88,1,1),
      '--ink-key-sat': frames(1.1,1,1),
      ease:'outCubic', onComplete:()=>{bounced=true;if(!bloom)stop();},
    });
  }};
  target.classList.add('ink-key-response'); target.dataset.inkPress = 'down';
  for (const name of PRESS_VARS.slice(0,-1)) target.style.setProperty(name,name==='--ink-key-y'?'0px':'1');
  pressResponses.set(target,response);
  animation = animate(target, {
    ...(scale===1 ? {} : {'--ink-key-scale':scale,'--ink-key-sx':1.04,'--ink-key-sy':.94,'--ink-key-y':'2px'}),
    '--ink-key-light':.88,'--ink-key-sat':1.1,
    duration:80,ease:'outQuad',
  });
  unwatch = watchVisualActivity(active => { if (!active) stop(); }, { reduced: true });
  if (stopped) unwatch();
  return response;
}

export function inkTabSlide(line:HTMLElement,x:number,y:number,width:number,first:boolean){
  const dest={x,y,scaleX:width/100};
  if(first||motionReduced()||document.hidden){
    line.style.transform='translateX('+x+'px) translateY('+y+'px) scaleX('+dest.scaleX+')';
    return null;
  }
  return animate(line,{...dest,duration:260,ease:'outCubic'});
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
export function inkShake(target: El, px = 4, duration: number = 320, onComplete?: () => void): JSAnimation | null {
  if (!target || motionReduced()) return null;
  return animate(target, {
    x: [0, -px, px, -px * 0.6, px * 0.4, 0],
    ...(onComplete ? {onComplete} : {}),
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
  const button = target.parentElement;
  if (button) animate(button, {'--nav-brush-opacity':[0,1],duration:260,ease:'outCubic',
    onComplete:()=>button.style.removeProperty('--nav-brush-opacity')});
  return animate(target, {
    y: [0, -4, 0],
    duration: 300,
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

/** 賽季山嵐：只搬移兩條可接合嘅雲帶，圖、字、人物保持原位。 */
export function inkSeasonMist(root: HTMLElement) {
  const layers = Array.from(root.querySelectorAll<HTMLElement>('.season-mist'));
  const loops = layers.map((layer,i) => animate(layer,{
    x: ['-50%', '0%'], duration:i===0?26000:16000, ease:'linear', loop:true, autoplay:false,
  }));
  const unwatch = watchVisualActivity(active => {
    for(const loop of loops) if(active) loop.play(); else loop.pause();
  },{element:root,reduced:true});
  return () => { unwatch(); for(const loop of loops) loop.revert(); };
}

/** 庭院遠葉由簷下飄落，近葉只越過衣襬。每分鐘整數圈，回捲時葉片已淡出。 */
export function inkCourtyardLeaves(layer: HTMLElement | null, near: boolean) {
  if (!layer) return;
  const leaves = Array.from(layer.querySelectorAll('img'));
  const clock = { minute: 0 };
  const loop = animate(clock, {
    minute: [0, 1], duration: 60000, ease: 'linear', loop: true, autoplay: false,
    onUpdate: () => {
      leaves.forEach((leaf, i) => {
        const p = (clock.minute * ((near ? 9 : 5) + i % 3) + i * .37 + .09) % 1;
        const turn = p * Math.PI * 2 + i * 2.4;
        const sway = Math.sin(turn * 1.5);
        const x = near ? 17 + 66 * p + 10 * sway : 31 + (i % 2 ? 34 : 0) + 7 * sway + 5 * p;
        const y = (near ? 43 + 55 * p : 98 * p) + (near ? 5 : 3) * Math.sin(turn * 2);
        const tilt = 48 + 61 * Math.sin(turn) + 14 * i;
        leaf.style.transform = `translate3d(${x}cqw,${y}cqh,0) translate(-50%,-50%) rotate(${tilt}deg) scaleX(${.62 + .38 * sway})`;
        leaf.style.opacity = String(Math.min(1, p * 8, (1 - p) * 7) * (near ? .93 : .65));
      });
    },
  });
  const stop = watchVisualActivity(active => {
    if (active) loop.play(); else loop.pause();
  }, { element: layer, reduced: true, dialogs: true, covered: true });
  return () => { stop(); loop.revert(); };
}

/** 同遊實景微風輕拂，腳底與名牌留在原位。 */
export function inkRidgeWind(root:HTMLElement){
  const figures=[...root.querySelectorAll<HTMLElement>('.ridge-player canvas')];
  const loops=figures.map((figure,i)=>animate(figure,{
    skewX:[-.23,.23,-.23],duration:3900+i*410,ease:'inOutSine',loop:true,autoplay:false,
  }));
  const stop=watchVisualActivity(active=>loops.forEach(loop=>active?loop.play():loop.pause()),{element:root,reduced:true,dialogs:true,covered:true});
  return ()=>{stop();loops.forEach(loop=>loop.revert());};
}

export function inkRidgeStrike(root:HTMLElement,fromRight:boolean){
  const fighters=root.querySelectorAll('img'),blade=root.querySelector('i');
  const actor=fighters[fromRight?1:0];
  if(!actor||!blade)return;
  const lunge=animate(actor,{marginLeft:['0%',fromRight?'-6%':'6%','0%'],duration:560,ease:'outQuad'});
  const flash=animate(blade,{opacity:[0,1,0],delay:80,duration:330});
  return ()=>{lunge.revert();flash.revert();};
}
