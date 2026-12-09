import type { GameEvent } from '@interfaces/lifeEngine';
import { withRiskAndThree } from '@core/life/choiceEnrich';

/**
 * 可重複的路遇交手（無 once）：配合 combatEncounterCountdown，約 7–15 月遇敵一次。
 */
const RAW: GameEvent[] = [
  {
    id: 'road_bandit_pass',
    title: '剪徑劫匪',
    body: '前頭一道杉木橫在山道上。有人坐在樹幹上數銅板，聽你走近才抬頭。「車另算。你一個人，十四兩。」',
    tags: ['ordinary', 'combat', 'road'],
    weight: 14,
    requirements: { minAge: 15 },
    choices: [
      {
        id: 'fight',
        text: '推開橫木迎戰',
        mechanicsText: '拔刀硬闖',
        combatIntro: '你亮兵刃不交銀。杉木上的人跳下來，反手抽刀。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你推開橫木一頭。數錢的人收起銅板，從木下抽出刀來。' }] }],
      },
      {
        id: 'pay',
        text: '交銀過路',
        mechanicsText: '丟銀過關',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -14 },
              { type: 'health', amount: 2 },
              { type: 'narrate', text: '你把銀子放在橫木上。那人掂夠了數，拿靴尖把木頭推開一條縫。' },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '循羊徑繞山',
        mechanicsText: '抽身繞道',
        outcomes: [
          {
            effects: [
              { type: 'attr', delta: { danShi: 1 } },
              { type: 'reputation', amount: -1 },
              { type: 'narrate', text: '你折回岔口，沿着羊踩出的細路翻山。到背坡時，才把鞋裡的砂倒乾淨。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'road_drunk_challenge',
    title: '醉漢叫陣',
    body: '酒肆門口的方桌少了一條腿。醉漢踩着桌角，朝你伸出三根指頭。「三招。要我倒下，酒錢就算我的。」',
    tags: ['ordinary', 'combat', 'road'],
    weight: 12,
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'fight',
        text: '上台應戰',
        combatIntro: '你踏上石階。醉漢把酒碗遞給小二，兩腳已分前後。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你踏上桌旁的石階。他把酒碗交給小二，腳下已挪開半步。' }] }],
      },
      {
        id: 'talk',
        text: '買茶替他醒酒',
        mechanicsText: '好言勸醒',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 2 },
              { type: 'nature', delta: { xia: 1 } },
              { type: 'money', amount: -4 },
              { type: 'narrate', text: '你付了茶錢，請小二換一壺濃茶。醉漢喝了兩口，忽然想起店家還等他賠桌腿。' },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '從看客後面走',
        mechanicsText: '默默離去',
        outcomes: [
          {
            effects: [
              { type: 'world', delta: { rumors: 1 } },
              { type: 'narrate', text: '你從看客背後穿過。第二天有人在茶棚說，那醉漢一直喊到店家落閂。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'road_masked_ambush',
    title: '林蔭伏擊',
    body: '樹上哨聲剛停，兩個蒙面人一前一後落在道上。前頭那個把短刀伸過來。「包裹放下。繩結我自己解。」',
    tags: ['ordinary', 'combat', 'road'],
    weight: 13,
    requirements: { minAge: 15 },
    choices: [
      {
        id: 'fight',
        text: '反手迎擊',
        combatIntro: '你把包裹送到身後，按住兵刃。蒙面人從前後一同逼近。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你將包裹往肩後一送，迎向伸過來的短刀。後頭那人這才從樹下起身。' }] }],
      },
      {
        id: 'throw',
        text: '拋出銀包誘敵',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'money', amount: -10 },
              { type: 'martial', amount: 1 },
              { type: 'attr', delta: { danShi: 1 } },
              { type: 'narrate', text: '你把銀包拋進乾葉裡。兩人低頭找，你從樹後穿出去，認清了其中一人袖口的三道白線。' },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '鑽進灌木',
        mechanicsText: '借樹影抽身',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -3 },
              { type: 'nature', delta: { xie: 1 } },
              { type: 'narrate', text: '你順斜坡鑽進灌木。到溪邊才停下，袖口的刺能拔，前臂的血還要按一會。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'road_escort_raid',
    title: '鏢旗告急',
    body: '鏢車陷在路心，左輪還在空轉。鏢師用肩頂住車欄，血沿掌心往下滴。「過路的，幫我守住左邊！」',
    tags: ['ordinary', 'combat', 'road'],
    weight: 11,
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'fight',
        text: '拔刃相助',
        combatIntro: '你翻到鏢車左側，鏢師把背交給了你。窄路上的人提刀圍了過來。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你攀住車沿翻過去，跟鏢師背靠背。對面的人鬆開拉車的繩，拿刀走近。' }] }],
      },
      {
        id: 'distract',
        text: '喊腳夫和獵戶',
        mechanicsText: '高聲驚擾',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 2 },
              { type: 'nature', delta: { xia: 2 } },
              { type: 'money', amount: 6 },
              { type: 'narrate', text: '你朝後頭叫來腳夫和獵戶，幾人抬着扁擔堵住窄道。賊人退開，鏢師攥着謝銀跑來，連血都沒擦。' },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '沿山壁走過',
        mechanicsText: '自顧離開',
        outcomes: [
          {
            effects: [
              { type: 'nature', delta: { xia: -1 } },
              { type: 'world', delta: { danger: 1 } },
              { type: 'narrate', text: '你貼着山壁走過。到彎口回頭，車上的鏢旗已被人拉了下來。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'road_rival_spar',
    title: '道上切磋',
    body: '路口那人看準你才離開石樁，抱拳時，拇指還按着劍格。「久聞大名。借這塊平地，請你教我三招。」',
    tags: ['ordinary', 'combat', 'road'],
    weight: 12,
    requirements: { minAge: 16, minMartial: 8 },
    choices: [
      {
        id: 'fight',
        text: '拔刃陪他比試',
        mechanicsText: '痛快過招',
        combatIntro: '你抱拳還禮。那人把斗笠放在路石上，側肩亮刃。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你還了一禮，把兵刃拿到身前。他將斗笠擱在路石上，不再說話。' }] }],
      },
      {
        id: 'decline_politely',
        text: '請他另約',
        mechanicsText: '以禮婉拒',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 1 },
              { type: 'attr', delta: { meiLi: 1 } },
              { type: 'narrate', text: '你說內息這幾日不穩，另約時辰。他側身讓出半步。「好。到時別再叫我等。」' },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '轉身就走',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: -2 },
              { type: 'nature', delta: { kuang: -1 } },
              { type: 'narrate', text: '你從他身邊徑直走過。路旁兩個腳夫笑出了聲，那人才把抱拳的手放下。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'road_night_stalker',
    title: '夜路尾隨',
    body: '你在空燈籠底下停步，後頭也靜了。再走三步，牆邊的水窪又響了一聲。',
    tags: ['ordinary', 'combat', 'road'],
    weight: 12,
    requirements: { minAge: 15 },
    choices: [
      {
        id: 'fight',
        text: '先發制人',
        combatIntro: '你在水窪前急轉身。跟了一路的人一腳踩進燈下，露出手上的兵刃。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你驀地轉身。牆下的人來不及收腳，手已按在腰間。' }] }],
      },
      {
        id: 'lantern',
        text: '買火照他的臉',
        mechanicsText: '舉火逼問',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 1 },
              { type: 'world', delta: { rumors: 2 } },
              { type: 'money', amount: -3 },
              { type: 'narrate', text: '你向店家買了火，照見那人半張臉。他只說一句「認錯了」便往巷底走。回店時，小二追問他是誰。' },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '跑向亮燈麵攤',
        mechanicsText: '奔入人煙',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 2 },
              { type: 'attr', delta: { fuYuan: 1 } },
              { type: 'narrate', text: '你跑到還亮着燈的麵攤。攤主挪出條板凳，你坐下把氣喘勻。街尾始終沒人跟來。' },
            ],
          },
        ],
      },
    ],
  },
];

export const ROAD_ENCOUNTER_EVENTS: GameEvent[] = RAW.map((ev) =>
  withRiskAndThree(
    ev,
    () => [
      { type: 'health', amount: -10 },
      { type: 'money', amount: -5 },
    ],
    0.2,
  ),
);
