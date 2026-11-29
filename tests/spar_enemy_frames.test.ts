import { describe, expect, it } from 'vitest';
import { EnemyFrameBank, enemyFrameSrc, fitSprite, frameFit, pickEnemyFrame, ENEMY_FRAME_COUNTS } from '../src/spar/enemyFrames';

const SRC = '/ink/spar/sil/enemy-road_boss.webp';
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('敵人逐格動作', () => {
  it('test_enemy_frames_path_derived_from_silhouette', () => {
    expect(enemyFrameSrc(SRC, 'strike', 1)).toBe('/ink/spar/sil/frames/enemy-road_boss-strike-1.webp');
    expect(enemyFrameSrc('/ink/other.webp', 'idle', 0)).toBeNull();
  });

  it('test_enemy_frames_pick_follows_lunge_timeline', () => {
    const at = (lungeT: number | null, hitT = 9, bob = 0) => pickEnemyFrame({ lungeT, hitT, bob }, 0.3);
    expect(at(0.02)).toEqual({ action: 'windup', n: 0 });
    expect(at(0.15)).toEqual({ action: 'windup', n: 1 });
    expect(at(0.25)).toEqual({ action: 'strike', n: 0 });
    expect(at(0.33)).toEqual({ action: 'strike', n: 1 });
    expect(at(0.5)).toEqual({ action: 'recover', n: 0 });
    expect(at(null, 0.05)).toEqual({ action: 'hit', n: 0 });
    expect(at(null, 0.2)).toEqual({ action: 'hit', n: 1 });
    expect(at(null, 9, 0.45)).toEqual({ action: 'idle', n: 2 });
  });

  it('test_enemy_frames_missing_art_falls_back_with_single_probe', async () => {
    const asked: string[] = [];
    const bank = new EnemyFrameBank(async (src) => { asked.push(src); return null; });
    bank.request(SRC); bank.request(SRC);
    await flush();
    expect(asked).toHaveLength(1);
    expect(bank.get(SRC, 'idle', 0)).toBeNull();
    expect(bank.has(SRC)).toBe(false);
  });

  it('test_enemy_frames_partial_action_not_used', async () => {
    const img = { naturalWidth: 616 } as HTMLImageElement;
    const bank = new EnemyFrameBank(async (src) => (src.includes('strike-1') ? null : img));
    bank.request(SRC);
    for (let i = 0; i < 5; i++) await flush();
    expect(bank.get(SRC, 'idle', ENEMY_FRAME_COUNTS.idle - 1)).toBe(img);
    expect(bank.get(SRC, 'strike', 0)).toBeNull();
    expect(bank.get(SRC, 'windup', 1)).toBe(img);
  });

  it('test_enemy_frames_fit_matches_height_and_foot_of_base', () => {
    // Arrange：原剪影人物 740 高、腳底中點 308；逐格圖人物細一半、偏左
    const base = { w: 616, h: 788, left: 91, top: 45, right: 525, bottom: 785 };
    const idle = { w: 616, h: 788, left: 146, top: 415, right: 390, bottom: 785 };
    // Act
    const fit = frameFit(base, idle)!;
    // Assert：idle 頭頂、腳底、腳底中點換算後同原剪影重合
    const map = (x: number, y: number) => [fit.ox + x * fit.s, fit.oy + y * fit.s];
    expect(fit.s).toBeCloseTo(740 / 370, 6);
    expect(map(268, 785)[0]).toBeCloseTo(308, 6);
    expect(map(268, 785)[1]).toBeCloseTo(785, 6);
    expect(map(268, 415)[1]).toBeCloseTo(45, 6);
    expect(frameFit(null, idle)).toBeNull();
  });

  it('test_enemy_frames_fit_sprite_scales_rect_in_design_units', () => {
    // Arrange：設計單位係像素嘅一半
    const sprite = { k: 1, w: 308, h: 394, dx: -154, dy: -394 };
    const fit = { s: 2, ox: -268, oy: -785 };
    // Act
    const out = fitSprite(sprite, fit, 616, 788);
    // Assert
    expect(out).toEqual({ k: 1, w: 616, h: 788, dx: -154 - 134, dy: -394 - 392.5 });
    expect(fitSprite(sprite, null, 616, 788)).toBe(sprite);
  });

  it('test_enemy_frames_bank_exposes_fit_from_measured_boxes', async () => {
    // Arrange
    const baseImg = { naturalWidth: 616, tag: 'base' } as unknown as HTMLImageElement;
    const frameImg = { naturalWidth: 616, tag: 'frame' } as unknown as HTMLImageElement;
    const box = (img: HTMLImageElement) => ((img as unknown as { tag: string }).tag === 'base'
      ? { w: 616, h: 788, left: 100, top: 40, right: 500, bottom: 780 }
      : { w: 616, h: 788, left: 150, top: 410, right: 350, bottom: 780 });
    const bank = new EnemyFrameBank(async (src) => (src === SRC ? baseImg : frameImg), box);
    // Act
    bank.request(SRC);
    for (let i = 0; i < 8; i++) await flush();
    // Assert
    expect(bank.has(SRC)).toBe(true);
    expect(bank.fit(SRC)!.s).toBeCloseTo(2, 6);
  });
});
