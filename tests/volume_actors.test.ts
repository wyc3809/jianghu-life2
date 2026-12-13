import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { actorFrame, actorGrips, actorRow, CELL_H, CELL_W } from '../src/fx/art/volumeActors';
import { VOLUME_ROUTES } from '../src/fx/art/volumeMotion';
import { loadMartialAssets } from '../src/fx/art/martialPoses';

it('每門外功有七行八格透明無損人物圖，逐卷記錄獨立手腳位置', () => {
  expect(Object.keys(actorGrips).sort()).toEqual(Object.keys(VOLUME_ROUTES).sort());
  for (const [id, rows] of Object.entries(actorGrips)) {
    const file = readFileSync('public/ink/art/martial/volumes/' + id + '.webp');
    expect(file.toString('ascii',8,16)).toBe('WEBPVP8L');
    const header = file.readUInt32LE(21);
    expect((header & 16383) + 1).toBe(8 * CELL_W);
    expect(((header >>> 14) & 16383) + 1).toBe(7 * CELL_H);
    expect(header & (1 << 28)).toBeTruthy();
    expect(rows).toHaveLength(7);
    expect(new Set(rows.map(row => JSON.stringify(row.slice(1,6)))).size,id).toBe(7);
    for (const row of rows) expect(row).toHaveLength(8);
  }
});

it('跳卷、舊回放、連擊同減少動態都讀正確格位', () => {
  expect([7,2,5,undefined,0,8,3.5].map(actorRow)).toEqual([6,1,4,0,0,0,0]);
  for (const row of [0,1,2,3,4,5,6]) {
    for (const quiet of [true,false]) {
      const sample = (t: number) => actorFrame('art_river_fist',row,t,1.15,[.24,.42,.675],quiet);
      expect([.24,.42,.675].map(sample)).toEqual([4,4,4]);
      expect(sample(0)).toBe(0);
      expect(sample(1.14)).toBe(quiet ? 0 : 7);
    }
  }
});

it('新圖集尺寸錯誤時只用同門原圖', async () => {
  class BadSheet {
    onload?: () => void;
    naturalWidth = 4096;
    naturalHeight = 352;
    url = '';
    set src(value: string) { this.url = value; queueMicrotask(() => this.onload?.()); }
  }
  vi.stubGlobal('Image',BadSheet);
  try {
    const assets = await loadMartialAssets(['art_moon_sword'], {silhouette:true});
    expect(assets.get('art_moon_sword')?.volumeSheet).toBe(false);
    expect(assets.get('art_moon_sword')?.atlas).toMatchObject({url:expect.stringMatching(/martial\/art_moon_sword.webp$/)});
  } finally { vi.unstubAllGlobals(); }
});
