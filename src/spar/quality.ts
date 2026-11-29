/**
 * 演武畫布自動解析度（2026-11-29 演武效能）。純函數，有單元測試。
 * - 平均每幀 > 24 ms（低過約 42 幀）：降一級，最低 1.25。
 * - 連續 3 秒平均 < 17.5 ms：升一級，最高 maxDpr（上限 2）。
 */
export const SPAR_DPR_STEP = 0.25;
export const SPAR_DPR_MIN = 1.25;
export const SPAR_SLOW_FRAME_SEC = 0.024;
export const SPAR_FAST_FRAME_SEC = 0.0175;
export const SPAR_RECOVER_SECONDS = 3;

export function nextSparDpr(current: number, avgFrameSec: number, goodSeconds: number, maxDpr: number): number {
  const floor = Math.min(SPAR_DPR_MIN, maxDpr);
  if (avgFrameSec > SPAR_SLOW_FRAME_SEC && current > floor) return Math.max(floor, current - SPAR_DPR_STEP);
  if (avgFrameSec < SPAR_FAST_FRAME_SEC && goodSeconds + 1 >= SPAR_RECOVER_SECONDS && current < maxDpr) {
    return Math.min(maxDpr, current + SPAR_DPR_STEP);
  }
  return current;
}
