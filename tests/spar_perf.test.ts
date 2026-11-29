import { describe, expect, it } from 'vitest';
import { nextSparDpr, SPAR_DPR_MIN } from '../src/spar/quality';
import { warpStripCount } from '../src/spar/stripRig';

describe('演武效能：自動解析度', () => {
  it('test_spar_dpr_steps_down_when_slow_and_stops_at_floor', () => {
    expect(nextSparDpr(2, 0.033, 0, 2)).toBe(1.75);
    expect(nextSparDpr(1.5, 0.033, 0, 2)).toBe(1.25);
    expect(nextSparDpr(SPAR_DPR_MIN, 0.05, 0, 2)).toBe(SPAR_DPR_MIN);
  });

  it('test_spar_dpr_recovers_only_after_three_good_seconds', () => {
    expect(nextSparDpr(1.25, 0.016, 0, 2)).toBe(1.25);
    expect(nextSparDpr(1.25, 0.016, 2, 2)).toBe(1.5);
    expect(nextSparDpr(2, 0.016, 5, 2)).toBe(2);
  });

  it('test_spar_dpr_respects_low_density_screen', () => {
    expect(nextSparDpr(1, 0.05, 0, 1)).toBe(1);
  });
});

describe('演武效能：切條數', () => {
  it('test_spar_strips_single_pass_when_offset_invisible', () => {
    expect(warpStripCount(600, 0.2)).toBe(1);
  });

  it('test_spar_strips_scale_with_height_and_capped', () => {
    expect(warpStripCount(200, 5)).toBe(8);
    expect(warpStripCount(560, 5)).toBe(20);
    expect(warpStripCount(2000, 5)).toBe(24);
    expect(warpStripCount(2000, 5, 12)).toBe(12);
  });
});
