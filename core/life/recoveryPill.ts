import type { LifeGameState } from '@interfaces/lifeEngine';
import { ACTION_POINT_MAX } from './actionPoints';
import { economyDay } from './accountEconomy';

export const DAILY_PILLS = 2;

export function pillsLeft(state: LifeGameState, now: number): number {
  const { pill_day, pill_used } = state.character.flags;
  if (typeof pill_day !== 'string' || pill_day < economyDay(now)) return DAILY_PILLS;
  return DAILY_PILLS - Math.min(DAILY_PILLS, Math.max(0, Math.floor(Number(pill_used) || 0)));
}

/** 每個角色每日兩服。翻月、讀檔或校慢時鐘都唔補發。 */
export function takeRecoveryPill(state: LifeGameState, now: number): boolean {
  const c = state.character;
  if (state.phase !== 'playing' || !c.alive || state.pendingCombat || c.actionPoints >= ACTION_POINT_MAX) return false;
  const left = pillsLeft(state, now);
  if (!left) return false;
  const day = economyDay(now);
  if (typeof c.flags.pill_day !== 'string' || c.flags.pill_day < day) c.flags.pill_day = day;
  c.flags.pill_used = DAILY_PILLS - left + 1;
  c.actionPoints = ACTION_POINT_MAX;
  return true;
}
