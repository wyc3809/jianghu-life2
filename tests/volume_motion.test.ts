import { expect, it } from 'vitest';
import { SKILL_DEFS } from '../data/skills/catalog';
import { hasVolumes } from '../data/skills/volumes';
import { ART_BRUSH, sampleBrush } from '../src/fx/art/brushScore';
import { VOLUME_ROUTES, volumeFrameTime, volumeMotion, volumePose } from '../src/fx/art/volumeMotion';

it('逐門核對七卷身法及出墨軌跡，起收歸位', () => {
  const ids = Object.values(SKILL_DEFS).filter(d => hasVolumes(d.id)).map(d => d.id);
  for (const id of ids) expect(Object.keys(VOLUME_ROUTES)).toContain(id);
  for (const id of ids) {
    const body = new Set(), ink = new Set();
    for (let v = 1; v <= 7; v++) {
      const m = volumeMotion(id, v);
      expect(volumeFrameTime(m,.36,.36)).toBe(.36);
      let prev = 0;
      for (let i = 1; i < 36; i++) {
        const t = volumeFrameTime(m,i/100,.36);
        if (t < prev || t >= .36) throw new Error(id + ' 卷' + v);
        prev = t;
      }
      const score = m?.score ?? ART_BRUSH[id];
      const sample = (t: number) => volumePose(m, t, .36, 1);
      for (const t of [0, 1]) expect(sample(t)).toEqual({dx:0, dy:0, lean:0});
      body.add(JSON.stringify([.18, .36, .68].map(sample)));
      ink.add(JSON.stringify(Array.from({length:score[1]}, (_, i) => [.1,.45,.72].map(t => sampleBrush(score,i,t,.84)))));
    }
    expect(body.size,id).toBe(7);
    expect.soft(ink.size,id).toBe(7);
  }
});

it('舊戰報、越界卷數及非外功沿用原式', () => {
  for (const v of [undefined, 0, 1, 2.5, 8, NaN]) expect(volumeMotion('art_river_fist', v)).toBeUndefined();
  expect(volumeMotion('pr_shadow_flash', 4)).toBeUndefined();
});
