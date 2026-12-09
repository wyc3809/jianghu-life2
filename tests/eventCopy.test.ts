import { expect, it } from 'vitest';
import type { GameEvent } from '@interfaces/lifeEngine';
import { applyChoice, lookupEvent, resolvePendingEvent } from '@core/life/eventEngine';
import { clearAllEventPatches, saveEventPatch } from '@core/life/eventOverrides';
import { createNewLife } from '@core/life/gameState';
import { getPackLibrary } from '@core/life/jianghuEventRepository';
import { resolvePackOutcomes } from '@core/life/outcomeResolver';
import { swipeSides } from '@core/life/choicePick';

it('test_event_copy_weighted_outcome_displays_the_branch_that_settled', () => {
  const state = createNewLife({ seed: 42, skipCoach: true });
  const event: GameEvent = {
    id: 'qa_selected_outcome',
    title: '封井',
    choices: [{
      id: 'down',
      text: '下井找人',
      outcomes: [
        { chance: 0, effects: [{ type: 'narrate', text: '你把人帶了上來。' }] },
        { chance: 1, effects: [{ type: 'narrate', text: '繩子斷了，你扶住井沿才沒有跌下去。' }] },
      ],
    }],
  };

  const result = applyChoice(state, event, 'down');

  expect(result.feedback).toBe('繩子斷了，你扶住井沿才沒有跌下去。');
});

it('test_event_copy_failed_pack_check_shows_authored_failure', () => {
  const source = getPackLibrary().events.find(event => event.choices?.some(choice =>
    typeof choice.result_text === 'object' && choice.result_text.failure &&
    choice.outcomes?.some(outcome => outcome.op === 'skill_check' && (outcome.chance ?? 1) < 1)
  ))!;
  const choice = source.choices!.find(choice => typeof choice.result_text === 'object' && choice.result_text.failure &&
    choice.outcomes?.some(outcome => outcome.op === 'skill_check' && (outcome.chance ?? 1) < 1))!;
  const event = lookupEvent(source.id)!;

  const failedState = Array.from({ length: 30 }, (_, seed) => createNewLife({ seed: seed + 1, skipCoach: true }))
    .find(state => !resolvePackOutcomes(structuredClone(state), choice).success);

  expect(failedState).toBeDefined();
  const result = applyChoice(failedState!, event, choice.id);
  expect(result.feedback).toContain(typeof choice.result_text === 'object' && choice.result_text.failure);
});

it('test_event_copy_editor_override_still_supplies_the_body_and_original_swipe_side', () => {
  const state = createNewLife({ seed: 42, skipCoach: true });
  state.pending = { eventId: 'find_coin', year: state.year, month: state.month, kind: 'ordinary' };
  saveEventPatch('find_coin', { body: '菜販將找來的銅錢攤在手上。' });
  try {
    expect(resolvePendingEvent(state)?.body).toBe('菜販將找來的銅錢攤在手上。');
  } finally {
    clearAllEventPatches();
  }
  const choices = [
    { id: 'go', text: '把帖子收好', mechanicsText: '退去' },
    { id: 'stay', text: '接下帖子' },
  ];
  expect(swipeSides(choices).map(choice => choice.id)).toEqual(['go', 'stay']);
});
