import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { claimSeasonRewards } from '../core/life/seasonRewards';

describe('多人季末獎勵（第 104 項第二期）', () => {
  it('test_season_reward_grants_forge_table_once_per_key', () => {
    const s = createNewLife({ seed: 5, skipCoach: true });
    const rewards = [{ key: '2026-10', tier: 4, jade: 300, table: 'mythic' }, { key: '2026-09', tier: 0, jade: 30, table: null }];
    const lines = claimSeasonRewards(s, rewards);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('一代宗師');
    expect(s.character.forgeTables?.mythic).toBe(1);
    expect(claimSeasonRewards(s, rewards)).toEqual([]);
    expect(s.character.forgeTables?.mythic).toBe(1);
  });

  it('test_season_reward_ignores_unknown_table', () => {
    const s = createNewLife({ seed: 6, skipCoach: true });
    claimSeasonRewards(s, [{ key: '2026-08', tier: 2, jade: 120, table: 'legendary' }]);
    expect(Object.values(s.character.forgeTables ?? {}).every((n) => !n)).toBe(true);
  });
});
