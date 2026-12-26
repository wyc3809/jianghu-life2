import { playInkTap } from '../audio/inkAudio';
import { installTabBrush } from './tabBrush';
import { pressPlan } from './pressPlan';
import { inkControlPress, inkDotUrl, inkShake, motionReduced, type InkPressResponse } from './inkMotion';

const PRESS_SEL = 'button,[role="button"],[role="tab"],summary,a[href],.ink-btn,.ink-choice,.ink-tab';
const PRESSED = 'is-pressed';
function plan(el:HTMLElement, disabled=false) {
  return pressPlan({
    disabled, reduced:motionReduced(),
    stationary: el.matches('[data-ink-stationary]') || el.matches('.ink-map-destination,.ink-spar-slot *,.ink-spar-stage *,.ink-spar-battle-canvas *,.ink-swipe-card,.ink-swipe-card *'),
    primary: el.matches('.ink-btn--primary,.ink-equipment-confirm,.ink-martial-confirm,.ink-codex-pulls button,.ink-nav-center,[data-ink-weight="firm"]'),
    small: el.matches('[data-ink-weight="small"],[role="tab"],.ink-school-tabs button,.guild-tabs button,.live-tabs button,.live-speech,.live-quote,.live-msg-body button,.live-sys,.live-chips button,.live-room-row,.ink-bitlife-row,.ink-practice-btn,.ink-text-btn,li button,summary,a[href],[class$="-row"]'),
    label: el.textContent ?? '',
  });
}

function findPressable(el: EventTarget | null): HTMLElement | null {
  if (!(el instanceof Element)) return null;
  const hit = el.closest(PRESS_SEL);
  if (!(hit instanceof HTMLElement) || hit.closest('[disabled],[aria-disabled="true"],[inert]')) return null;
  return hit;
}

/** 共用按壓回饋；捲動／離場即取消，保留原生點擊與鍵盤行為，不截取手勢或重發指令。 */
export function installPressFeedback(): () => void {
  if (typeof document === 'undefined') return () => {};
  const disposeBrush = installTabBrush();
  if (typeof Image !== 'undefined') {
    const image=new Image(); image.src=inkDotUrl(); void image.decode?.().catch(()=>{});
  }
  let shake:ReturnType<typeof inkShake> = null;
  let current: HTMLElement | null = null;
  let response: InkPressResponse | null = null;
  let owner: HTMLElement | null = null;
  let pointerId: number | null = null;
  let origin = { x: 0, y: 0 };
  const clear = () => {
    if (current && pointerId !== null) {
      try { if (current.hasPointerCapture?.(pointerId)) current.releasePointerCapture(pointerId); } catch { /* 指針可能已由瀏覽器取消 */ }
    }
    shake?.revert();shake=null;
    response?.cancel(); response = null;
    owner=null;
    current?.classList.remove(PRESSED);
    current = null;
    pointerId = null;
  };
  const begin = (target: HTMLElement, event?: PointerEvent) => {
    const weight=plan(target);
    const map=target.matches('.ink-map-destination');
    if (weight.kind==='stationary' && !map) return;
    const point=event ? {x:event.clientX,y:event.clientY} : undefined;
    current=target;
    pointerId=event?.pointerId??null;
    if(point) origin=point;
    if (!map && event) {
      try { target.setPointerCapture?.(event.pointerId); } catch { /* 已取消的指針不重建 */ }
    }
    // 減少動態仍然即時壓暗。地圖自有落筆效果。
    if (weight.dot) {
      owner=target;
      response=inkControlPress(target,()=>{owner=null;response=null;},{
        ...weight,point,
        dark:target.matches('.ink-btn--primary,.ink-quick-btn,.ink-person-gear-slot,.ink-tab,.ink-nav-center,.is-hot,.live-activities,.live-compose button[type="submit"],.live-bandit button:last-child,[data-ink-dark]'),
      });
    }
    target.classList.add(PRESSED);
  };
  const release = () => {
    current?.classList.remove(PRESSED); response?.release();
    current = null; pointerId = null;
  };
  const onDown = (e: PointerEvent) => {
    if ((e.button != null && e.button !== 0) || e.isPrimary === false) return;
    clear();
    const target = findPressable(e.target);
    if (target) { begin(target,e); return; }
    if (!(e.target instanceof Element)) return;
    const blocked=e.target.closest<HTMLElement>('button:disabled,[aria-disabled="true"]');
    if (!blocked || blocked.closest('[inert]')) return;
    const weight=plan(blocked,true);
    if (weight.kind!=='disabled') return;
    playInkTap('light');
    if(weight.shake) {
      owner=blocked; pointerId=e.pointerId; origin={x:e.clientX,y:e.clientY};
      shake=inkShake(blocked,2,180,()=>{
        if (owner===blocked) clear();
      });
    }
  };
  const onMove = (e: PointerEvent) => {
    if (pointerId === e.pointerId && Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 10) clear();
  };
  const onUp = (e: PointerEvent) => {
    if (pointerId == null || e.pointerId !== pointerId) return;
    if (shake) { pointerId=null; return; }
    if (current && findPressable(e.target) === current) release(); else clear();
  };
  const onCancel = (e: PointerEvent) => { if (e.pointerId === pointerId) clear(); };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    const target = findPressable(e.target);
    if (!target) return;
    clear();
    begin(target);
  };
  const onKeyUp = (e: KeyboardEvent) => { if (pointerId===null && current && (e.key === 'Enter' || e.key === ' ')) release(); };
  const onClick = (e: MouseEvent) => {
    const target = findPressable(e.target);
    // 修煉連撳自己出古琴音（usePracticeJuice），唔再疊木魚聲
    if (target && !target.matches('[data-ink-juice]')) playInkTap(plan(target).tone);
  };
  const cancelAll = clear;
  const removed = typeof MutationObserver==='undefined'?null:new MutationObserver(()=>{
    if ((current && !current.isConnected) || (owner && !owner.isConnected)) clear();
  });
  removed?.observe(document.documentElement,{childList:true,subtree:true});
  const events = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onCancel, click: onClick,
    keydown: onKeyDown, keyup: onKeyUp, scroll: cancelAll, visibilitychange: cancelAll };
  for (const [name, handler] of Object.entries(events)) document.addEventListener(name, handler as EventListener, { capture: true, passive: true });
  window.addEventListener('blur', cancelAll);
  return () => {
    removed?.disconnect();disposeBrush();cancelAll();
    for (const [name, handler] of Object.entries(events)) document.removeEventListener(name, handler as EventListener, {capture:true});
    window.removeEventListener('blur', cancelAll);
  };
}
