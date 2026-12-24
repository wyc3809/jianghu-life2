/**
 * 吸血回血（所有戰鬥共用；2026-12-24 玩家定：按自己攻擊換算）。
 * 傷害係對住敵人血量放大嘅數，唔可以直接按實數回落自己氣血；
 * 改為「今擊傷害係自己攻擊幾多倍」，再按自己氣血上限回。
 */
import { LIFESTEAL_HP_FACTOR } from '@data/redesign/testParams';

/**
 * @param maxHp 吸血者氣血上限
 * @param rate 吸血率（0.25＝25%）
 * @param damage 今擊實際傷害
 * @param attack 吸血者攻擊（同傷害同一尺度）
 */
export function lifestealHeal(maxHp: number, rate: number, damage: number, attack: number): number {
  if (!(rate > 0) || !(damage > 0) || !(maxHp > 0)) return 0;
  return Math.max(1, Math.round(maxHp * rate * (damage / Math.max(1, attack)) * LIFESTEAL_HP_FACTOR));
}
