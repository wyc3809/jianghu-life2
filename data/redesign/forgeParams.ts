/**
 * 鍛造台（2026-11-28 玩家確認，設計見 design/gdd/forge-system.md）。
 * 全部係候選值，待試玩；平衡用 scripts/balance/pacingSim.mts 驗證。
 */
import type { GearRarity, GearSlot } from '@data/equipment/catalog';
import { GEAR_ATTACK_POWER, GEAR_HP_POWER } from './gearPower';

export const FORGE_RARITIES: readonly GearRarity[] = ['common', 'fine', 'rare', 'epic', 'mythic', 'divine'];

/** 鍛造台中文品名（凡品鍛造台…） */
export const FORGE_RARITY_NAME: Record<GearRarity, string> = {
  common: '凡品', fine: '良品', rare: '珍品', epic: '絕品', mythic: '曠世', divine: '神品',
};

// ── 跌落 ──
/** 奇遇事件（special／secret／首領事件）首次結果跌鍛造台機率 */
export const FORGE_DROP_EVENT_CHANCE = 0.3;
/** 江湖交手贏強敵或首領跌鍛造台機率；只跌凡、良、珍（玩家定：高品留俾之後嘅世界首領） */
export const FORGE_DROP_COMBAT_CHANCE = 0.08;
export const FORGE_DROP_COMBAT_MAX_RARITY: GearRarity = 'rare';
/** 演武每幾關首領首次擊破必跌 */
export const FORGE_DROP_SPAR_EVERY = 10;
/** 每日（香港凌晨四時換日）最多拎幾多台；大突破同演武首領都計 */
export const FORGE_DROP_DAILY_CAP = 3;

/** 按境界段抽稀有度（百分比，凡→神）；演武首領按關數段套用同一表 */
export const FORGE_RARITY_BANDS: readonly { maxTier: number; weights: readonly number[] }[] = [
  { maxTier: 3, weights: [50, 35, 13, 2, 0, 0] },
  { maxTier: 8, weights: [25, 40, 25, 9, 1, 0] },
  { maxTier: 11, weights: [0, 25, 40, 25, 9, 1] },
  { maxTier: 99, weights: [0, 0, 30, 40, 24, 6] },
];
/** 演武首領關數 → 當作邊個境界段（第 10–30 關段一、40–60 段二、70–90 段三、100 起段四） */
export const FORGE_SPAR_STAGE_TIER: readonly { maxStage: number; tier: number }[] = [
  { maxStage: 30, tier: 0 },
  { maxStage: 60, tier: 4 },
  { maxStage: 90, tier: 9 },
  { maxStage: Number.POSITIVE_INFINITY, tier: 12 },
];

// ── 成本 ──
/** 成本 = 基數 × 稀有度倍率 × (1 + 境界係數 × 境界) × 火候倍率 */
export const FORGE_COST_BASE = 80;
export const FORGE_COST_RARITY_MULT: Record<GearRarity, number> = {
  common: 1, fine: 1.5, rare: 2.5, epic: 4, mythic: 6, divine: 9,
};
export const FORGE_COST_TIER_COEF = 0.3;

export type ForgeHeat = 'gentle' | 'strong' | 'fierce';
export const FORGE_HEAT: Record<ForgeHeat, { name: string; costMult: number; upgradeBonus: number }> = {
  gentle: { name: '文火', costMult: 1, upgradeBonus: 0 },
  strong: { name: '武火', costMult: 1.5, upgradeBonus: 0.05 },
  fierce: { name: '猛火', costMult: 2, upgradeBonus: 0.1 },
};

// ── 打造 ──
/** 最終稀有度 → 敲擊次數（第 1 敲主數值、第 2 敲副數值、之後每敲一條附加效果） */
export const FORGE_STRIKES: Record<GearRarity, number> = {
  common: 3, fine: 4, rare: 4, epic: 5, mythic: 5, divine: 6,
};
/** 每敲升一級稀有度嘅基本機率 */
export const FORGE_UPGRADE_CHANCE = 0.06;
/** 每件最多升幾級 */
export const FORGE_UPGRADE_MAX = 2;
/** 數值擲出倍率範圍（玩家揀「打造明顯更強」：目錄範圍 × 1.0–1.4） */
export const FORGE_ROLL_MIN = 1.0;
export const FORGE_ROLL_MAX = 1.4;

// ── 行囊、熔煉 ──
export const FORGE_BAG_LIMIT = 40;
/** 熔煉退回所付銀兩比例 */
export const FORGE_MELT_REFUND = 0.4;

/** 主數值：每部位用邊個欄位，及各稀有度範圍（凡→神，[低, 高]） */
export type ForgeStatKey = 'attack' | 'defense' | 'maxHpBonus' | 'maxQiBonus' | 'martialBonus'
  | 'hitBonus' | 'evasion' | 'reflect' | 'pierce' | 'lifesteal' | 'bleedChance' | 'critRate' | 'combo';

const scaleRanges = (ranges: readonly (readonly [number, number])[], power: readonly number[]): readonly (readonly [number, number])[] =>
  ranges.map(([lo, hi], i) => [lo * power[i]!, hi * power[i]!] as const);

export const FORGE_STAT_RANGES: Record<ForgeStatKey, readonly (readonly [number, number])[]> = {
  // 攻擊、氣血再按品階放大（gearPower.ts）
  attack: scaleRanges([[3, 6], [8, 12], [12, 17], [22, 28], [32, 38], [44, 52]], GEAR_ATTACK_POWER),
  // 2026-12-24 護甲主數值拉闊：凡 4、良 8、珍 14、絕 22、曠世 32、神 46（目錄值；打造再 × 1.0–1.4）
  defense: [[3, 5], [7, 9], [12, 16], [20, 24], [29, 35], [42, 50]],
  maxHpBonus: scaleRanges([[10, 15], [18, 25], [30, 40], [45, 60], [65, 80], [90, 110]], GEAR_HP_POWER),
  maxQiBonus: [[8, 12], [15, 20], [24, 32], [36, 44], [50, 60], [72, 88]],
  martialBonus: [[1, 2], [2, 3], [3, 6], [8, 10], [12, 14], [15, 18]],
  hitBonus: [[0.02, 0.02], [0.02, 0.03], [0.03, 0.04], [0.04, 0.05], [0.05, 0.06], [0.06, 0.06]],
  evasion: [[0.01, 0.01], [0.01, 0.02], [0.02, 0.03], [0.03, 0.04], [0.04, 0.05], [0.05, 0.05]],
  reflect: [[0.03, 0.03], [0.03, 0.04], [0.04, 0.05], [0.05, 0.06], [0.06, 0.07], [0.07, 0.08]],
  pierce: [[0.05, 0.05], [0.05, 0.07], [0.07, 0.08], [0.08, 0.1], [0.1, 0.11], [0.11, 0.12]],
  lifesteal: [[0.02, 0.02], [0.02, 0.03], [0.03, 0.04], [0.04, 0.05], [0.05, 0.06], [0.06, 0.06]],
  bleedChance: [[0.05, 0.05], [0.05, 0.08], [0.08, 0.1], [0.1, 0.12], [0.12, 0.14], [0.14, 0.15]],
  // 頭飾暴擊、鞋具連擊（2026-12-24）：凡 2%、良 3%、珍 4.5%、絕 6%、曠世 8%、神 11%
  critRate: [[0.02, 0.02], [0.03, 0.03], [0.04, 0.05], [0.055, 0.065], [0.075, 0.085], [0.1, 0.12]],
  combo: [[0.02, 0.02], [0.03, 0.03], [0.04, 0.05], [0.055, 0.065], [0.075, 0.085], [0.1, 0.12]],
};

/** 各部位：主數值、副數值候選、附加效果池（非兵器唔放破甲／吸血／流血，因為只計兵刃） */
export const FORGE_SLOT_PLAN: Record<GearSlot, { main: ForgeStatKey; mainScale?: number; sub: readonly ForgeStatKey[]; affixes: readonly ForgeStatKey[] }> = {
  weapon: { main: 'attack', sub: ['maxHpBonus', 'maxQiBonus', 'martialBonus'], affixes: ['hitBonus', 'pierce', 'lifesteal', 'bleedChance'] },
  armor: { main: 'defense', sub: ['maxHpBonus'], affixes: ['reflect', 'hitBonus', 'maxQiBonus', 'martialBonus'] },
  // 2026-12-24 每部位一個主要作用：披風閃避、飾品內力＋命中、頭飾暴擊、鞋具連擊
  cloak: { main: 'evasion', mainScale: 2.2, sub: ['maxHpBonus'], affixes: ['reflect', 'maxQiBonus', 'martialBonus', 'defense'] },
  accessory: { main: 'maxQiBonus', sub: ['hitBonus'], affixes: ['martialBonus', 'reflect', 'maxHpBonus', 'defense'] },
  head: { main: 'critRate', sub: ['martialBonus'], affixes: ['hitBonus', 'maxQiBonus', 'reflect', 'maxHpBonus'] },
  feet: { main: 'combo', sub: ['defense'], affixes: ['hitBonus', 'reflect', 'maxHpBonus', 'evasion'] },
};
/** 附加效果用數值類（氣血、內力等）時，用副數值範圍 × 呢個比例 */
export const FORGE_STAT_AFFIX_SCALE = 0.6;
/** 副數值（第 2 敲）係鞋具防禦時嘅比例（免同護甲搶位） */
export const FORGE_FEET_DEFENSE_SCALE = 0.3;

/** 獨特效果（絕或以上）：兵器爆發／震懾；護甲回生；披風閃避後反擊；其他爆發 */
export const FORGE_SPECIAL_RANGES = {
  burstChance: [0.18, 0.28], burstPower: [0.5, 0.7],
  stunChance: [0.15, 0.25],
  revivePower: [0.2, 0.3],
  counterPower: [0.9, 1.3],
} as const;
