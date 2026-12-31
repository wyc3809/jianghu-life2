import { expect, it } from 'vitest';
import { SparDuel, sparStageFoes } from '../core/life/sparDuel';
import { sparGateFactor, sparPhase, sparStrikeFactor } from '../core/life/sparPhases';

const training = { attack: 40, defense: 40, tier: 12 };
const hero = { maxHp: 1000, atk: 100, critRate: 0, critMul: 2, lifesteal: 0, killHeal: 0, guard: 0 };
it('keeps the first twenty stages intact and only reinforces ten-stage gates', () => {
  expect([1,20,21,40,41,80,81,140,141,200,201,260].map(s => sparPhase(s).from))
    .toEqual([1,1,21,21,41,41,81,81,141,141,201,201]);
  expect([20,21,30,80,140,150,200,260].map(sparGateFactor)).toEqual([1,1,1.04,1.06,1.08,1,1.1,1.12]);
  expect(sparStrikeFactor(20, training, 3, true, true)).toBe(1);
});
it('rewards actual preparation and attacks in the right phase', () => {
  const factor = (stage: number, arts = 1) => sparStrikeFactor(stage, training, arts, false, false);
  expect(factor(21)).toBeCloseTo(1.04);
  expect(sparStrikeFactor(41, training, 1, true, false)).toBeCloseTo(1.24);
  expect(factor(81)).toBeCloseTo(1.09);
  expect(factor(140, 2)).toBe(factor(140));
  expect(factor(141, 2)).toBeCloseTo(1.19);
  expect(factor(201, 3)).toBeCloseTo(1.27);
  expect(sparStrikeFactor(150, training, 1, false, true)).toBeCloseTo(factor(150) + .25);
  expect(sparStrikeFactor(151, training, 1, false, true)).toBe(factor(151));
});
it('applies loadout bonuses to campaign damage only', () => {
  const hit = (trained: boolean, custom: boolean) => new SparDuel(
    trained ? { ...hero, training } : hero, 100, () => .5, custom ? sparStageFoes(100) : undefined,
  ).heroStrike().dmg;
  expect(hit(true,false)).toBeGreaterThan(hit(false,false));
  expect(hit(true,true)).toBe(hit(false,true));
});
