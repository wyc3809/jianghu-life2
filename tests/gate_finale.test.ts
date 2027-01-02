import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { recordGateLoss } from '../core/life/sparGate';
import { battleShake, FINISHER, finisherZoom } from '../src/spar/impactTiers';
import { lifeGameStateSchema } from '../interfaces/lifeEngine';

describe('關主戰演出同最好成績', () => {
  it('test_battle_only_shakes_on_heavy_hits_and_harder_hits_shake_more', () => {
    expect(battleShake(4.5)).toBe(0);
    expect(battleShake(6)).toBeGreaterThan(0);
    expect(battleShake(9)).toBeGreaterThan(battleShake(6));
    expect(battleShake(99)).toBeLessThanOrEqual(10);
  });

  it('test_finisher_camera_starts_and_ends_at_normal_size', () => {
    expect(finisherZoom(0)).toBe(1);
    expect(finisherZoom(FINISHER.camera)).toBe(1);
    expect(finisherZoom(FINISHER.camera * 0.4)).toBeCloseTo(1 + FINISHER.zoom);
  });

  it('test_gate_loss_keeps_the_best_attempt_per_gate', () => {
    const s = createNewLife({ seed: 9, skipCoach: true });
    expect(recordGateLoss(s, 20, 0.5)).toBeNull();
    expect(recordGateLoss(s, 20, 0.7)).toBe(0.5);
    expect(recordGateLoss(s, 20, 0.1)).toBe(0.5);
    expect(recordGateLoss(s, 20, 0.3)).toBeCloseTo(0.1);
    expect(recordGateLoss(s, 40, 0.9)).toBeNull();
    expect(lifeGameStateSchema.safeParse(s).success).toBe(true);
  });
});
