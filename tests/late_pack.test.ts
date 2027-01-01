import { describe, expect, it } from 'vitest';
import { LATE_PACK_EVENTS } from '../data/events/latePack';
import { listEligibleEvents, validateEvents } from '../core/life/eventEngine';
import { createNewLife } from '../core/life/gameState';

describe('中後期過月事件', () => {
  it('test_late_pack_is_valid_unique_and_three_choices_each', () => {
    expect(() => validateEvents(LATE_PACK_EVENTS as unknown[])).not.toThrow();
    expect(new Set(LATE_PACK_EVENTS.map((e) => e.id)).size).toBe(LATE_PACK_EVENTS.length);
    expect(new Set(LATE_PACK_EVENTS.map((e) => e.title)).size).toBe(LATE_PACK_EVENTS.length);
    for (const e of LATE_PACK_EVENTS) {
      expect(e.choices).toHaveLength(3);
      for (const c of e.choices) for (const o of c.outcomes) expect(o.effects.some((f) => f.type === 'narrate')).toBe(true);
    }
  });

  it('test_late_pack_appears_only_within_its_realm_window_and_cost_matches_requirement', () => {
    for (const e of LATE_PACK_EVENTS) {
      const s = createNewLife({ seed: 3, skipCoach: true }), min = e.requirements!.minTier!;
      s.character.money = 1e6;
      s.character.cultivation.tier = min - 1;
      expect(listEligibleEvents([e], s)).toEqual([]);
      s.character.cultivation.tier = min;
      expect(listEligibleEvents([e], s)).toHaveLength(1);
      for (const c of e.choices) {
        const cost = Math.max(0, ...c.outcomes.flatMap((o) => o.effects).map((f) => (f.type === 'money' ? -f.amount : 0)));
        // 明碼付錢嘅選項一定有銀兩要求；意外賠款（有成敗）可以冇
        if (cost && c.outcomes.length === 1) expect(c.requirements?.minMoney).toBe(cost);
      }
    }
  });
});
