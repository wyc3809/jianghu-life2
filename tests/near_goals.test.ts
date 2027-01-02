import { expect, it } from 'vitest';
import { nearGoals, sparNextHint, stagesToGate } from '@core/life/nearGoals';
import { createNewLife } from '@core/life/gameState';
import { setMartialSlot } from '@core/life/martialLoadout';
import { getSkillDef } from '@data/skills/catalog';
import { ART_ROSTER } from '@data/redesign/artRoster';

it('test_stagesToGate_每二十關一位關主_主線打完就冇', () => {
  expect([1, 18, 20, 21, 260, 261].map(stagesToGate)).toEqual([19, 2, 0, 19, 0, null]);
});

it('test_sparNextHint_近關主先講_否則講鍛造台_太遠唔講', () => {
  expect(sparNextHint(18)).toBe('再過 2 關見關主');
  expect(sparNextHint(20)).toBe('下一關便是關主');
  // 第 10 關過關先得台：人喺第 9 關，要過第 9、10 兩關
  expect(sparNextHint(9)).toBe('再過 2 關得鍛造台');
  expect(sparNextHint(10)).toBe('再過 1 關得鍛造台');
  expect(sparNextHint(3)).toBeNull();
  expect(sparNextHint(261)).toBeNull();
});

it('test_nearGoals_同派三門_寫還差一門有合勢_冇武學就只講關主', () => {
  const s = createNewLife({ seed: 3, name: '測試', skipCoach: true }), c = s.character;
  const arts = Object.keys(ART_ROSTER).filter((id) => ART_ROSTER[id]!.school === 'qingling' && getSkillDef(id)?.kind === 'external');
  for (const k of Object.keys(c.equipment) as (keyof typeof c.equipment)[]) c.equipment[k] = null;
  const wear = (n: number) => { c.skills = arts.slice(0, n); for (let i = 0; i < 5; i++) setMartialSlot(s, i, c.skills[i] ?? null); };
  wear(3);
  expect(nearGoals(s, 18)).toEqual(['演武台：再過 2 關見關主。', '逍遙遊：身上已有 3 門，還差 1 門便有合勢「追風」。']);
  wear(4);
  expect(nearGoals(s, 18)[1]).toContain('再添 1 門');
  c.volumes = { [arts[0]!]: [1, 2, 3, 4, 5, 6] };
  expect(nearGoals(s, 18).at(-1)).toBe(`${getSkillDef(arts[0]!)!.name}：還差 1 卷集齊。`);
  wear(0);
  expect(nearGoals(s, 20)).toEqual(['演武台：眼前便是關主。']);
});
