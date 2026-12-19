import type { GameEvent } from '@interfaces/lifeEngine';
import { withRiskAndThree } from '@core/life/choiceEnrich';

/** 翻頁時可能遇到的修煉／鑄兵／尋訪機緣（原修煉頁主動項） */
const RAW: GameEvent[] = [
  {
    id: 'wander_train_martial',
    title: '苦練外功',
    body: '院裡有一段乾地。你擺好步子，一出拳便見後腳踩出了原先畫的線。',
    tags: ['ordinary', 'practice_wander'],
    weight: 14,
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'do',
        text: '把整套拳重練一遍',
        mechanicsText: '專心苦練',
        outcomes: [{ effects: [{ type: 'practice', action: 'train_martial' }] }],
      },
      {
        id: 'light',
        text: '只練半套拳',
        mechanicsText: '點到為止',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 1 },
              { type: 'narrate', text: '你練到換步最慢的那一節，重走幾回。等雙腳能踩在線內，便收了拳。' },
            ],
          },
        ],
      },
      {
        id: 'rest',
        text: '收拳坐下歇歇',
        mechanicsText: '歇手休息',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 3 },
              { type: 'narrate', text: '你把腳下的線抹平，靠院牆坐了一陣。再起來，原先繃緊的小腿已鬆開。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'wander_train_internal',
    title: '打坐運功',
    body: '更夫剛走過牆外。你坐下試了一口氣，到胸口仍有些滯，燈下的蒲團倒還乾爽。',
    tags: ['ordinary', 'practice_wander'],
    weight: 13,
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'do',
        text: '閉目運功',
        outcomes: [{ effects: [{ type: 'practice', action: 'train_internal' }] }],
      },
      {
        id: 'short',
        text: '只調半炷香',
        outcomes: [
          {
            effects: [
              { type: 'qi', amount: 8 },
              { type: 'narrate', text: '半炷香到了，你才徐徐吐氣起身。原本提不起來的那口氣，可以順着走完了。' },
            ],
          },
        ],
      },
      {
        id: 'rest',
        text: '改日再坐',
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你坐了片刻便挪開蒲團，去井邊舀了水喝。燈芯也剪短了一截。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'wander_temper_body',
    title: '淬體強身',
    body: '藥浴已溫，腳印還留在昨夜站樁的泥地上。你把扶手擦乾，試了試最淺的那步。',
    tags: ['ordinary', 'practice_wander'],
    weight: 12,
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'do',
        text: '先泡藥浴再站樁',
        mechanicsText: '藥浴樁功',
        outcomes: [{ effects: [{ type: 'practice', action: 'temper_body' }] }],
      },
      {
        id: 'light',
        text: '只站一炷香',
        outcomes: [
          {
            effects: [
              { type: 'maxHealth', amount: 4 },
              { type: 'narrate', text: '香燒到頭，你扶着柱子收步。腿還發顫，起初發酸的腰已有些力氣。' },
            ],
          },
        ],
      },
      {
        id: 'rest',
        text: '今天先養筋骨',
        mechanicsText: '怕傷筋骨，作罷',
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你摸到舊傷仍腫，就把樁位讓了出來。桶裡的藥水留到下回再熱。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'wander_forge',
    title: '鍛造兵器',
    body: '沈長庚抽出一截燒紅的鐵，拿大鉗敲了敲砧座。「爐還熱。要開一件，這會兒添炭剛好。」',
    tags: ['ordinary', 'practice_wander'],
    weight: 5,
    requirements: { minAge: 16, minMoney: 40 },
    choices: [
      {
        id: 'do',
        text: '花費四十兩開爐',
        outcomes: [{ effects: [{ type: 'practice', action: 'forge' }] }],
      },
      {
        id: 'watch',
        text: '留在爐邊看打鐵',
        mechanicsText: '只看不買',
        outcomes: [
          {
            effects: [
              { type: 'attr', delta: { wuXing: 1 } },
              { type: 'narrate', text: '鐵匠等火色退了一分才落錘。你盯着他換手的位置，記住了怎樣免得鐵口歪斜。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '改日再來',
        outcomes: [
          {
            effects: [{ type: 'narrate', text: '你沒開爐，順手替鐵匠把門口的炭篩挪進檐下。' }],
          },
        ],
      },
    ],
  },
  {
    id: 'wander_seek_master',
    title: '尋訪高人',
    body: '山腳茶棚的人說雲裡有間草屋。賣柴的打斷他。「上去有兩條路。窄那條，我這月沒見過砍柴的人走。」',
    tags: ['ordinary', 'practice_wander'],
    weight: 11,
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'do',
        text: '進山找草屋',
        mechanicsText: '深入尋訪',
        outcomes: [{ effects: [{ type: 'practice', action: 'seek_master' }] }],
      },
      {
        id: 'ask',
        text: '問哪條路有人走',
        mechanicsText: '只問鄉人',
        outcomes: [
          {
            effects: [
              { type: 'attr', delta: { fuYuan: 1 } },
              { type: 'narrate', text: '賣柴的給你指出東坡，說要過一口廢井。你在路碑旁記了個記號。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '趁天還亮下山',
        mechanicsText: '恐有不測，退去',
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你沿原路下去。回到茶棚時，夥計正倒掉今日最後一壺茶葉。' },
            ],
          },
        ],
      },
    ],
  },
];

export const PRACTICE_WANDER_EVENTS: GameEvent[] = RAW.map((ev) =>
  withRiskAndThree(
    ev,
    () => [
      { type: 'health', amount: -3 },
      { type: 'qi', amount: -6 },
    ],
    0.1,
  ),
);
