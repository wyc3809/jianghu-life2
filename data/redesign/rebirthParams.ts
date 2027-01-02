/**
 * 轉世（2026-12-27 玩家定，八項平衡第 8 項）：打完演武主線可以轉世重練。
 * 帶走：武學、冊數、熟練、書頁、玉石、翡翠、時裝、稱號、幫會、劇情；重置：境界、關數、氣血、內力、銀兩、裝備。
 */
/** 每一世演武敵人氣血、攻擊各加幾成；合計約強兩成半（1.15 × 1.08 ≈ 1.24） */
export const REBIRTH_FOE_HP_STEP = 0.15;
export const REBIRTH_FOE_ATK_STEP = 0.08;
/** 每一世演武過關銀兩、修為加幾成 */
export const REBIRTH_REWARD_STEP = 0.25;
/** 每一世全部修為來源加幾成 */
export const REBIRTH_CULTIVATION_STEP = 0.15;
/** 倍率最多計到第幾次轉世（之後照轉，倍率唔再升） */
export const REBIRTH_SCALE_CAP = 10;
/** 每次轉世得幾多天賦點 */
export const REBIRTH_TALENT_POINTS = 5;
/** 每點天賦加幾多（暴擊係機率）；鍵名沿用舊存檔，顯示名見 interfaces/lifeEngine.ts talentLabels */
export const TALENT_PER_POINT = { genGu: 10, wuXing: 10, fuYuan: 2, meiLi: 1, danShi: 0.005 } as const;
/** 每項最多計幾多點（同舊制初始屬性封頂相若） */
export const TALENT_MAX_POINTS = 15;
