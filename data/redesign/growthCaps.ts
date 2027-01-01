/**
 * 成長收束（2026-12-27 玩家逐項定案）：
 * 氣血、屬性唔再隨遊玩月數無限增長；第 60 日輕度同重度玩家氣血曾經差近八倍。
 */

/** 基礎氣血上限（未計裝備、內功）＝底＋每境 ×境界；初始氣血最高約 400。介面唔顯示。 */
export const HP_CAP_BASE = 400;
export const HP_CAP_PER_REALM = 130;
/** 到頂後每 1 點多出氣血化作幾多銀兩 */
export const HP_OVERFLOW_SILVER = 1;

/** 屬性越高越難升：到 at 之後每 1 點只計 rate */
export const ATTR_SLOWDOWN = [
  { at: 80, rate: 0.25 },
  { at: 60, rate: 0.5 },
] as const;
export const ATTR_MAX = 100;

/** 外功冊數：一冊有齊冊威力嘅幾多、每多一冊加幾多（七冊＝1） */
export const VOLUME_SHARE_BASE = 0.4;
export const VOLUME_SHARE_STEP = 0.1;

/** 書頁換熟練：每次幾多頁、加幾多進度（一門由入門到頂約 210 點） */
export const PAGES_TO_PROFICIENCY = { pages: 50, progress: 5 } as const;

/** 三張同品鍛造台合一張高一品；神品只可以跌落得到 */
export const FORGE_MERGE_COUNT = 3;

/** 閃避總上限（所有戰鬥） */
export const EVASION_CAP = 0.35;

/** 基礎內力上限（未計裝備、內功）＝底＋每境 ×境界：最高境界 2,500。多出 1 點化幾多銀兩同氣血一樣。 */
export const QI_CAP_BASE = 400;
export const QI_CAP_PER_REALM = 150;
