import type { LifeGameState } from '@interfaces/lifeEngine';
import { FRIEND_GIFT_ENERGY } from '@data/redesign/friendGiftParams';
import { newCourt } from './trainingCourt';

/**
 * 按伺服器「今日已收幾多份」補足精力：存檔記住入咗幾多份，
 * 回覆遺失、重覆讀取都只會補差額，唔會多派或者漏派。回傳今次得幾多精力。
 */
export function settleFriendGifts(state: LifeGameState, day: string, claimed: number, now: number): number {
  const c = state.character, f = c.flags;
  if (!c.alive || state.phase !== 'playing' || !/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isInteger(claimed) || claimed < 0) return 0;
  // 舊回覆遲到，唔可以重開已過嘅日子
  if (typeof f.gift_day === 'string' && day < f.gift_day) return 0;
  const before = f.gift_day === day ? Number(f.gift_count ?? 0) : 0;
  if (claimed <= before) return 0;
  const energy = (claimed - before) * FRIEND_GIFT_ENERGY;
  f.gift_day = day;
  f.gift_count = claimed;
  (state.court ??= newCourt(now)).energy += energy;
  return energy;
}
