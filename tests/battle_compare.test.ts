import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import { battleStars, characterRating, replayHpLeft, strengthTip } from '../core/life/battleCompare';
import { BATTLE_STAR_HP } from '../data/redesign/battleBookendParams';
import type { CombatReplay, LifeCharacter } from '../interfaces/lifeEngine';

function hero(seed: number, tier = 3): LifeCharacter {
  initRng(seed);
  const s = createNewLife({ seed, skipCoach: true });
  s.character.cultivation = { xp: 0, tier };
  return s.character;
}

function replayEnding(playerHp: number, outcome: CombatReplay['outcome']): CombatReplay {
  return {
    title: '試', playerName: '甲', foeName: '乙', playerMaxHp: 100, foeMaxHp: 100, startPlayerHp: 100, startFoeHp: 100,
    rounds: [{ round: 1, hits: [{ side: 'foe', moveName: '出手', damage: 100 - playerHp, playerHp, foeHp: 0 }] }], outcome,
  };
}

describe('手遊式戰鬥結算（第 104 項第一期）', () => {
  it('test_battle_stars_follow_hp_thresholds', () => {
    expect(battleStars('won', BATTLE_STAR_HP.three)).toBe(3);
    expect(battleStars('won', BATTLE_STAR_HP.three - 0.01)).toBe(2);
    expect(battleStars('won', BATTLE_STAR_HP.two)).toBe(2);
    expect(battleStars('won', 0.05)).toBe(1);
    expect(battleStars('lost', 1)).toBe(0);
    expect(battleStars('ended', 1)).toBe(0);
  });

  it('test_replay_hp_left_reads_last_hit', () => {
    expect(replayHpLeft(replayEnding(45, 'won'))).toBeCloseTo(0.45, 6);
    expect(replayHpLeft({ ...replayEnding(0, 'won'), rounds: [] })).toBe(1);
  });

  it('test_character_rating_matches_stronger_realm', () => {
    const weak = characterRating(hero(11, 1))!, strong = characterRating(hero(11, 8))!;
    expect(weak).toBeGreaterThan(0);
    expect(strong).toBeGreaterThan(weak);
    expect(characterRating(null)).toBeNull();
  });

  it('test_strength_tip_points_to_largest_gap', () => {
    // Arrange：境界相差好遠 → 氣血或攻擊落後
    const me = hero(12, 1), them = hero(12, 9);
    // Act
    const tip = strengthTip(me, them);
    // Assert
    expect(['forge', 'realm', 'martial']).toContain(tip.kind);
    expect(tip.gap).toBeGreaterThan(0.1);
  });

  it('test_strength_tip_equal_build_suggests_retry', () => {
    const me = hero(13, 4);
    expect(strengthTip(me, structuredClone(me))).toEqual({ kind: 'retry', gap: 0 });
  });
});
