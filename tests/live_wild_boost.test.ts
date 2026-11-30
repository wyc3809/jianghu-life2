import { afterEach, describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { clearWildPresence, markWildPresence, wildXpMultiplier } from '../src/cloud/liveBoost';
import { WILD_XP_MUL } from '../data/redesign/liveRoomParams';
import { useLifeStore } from '../src/store/lifeStore';

describe('野外掛機修為加成（第 107 項）', () => {
  afterEach(() => clearWildPresence());

  it('test_wild_boost_window_expires_and_clears', () => {
    // Arrange
    const now = 1_000_000;
    // Act / Assert
    expect(wildXpMultiplier(now)).toBe(1);
    markWildPresence(now + 12_000);
    expect(wildXpMultiplier(now + 5_000)).toBe(WILD_XP_MUL);
    expect(wildXpMultiplier(now + 12_000)).toBe(1);
    markWildPresence(now + 12_000);
    clearWildPresence();
    expect(wildXpMultiplier(now)).toBe(1);
  });

  it('test_store_tick_applies_wild_multiplier', () => {
    // Arrange：兩個一樣嘅人生，一個喺野外
    const gain = (wild: boolean) => {
      const s = createNewLife({ seed: 9, skipCoach: true });
      s.pending = null;
      useLifeStore.setState({ state: s });
      if (wild) markWildPresence(Date.now() + 60_000); else clearWildPresence();
      const before = useLifeStore.getState().state!.character.cultivation.xp;
      // Act
      useLifeStore.getState().tickCultivation(10);
      return useLifeStore.getState().state!.character.cultivation.xp - before;
    };
    const normal = gain(false), wild = gain(true);
    // Assert
    expect(normal).toBeGreaterThan(0);
    expect(wild / normal).toBeCloseTo(WILD_XP_MUL, 5);
  });
});
