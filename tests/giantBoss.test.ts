import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { sparStageFoes, SPAR_CAMPAIGN_END } from '../core/life/sparDuel';
import { arrivalArt } from '../src/spar/bossArrival';
import cells from '../src/spar/giantCells.json';
import { giantFrame, giantHeight, isGiantId } from '../src/spar/giantBoss';

it('每關守將都有對應圖集，每格都在透明 WebP 範圍內', () => {
  const seen = new Set<string>();
  for (let stage = 1; stage <= SPAR_CAMPAIGN_END; stage++) {
    const foes = sparStageFoes(stage);
    const id = arrivalArt(foes[foes.length - 1]!, false);
    expect(isGiantId(id)).toBe(true);
    seen.add(id);
  }
  expect(seen.has('bamboo_boss')).toBe(false); // 影門門主留待第二章
  expect(new Set([...seen, 'bamboo_boss'])).toEqual(new Set(Object.keys(cells)));
  for (const [id, frames] of Object.entries(cells)) {
    const file = readFileSync('public/ink/spar/giant/' + id + '.webp');
    expect(file.toString('ascii', 8, 16)).toBe('WEBPVP8X');
    expect(file[20]! & 16).toBe(16);
    expect(frames).toHaveLength(id === 'road_boss' ? 12 : 9);
    for (const [x, y, w, h] of frames) {
      expect(x! >= 0 && y! >= 0 && w! > 0 && h! > 0).toBe(true);
      expect(x! + w!).toBeLessThanOrEqual(file.readUIntLE(24, 3) + 1);
      expect(y! + h!).toBeLessThanOrEqual(file.readUIntLE(27, 3) + 1);
    }
  }
});

it('按命中時計切換蓄力、打擊、回復及倒下，減動略過揮擊', () => {
  for (const id of ['road_boss', 'gate_boss'] as const) {
    const road = id === 'road_boss';
    const phase = { dead: false, t: 0.5, hitT: 2, quiet: false, lungeT: 0.3 };
    expect(giantFrame(id, phase, 0.3)).toBe(road ? 4 : 3);
    expect(giantFrame(id, phase, 0.49)).toBe(1);
    expect(giantFrame(id, phase, 0.1)).toBe(5);
    expect(giantFrame(id, { ...phase, quiet: true }, 0.3)).toBe(road ? -1 : 0);
    expect(giantFrame(id, { ...phase, hitT: 0.03, lungeT: null }, 0.3)).toBe(6);
    expect(giantFrame(id, { ...phase, dead: true }, 0.3)).toBe(road ? 11 : 8);
  }
  expect(giantHeight(60, 390, 400, true)).toBe(168);
  expect(giantHeight(60, 390, 400, false)).toBe(132);
  expect(giantHeight(80, 320, 140, true)).toBeCloseTo(99.4);
});
