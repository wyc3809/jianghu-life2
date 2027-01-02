import { settleFriendGifts } from '@core/life/friendGifts';
import { deferAftermath } from '@core/life/aftermath';
import {courtAction,totalHits} from '@core/life/trainingCourt';
import type {Strike} from '@interfaces/trainingCourt';
import { produce } from 'immer';
import type { LifeGameState } from '@interfaces/lifeEngine';
import {
  applyChoice,
  clearDanglingPending,
  lookupEvent,
  resolvePendingEvent,
} from '@core/life/eventEngine';
import { meetsRequirements } from '@core/life/requirements';
import { performPracticeAction, PRACTICE_ACTIONS, SECT_INNER_ACTIONS, type PracticeActionId } from '@core/life/actions';
import { getArtDef } from '@core/life/arts';
import { buildLifeSummary } from '@core/life/summary';
import {
  displayChoiceText,
  sanitizePlayerLine,
  sanitizePlayerLines,
  partitionStoryAndDeltas,
  hasLearnSkillContent,
  hasRankUpContent,
} from '@core/life/playerText';
import { newlyLearnedMoments } from '@core/life/moments';
import { pushChronicle } from '@core/life/chronicle';
import { resolveArcVisitLater } from '@core/life/arcs';
import { EVENT_ACTION_POINT_COST, hasEnoughActionPoints, spendActionPoints } from '@core/life/actionPoints';
import { deferLanternStory } from '@core/life/lanternStory';
import { isPaidPractice, practiceQuotaFor } from '@core/life/practiceQuota';
import { track } from '../../telemetry/events';
import type { LifeStore } from '../lifeStore';

const EXTRA_PRACTICE_LABELS: Partial<Record<PracticeActionId, string>> = {
  join_sect: '拜入門派',
  sect_leave: '離開門派',
  equip_best: '整裝披掛',
  forge: '鍛造兵器',
  seek_master: '尋訪高人',
  designate_heir: '立嗣傳家',
  heal: '醫館調養',
  heal_full: '名醫療傷',
  forge_fine: '精工鑄器',
};

export function practiceResultLabel(actionId: PracticeActionId, artId?: string): string {
  if (actionId === 'study_art') {
    const art = artId ? getArtDef(artId) : undefined;
    return art ? `修習${art.name}` : '修習雅藝';
  }
  return PRACTICE_ACTIONS.find((action) => action.id === actionId)?.label
    ?? SECT_INNER_ACTIONS.find((action) => action.id === actionId)?.label
    ?? EXTRA_PRACTICE_LABELS[actionId]
    ?? '修煉';
}

export function createEventSlice(
  set: (partial: Partial<LifeStore>) => void,
  get: () => LifeStore,
  save: (state: LifeGameState, immediate?: boolean) => void,
): Pick<LifeStore, 'choose' | 'dismissEvent' | 'practice' | 'trainCourt' | 'settleGifts'> {
  return {
    trainCourt: action=>{
      const {state}=get();
      if(!state)return null;
      let result:Strike|null=null;
      const next=produce(state,draft=>{result=courtAction(draft,action,Date.now());});
      if(next!==state){set({state:next});save(next,action.type!=='tap'||!!next.court&&(totalHits(next.court)%25===0||!!(result as Strike|null)?.chest));}
      return result;
    },
    settleGifts: (day, claimed) => {
      const { state } = get();
      if (!state) return 0;
      let energy = 0;
      const next = produce(state, draft => { energy = settleFriendGifts(draft, day, claimed, Date.now()); });
      if (energy) { set({ state: next }); void save(next); }
      return energy;
    },
    choose: (choiceId: string) => {
      const { state } = get();
      if (!state?.pending || state.pendingCombat) return;
      if (!hasEnoughActionPoints(state, EVENT_ACTION_POINT_COST)) return;
      const event = resolvePendingEvent(state) ?? lookupEvent(state.pending.eventId);
      if (!event) {
        const next = produce(state, (draft) => {
          clearDanglingPending(draft);
        });
        void save(next);
        set({ state: next });
        return;
      }
      const choice = event.choices.find((c) => c.id === choiceId);
      if (!choice || !meetsRequirements(state,choice.requirements)) return;

      let resultLogs: string[] = [];
      let resultFeedback = '';
      let resultDeltas: string[] = [];
      let died = false;

      const next = produce(state, (draft) => {
        if (!draft.character.flags.coach_chose) draft.character.flags.coach_chose = true;
        spendActionPoints(draft, EVENT_ACTION_POINT_COST);
        const r = applyChoice(draft, event, choiceId);
        resultLogs = r.logs;
        resultFeedback = r.feedback;
        resultDeltas = r.deltas;
        died = r.died;
      });

      const startedCombat = Boolean(next.pendingCombat);
      const allLines = [...resultLogs, ...resultDeltas];
      const learnBeforeText = newlyLearnedMoments(state, next);
      track('choice_made', { eventId: event.id, choiceId });
      if (died || next.phase === 'summary') {
        track('life_death', { cause: String(next.character.flags.death_cause ?? '') });
      }
      if (startedCombat) track('combat_start', { title: next.pendingCombat?.title ?? '' });
      void save(next);
      set({
        state: next,
        sealText:
          died || next.phase === 'summary'
            ? '終'
            : startedCombat
              ? '戰'
              : learnBeforeText.length
                ? null
                : hasLearnSkillContent(allLines) ? '武' : '定',
        flashLines: [],
        lastResult: startedCombat
          ? null
          : {
              title: event.title,
              choiceText: displayChoiceText(choice?.text, choiceId),
              feedback: sanitizePlayerLine(resultFeedback) || '事畢。',
              deltas: sanitizePlayerLines(resultDeltas),
              learnBeforeText,
            },
      });
    },

    dismissEvent: () => {
      const { state } = get();
      if (!state?.pending || state.pendingCombat) return;
      let feedback = '';
      let title = '';
      const next = produce(state, (draft) => {
        const eventId = draft.pending!.eventId;
        title = resolvePendingEvent(draft)?.title ?? lookupEvent(eventId)?.title ?? '機緣';
        const arcDelay =
          eventId.startsWith('arc_visit_') && draft.lifeArc
            ? resolveArcVisitLater(draft)
            : [];
        draft.pending = null;
        feedback = eventId.startsWith('lantern_story_') ? deferLanternStory(draft) : eventId.startsWith('af_') ? deferAftermath(draft) : arcDelay[0] ?? '你先走開，讓在場的人自己處理。';
        pushChronicle(draft, [`「${title}」`, feedback]);
      });
      void save(next);
      set({
        state: next,
        // 冇得失嘅暫避只浮一句，唔再彈結果卡（2027-01-02 少啲彈窗）
        lastResult: null,
        flashLines: [feedback],
      });
    },

    practice: (actionId: PracticeActionId, opts?: { sectId?: string; artId?: string; insight?: boolean }) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive) return;
      let logs: string[] = [];
      const hurtBefore = (state.character.injuries?.length ?? 0) + state.character.conditions.length;
      const next = produce(state, (draft) => {
        logs = performPracticeAction(draft, actionId, opts);
        if (practiceQuotaFor(actionId) === 'training' && logs.length > 1) draft.character.flags.coach_practiced = true;
        if (!draft.character.alive) {
          draft.phase = 'summary';
          draft.summaryText = buildLifeSummary(draft);
        }
      });
      if (next !== state) void save(next);
      const startedCombat = Boolean(next.pendingCombat);
      const parted = partitionStoryAndDeltas(logs);
      // 2026-12-26：付費修煉連撳只飄字；受傷、升階、學新武學等大事先彈卡
      const hurt = (next.character.injuries?.length ?? 0) + next.character.conditions.length > hurtBefore;
      const big = next.phase === 'summary' || startedCombat || hurt || hasRankUpContent(logs) || hasLearnSkillContent(logs);
      if (next !== state && isPaidPractice(practiceQuotaFor(actionId)) && !big) {
        // 雅藝熟練度行（「古琴熟練度：3」）都飄，只取最後一行
        const skill = logs.filter((l) => /熟練度：\d+$/.test(l)).slice(-1).map((l) => l.replace('熟練度：', '熟練 '));
        set({ state: next, practiceBurst: { seq: (get().practiceBurst?.seq ?? 0) + 1, actionId, lines: [...skill, ...parted.deltas], insight: Boolean(opts?.insight) } });
        return;
      }
      if (next === state && isPaidPractice(practiceQuotaFor(actionId))) {
        set({ flashLines: logs.slice(0, 1) });
        return;
      }
      set({
        state: next,
        sealText:
          next.phase === 'summary'
            ? '終'
            : startedCombat
              ? '戰'
              : hasRankUpContent(logs)
                ? '晉'
                : hasLearnSkillContent(logs)
                  ? '武'
                  : '煉',
        flashLines: [],
        lastResult: startedCombat
          ? null
          : {
              title: '修煉',
              choiceText: practiceResultLabel(actionId, opts?.artId),
              feedback: parted.story || sanitizePlayerLine(logs[0] ?? '事畢。'),
              deltas: parted.deltas,
            },
      });
    },
  };
}
