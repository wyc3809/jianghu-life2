/**
 * 人物基本戰鬥值（2027-01-02 玩家定：移除根骨、悟性、福緣、魅力、膽識）。
 * 人人一樣，取移除前一般玩家由新手到後期嘅中間水平（根骨約 60、膽識同悟性約 70），所以難度同之前相若。
 */
export const START_MAX_HP = 295;
export const START_MAX_QI = 245;
/** 未計裝備、武學嘅防禦、命中加成、閃避 */
export const BASE_DEFENSE = 11;
export const BASE_HIT_BONUS = 0.225;
export const BASE_EVASION = 0.14;
/** 遁走成功率底數（再加閃避） */
export const BASE_FLEE = 0.495;

/**
 * 存檔同舊版伺服器嘅資料格式仍然要有呢欄；填固定值，冇任何規則讀佢。
 * 數值同上面嘅基本值對應，未更新嘅伺服器計出嚟都係一樣。
 */
export const LEGACY_ATTRIBUTES = { genGu: 60, wuXing: 70, fuYuan: 70, meiLi: 70, danShi: 70 } as const;
