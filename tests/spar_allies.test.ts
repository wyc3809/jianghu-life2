import { describe, expect, it } from 'vitest';
import { ALLY_CYCLE, ALLY_STRIKE, allyPose } from '../src/spar/allies';

describe('世界首領同場俠客（第 104 項第一期）', () => {
  it('test_allies_stand_behind_hero_and_fade_with_depth', () => {
    const poses = [0, 1, 2].map((i) => allyPose(10, i, 3, true));
    poses.forEach((p) => expect(p.x).toBeLessThan(0));
    expect(poses[1]!.x).toBeLessThan(poses[0]!.x);
    expect(poses[2]!.alpha).toBeLessThan(poses[0]!.alpha);
    poses.forEach((p) => expect(p.atkFrame).toBeNull());
  });

  it('test_allies_take_turns_never_strike_together', () => {
    for (let t = 0; t < ALLY_CYCLE * 2; t += 0.05) {
      const striking = [0, 1, 2].filter((i) => allyPose(t, i, 3).atkFrame !== null);
      expect(striking.length).toBeLessThanOrEqual(1);
    }
  });

  it('test_ally_strike_window_uses_attack_frames_and_lunges', () => {
    const mid = allyPose(ALLY_STRIKE / 2, 0, 3);
    expect(mid.atkFrame).not.toBeNull();
    expect(mid.lunge).toBeGreaterThan(0);
    expect(allyPose(ALLY_STRIKE + 0.01, 0, 3).atkFrame).toBeNull();
  });
});
