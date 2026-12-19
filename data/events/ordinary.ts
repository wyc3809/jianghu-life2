import type { GameEvent } from '@interfaces/lifeEngine';
import { withRiskAndThree } from '@core/life/choiceEnrich';

const RAW: GameEvent[] = [
  {
    id: 'ord_market',
    title: '市集米價',
    body: '石橋邊米舖的夥計擦掉價牌上的舊字。「南邊的米船晚了兩日。要買做飯的，趁這袋還沒見底。」',
    tags: ['ordinary', 'economy'],
    weight: 20,
    choices: [
      {
        id: 'buy',
        text: '稱些米糧',
        mechanicsText: '低買些乾糧',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -8 },
              { type: 'health', amount: 4 },
              { type: 'world', delta: { economy: 1 } },
              {
                type: 'narrate',
                text: '你買了半袋糧。夥計從袋底掃出一撮碎米添給你，又把麻繩打了兩個結。「這點碎米先熬粥，夠你吃到米船進港。」',
              },
            ],
          },
        ],
      },
      {
        id: 'help',
        text: '替小販搬貨',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 12 },
              { type: 'reputation', amount: 1 },
              { type: 'nature', delta: { xia: 1 } },
              { type: 'world', delta: { rumors: 1 } },
              {
                type: 'narrate',
                text: '你幫小販把米筐搬上石階。他結了工錢，順口說隔壁米舖昨夜也在卸貨。',
              },
            ],
          },
        ],
      },
      {
        id: 'watch',
        text: '留下看米價',
        mechanicsText: '只看行情',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 1 },
              { type: 'world', delta: { economy: 1 } },
              {
                type: 'narrate',
                text: '你站在對街，記下哪家先改價，哪家只給熟客留米。回頭再看，價牌已換了第二遍。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ord_alley',
    title: '巷口爭執',
    body: '千燈鎮東頭的巷口，一車柴翻倒，兩戶人家都說碾壞了自家的門檻。趕車人捏着韁繩，半句也插不上。',
    tags: ['ordinary'],
    weight: 16,
    choices: [
      {
        id: 'mediate',
        text: '問清誰先動手',
        mechanicsText: '上前調停',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 2 },
              { type: 'nature', delta: { xia: 2 } },
              { type: 'world', delta: { order: 2 } },
              {
                type: 'narrate',
                text: '你請兩家各指一處損壞，才發現同一塊石階被算了兩回。兩家分開抬柴，車總算過了巷口。',
              },
            ],
          },
        ],
      },
      {
        id: 'elder',
        text: '請老掌櫃作證',
        mechanicsText: '找長者作證',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 1 },
              { type: 'world', delta: { order: 1 } },
              {
                type: 'narrate',
                text: '老掌櫃拿出前年修門檻的帳，指出裂痕早就在。兩戶各收起自家的掃帚，讓車先走。',
              },
            ],
          },
        ],
      },
      {
        id: 'avoid',
        text: '避開人群',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你從賣菜的攤後繞出去。兩家還在分說，趕車人已蹲下來自己拾柴。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ord_clinic',
    title: '醫館藥香',
    body: '百草堂門口排着病人，爐上三把藥壺同時翻滾。蘇問春掀簾望出來。「哪一壺先煮的？誰幫我看一眼火？」',
    tags: ['ordinary', 'health'],
    weight: 14,
    choices: [
      {
        id: 'brew',
        text: '幫忙煎藥',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 8 },
              { type: 'money', amount: 6 },
              {
                type: 'narrate',
                text: '你替醫館守了半晌火。老醫師遞過工錢，將最後一盅熱藥留給你。',
              },
            ],
          },
        ],
      },
      {
        id: 'ask',
        text: '請醫師看看舊傷',
        mechanicsText: '請教舊傷',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 14 },
              { type: 'money', amount: -8 },
              {
                type: 'narrate',
                text: '醫師按到舊傷，你手一縮。服完藥，他把收據夾進藥方裡，只叫你這兩日別提重物。',
              },
            ],
          },
        ],
      },
      {
        id: 'buy',
        text: '買一包藥散',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -10 },
              { type: 'health', amount: 6 },
              {
                type: 'narrate',
                text: '你付錢買了一包藥散。夥計把服法寫在紙包上，另借瓢水給你送服。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ord_dojo',
    title: '武館夜燈',
    body: '周家武館半夜仍開着門。廊下有兩雙鞋，一雙已穿好，另一雙的主人還不肯收招。',
    tags: ['ordinary', 'martial'],
    weight: 16,
    choices: [
      {
        id: 'spar',
        text: '下場陪他拆招',
        mechanicsText: '留下陪練',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -3 },
              { type: 'martial', amount: 4 },
              { type: 'nature', delta: { kuang: 1 } },
              {
                type: 'narrate',
                text: '你和那弟子拆招到燈油見底。臂上挨了一下，總算找出那招進勢露肘的空當。',
              },
            ],
          },
        ],
      },
      {
        id: 'stance',
        text: '請教樁功',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 3 },
              { type: 'maxHealth', amount: 5 },
              {
                type: 'narrate',
                text: '教習拿竹枝點你的後腳。「腳尖往回收半寸。」你照他說的重新站了三遍。',
              },
            ],
          },
        ],
      },
      {
        id: 'watch',
        text: '留在廊下看招',
        mechanicsText: '默默旁觀',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 2 },
              {
                type: 'narrate',
                text: '你看那弟子連失兩次重心。到第三回，他先鬆肩才出拳。你把這先後記了下來。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ord_road',
    title: '山道風聲',
    body: '腳夫把扁擔擱在路碑上。「東岔有人踩過，西邊的石頭昨夜才滾下來。你能陪我走到下一個路標嗎？」',
    tags: ['ordinary', 'combat'],
    weight: 12,
    choices: [
      {
        id: 'escort',
        combatIntro: '你讓腳夫退到界石後。岔路上有人踩着碎石走近。',
        text: '護腳夫到岔口',
        mechanicsText: '護送一段',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 8 },
              { type: 'reputation', amount: 1 },
              { type: 'nature', delta: { xia: 1 } },
              { type: 'world', delta: { danger: -1, order: 1 } },
              {
                type: 'narrate',
                text: '你走在擔子前頭。到了岔口，腳夫拆開腰上的布包，取出幾枚錢塞進你手裡。',
              },
            ],
          },
        ],
      },
      {
        id: 'scout',
        combatIntro: '你獨自進了東岔。轉過山石，有人堵住去路。',
        text: '先探岔路',
        mechanicsText: '探看岔路',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -2 },
              { type: 'martial', amount: 2 },
              { type: 'nature', delta: { kuang: 1 } },
              { type: 'world', delta: { danger: 1 } },
              {
                type: 'narrate',
                text: '你進了東岔，袖口叫荊枝劃破。轉過山石有幾枚新鞋印，你記下去向才折返。',
              },
            ],
          },
        ],
      },
      {
        id: 'delay',
        text: '勸腳夫明日再走',
        mechanicsText: '勸人改日再行',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 1 },
              { type: 'world', delta: { danger: -1 } },
              {
                type: 'narrate',
                text: '腳夫看了看天，把扁擔扛回山腳的茶棚。店家給你們各留了一張矮凳。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ord_letter',
    title: '家書將至',
    body: '返鄉的腳夫帶來一封家書。封口雖被淋開，裡頭還夾着一小片乾橘皮。',
    tags: ['ordinary', 'family'],
    weight: 12,
    choices: [
      {
        id: 'reply',
        text: '借紙筆回信',
        mechanicsText: '立刻回信',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -2 },
              {
                type: 'narrate',
                text: '你向客棧買了紙墨，寫下落腳的地名。腳夫把回信塞進最貼身的那層衣裡。',
              },
            ],
          },
        ],
      },
      {
        id: 'send',
        text: '隨信寄些盤纏',
        mechanicsText: '寄些盤纏',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -18 },
              { type: 'nature', delta: { xia: 1 } },
              {
                type: 'narrate',
                text: '你把銀子和短信裹在一處。怕路上有人掂包，你又拿破布纏了兩圈。',
              },
            ],
          },
        ],
      },
      {
        id: 'keep',
        text: '把信收進衣袋',
        mechanicsText: '暫時收起',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你沿舊褶把信摺好。橘皮碎了一角，留在衣袋底。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ord_rumor',
    title: '門前傳聞',
    body: '渡口茶棚的茶客說糧船昨夜撞了暗樁。賣茶的把碗一擱。「北埠那艘今早還在卸貨。你說的是哪艘？」',
    tags: ['ordinary'],
    weight: 14,
    choices: [
      {
        id: 'ask',
        text: '請茶客說出消息來處',
        mechanicsText: '追問源頭',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -4 },
              { type: 'martial', amount: 1 },
              { type: 'world', delta: { rumors: 2 } },
              {
                type: 'narrate',
                text: '你添了茶錢。那茶客才說，消息是扛空麻袋的人傳來的，他沒去過碼頭。',
              },
            ],
          },
        ],
      },
      {
        id: 'check',
        text: '到北埠找人核實',
        mechanicsText: '找第二人印證',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 1 },
              { type: 'world', delta: { rumors: 1 } },
              {
                type: 'narrate',
                text: '北埠還在過秤。掌秤的認得船號，那艘船只是起錨晚了。你回茶棚把話說清楚。',
              },
            ],
          },
        ],
      },
      {
        id: 'drop',
        text: '喝完茶便走',
        mechanicsText: '不再深究',
        outcomes: [
          {
            effects: [
              {
                type: 'narrate',
                text: '你喝完碗底的茶，沒再問船號。旁桌已把暗樁講成了沉船。',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'ord_rain',
    title: '夜雨敲窗',
    body: '雨滴落在窗沿的破瓦上。桌上一盞燈還亮着，白天記到一半的招式也攤在一旁。',
    tags: ['ordinary'],
    weight: 18,
    choices: [
      {
        id: 'write',
        text: '補寫白日的見聞',
        mechanicsText: '整理記憶',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 1 },
              {
                type: 'narrate',
                text: '你把白日記錯的一式刪掉，補上那人的落腳處。等墨乾了，雨也小了。',
              },
            ],
          },
        ],
      },
      {
        id: 'meditate',
        text: '運功到天明',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 2 },
              { type: 'qi', amount: 20 },
              { type: 'maxQi', amount: 5 },
              {
                type: 'narrate',
                text: '你把桌燈挪開，盤膝坐下。起身時窗紙已白，原本發緊的胸口鬆了。',
              },
            ],
          },
        ],
      },
      {
        id: 'sleep',
        text: '早些睡下',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 10 },
              {
                type: 'narrate',
                text: '你把破瓦往外推了一寸，吹燈睡下。醒來時床腳依舊乾着。',
              },
            ],
          },
        ],
      },
    ],
  },
];

export const ORDINARY_EVENTS: GameEvent[] = RAW.map((ev) =>
  withRiskAndThree(
    ev,
    () => [
      { type: 'health', amount: -12 },
      { type: 'money', amount: -6 },
    ],
    0.17,
  ),
);
