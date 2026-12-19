/**
 * 千燈鎮主線人物情誼（2026-12-19 玩家揀：四人加入常駐人物，各一段五幕小故事）。
 * 主線甲乙會加減好感；數值係候選值，只影響情誼同小故事，唔加屬性。
 */
export const QD_NPC = {
  zhou: 'npc_zhou_baichuan',
  shen: 'npc_shen_changgeng',
  su: 'npc_su_wenchun',
  han: 'npc_han_qi',
  liu: 'npc_liu_jingshu',
} as const;

type Bond = { npc: string; delta: number; memory: string };

/**
 * 主線第幾頁、揀甲定乙 → 邊個記住、好感加幾多。
 * 頁數同 core/life/qiandeng.ts chapterOne 一致（3＝第一幕）。
 */
export const QD_CHOICE_BONDS: Record<number, Partial<Record<'甲' | '乙', Bond[]>>> = {
  3: { 甲: [{ npc: QD_NPC.shen, delta: 4, memory: '陪他去武館討三兩七錢' }], 乙: [{ npc: QD_NPC.zhou, delta: 3, memory: '先去柴房看了一眼' }] },
  5: { 甲: [{ npc: QD_NPC.zhou, delta: 6, memory: '鄭重謝過贈刀' }], 乙: [{ npc: QD_NPC.zhou, delta: 2, memory: '問那柄刀值多少錢' }] },
  6: { 甲: [{ npc: QD_NPC.shen, delta: 3, memory: '沒追問周百川的舊傷' }], 乙: [{ npc: QD_NPC.shen, delta: 5, memory: '追問那柄刀的來歷' }] },
  7: { 甲: [{ npc: QD_NPC.su, delta: 4, memory: '問起昨夜那位外地人' }], 乙: [{ npc: QD_NPC.su, delta: 6, memory: '收下一瓶回元丹' }] },
  8: { 甲: [{ npc: QD_NPC.liu, delta: 5, memory: '請她描下雁紋' }], 乙: [{ npc: QD_NPC.liu, delta: 3, memory: '問起那個缺指的行商' }] },
  10: { 甲: [{ npc: QD_NPC.zhou, delta: 6, memory: '接過那冊拳譜' }], 乙: [{ npc: QD_NPC.zhou, delta: 3, memory: '問他是不是要趕你走' }] },
  11: { 甲: [{ npc: QD_NPC.han, delta: 3, memory: '在渡口問他來意' }], 乙: [{ npc: QD_NPC.han, delta: 5, memory: '說鎮上只有個教拳的' }] },
  14: { 甲: [{ npc: QD_NPC.zhou, delta: 8, memory: '留下聽他講雁門舊事' }], 乙: [{ npc: QD_NPC.zhou, delta: 6, memory: '替他守住院門' }] },
  15: { 甲: [{ npc: QD_NPC.han, delta: 6, memory: '說霍長風開關做得對' }], 乙: [{ npc: QD_NPC.zhou, delta: 5, memory: '靜聽他講完那一刀' }] },
  16: { 甲: [{ npc: QD_NPC.han, delta: 8, memory: '拔刀接下他的試招' }], 乙: [{ npc: QD_NPC.han, delta: 4, memory: '說自己不是周百川的徒弟' }, { npc: QD_NPC.zhou, delta: 4, memory: '仍替他接下試招' }] },
};

/** 結局對韓七好感：識破得佢敬重 */
export const QD_ENDING_BONDS: Record<'sharp' | 'half' | 'dark', Bond[]> = {
  sharp: [{ npc: QD_NPC.han, delta: 8, memory: '一樁樁說破他偷刀的事' }],
  half: [{ npc: QD_NPC.han, delta: 4, memory: '看穿了他一半' }],
  dark: [{ npc: QD_NPC.han, delta: 2, memory: '在渡口拾到他的布條' }],
};

/** 主線人物小故事開啟條件：主線讀到第幾頁（或讀完第一章） */
export const QD_ARC_UNLOCK = { zhou: 6, shen: 7, su: 8 } as const;
/** 主線人物小故事優先開啟機率（有得開時） */
export const QD_ARC_PRIORITY = 0.6;
