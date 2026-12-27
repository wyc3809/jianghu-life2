/** 第44項玩家逐項確認的規則；個別配平值仍以實際原型驗收為準。 */
export const MANUAL_STAR_PAGE_COSTS = [100, 200, 300, 500, 800] as const;
/** 第 4、5 階另收今世銀兩（2026-12-24 平衡檢視：書頁同銀兩中後期去處） */
export const MANUAL_STAR_SILVER_COSTS = [0, 0, 0, 20000, 50000] as const;
/** 書頁換淬鐵：每次幾多頁換 1 淬鐵、每日幾次（2026-12-24 平衡檢視） */
export const PAGES_TO_IRON = { pages: 80, iron: 1, dailyLimit: 5 } as const;
export const NATURAL_QI_REGEN_RATIO = 0.01;
export const MEDITATE_QI_RATIO = 0.3;
export const BOSS_CONTROL_RESISTANCE = 0.3;
export const DAILY_TASK_JADE = 60;
export const DAILY_TASK_LIMIT = 3;
export const GUIDE_STEP_JADE = 30;
export const GUIDE_MAJOR_JADE = 120;
// 2026-12-16 玩家揀：PvP 勝場玉石 120→40（季末獎勵 ×3），防守同比例 60→20
export const ONLINE_ATTACK_WIN_JADE = 40;
export const ONLINE_DEFEND_WIN_JADE = 20;
export const ONLINE_DAILY_WIN_LIMIT = 3;
export const HUASHAN_ROUND_JADE = [180, 240, 360] as const;
export const BREAKTHROUGH_FIRST_JADE = 120;
export const BREAKTHROUGH_JADE_STEP = 60;
/** 全池加權抽選；同段位權重為候選測試值，保留跨段機會。 */
export const SAME_RANK_MATCH_WEIGHT = 4;
/** 演武完整特效的護體基準，供破防／削防實際參與；候選配平值。 */
export const SPAR_FOE_DEFENSE = { minion: 4, elite: 12, boss: 20 } as const;
/** 少數頂級內功回內用百分比；其餘沿用各門固定回內數值。候選配平值。 */
export const INTERNAL_PERCENT_REGEN: Readonly<Record<string, number>> = {};
/** 舊帳戶已領成就／家族里程碑可證明的最低境界，首次遷移不補發。 */
export const LEGACY_TIER_RECEIPTS: Readonly<Record<string, number>> = {
  ach_tier_small_cycle: 3, ach_tier_rendu: 6, ach_tier_xiantian: 9,
  ach_tier_tianren: 12, ach_tier_god: 14, fm_tier6: 5, fm_tier11: 10,
};
/** 事件對手候選：普通保留短戰鬥，強敵／首領用連段及拆招建立壓力。 */
export const EVENT_FOE_HP_MULT = { weak: 1, normal: 1, strong: 1.35, boss: 1.8 } as const;
export const EVENT_FOE_CHAIN = {
  weak: { start: 1, tierStep: 99, cap: 1 }, normal: { start: 1, tierStep: 4, cap: 2 },
  strong: { start: 2, tierStep: 6, cap: 3 }, boss: { start: 2, tierStep: 4, cap: 4 },
} as const;
export const EVENT_FOE_CONTROL_CHANCE = 0.12;
export const EVENT_FOE_BLIND = 0.1;
export const EVENT_FOE_DEFENSE_BREAK = 2;
export const EVENT_FOE_ATK_MULT = { weak: 1, normal: 1, strong: 1.1, boss: 1.3 } as const;
/**
 * 江湖事件對手基準：每個境界嘅「中位數人物」（氣血上限、交手攻擊、武學）。
 * 敵人按呢個基準生成，唔再跟玩家當刻數值縮放——同境界配裝好就打得輕鬆，差就會輸
 * （2026-10-25 審計 B3，玩家揀「改跟境界」）。
 * 來源：固定種子 8 條人生 × 600 個月模擬（每月 30 分鐘掛機、揀第一個非逃避選項）各境界中位數，
 * 見 production/balance/audit-ea091.md。頂境冇上限，沿用第 14 境數值。
 */
export const EVENT_FOE_BASELINE: readonly { maxHp: number; attack: number; martial: number }[] = [
  { maxHp: 312, attack: 19, martial: 8 }, { maxHp: 319, attack: 21, martial: 16 },
  { maxHp: 345, attack: 24, martial: 28 }, { maxHp: 390, attack: 26, martial: 38 },
  { maxHp: 426, attack: 30, martial: 54 }, { maxHp: 467, attack: 37, martial: 70 },
  { maxHp: 499, attack: 44, martial: 89 }, { maxHp: 550, attack: 63, martial: 112 },
  { maxHp: 606, attack: 71, martial: 144 }, { maxHp: 667, attack: 81, martial: 181 },
  { maxHp: 746, attack: 91, martial: 222 }, { maxHp: 845, attack: 107, martial: 282 },
  { maxHp: 921, attack: 127, martial: 359 }, { maxHp: 1022, attack: 147, martial: 435 },
  { maxHp: 1192, attack: 225, martial: 713 },
];
/** 江湖敵人由引氣入體起計嘅倍率；三境後再按境界遞增。 */
export const EVENT_FOE_DIFFICULTY = {
  weak: { base: 1.6, perTier: 0.012 },
  normal: { base: 1.85, perTier: 0.04 },
  strong: { base: 1.3, perTier: 0.035 },
  boss: { base: 1.05, perTier: 0.06 },
} as const;
/**
 * 強敵／首領跟玩家實力（2026-12-24 平衡檢視，玩家定）：對手基準取「境界中位數」同「玩家實力 × 呢個比例」較高者，
 * 再乘難度倍率。普通／弱敵唔受影響。真實數據：第 9 境玩家事件交手 59 戰 59 勝。
 */
export const EVENT_FOE_PLAYER_FLOOR = 0.8;
/**
 * 強敵／首領要捱得住連招（2026-12-27，玩家反映首領次次直過）：
 * 七卷連招一回合可以打七下，舊首領一回合就死（真存檔 1.0 回合、100% 勝）。
 * rounds＝氣血最少要捱玩家幾多回合；share＝呢段時間總共打走玩家幾多成氣血（未計閃避、回血、護體、相剋）。
 * 只係下限：境界基準更高就用境界基準。
 */
export const EVENT_FOE_FIGHT = {
  strong: { rounds: 3, share: 1.6 },
  boss: { rounds: 5.5, share: 1.95 },
} as const;
/** 強敵／首領命中每境加幾多：後期玩家閃避近五成，命中唔升就次次打空 */
export const EVENT_FOE_HIT_PER_TIER = { strong: 0.015, boss: 0.02 } as const;
/** share 隨境界：低境裝備薄放輕，高境閃避、回血、護體齊先加重 */
export const EVENT_FOE_SHARE_BY_TIER = { base: 0.6, perTier: 0.036, cap: 1.08 } as const;
export const EVENT_FOE_FOLLOW_POWERS: readonly string[] = ['strong', 'boss'];
/** 日常有效修煉候選；整裝、飲酒及失敗操作不計。 */
export const DAILY_TRAINING_ACTIONS: readonly string[] = ['train_martial','train_internal','train_qinggong','temper_body','sect_ask_elder','sect_guard','sect_meditate'];
