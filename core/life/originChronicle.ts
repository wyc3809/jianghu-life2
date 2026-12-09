import type { NatureAttr, WuxiaAttribute } from '@interfaces/lifeEngine';
import type { LifeThemeId } from './lifeVariance';
import { LIFE_THEME_IDS } from './lifeVariance';

export type OriginAttrDelta = Partial<Record<WuxiaAttribute, number>>;
export type OriginNatureDelta = Partial<Record<NatureAttr, number>>;
export type OriginThemeWeight = Partial<Record<LifeThemeId, number>>;

export type OriginChoice = {
  id: string;
  text: string;
  /** 出生屬性微調（開局後套用） */
  attributes?: OriginAttrDelta;
  /** 心性微調 */
  nature?: OriginNatureDelta;
  /** 題眼傾向計分 */
  themeWeights?: OriginThemeWeight;
  /** 寫入年譜的一句 */
  log: string;
};

export type OriginEvent = {
  id: string;
  title: string;
  body: string;
  choices: [OriginChoice, OriginChoice, ...OriginChoice[]];
};

/** 開局前三頁：少年往事 → 影響屬性／心性／題眼 */
export const ORIGIN_EVENTS: OriginEvent[] = [
  {
    id: 'origin_alley',
    title: '巷口一劫',
    body: '你揹着私塾的書袋走到巷口，看見有人扯走鄰家老人手中的藥。老人伸手抓了個空，還攥着藥包上斷掉的紙繩。',
    choices: [
      {
        id: 'chase',
        text: '追上去奪回藥包',
        attributes: { danShi: 4, genGu: 2 },
        nature: { xia: 4, kuang: 2 },
        themeWeights: { revenge: 2, fame: 1, master: 1 },
        log: '你追到巷尾，接住對方拋下的藥包。回來時，老人還扶着牆等你。',
      },
      {
        id: 'shout',
        text: '喊街坊來攔人',
        attributes: { meiLi: 3, fuYuan: 2 },
        nature: { xia: 2 },
        themeWeights: { clan: 2, fame: 1 },
        log: '你朝巷尾喊了一聲，賣菜的放下擔子擋路，那人只好丟下藥包。',
      },
      {
        id: 'hide',
        text: '躲在門後看清去向',
        attributes: { wuXing: 3, fuYuan: 1 },
        nature: { xie: 2 },
        themeWeights: { reclusion: 2, wealth: 1 },
        log: '你讓到門後，記下那人拐入的巷子，等腳步遠了才去告訴老人。',
      },
    ],
  },
  {
    id: 'origin_guest',
    title: '門前異客',
    body: '一個過路客在門外卸下行囊，鞋底都是泥。「我走到天黑了。肯借一宿，可以算銀錢，也可以教你一招。」',
    choices: [
      {
        id: 'learn',
        text: '請他教一招',
        attributes: { wuXing: 4, genGu: 2 },
        nature: { kuang: 1, xia: 1 },
        themeWeights: { master: 3, fame: 1 },
        log: '你讓過路客在灶上熱飯。他吃完才拉你去院子，教你把那招亂掉的腳步走順。',
      },
      {
        id: 'coin',
        text: '收銀錢，備茶飯',
        attributes: { fuYuan: 3, meiLi: 2 },
        nature: { xie: 1 },
        themeWeights: { wealth: 3, clan: 1 },
        log: '過路客把房錢放上桌。你端去茶飯，將門口那雙泥鞋挪到簷下晾。',
      },
      {
        id: 'refuse',
        text: '指給他客棧的路',
        attributes: { danShi: 1 },
        nature: { xia: 1 },
        themeWeights: { reclusion: 2, clan: 1 },
        log: '你照街尾的方向給過路客指了路，目送他揹回行囊，才關上門。',
      },
    ],
  },
  {
    id: 'origin_vow',
    title: '辭鎮夜話',
    body: '明早就要出鎮。家人替你檢過行囊，拿一雙新草鞋塞到最上頭。「路遠。你先打算往哪兒走？」',
    choices: [
      {
        id: 'vow_blade',
        text: '「去把舊怨了結。」',
        attributes: { danShi: 3, genGu: 2 },
        nature: { kuang: 2, e: 1 },
        themeWeights: { revenge: 4 },
        log: '你出鎮時帶走那封舊信。折痕已快裂開，落款還看得清。',
      },
      {
        id: 'vow_name',
        text: '「闖出個名堂再回來。」',
        attributes: { meiLi: 3, wuXing: 2 },
        nature: { kuang: 2, xia: 1 },
        themeWeights: { fame: 4 },
        log: '你在出鎮那日向家人說定，等有人肯把你的名字寫在擂台榜上，你就捎封信回來。',
      },
      {
        id: 'vow_master',
        text: '「去找位師父學武。」',
        attributes: { wuXing: 3, genGu: 3 },
        nature: { xia: 2 },
        themeWeights: { master: 4 },
        log: '你記下沿途三處有人教拳的地方，先往近的一處去問。',
      },
      {
        id: 'vow_coin',
        text: '「先賺夠自己的盤纏。」',
        attributes: { fuYuan: 4, meiLi: 1 },
        nature: { xie: 2 },
        themeWeights: { wealth: 4 },
        log: '你將手上的銅錢數齊，先去渡口問有沒有活做。',
      },
      {
        id: 'vow_quiet',
        text: '「選條清靜的路走。」',
        attributes: { fuYuan: 2, wuXing: 1 },
        nature: { xie: 1 },
        themeWeights: { reclusion: 4 },
        log: '你捨了人多的官道，沿水邊的小路出鎮。',
      },
      {
        id: 'vow_clan',
        text: '「家裡仍要我照應。」',
        attributes: { meiLi: 2, fuYuan: 2, genGu: 1 },
        nature: { xia: 3 },
        themeWeights: { clan: 4 },
        log: '你出門前又翻一遍族譜，把收家書的地址留在家中。',
      },
    ],
  },
];

export type OriginPick = {
  eventId: string;
  choiceId: string;
};

export type OriginResult = {
  attributes: OriginAttrDelta;
  nature: OriginNatureDelta;
  lifeTheme: LifeThemeId;
  chronicle: string[];
};

function addPartial<T extends string>(
  into: Partial<Record<T, number>>,
  delta?: Partial<Record<T, number>>,
): void {
  if (!delta) return;
  for (const [k, v] of Object.entries(delta) as [T, number | undefined][]) {
    if (typeof v !== 'number' || !v) continue;
    into[k] = (into[k] ?? 0) + v;
  }
}

/** 把已選頁面結算成開局加成與題眼 */
export function resolveOriginPicks(picks: OriginPick[]): OriginResult {
  const attributes: OriginAttrDelta = {};
  const nature: OriginNatureDelta = {};
  const themeScore: Partial<Record<LifeThemeId, number>> = {};
  const chronicle: string[] = [];

  for (const pick of picks) {
    const ev = ORIGIN_EVENTS.find((e) => e.id === pick.eventId);
    const ch = ev?.choices.find((c) => c.id === pick.choiceId);
    if (!ev || !ch) continue;
    addPartial(attributes, ch.attributes);
    addPartial(nature, ch.nature);
    addPartial(themeScore, ch.themeWeights);
    chronicle.push(`【少時·${ev.title}】${ch.log}`);
  }

  let best: LifeThemeId = 'fame';
  let bestScore = -1;
  for (const id of LIFE_THEME_IDS) {
    const s = themeScore[id] ?? 0;
    if (s > bestScore) {
      bestScore = s;
      best = id;
    }
  }

  return { attributes, nature, lifeTheme: best, chronicle };
}

export function originRoundLabel(index: number): string {
  return `少時往事 · 第 ${index + 1}/${ORIGIN_EVENTS.length} 頁`;
}
