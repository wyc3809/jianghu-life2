import type { GameEvent } from '@interfaces/lifeEngine';

/**
 * 奇遇醫殘（design/gdd/injury-system.md §3.4）：只喺身有傷殘時入奇遇池。
 * 效果 cure_crippled：傷殘 → 重傷（仍要再養）。每世預期遇到 ≤ 1 次。
 */
export const INJURY_CURE_EVENTS: GameEvent[] = [
  {
    id: 'cure_wandering_physician',
    title: '雲遊神醫',
    body: '破廟前，背藥簍的老醫師盯着你的舊傷。「你這處還能使一點力。給我看看。治的時候很疼，受得住才做。」',
    tags: ['special', 'injury_cure'],
    weight: 4,
    requirements: { minAge: 14, once: true, hasCrippled: true },
    choices: [
      {
        id: 'accept',
        text: '付藥錢，請他落針',
        mechanicsText: '任他施針，咬牙忍痛',
        outcomes: [
          {
            effects: [
              { type: 'cure_crippled' },
              { type: 'health', amount: -12 },
              { type: 'money', amount: -30 },
              {
                type: 'narrate',
                text: '老醫師施完針，替你把傷處固定好。到夜裡，那處終於能覺到熱布貼上來。拆布還要再等。',
              },
            ],
          },
        ],
      },
      {
        id: 'refuse',
        text: '謝過老醫師',
        mechanicsText: '江湖騙子多，婉拒',
        outcomes: [
          {
            effects: [{ type: 'narrate', text: '你把袖子拉好。老人收起布卷，拿杖點了點破廟石階，自己下了坡。' }],
          },
        ],
      },
    ],
  },
  {
    id: 'cure_black_jade_ointment',
    title: '續骨黑玉膏',
    body: '當鋪朝奉從櫃底取出黑漆盒。「續骨黑玉膏，只餘一貼。六十兩才開盒，你想清楚再付。」',
    tags: ['special', 'injury_cure'],
    weight: 4,
    requirements: { minAge: 14, once: true, hasCrippled: true, minMoney: 60 },
    choices: [
      {
        id: 'buy',
        text: '付六十兩換藥膏',
        mechanicsText: '傾囊換膏',
        outcomes: [
          {
            effects: [
              { type: 'cure_crippled' },
              { type: 'money', amount: -60 },
              {
                type: 'narrate',
                text: '你付銀敷了膏。傷處先冷後熱，隔着布已能摸到脈動。朝奉把空盒留給你裝換下的藥布。',
              },
            ],
          },
        ],
      },
      {
        id: 'pass',
        text: '留銀，不買藥膏',
        mechanicsText: '銀兩另有用處',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把盒子推回櫃面。朝奉一層層包好，放回原來的位置。' }] }],
      },
    ],
  },
  {
    id: 'cure_yijin_fragment',
    title: '易筋殘頁',
    body: '藏經閣塌了一角，有半頁經文卡在瓦下。你抽出來看，頁邊有人將行氣路線畫到傷筋附近便停筆。',
    tags: ['special', 'injury_cure', 'secret'],
    weight: 3,
    requirements: { minAge: 16, once: true, hasCrippled: true, minAttrs: { wuXing: 30 } },
    choices: [
      {
        id: 'study',
        text: '照殘頁導氣養傷',
        mechanicsText: '依經文導氣，重塑筋脈',
        outcomes: [
          {
            effects: [
              { type: 'cure_crippled' },
              { type: 'qi', amount: -30 },
              {
                type: 'narrate',
                text: '你照圖慢慢導氣，到斷處便停一下。反覆試了幾遍，原來使不上力的位置，總算有了一點反應。',
              },
            ],
          },
        ],
      },
      {
        id: 'keep',
        text: '收起殘頁，改日再讀',
        mechanicsText: '收好殘頁，改日再參',
        outcomes: [{ effects: [{ type: 'narrate', text: '你將殘頁鋪平，夾在兩張厚紙之間，好讓焦黃的那一角不再掉屑。' }] }],
      },
    ],
  },
];
