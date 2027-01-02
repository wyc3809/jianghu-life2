import type { LifeGameState } from '@interfaces/lifeEngine';

/**
 * 行動力池：只有過月事件會扣（每件 5 點；修煉、交手、門務都唔扣），隨真實時間緩慢回復——避免玩家可以不停狂㩒
 * 事件選項。同修為（cultivation.ts）一樣行實時 tick，唔靠遊戲內月結。
 */

export const ACTION_POINT_MAX = 100;
export const EVENT_ACTION_POINT_COST = 5;
/** 由零回滿要幾耐（玩家 2027-01-02 定：四小時；開住同離線一樣計）。做一件事件約等於 12 分鐘。 */
export const ACTION_POINT_FULL_SECONDS = 4 * 3600;
const ACTION_POINT_REGEN_PER_SEC = ACTION_POINT_MAX / ACTION_POINT_FULL_SECONDS;

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function hasEnoughActionPoints(state: LifeGameState, cost = EVENT_ACTION_POINT_COST): boolean {
  return (state.character.actionPoints ?? 0) >= cost;
}

export function spendActionPoints(state: LifeGameState, amount: number): void {
  const c = state.character;
  c.actionPoints = clamp((c.actionPoints ?? 0) - amount, 0, ACTION_POINT_MAX);
}

/** 純算術、deterministic：唔碰 RNG，同 tickCultivation 一齊喺同一個 real-time ticker 調用 */
export function tickActionPoints(state: LifeGameState, deltaSeconds: number): void {
  if (deltaSeconds <= 0) return;
  if (!state.character.alive || state.phase !== 'playing') return;
  const c = state.character;
  c.actionPoints = clamp((c.actionPoints ?? 0) + ACTION_POINT_REGEN_PER_SEC * deltaSeconds, 0, ACTION_POINT_MAX);
}

/** 仲要歇幾多分鐘先夠氣力再過一個月；已經夠就係 0。 */
export function minutesToNextMonth(state: LifeGameState): number {
  const short = EVENT_ACTION_POINT_COST - (state.character.actionPoints ?? 0);
  return Math.max(0, Math.ceil(short / ACTION_POINT_REGEN_PER_SEC / 60));
}
