import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { PracticeActionId } from '@core/life/actions';
import { PRACTICE_COMBO_WINDOW_MS, PRACTICE_INSIGHT_EVERY } from '@data/redesign/practiceParams';
import { playInkAscend, playInkPracticeNote } from '../../audio/inkAudio';
import { juiceFloat, juiceShake, juiceSplash, juiceStamp, mergeDeltaLines } from '../../ui/practiceJuice';
import { useLifeStore } from '../../store/lifeStore';

type PracticeOpts = { sectId?: string; artId?: string; insight?: boolean };

/**
 * 修煉連撳手感（2026-12-26 玩家揀 C）：連練計數、每 10 下頓悟、古琴五聲音階、濺墨同飄字。
 * 遊戲狀態一律經 onPractice（store）改；呢度只負責表現。
 */
export function usePracticeJuice(onPractice: (id: PracticeActionId, opts?: PracticeOpts) => void) {
  const point = useRef({ x: 0, y: 0, at: 0 });
  const comboRef = useRef({ n: 0, at: 0 });
  const cardRef = useRef<HTMLElement | null>(null);
  const [combo, setCombo] = useState(0);
  const burst = useLifeStore((s) => s.practiceBurst);
  const seen = useRef(burst?.seq ?? 0);

  /** 撳落去嗰刻記低指尖位置（飄字由呢度出） */
  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    point.current = { x: e.clientX, y: e.clientY, at: performance.now() };
  }, []);

  const tap = useCallback((id: PracticeActionId, el: HTMLElement | null, opts?: Omit<PracticeOpts, 'insight'>) => {
    const now = performance.now();
    const c = comboRef.current;
    c.n = now - c.at <= PRACTICE_COMBO_WINDOW_MS ? c.n + 1 : 1;
    c.at = now;
    // 鍵盤撳（最近冇指尖落點）：用掣中心
    if (el && now - point.current.at > 800) {
      const r = el.getBoundingClientRect();
      point.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, at: 0 };
    }
    const insight = c.n % PRACTICE_INSIGHT_EVERY === 0;
    setCombo(c.n);
    if (insight) playInkAscend('rank'); else playInkPracticeNote(c.n);
    juiceSplash(point.current.x, point.current.y, insight);
    onPractice(id, { ...opts, insight });
  }, [onPractice]);

  // store 結算完：飄出合併後嘅數值同扣銀兩
  useEffect(() => {
    if (!burst || burst.seq === seen.current) return;
    seen.current = burst.seq;
    const { x, y } = point.current;
    const { gains, costs } = mergeDeltaLines(burst.lines);
    gains.slice(0, 3).forEach((t, i) => juiceFloat(t, x, y - 44 - i * 24, burst.insight ? 'big' : 'gain', i * 70));
    costs.forEach((t) => juiceFloat(t, x + 34, y + 6, 'cost'));
    if (burst.insight) {
      juiceStamp('悟');
      juiceShake(cardRef.current, 4);
    }
  }, [burst]);

  // 連練停咗就收起計數
  useEffect(() => {
    if (!combo) return;
    const t = window.setTimeout(() => setCombo(0), PRACTICE_COMBO_WINDOW_MS + 200);
    return () => window.clearTimeout(t);
  }, [combo]);

  return { tap, onPointerDown, combo, cardRef };
}
