/**
 * 兵器淬鍊、出手、宜用（2026-12-22 玩家決定，設計見 design/gdd/weapon-refine.md）。
 * 全部係候選值，待試玩；平衡用 scripts/balance/sparCampaignTiming.mts 驗證。
 */
import type { GearRarity, WeaponKind } from '@data/equipment/catalog';

// ── 淬鍊 ──
/** 淬鍊星級上限（按稀有度） */
export const REFINE_MAX_STARS: Record<GearRarity, number> = {
  common: 3, fine: 4, rare: 5, epic: 6, mythic: 8, divine: 10,
};
/** 每星加兵器攻擊（佔兵器原攻擊） */
export const REFINE_ATTACK_PER_STAR = 0.08;
/** 由 n 星升 n+1 星嘅成功率（index＝現有星數） */
export const REFINE_SUCCESS: readonly number[] = [1, 1, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.42, 0.35];
/** 現有星數到呢個數或以上，失敗會掉一星（玩家定：八星起先掉，冇保護） */
export const REFINE_DROP_FROM = 8;
/** 銀兩成本 = 基數 × 稀有度倍率 × (現有星數 + 1)^指數 */
export const REFINE_SILVER_BASE = 300;
export const REFINE_SILVER_EXP = 1.4;
export const REFINE_RARITY_MULT: Record<GearRarity, number> = {
  common: 1, fine: 1.5, rare: 2.5, epic: 4, mythic: 6, divine: 9,
};
/** 淬鐵成本 = 稀有度基數 + 現有星數 */
export const REFINE_IRON_BASE: Record<GearRarity, number> = {
  common: 1, fine: 1, rare: 2, epic: 2, mythic: 3, divine: 4,
};

// ── 淬鐵來源 ──
/** 演武首領（每 10 關）首次擊破：基數 + 關數 ÷ 40 */
export const IRON_SPAR_BOSS_BASE = 2;
export const IRON_SPAR_BOSS_PER = 40;
/** 拆解兵器得淬鐵（按稀有度）；另退回已用淬鐵一半 */
export const IRON_DISMANTLE: Record<GearRarity, number> = {
  common: 1, fine: 2, rare: 3, epic: 5, mythic: 8, divine: 12,
};
export const IRON_DISMANTLE_REFUND = 0.5;

// ── 出手、傷害區間 ──
export type WeaponPace = 'fast' | 'mid' | 'slow';
export interface WeaponKindTune {
  /** 兵器攻擊每擊浮動（±） */
  spread: number;
  /** 每一擊額外多出半招嘅機率 */
  combo: number;
  pace: WeaponPace;
}
export const WEAPON_KIND_TUNE: Record<WeaponKind, WeaponKindTune> = {
  hidden: { spread: 0.08, combo: 0.12, pace: 'fast' },
  whip: { spread: 0.1, combo: 0.1, pace: 'fast' },
  sword: { spread: 0.1, combo: 0.08, pace: 'mid' },
  bow: { spread: 0.12, combo: 0.06, pace: 'mid' },
  blade: { spread: 0.14, combo: 0.05, pace: 'mid' },
  spear: { spread: 0.12, combo: 0.04, pace: 'slow' },
  staff: { spread: 0.16, combo: 0.02, pace: 'slow' },
};
/** 連擊多出嗰一下嘅威力（佔該招） */
export const COMBO_POWER = 0.5;

// ── 宜用（專屬） ──
/** 配咗同種兵器嘅外功先觸發：暴擊率、暴擊傷害（按稀有度） */
export const SIGNATURE_CRIT_RATE: Record<GearRarity, number> = {
  common: 0.02, fine: 0.03, rare: 0.04, epic: 0.05, mythic: 0.07, divine: 0.09,
};
export const SIGNATURE_CRIT_DAMAGE: Record<GearRarity, number> = {
  common: 0.1, fine: 0.15, rare: 0.2, epic: 0.25, mythic: 0.35, divine: 0.45,
};
