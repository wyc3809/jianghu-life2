/**
 * 裝備品階威力（玩家 2027-01-02 定：全身神品約為凡品六倍；查證 production/balance/gear-gap-ea0179.md）。
 * 只放大攻擊同氣血，凡品不變；護體、閃避、暴擊、連擊已近上限，唔加。
 * 次序：凡、良、珍、絕、曠世、神。
 */
import type { GearRarity } from '@data/equipment/catalog';

const ORDER: readonly GearRarity[] = ['common', 'fine', 'rare', 'epic', 'mythic', 'divine'];
export const GEAR_ATTACK_POWER = [1, 1.3, 2, 3, 5, 8] as const;
export const GEAR_HP_POWER = [1, 2, 4, 7, 12, 20] as const;
/** 玩家之間（論劍、同遊、會武）只計加大部分幾多成，同武學品階一致 */
export const GEAR_POWER_PVP_SHARE = 0.5;

export const gearAttackPower = (r: GearRarity): number => GEAR_ATTACK_POWER[Math.max(0, ORDER.indexOf(r))]!;
export const gearHpPower = (r: GearRarity): number => GEAR_HP_POWER[Math.max(0, ORDER.indexOf(r))]!;

/** 按品階放大一件未放大嘅裝備（目錄裝備、舊存檔打造品） */
export function withGearPower<T extends { rarity: GearRarity; attack?: number; maxHpBonus?: number }>(g: T): T & { powered: true } {
  return {
    ...g, powered: true,
    ...(g.attack ? { attack: Math.round(g.attack * gearAttackPower(g.rarity)) } : {}),
    ...(g.maxHpBonus ? { maxHpBonus: Math.round(g.maxHpBonus * gearHpPower(g.rarity)) } : {}),
  };
}
