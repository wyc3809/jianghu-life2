import { describe, expect, it } from 'vitest';
import { EnemyFrameBank, enemyFrameSrc, pickEnemyFrame, ENEMY_FRAME_COUNTS } from '../src/spar/enemyFrames';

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
});
