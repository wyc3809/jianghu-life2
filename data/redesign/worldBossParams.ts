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
/** 首領氣血＝該關首領 × 呢個倍數（九十秒內通常打唔死） */
export const WORLD_BOSS_HP_MUL = 12;
/** 首領攻擊＝該關首領 × 呢個倍數 */
export const WORLD_BOSS_ATK_MUL = 0.9;

/** 傷害段：最高一次傷害佔首領氣血比例 → 每週派嘅鍛造台（模擬：一般玩家單次約 0.05–0.13） */
export const WORLD_BOSS_TIERS: readonly { minRatio: number; name: string; tables: readonly GearRarity[] }[] = [
  { minRatio: 0.02, name: '初戰', tables: ['rare'] },
  { minRatio: 0.05, name: '纏鬥', tables: ['epic'] },
  { minRatio: 0.09, name: '重創', tables: ['epic', 'mythic'] },
  { minRatio: 0.14, name: '壓制', tables: ['mythic', 'mythic'] },
  { minRatio: 0.2, name: '擊潰', tables: ['divine'] },
];

/**
 * 全服共鬥：各人境界唔同，傷害用「佔自己面對嘅首領氣血比例」計，再累積入全服血池。
 * 血池＝呢個數（以首領一條命為單位）；全服討伐成功，每位出過手嘅人額外得一台。
 */
export const WORLD_BOSS_SHARED_POOL = 60;
export const WORLD_BOSS_SHARED_BONUS: GearRarity = 'mythic';
