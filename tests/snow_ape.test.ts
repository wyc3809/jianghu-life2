import { describe, expect, it } from 'vitest';
import { qdSnowApeScene, sparSceneFor, sparStageFoes } from '../core/life/sparDuel';
import { SNOW_APE, SNOW_APE_READY, SNOW_APE_STAGE } from '../data/foes/qiandengSpar';

describe('後山雪猿（第五關）', () => {
  it('test_snow_ape_第五關使用後山雪猿', () => {
    expect(SNOW_APE_READY).toBe(true);
    const foes = sparStageFoes(SNOW_APE_STAGE);
    expect(foes.at(-1)!.name).toBe(SNOW_APE.name);
  });

  it('test_snow_ape_開啟後_首領係雪猿_竹林_蓄力', () => {
    const scene = qdSnowApeScene(sparSceneFor(SNOW_APE_STAGE), true);
    expect(scene.region.boss.id).toBe(SNOW_APE.id);
    expect(scene.region.boss.name).toBe('後山雪猿');
    expect(scene.bg).toBe('bamboo');
    expect(scene.region.trait).toBe('charge');
    // 其他關唔受影響
    expect(sparSceneFor(4).region.boss.name).not.toBe('後山雪猿');
    expect(sparSceneFor(10).region.boss.name).not.toBe('後山雪猿');
  });
});
