/**
 * 華山四絕（2026-12-25 玩家定）：每屆甲組頭四名按名次輪流揀「東邪、西毒、南帝、北丐」，
 * 唔可以撞；稱號同時裝都只保留一屆（到下屆開榜）。純外觀榮銜，冇戰力加成。
 */
export const SIJUE_KEYS = ['east', 'west', 'south', 'north'] as const;
export type SijueKey = (typeof SIJUE_KEYS)[number];

export const SIJUE_LABEL: Record<SijueKey, string> = { east: '東邪', west: '西毒', south: '南帝', north: '北丐' };

/** 每人揀選時限；過咗就輪下一位，冇揀嘅人喺全部輪完後自動派剩低嘅 */
export const SIJUE_TURN_MS = 12 * 60 * 60 * 1000;

/** 四絕時裝名（圖由 Codex 生成，見 production/prompts/華山四絕時裝-prompt.md） */
export const SIJUE_COSTUME_NAME: Record<SijueKey, string> = {
  east: '碧海青衫',
  west: '大漠玄袍',
  south: '滇南金縷',
  north: '百結布衣',
};

/** 時裝圖未到之前唔開放（到圖後改 true，並加入 interfaces/costumes.ts） */
export const SIJUE_COSTUME_READY = false;
