/**
 * 門派晉升、門派武學加成（2026-12-24 玩家定，方案見 design/quick-specs/sect-and-gear-revamp.md）。
 * 晉升＝貢獻夠＋境界夠＋贏晉升考核；捐獻唔再直接升級。
 */

/** 升到第 n 級（index＝職級）要嘅累計門派貢獻：記名 0 → 掌門 1500（2026-12-24 平衡檢視：重度玩家約一個月到掌門，每日約 50） */
export const SECT_PROMOTION_CONTRIB: readonly number[] = [0, 40, 120, 240, 420, 680, 1000, 1500];
/** 升到第 n 級要嘅境界（cultivation.tier）；2026-12-24 掌門 9→7 */
export const SECT_PROMOTION_TIER: readonly number[] = [0, 0, 1, 2, 3, 4, 5, 7];
/** 晉升考核對手（按要升到嘅職級） */
export const SECT_TRIAL_FOES: readonly { name: string; power: 'normal' | 'strong' | 'boss' }[] = [
  { name: '', power: 'normal' },
  { name: '師兄', power: 'normal' },
  { name: '師兄', power: 'normal' },
  { name: '師姐', power: 'strong' },
  { name: '執事', power: 'strong' },
  { name: '護法', power: 'strong' },
  { name: '長老', power: 'boss' },
  { name: '掌門', power: 'boss' },
];

/** 門派行動得幾多貢獻（每日門務次數照舊限制） */
export const SECT_CONTRIB = {
  duty: 10,
  askElder: 8,
  guard: 9,
  meditate: 8,
  namecard: 10,
  politics: 12,
  sparWin: 15,
  donate: 20,
} as const;
/** 捐獻：(現職級＋1) × 呢個數 兩，每日一次 */
export const SECT_DONATE_SILVER_BASE = 300;

/** 同門加成：用本派武學出招威力 ＝ 1 ＋ 基數 ＋ 職級 × 每級（記名 +5%，掌門 +35%） */
export const SECT_ART_BONUS_BASE = 0.05;
export const SECT_ART_BONUS_PER_RANK = 0.3 / 7;

/** 秘傳：長老、掌門各將一門本派外功升為秘傳，威力提到呢個數（全遊戲前一成） */
export const SECT_SECRET_TARGET_POWER = 1.9;
/** 秘傳最少加幾多倍（本身已經強嘅武學都有提升） */
export const SECT_SECRET_MIN_MULT = 1.2;
/** 邊個職級開秘傳 */
export const SECT_SECRET_RANKS: readonly number[] = [6, 7];
