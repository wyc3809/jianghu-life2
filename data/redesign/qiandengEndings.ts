/** 第一章〈一柄不值錢的刀〉三個結局嘅名同紀念稱號（稱號冇加成） */
export type Ending = 'sharp' | 'half' | 'dark';
export const ENDING_TITLE: Record<Ending, string> = { sharp: '明察秋毫', half: '千燈有心人', dark: '渡口望燈人' };
export const ENDING_NAME: Record<Ending, string> = { sharp: '識破', half: '半信', dark: '燈下黑' };
/** 第十三幕結局門檻：指向韓七嘅線索數（共四條） */
export const ENDING_CLUES = { sharp: 3, half: 1 } as const;
