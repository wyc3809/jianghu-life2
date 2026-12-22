import { expect, it } from 'vitest';
import { ART_BRUSH, sampleBrush } from '../src/fx/art/brushScore';
import { MARTIAL_POSES } from '../src/fx/art/martialPoses';
import { MartialIdentityFx } from '../src/fx/art/identityFx';

it('test_brush_score_全目錄有獨立筆勢而每格有限', () => {
  expect(Object.keys(ART_BRUSH).sort()).toEqual(MARTIAL_POSES.map(a => a.id).sort());
  const scores = Object.values(ART_BRUSH);
  expect(new Set(scores.map(s => JSON.stringify(s))).size).toBe(scores.length);
  for (const score of scores) {
    for (let i = 0; i < score[1]; i++) {
      for (const time of [0, .25, .5, .75, 1]) {
        const frame = sampleBrush(score, i, time, .8);
        expect(Object.values(frame).every(Number.isFinite)).toBe(true);
        expect(frame.scale).toBeGreaterThan(0);
      }
    }
  }
});

it('test_brush_score_墜月由上而落_裂嶽由下升_吸脈反向回流', () => {
  const at = (id: string, t: number) => sampleBrush(ART_BRUSH[id]!, 0, t, .85);
  expect(at('pr_star_fall', 0).y).toBeLessThan(at('pr_star_fall', .6).y);
  expect(at('pr_mountain_split', 0).y).toBeGreaterThan(at('pr_mountain_split', .6).y);
  expect(at('mj_soul_drain', 1).x).toBeCloseTo(-.85);
  expect(at('pr_blood_lotus', .65).scale).toBeGreaterThan(at('pr_blood_lotus', 0).scale);
});

it('test_brush_score_回放反向同減少動態_落空不畫命中', () => {
  const fx = new MartialIdentityFx();
  const hit = { artId: 'mj_soul_drain', textures: {signature: {} as HTMLImageElement},
    target: {x: 30, y: 70}, hero: {x: 130, y: 70}, height: 100, support: false,
    premium: false, damage: 12, quiet: false, crit: false, killed: false };
  fx.impact({...hit, damage: 0});
  fx.impact({...hit, quiet: true});
  expect(fx.count).toBe(0);
  fx.impact(hit);
  fx.step(.1);
  const xs: number[] = [];
  fx.draw({globalAlpha: 1, save(){}, restore(){}, translate(x: number){ xs.push(x); },
    scale(){}, rotate(){}, beginPath(){}, moveTo(){}, lineTo(){}, clip(){}, drawImage(){}} as unknown as CanvasRenderingContext2D);
  expect(xs).toHaveLength(2);
  expect(xs.every(x => x > 30 && x < 130)).toBe(true);
});
