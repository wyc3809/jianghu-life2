/**
 * 世界首領（2026-11-28 玩家要求「單機同全服兩個都做」，獎勵「按傷害段派台」）。
 * 全部係候選值；傷害段比例用 scripts/balance/pacingSim.mts 校準（見 production/balance/）。
 */
import type { GearRarity } from '@data/equipment/catalog';

/** 每日挑戰次數（香港凌晨四時換日） */
export const WORLD_BOSS_DAILY_TRIES = 3;
/** 每次挑戰限時（秒，模擬時間） */
export const WORLD_BOSS_FIGHT_SEC = 90;
/** 主角出招、敵人還擊估算秒數（同演武模擬一致） */
export const WORLD_BOSS_HERO_MOVE_SEC = 1.6;
export const WORLD_BOSS_FOE_MOVE_SEC = 1.0;
/** 對打重播最多播幾招（2026-11-29 演武動作）：約二十秒，其餘直接揭曉；可快進或跳過 */
export const WORLD_BOSS_REPLAY_MOVES = 28;
/** 首領強度：當作第幾關首領（按玩家境界）＝ 基數 ＋ 每境 × 境界 */
export const WORLD_BOSS_STAGE_BASE = 10;
export const WORLD_BOSS_STAGE_PER_TIER = 5;
/** 首領氣血＝該關首領 × 呢個倍數（九十秒內打唔死；2026-12-27 由 12 升 30，七卷連招後高境界一場就打空） */
export const WORLD_BOSS_HP_MUL = 26;
/** 第 9 境之後每境首領氣血再乘呢個數（後期玩家輸出升得快過關數曲線） */
export const WORLD_BOSS_LATE = { fromTier: 9, perTier: 1.12 } as const;
/** 首領攻擊＝該關首領 × 呢個倍數 */
export const WORLD_BOSS_ATK_MUL = 0.6;

/** 傷害段：最高一次傷害佔首領氣血比例 → 每週派嘅鍛造台（模擬：一般玩家單次約 0.05–0.13） */
export const WORLD_BOSS_TIERS: readonly { minRatio: number; name: string; tables: readonly GearRarity[]; iron?: number; plans?: number }[] = [
  { minRatio: 0.02, name: '初戰', tables: ['rare'] },
  { minRatio: 0.05, name: '纏鬥', tables: ['epic'] },
  { minRatio: 0.09, name: '重創', tables: ['epic', 'mythic'] },
  { minRatio: 0.14, name: '壓制', tables: ['mythic', 'mythic'] },
  { minRatio: 0.2, name: '擊潰', tables: ['divine'] },
  { minRatio: 0.3, name: '破陣', tables: ['divine'], iron: 10, plans: 1 },
  { minRatio: 0.45, name: '伏魔', tables: ['divine', 'mythic'], iron: 20, plans: 2 },
];

/**
 * 全服共鬥：各人境界唔同，傷害用「佔自己面對嘅首領氣血比例」計，再累積入全服血池。
 * 血池＝呢個數（以首領一條命為單位）；全服討伐成功，每位出過手嘅人額外得一台。
 */
export const WORLD_BOSS_SHARED_POOL = 60;

/**
 * 全服一隻首領（2026-12-24 平衡檢視，玩家定）：
 * 總血量（傷害實數）＝上週出手人數 × 每場平均傷害 × 每日次數 × 7 × 呢個比例，取唔低過保底。
 * 目標大約第五、六日先打完。保底用模擬：第 1 境一場約 700、第 9 境約 3 萬、第 12 境約 10 萬。
 */
export const WORLD_BOSS_POOL_FILL = 0.8;
export const WORLD_BOSS_POOL_FLOOR = 1_000_000;
/** 個人分級按全服累計傷害排名：排名百分比（0＝第一）細過呢個數即入該段（由高段到低段）；其餘出過手＝初戰 */
export const WORLD_BOSS_RANK_TIERS: readonly { tier: number; topShare: number }[] = [
  { tier: 6, topShare: 0.01 },
  { tier: 5, topShare: 0.03 },
  { tier: 4, topShare: 0.05 },
  { tier: 3, topShare: 0.15 },
  { tier: 2, topShare: 0.3 },
  { tier: 1, topShare: 0.5 },
];
export const WORLD_BOSS_SHARED_BONUS: GearRarity = 'mythic';
