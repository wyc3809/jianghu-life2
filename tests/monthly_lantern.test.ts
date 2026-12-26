import { expect, it } from 'vitest';
import { lifeGameStateSchema } from '@interfaces/lifeEngine';
import { performPracticeAction } from '@core/life/actions';
import { applyOfflineCultivation } from '@core/life/cultivation';
import { applyChoice, resolvePendingEvent, startMonth } from '@core/life/eventEngine';
import { createNewLife, migrateLifeState } from '@core/life/gameState';
import { accrueIdleSilver, idleSilverPending } from '@core/life/idleHarvest';
import { deferLanternStory } from '@core/life/lanternStory';
import { practiceRemaining } from '@core/life/practiceQuota';

const DAY = 86_400_000;
const reset = Date.parse('2026-12-07T20:00:00Z');

function life() {
  const state = createNewLife({ seed: 42, skipCoach: true });
  state.pending = null;
  return state;
}

function nextScene(state: ReturnType<typeof life>, choiceId: string, id: string) {
  startMonth(state);
  const event = resolvePendingEvent(state)!;
  expect(event?.id).toBe(id);
  expect(event.choices.some(choice => choice.id === choiceId)).toBe(true);
  applyChoice(state, event, choiceId);
}

it('test_practice_paid_count_daily_reset_survives_month_and_save', async () => {
  const { practiceUsedToday, practiceSilverCost } = await import('../core/life/practiceQuota');
  const state = life();
  state.character.money = 100_000;
  state.practiceActionsLeft = 0; // 舊檔已用完遊戲月份額度
  const now = reset - 1;
  for (const action of ['train_martial', 'train_internal', 'temper_body'] as const) {
    performPracticeAction(state, action, undefined, now);
  }
  startMonth(state);
  const reloaded = migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(state))));
  reloaded.pending = null;
  // 2026-12-26：改收銀兩唔限次數，今日撳過嘅次數同價錢跟存檔
  expect(practiceUsedToday(reloaded, 'training', now)).toBe(3);
  expect(performPracticeAction(reloaded, 'train_martial', undefined, now).length).toBeGreaterThan(1);
  expect(practiceUsedToday(reloaded, 'training', reset)).toBe(0);
  expect(practiceSilverCost(reloaded, 'training', reset)).toBeLessThan(practiceSilverCost(reloaded, 'training', now));
  // 門務照舊限次數
  expect(practiceRemaining(reloaded, 'sect', now)).toBe(3);
});

it('test_lantern_story_can_defer_and_reopen_after_save', () => {
  const state = life();
  state.character.stats.monthsLived = 2;
  nextScene(state, 'ask_neighbors', 'lantern_story_open');
  startMonth(state);
  expect(resolvePendingEvent(state)?.id).toBe('lantern_story_river');
  deferLanternStory(state);
  state.pending = null;
  startMonth(state);
  expect(resolvePendingEvent(state)?.id).not.toMatch(/^lantern_story_/);
  state.pending = null;
  const reloaded = migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(state))));
  nextScene(reloaded, 'copy_ledger', 'lantern_story_river');
  nextScene(reloaded, 'open_ledger', 'lantern_story_river_end');
  expect(reloaded.character.flags.lantern_story_done).toBe(true);
  startMonth(reloaded);
  expect(resolvePendingEvent(reloaded)?.id).not.toMatch(/^lantern_story_/);
});

it('test_monthly_lantern_seven_days_support_idle_and_active_paths', () => {
  const passive = life();
  const active = life();
  for (const state of [passive, active]) {
    state.character.skills.push('art_ink_illusion');
    state.character.supportArts!.qinggong = 'art_ink_illusion';
    state.character.stats.monthsLived = 2;
  }

  for (let day = 0; day < 7; day++) {
    for (const state of [passive, active]) {
      expect(applyOfflineCultivation(state, DAY).countedSeconds).toBe(86_400);
      accrueIdleSilver(state, 86_400);
    }
    const now = reset + day * DAY;
    active.character.money += 10_000;
    for (let i = 0; i < 3; i++) performPracticeAction(active, 'train_qinggong', undefined, now);
    expect(practiceRemaining(active, 'training', now)).toBe(Infinity);
  }

  expect(active.character.flags.footwork_practice_actions).toBe(21);
  expect(active.character.skillProgress['art_ink_illusion']).toBeGreaterThan(0);
  expect(idleSilverPending(passive)).toBeGreaterThan(0);
  expect(idleSilverPending(active)).toBe(idleSilverPending(passive));
  for (const state of [passive, active]) nextScene(state, 'watch_door', 'lantern_story_open');
  nextScene(passive, 'leave_signal', 'lantern_story_watch');
  nextScene(active, 'follow_silently', 'lantern_story_watch');
  for (const state of [passive, active]) {
    nextScene(state, 'shield_family', 'lantern_story_watch_end');
    expect(state.character.flags.lantern_story_done).toBe(true);
  }
});

it('test_lantern_story_combat_uses_authored_prelude_and_original_route', () => {
  const state = life();
  state.character.stats.monthsLived = 2;
  nextScene(state, 'watch_door', 'lantern_story_open');
  startMonth(state);
  const event = resolvePendingEvent(state)!;
  const choice = event.choices.find(choice => choice.id === 'stop_guard')!;
  expect(choice.mechanicsText).toBe('現身攔下刀客');

  const result = applyChoice(state, event, choice.id);

  expect(result.logs[0]).toBe('你踏下石階。刀客把刀鞘往地上一擱，讓提桶的人先走。');
  expect(state.pendingCombat?.foePower).toBe('weak');
  expect(state.character.flags.lantern_story_route).toBe('watch_end');
});
