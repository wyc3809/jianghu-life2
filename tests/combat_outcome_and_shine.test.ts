import { expect, it } from 'vitest';
import { combatOutcomeLines } from '../core/life/combatOutcome';
import { gearShine } from '../src/ui/gearShine';

it('test_combat_result_逐招戰報唔入結算卡_只留結果同獎勵', () => {
  const logs = [
    '對勢：你「實」對 鐵甲車「架」。秋波以實撞架，落於下風（傷害×0.75）。',
    '秋波一式「長河崩拳」——偏了。',
    '鐵甲車以架克實，招勢得機（傷害×1.25）。',
    '你戰勝了鐵甲車！',
    '銀兩＋40',
  ];
  expect(combatOutcomeLines(logs)).toEqual(['你戰勝了鐵甲車！', '銀兩＋40']);
  expect(combatOutcomeLines(['青城劍客「劍雨驟至」發動，追加 37 點傷害！', '秋波氣竭敗北。'])).toEqual([]);
});

it('test_gear_shine_卸載時傳null唔會出錯', () => {
  expect(() => gearShine(null)).not.toThrow();
});
