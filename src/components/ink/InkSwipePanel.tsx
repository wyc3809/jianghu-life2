import { useCallback, useRef, useState, useEffect, type ReactNode, type PointerEvent as ReactPointerEvent } from 'react';
import { haptic } from '../../ui/haptics';
import { shouldReduceInkMotion } from './sceneVariants';
import { SWIPE_COMMIT_PX, resolveSwipeRelease } from '../../ui/eventSwipe';

/** 開始判定為橫拖嘅最少位移 */
const SWIPE_INTENT_PX = 8;
const FLY_MS = 260;
/** 拉扯阻力：最大拉距同漸重系數（拉 ~110px 先到門檻 90） */
const SWIPE_MAX_PULL = 210;
const SWIPE_PULL_K = 190;

type Side = 'left' | 'right';

/**
 * 事件掃卡（二選一）：左掃＝甲、右掃＝乙；卡底兩個按鈕同鍵盤（←／→）亦可以揀。
 * 拉動時：
 * - 墨染漸色：拉向嗰邊嘅選項由淡墨漸漸染色（左墨青、右朱砂），另一邊褪淡；卡邊同色墨暈化開
 * - 拉扯紙張力：越拉越重（阻力漸增），平移卡面；過門檻輕震、提示放大，鬆手即選
 * 直向拖照常捲動內文；只有橫向意圖明確先當掃卡。
 */
function useSwipeCard(opts: { enabled: boolean; blocked: boolean; onCommit: (side: Side) => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; t: number; active: boolean; dx: number } | null>(null);
  const [flying, setFlying] = useState<Side | null>(null);
  const crossed = useRef(false);
  const timeout = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timeout.current), []);

  const setDx = (dx: number, animate: boolean) => {
    const el = cardRef.current;
    if (!el) return;
    const p = Math.max(-1, Math.min(1, dx / SWIPE_COMMIT_PX));
    const reduce = shouldReduceInkMotion();
    el.style.transition = animate && !reduce
      ? 'transform 280ms cubic-bezier(0.2, 0.85, 0.25, 1)'
      : 'none';
    el.style.transform = dx && !reduce ? `translateX(${dx}px)` : '';
    // --swipe 寫落成個面板：卡、提示、卡底兩個選項一齊跟住染色
    const host = el.parentElement ?? el;
    host.style.setProperty('--swipe', p.toFixed(3));
    host.classList.toggle('is-armed-left', p <= -1);
    host.classList.toggle('is-armed-right', p >= 1);
    // 彈返原位時顏色跟住慢慢褪（--swipe 已用 @property 註冊，可以過渡）
    host.classList.toggle('is-snapping', animate);
  };

  const commit = useCallback(
    (side: Side) => {
      if (flying || !opts.enabled || opts.blocked) return;
      drag.current = null;
      const el = cardRef.current;
      haptic('medium');
      setFlying(side);
      if (el) {
        (el.parentElement ?? el).style.setProperty('--swipe', side === 'left' ? '-1' : '1');
        if (!shouldReduceInkMotion()) {
          el.style.transition = `transform ${FLY_MS}ms cubic-bezier(0.5, 0, 0.75, 0.2), opacity ${FLY_MS}ms`;
          el.style.transform = `translateX(${side === 'left' ? -120 : 120}vw)`;
          el.style.opacity = '0.2';
        }
      }
      timeout.current = window.setTimeout(() => opts.onCommit(side), shouldReduceInkMotion() ? 0 : FLY_MS - 40);
    },
    [flying, opts],
  );

  const onPointerDown = (e: ReactPointerEvent) => {
    if (!e.isPrimary || !opts.enabled || flying || e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, active: false, dx: 0 };
    crossed.current = false;
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.active) {
      if (Math.abs(dx) < SWIPE_INTENT_PX || Math.abs(dx) < Math.abs(dy) * 1.2) {
        if (Math.abs(dy) > SWIPE_INTENT_PX) drag.current = null; // 直向＝捲動，放棄
        return;
      }
      d.active = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    // 拉扯阻力：越拉越重（指數收斂，最多約 210px）；過勞：拖唔郁幾多
    const eased = opts.blocked
      ? dx * 0.18
      : Math.sign(dx) * SWIPE_MAX_PULL * (1 - Math.exp(-Math.abs(dx) / SWIPE_PULL_K));
    d.dx = eased;
    d.t = e.timeStamp;
    const over = Math.abs(eased) >= SWIPE_COMMIT_PX;
    if (over !== crossed.current) {
      crossed.current = over;
      if (over) haptic('light');
    }
    setDx(eased, false);
  };
  const onPointerEnd = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.active) return;
    const side = resolveSwipeRelease(e.type, opts.blocked, d.dx, e.timeStamp - d.t);
    if (side) commit(side);
    else setDx(0, true);
  };

  return {
    cardRef,
    flying,
    commit,
    handlers: { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd },
  };
}

/** 左右兩格：甲（左掃）、乙（右掃） */
export type Slot = { key: string; label: string; pick: () => void };

export function InkSwipePanel({ slots, children, label = '待決之事', choicesReady = true, lowActionPoints = false, extraChoices, rest }: {
  slots: Slot[];
  children: ReactNode;
  label?: string;
  choicesReady?: boolean;
  lowActionPoints?: boolean;
  extraChoices?: (flying: boolean) => ReactNode;
  rest?: (flying: boolean) => ReactNode;
}) {
  const canSwipe = choicesReady && slots.length === 2;
  const swipe = useSwipeCard({
    enabled: canSwipe,
    blocked: lowActionPoints,
    onCommit: (side) => slots[side === 'left' ? 0 : 1]?.pick(),
  });

  return (
    <section
      className="ink-panel ink-event ink-event--focus"
      aria-label={label}
      onKeyDown={(e) => {
        if (!canSwipe || lowActionPoints) return;
        if (e.key === 'ArrowLeft') swipe.commit('left');
        else if (e.key === 'ArrowRight') swipe.commit('right');
      }}
    >
      <div
        ref={swipe.cardRef}
        className={`ink-swipe-card${canSwipe ? ' is-swipeable' : ''}${lowActionPoints ? ' is-blocked' : ''}`}
        {...swipe.handlers}
      >
        {canSwipe && (
          <>
            {/* 墨染：拉向嗰邊，卡邊暈出同色墨 */}
            <span className="ink-swipe-wash" aria-hidden />
            <span className="ink-swipe-hint ink-swipe-hint--left" aria-hidden>
              <b>甲</b>
              {slots[0]!.label}
            </span>
            <span className="ink-swipe-hint ink-swipe-hint--right" aria-hidden>
              <b>乙</b>
              {slots[1]!.label}
            </span>
          </>
        )}
      {children}

      </div>
      <div
        className={`ink-choice-list ink-choice-list--dock${choicesReady ? ' ink-choice-list--reveal' : ' ink-choice-list--await'}`}
      >
        {slots.length === 2 && (
          <div className="ink-swipe-row">
            {slots.map((slot, i) => (
              <button
                key={slot.key}
                data-ink-stationary
                type="button"
                className={`ink-choice ink-choice--swipe ink-choice--${i === 0 ? 'left' : 'right'}`}
                style={{ ['--i' as string]: i }}
                disabled={!choicesReady || lowActionPoints || !!swipe.flying}
                aria-disabled={lowActionPoints}
                aria-label={`${i === 0 ? '甲（左掃）' : '乙（右掃）'}：${slot.label}`}
                onClick={() => {
                  if (lowActionPoints) return;
                  swipe.commit(i === 0 ? 'left' : 'right');
                }}
              >
                <span className="ink-choice-ink" aria-hidden />
                {i === 0 && <span className="ink-swipe-arrow" aria-hidden>‹</span>}
                <span className="ink-choice-mark">{i === 0 ? '甲' : '乙'}</span>
                <span className="ink-swipe-text">{slot.label}</span>
                {i === 1 && <span className="ink-swipe-arrow" aria-hidden>›</span>}
              </button>
            ))}
          </div>
        )}
        {extraChoices?.(Boolean(swipe.flying))}
      </div>
      {rest?.(Boolean(swipe.flying))}
    </section>
  );
}


export function StoryChoice({ children, labels, onPick }: {
  children: ReactNode;
  labels: Record<'甲' | '乙', string>;
  onPick: (answer: '甲' | '乙') => void;
}) {
  const slots = (['甲', '乙'] as const).map(key => ({ key, label: labels[key], pick: () => onPick(key) }));
  return <div className="qd-event scroll-shell--event">
    <InkSwipePanel slots={slots} label="故事抉擇">
      <article className="ink-event-scroll">{children}</article>
    </InkSwipePanel>
  </div>;
}
