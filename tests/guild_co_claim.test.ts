import { expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { claimGuildCo } from '../core/life/guildCo';
import { GUILD_CO } from '../data/redesign/guildTestParams';

it('test_guild_co_claim_每段只領一次_未共修唔派', () => {
  const s = createNewLife({ seed: 8, skipCoach: true });
  const money = s.character.money;
  expect(claimGuildCo(s, { day: 9, points: 100, goals: [30, 60, 90], mine: false })).toEqual([]);
  expect(claimGuildCo(s, { day: 9, points: 65, goals: [30, 60, 90], mine: true })).toHaveLength(2);
  expect(s.character.money).toBe(money + GUILD_CO.rewards[0].silver + GUILD_CO.rewards[1].silver);
  expect(claimGuildCo(s, { day: 9, points: 65, goals: [30, 60, 90], mine: true })).toEqual([]);
  expect(claimGuildCo(s, { day: 9, points: 95, goals: [30, 60, 90], mine: true })).toHaveLength(1);
  expect(claimGuildCo(s, { day: 10, points: 30, goals: [30, 60, 90], mine: true })).toHaveLength(1);
});
