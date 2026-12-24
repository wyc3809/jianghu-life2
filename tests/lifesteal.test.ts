import { describe, expect, it } from 'vitest';
import { lifestealHeal } from '../core/life/lifesteal';
import { LIFESTEAL_HP_FACTOR } from '../data/redesign/testParams';
import { SparDuel, sparRand, type SparHeroStats } from '../core/life/sparDuel';

const hero = (atk: number, maxHp: number, lifesteal: number): SparHeroStats =>
  ({ maxHp, atk, critRate: 0, critMul: 1.85, lifesteal, killHeal: 0, guard: 0 });

describe('吸血按自己攻擊換算', () => {
  it('test_lifesteal_normal_hit_heals_rate_times_factor_of_max_hp', () => {
    expect(lifestealHeal(1000, 0.25, 500, 500)).toBe(Math.round(1000 * 0.25 * LIFESTEAL_HP_FACTOR));
    expect(lifestealHeal(1000, 0, 500, 500)).toBe(0);
    expect(lifestealHeal(1000, 0.25, 0, 500)).toBe(0);
  });

  it('test_lifesteal_does_not_scale_with_attack_to_hp_ratio', () => {
    // 高境界攻擊係氣血幾倍，回血比例都唔變
    const low = lifestealHeal(600, 0.25, 426, 426) / 600;
    const high = lifestealHeal(5000, 0.25, 15000, 15000) / 5000;
    expect(high).toBeCloseTo(low, 2);
  });

  it('test_spar_lifesteal_heal_per_hit_is_small_share_of_max_hp', () => {
    const h = hero(15000, 5000, 0.25);
    const d = new SparDuel(h, 200, sparRand(3, 200));
    d.heroHp = 1000;
    const hit = d.heroStrike(1);
    expect(hit.heal).toBeGreaterThan(0);
    expect(hit.heal / h.maxHp).toBeLessThan(0.08);
  });
});
