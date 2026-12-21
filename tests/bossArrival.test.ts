import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { sparStageFoes, SPAR_CAMPAIGN_END } from '../core/life/sparDuel';
import { arrivalArt, regionalBosses } from '../src/spar/bossArrival';

it('所有守關人與章末首領兩景都有對應 WebP，赤髮寨主分拖刀與扛刀', () => {
  const art = new Set(['maple','storm','hero']);
  for (let stage=1;stage<=SPAR_CAMPAIGN_END;stage++) {
    const foes = sparStageFoes(stage);
    const boss = foes[foes.length-1]!;
    expect(boss.boss).toBe(true);
    for (const storm of [false,true]) art.add(arrivalArt(boss,storm));
    if (boss.id==='road_boss') {
      expect(arrivalArt(boss,false)).toBe('road_boss');
      expect(arrivalArt(boss,true)).toBe('road_storm');
    }
  }
  expect(art.has('hanqi')).toBe(true);
  expect(art.has('bamboo_boss')).toBe(false);
  art.add('bamboo_boss'); // 留待第二章，照驗保留嘅原畫
  for (const id of [...regionalBosses,'nvcike','daoke','tiemian','gouke']) expect(art.has(id)).toBe(true);
  for (const id of art) {
    const bytes=readFileSync('public/ink/spar/arrival/'+id+'.webp');
    expect(bytes.toString('ascii',8,12)).toBe('WEBP');
  }
});
