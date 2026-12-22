/** 第二章〈雁門雪〉三個結局嘅名同紀念稱號（稱號冇加成） */
export type YanmenEnding = 'clear' | 'half' | 'buried';
export const YM_ENDING_NAME: Record<YanmenEnding, string> = { clear: '昭雪', half: '半雪', buried: '雪埋' };
export const YM_ENDING_TITLE: Record<YanmenEnding, string> = { clear: '雁門昭雪', half: '雪中送炭', buried: '一字千鈞' };
