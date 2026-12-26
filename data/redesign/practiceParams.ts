/**
 * 修煉收銀兩（2026-12-26 玩家定）：習武、雅藝、閒暇唔再限每日次數，改每次付銀兩，可以不停撳。
 * 價錢＝基本價 × 境界倍數 × 當日加價^今日已撳次數；換日回復原價。門務、捐獻、鎮上服務維持原狀。
 */
export const PRACTICE_SILVER_BASE = 20;
/** 當日每撳一次加價 15% */
export const PRACTICE_SILVER_STEP = 1.15;
/** 連練幾多下觸發一次「頓悟」（今次收穫雙倍、只收一次錢） */
export const PRACTICE_INSIGHT_EVERY = 10;
/** 連練判斷：兩下之間唔超過幾多毫秒 */
export const PRACTICE_COMBO_WINDOW_MS = 1400;
