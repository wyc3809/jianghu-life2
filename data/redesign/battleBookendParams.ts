/**
 * 手遊式戰鬥包裝（第 104 項第一期）候選值。
 * 星級剩血門檻、變強建議差距、對陣頁時長；改呢度唔使改元件。
 */
/** 贏而且剩血比例 ≥ three → 三星；≥ two → 二星；其餘贏 → 一星 */
export const BATTLE_STAR_HP = { three: 0.6, two: 0.3 } as const;
/** 落後對方超過呢個比例先提示變強（例如 0.1＝弱一成） */
export const BATTLE_TIP_GAP = 0.1;
/** 對陣頁停留毫秒（撳一下跳過；減少動態直接略過） */
export const BATTLE_VS_MS = 2400;
/** 世界首領重播同場俠客數（單機用 NPC） */
export const WORLD_BOSS_ALLY_COUNT = 3;
/** 戰鬥「加速 ×2」：演武台過咗第幾關先開（2026-12-23 玩家定） */
export const BATTLE_SPEED_UNLOCK_STAGE = 5;
/** 戰鬥「跳過」：演武台過咗第幾關先開（2026-12-23 玩家定） */
export const BATTLE_SKIP_UNLOCK_STAGE = 10;
