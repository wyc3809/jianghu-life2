import { expect, it } from 'vitest';
import { sparEncounter } from '../data/foes/qiandengSpar';
import { SparDuel, sparStageFoes } from '../core/life/sparDuel';
import { createNewLife } from '../core/life/gameState';
import { startChapterDuel, storyProgress, advanceStory } from '../core/life/qiandeng';
import { arrivalArt } from '../src/spar/bossArrival';

it('千燈四段各有一場手動關底，副將自動出場，後續關卡沿用原制', () => {
  const stages = Array.from({ length: 40 }, (_, i) => i + 1);
  const guard = (n: number) => sparStageFoes(n).at(-1)!;
  const bosses = stages.filter((s) => sparEncounter(s) === 'challenge');
  expect(bosses).toEqual([10, 20, 30, 40]);
  expect(bosses.map((n) => guard(n).name)).toEqual(['鎮上惡霸', '赤髮寨主', '鐵面影魁', '韓七']);
  expect(stages.filter((s) => sparEncounter(s) === 'lieutenant')).toEqual([5, 15, 25, 35, 39]);
  expect(new Set(stages.map((s) => guard(s).name)).size).toBe(40);
  expect(sparEncounter(41)).toBe('challenge');
  for (const storm of [true, false]) expect(arrivalArt(guard(40), storm)).toBe('hanqi');
});

it('試刀勝負只記一次，舊檔已勝韓七就改遇斷後使', () => {
  const state = createNewLife({ seed: 21, skipCoach: true });
  Object.assign(state.character.flags, { spar_stage: 40, qd_page: 16, qd_choices: '甲'.repeat(12) });
  expect(startChapterDuel(state)).toEqual([]);
  expect(storyProgress(state).action).toBe('duel');
  advanceStory(state, 16);
  expect(storyProgress(state).page).toBe(16);
  state.character.flags.qd_duel_won = true;
  advanceStory(state, 16);
  expect(storyProgress(state).page).toBe(17);
  expect(sparStageFoes(40, true).at(-1)!.id).toBe('qd_rearguard');
});

it('韓七出手後首擊有額外破綻，不會延續多招', () => {
  const duel = new SparDuel(
    { maxHp: 1e6, atk: 100, critRate: 0, critMul: 2, lifesteal: 0, killHeal: 0, guard: 0 },
    40,
    () => 0.5,
  );
  while (!duel.foe?.boss) {
    duel.foeHp = 0;
    duel.advance();
  }
  const first = duel.heroStrike().dmg;
  duel.foeStrike();
  expect(duel.heroStrike().dmg).toBeGreaterThan(first);
  expect(duel.heroStrike().dmg).toBe(first);
});
