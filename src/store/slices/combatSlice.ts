import { produce } from 'immer';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { battleStars, replayHpLeft } from '@core/life/battleCompare';
import {
  playerCombatTurn,
  getPlayerMoves,
  resolveCombatDisposition,
  setCombatInternalMode,
  type CombatFoeDisposition,
} from '@core/life/combat';
import { newlyLearnedMoments } from '@core/life/moments';
import { buildLifeSummary } from '@core/life/summary';
import { runAutoCombat, type AutoCombatResult } from '@core/life/autoCombat';
import {
  displayChoiceText,
  sanitizePlayerLine,
  sanitizePlayerLines,
  partitionStoryAndDeltas,
  hasLearnSkillContent,
  hasRankUpContent,
} from '@core/life/playerText';
import { BASIC_STRIKE } from '@data/skills/catalog';
import { schedulePersist } from '../persistSchedule';
import type { LifeStore } from '../lifeStore';

import { COMBAT_OUTCOME, combatOutcomeLines } from '@core/life/combatOutcome';

export function createCombatSlice(
  set: (partial: Partial<LifeStore>) => void,
  get: () => LifeStore,
  save: (state: LifeGameState, immediate?: boolean) => void,
): Pick<
  LifeStore,
  | 'combatMove'
  | 'combatAuto'
  | 'combatAutoCommit'
  | 'combatSetInternalMode'
  | 'combatResolveFoe'
> {
  /** 出招（或者自動戰鬥）之後：更新狀態、印章、結果頁 */
  /** 打贏要處置時，暫存交手星級俾處置後嘅結算頁用 */
  let resolveStars: 0 | 1 | 2 | 3 = 1;
  const applyCombatStep = (state: LifeGameState, next: LifeGameState, logs: string[], _moveName: string, stars?: 0 | 1 | 2 | 3) => {
    const combat = next.pendingCombat;
    const resolving = combat?.phase === 'resolve';
    if (resolving && stars) resolveStars = stars;
    const fled = logs.some((l) => /逃離成功/.test(l));
    const ended = !combat;
    // 2026-12-20 玩家要求：結算卡唔再列逐招戰報（對勢、傷害倍數），同其他交手結算一樣只講結果同變化
    const endedParted = ended && !resolving ? partitionStoryAndDeltas(combatOutcomeLines(logs)) : null;
    const learnBeforeText = endedParted ? newlyLearnedMoments(state, next) : [];
    set({
      state: next,
      sealText:
        next.phase === 'summary'
          ? '終'
          : resolving
            ? '勝'
            : fled
              ? '遁'
              : ended && !learnBeforeText.length
                ? logs.some((l) => /敗於|力竭/.test(l))
                  ? '敗'
                  : hasRankUpContent(logs)
                    ? '晉'
                    : hasLearnSkillContent(logs)
                      ? '武'
                      : '勝'
                : null,
      flashLines: ended || resolving ? [] : logs.slice(0, 5),
      lastResult:
        ended && !resolving
          ? {
              title: state.pendingCombat!.title,
              choiceText: '',
              feedback: sanitizePlayerLine(
                endedParted?.story ||
                  logs.find((l) => COMBAT_OUTCOME.test(l)) ||
                  (!endedParted?.deltas.length ? logs.at(-1) : undefined) ||
                  '交手結束。',
              ),
              deltas: sanitizePlayerLines(endedParted?.deltas ?? []),
              learnBeforeText,
              battle: {
                won: fled ? null : logs.some((l) => /敗於|力竭/.test(l)) ? false : true,
                foe: state.pendingCombat!.foe.name,
                fled,
                stars: fled || logs.some((l) => /敗於|力竭/.test(l)) ? 0 : stars,
              },
            }
          : get().lastResult,
    });
    schedulePersist(next, { immediate: ended || resolving || fled });
  };

  return {
    combatMove: (moveId: string) => {
      const { state } = get();
      if (!state?.pendingCombat || state.pendingCombat.phase !== 'player') return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = playerCombatTurn(draft, moveId);
      });
      const moveName =
        getPlayerMoves(state).find((m) => m.id === moveId)?.name ??
        (moveId === BASIC_STRIKE.id ? BASIC_STRIKE.name : displayChoiceText(moveId));
      applyCombatStep(state, next, logs, moveName);
    },

    combatAuto: () => {
      const { state } = get();
      if (!state?.pendingCombat || state.pendingCombat.phase !== 'player' || get().combatReplay) return;
      let result: AutoCombatResult | null = null;
      const next = produce(state, (draft) => {
        result = runAutoCombat(draft);
      });
      if (!result) return;
      const { lines, ...replay } = result as AutoCombatResult;
      // 演出完先套用結果（combatAutoCommit）；中途唔改 state，畫面先可以逐招扣血
      set({ combatReplay: { replay, next, logs: lines } });
    },

    combatAutoCommit: () => {
      const { state, combatReplay } = get();
      if (!state || !combatReplay) return;
      set({ combatReplay: null });
      applyCombatStep(state, combatReplay.next, combatReplay.logs, '自動交手', battleStars(combatReplay.replay.outcome === 'resolve' ? 'won' : combatReplay.replay.outcome, replayHpLeft(combatReplay.replay)));
    },

    combatSetInternalMode: (modeId: string | null) => {
      const { state } = get();
      if (!state?.pendingCombat || state.pendingCombat.phase !== 'player') return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = setCombatInternalMode(draft, modeId);
      });
      set({
        state: next,
        flashLines: logs,
      });
      schedulePersist(next, { immediate: false });
    },

    combatResolveFoe: (disposition: CombatFoeDisposition) => {
      const { state } = get();
      if (!state?.pendingCombat || state.pendingCombat.phase !== 'resolve') return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = resolveCombatDisposition(draft, disposition);
        if (!draft.character.alive && draft.phase !== 'summary') {
          draft.phase = 'summary';
          draft.summaryText = buildLifeSummary(draft);
        }
      });
      void save(next);
      const labels: Record<CombatFoeDisposition, string> = {
        kill: '殺死',
        release: '放走',
        stun: '擊暈',
        cripple: '廢武功',
      };
      const resolveParted = partitionStoryAndDeltas(logs);
      const learnBeforeText = newlyLearnedMoments(state, next);
      set({
        state: next,
        sealText: next.phase === 'summary' ? '終' : learnBeforeText.length ? null : hasLearnSkillContent(logs) ? '武' : '定',
        flashLines: [],
        lastResult: {
          title: state.pendingCombat.title,
          choiceText: labels[disposition],
          feedback: resolveParted.story || '交手結束。',
          deltas: sanitizePlayerLines(resolveParted.deltas),
          learnBeforeText,
          battle: { won: true, foe: state.pendingCombat.foe.name, stars: resolveStars },
        },
      });
    },
  };
}
