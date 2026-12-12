export const SWIPE_COMMIT_PX = 90;
const SWIPE_COMMIT_VELOCITY = 0.55;

/** 只接受正常放手。系統取消觸控時，即使已越過門檻都要復位。 */
export function resolveSwipeRelease(type: string, blocked: boolean, dx: number, sinceLastMoveMs: number) {
  if (type !== 'pointerup' || blocked) return null;
  const distance = Math.abs(dx);
  const velocity = distance / Math.max(1, sinceLastMoveMs + 16);
  if (distance >= SWIPE_COMMIT_PX || (distance > 40 && velocity > SWIPE_COMMIT_VELOCITY)) {
    return dx < 0 ? 'left' : 'right';
  }
  return null;
}
