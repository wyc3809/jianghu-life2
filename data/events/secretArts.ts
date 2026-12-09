import type { GameEvent } from '@interfaces/lifeEngine';
import { withRiskAndThree } from '@core/life/choiceEnrich';

/** 參考「奇遇學武」風格（原創招式名，非現代 IP） */
const RAW: GameEvent[] = [
  {
    id: 'secret_cave_manual',
    title: '石壁殘篇',
    body: '岩壁上刻着幾隻手掌，指尖都朝下。石槽裡還擱着半截火折，旁邊的人骨已散了。',
    tags: ['special', 'martial', 'secret'],
    weight: 8,
    requirements: { minAge: 16, once: true, maxNature: { e: 55 } },
    choices: [
      {
        id: 'study',
        text: '摹下掌譜苦練',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'art_stone_palm', name: '裂石殘掌' },
              { type: 'martial', amount: 12 },
              { type: 'maxQi', amount: 20 },
              { type: 'narrate', text: '你借火光對着岩壁練掌。第三式把掌根往下一沉，原本硌痛的手腕便轉得過去了。' },
            ],
          },
        ],
      },
      {
        id: 'copy',
        text: '只抄錄帶走',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 4 },
              { type: 'narrate', text: '你把能認的幾式抄在紙上。火折將盡，你先摸回洞口，坐在亮處補全指位。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '怕有詭異，退去',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把火折留在石槽裡。出洞時用幾塊石墊了墊洞口，免得有人踏空。' }] }],
      },
    ],
  },
  {
    id: 'secret_rain_master',
    title: '雨夜傳功',
    body: '橋上有個青衣人避雨。他挪開鞋子，指着濕石說：「你方才差點滑下去。來，我教你三步。」',
    tags: ['special', 'martial', 'secret'],
    weight: 7,
    requirements: { minAge: 16, minAttrs: { wuXing: 40 }, minNature: { xia: 10 }, maxNature: { e: 50 } },
    choices: [
      {
        id: 'accept',
        text: '拱手請教',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'qg_broken_bridge', name: '斷橋步' },
              { type: 'martial', amount: 10 },
              { type: 'maxHealth', amount: 15 },
              { type: 'narrate', text: '他叫你腳掌斜着落，別正踩橋脊。你來回走了兩趟，第三趟過去，衣袖連欄杆都沒碰到。' },
            ],
          },
        ],
      },
      {
        id: 'ask_more',
        text: '追問來歷',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 3 },
              { type: 'narrate', text: '你問他師門。他指自己衣角說：「先看這兒。出腳時衣角擺成這樣，就收半步。」' },
            ],
          },
        ],
      },
      {
        id: 'refuse',
        text: '婉言謝絕',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把乾的那塊橋板讓給他。他點點頭，把斗笠往前壓，繼續看水。' }] }],
      },
    ],
  },
  {
    id: 'secret_tomb_blade',
    title: '古墓劍塚',
    body: '墓道塌開一道口，石台插着一柄無銘長劍。走近才見牆上的劍痕，起落分得很清楚。',
    tags: ['special', 'martial', 'secret', 'gear'],
    weight: 5,
    requirements: { minAge: 18, minAttrs: { danShi: 45 }, once: true, minNature: { kuang: 12 } },
    choices: [
      {
        id: 'draw',
        text: '拔劍試鋒',
        outcomes: [
          {
            effects: [
              { type: 'grantGear', gearId: 'divine-xuan-sword' },
              { type: 'learnSkill', skillId: 'art_tomb_sword', name: '無銘劍意' },
              { type: 'martial', amount: 15 },
              { type: 'narrate', text: '你從槽裡拔劍，照着近處的三道刻痕起手。試到最後一劍，刃尖正落在原來的痕上。' },
            ],
          },
        ],
      },
      {
        id: 'worship',
        text: '上香致敬，不妄取',
        outcomes: [
          {
            effects: [
              { type: 'attr', delta: { fuYuan: 3 } },
              { type: 'maxQi', amount: 10 },
              { type: 'narrate', text: '你上完香，在石台前坐到煙散。牆上那道收腕的劍痕，你出墓後仍記得。' },
            ],
          },
        ],
      },
      {
        id: 'seal',
        text: '重新封土離開',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把鬆土推回洞口，又塞了幾塊碎石。走回山道時，只見一處普通的土坡。' }] }],
      },
    ],
  },
  {
    id: 'secret_lake_breath',
    title: '湖心寒息',
    body: '薄冰把湖封了一層。岸邊沒風，湖心有一小圈水，隔一陣便輕輕鼓起。',
    tags: ['special', 'martial', 'secret'],
    weight: 6,
    requirements: { minAge: 17, maxNature: { e: 48 } },
    choices: [
      {
        id: 'meditate',
        text: '在岸邊對息',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'art_lake_breath', name: '寒湖吐納' },
              { type: 'maxQi', amount: 35 },
              { type: 'qi', amount: 40 },
              { type: 'narrate', text: '你坐在岸上，等水面鼓起便吸氣。跟了幾次，腹底的寒氣能循着同一條路回來。' },
            ],
          },
        ],
      },
      {
        id: 'dive',
        text: '破冰探查',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: -20 },
              { type: 'martial', amount: 6 },
              { type: 'narrate', text: '你敲開薄冰，把手伸到水下摸索。只碰見一枚磨平了字的玉佩；再探已握不住冰緣，只得上岸。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '恐有蹊蹺，離去',
        outcomes: [{ effects: [{ type: 'narrate', text: '你用枯枝敲敲冰，裂紋一路跑到腳邊。你移到石岸，從湖外繞回鎮上。' }] }],
      },
    ],
  },
  {
    id: 'secret_beggar_scroll',
    title: '丐者殘卷',
    body: '城門人多，一隻沾油的手把帛卷塞過來。「別折這頭。」你轉眼，那老人已進了挑擔的人堆。',
    tags: ['special', 'martial', 'secret', 'qiuyu'],
    weight: 9,
    requirements: { minAge: 16, once: true, minNature: { xie: 8 }, maxNature: { xia: 70 } },
    choices: [
      {
        id: 'study',
        text: '展卷細讀',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'art_silk_hand', name: '柔絲手' },
              { type: 'martial', amount: 8 },
              { type: 'narrate', text: '你在燈下展開帛書，用茶碗壓住卷角。照最後一圖托起碗底，才明白手指如何卸力。' },
            ],
          },
        ],
      },
      {
        id: 'sell',
        text: '拿到市集問價',
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 25 },
              { type: 'narrate', text: '書商拿一方布擦了擦帛。「油透進去了。當舊布收，你賣不賣？」你收下他開的銀。' },
            ],
          },
        ],
      },
      {
        id: 'burn',
        text: '恐是禍端，付之一炬',
        outcomes: [{ effects: [{ type: 'narrate', text: '你在灶邊解開繩結，把帛一截截送進去。灶膛裡的灰比昨天厚了一層。' }] }],
      },
    ],
  },
  {
    id: 'secret_cliff_shadow',
    title: '斷崖影拳',
    body: '落日前有人在崖頂練拳。西斜的光把影子拉到對面岩壁，三次換腳看得分明。',
    tags: ['special', 'martial', 'secret', 'qiuyu'],
    weight: 8,
    requirements: { minAge: 16, minAttrs: { wuXing: 35 }, minNature: { kuang: 10 } },
    choices: [
      {
        id: 'imitate',
        text: '在暗處摹拳',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'art_nine_shadow', name: '九影迷踪步' },
              { type: 'martial', amount: 11 },
              { type: 'narrate', text: '你把影子每回落腳的位置記下，等人走了才出去試。前半套果然能連得上。' },
            ],
          },
        ],
      },
      {
        id: 'greet',
        text: '上前請教',
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 2 },
              { type: 'martial', amount: 4 },
              { type: 'narrate', text: '那人見你上來，先把拳收了。「後肩低些。」你照着做，他便把場子讓給你。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '不便打擾，悄然退去',
        outcomes: [{ effects: [{ type: 'narrate', text: '你退回崖下，走時把路邊鬆了的石塊踢回去。岩壁上的拳影還能跟到山腰。' }] }],
      },
    ],
  },
  {
    id: 'secret_temple_bell',
    title: '古寺鐘鳴',
    body: '鐘響了一記，梁縫落下半頁譜。譜紙黏着香灰，底下那把鐵刀的柄也同樣發黃。',
    tags: ['special', 'martial', 'secret', 'qiuyu'],
    weight: 7,
    requirements: { minAge: 17, once: true, minNature: { xia: 14 }, maxNature: { e: 40 } },
    choices: [
      {
        id: 'take',
        text: '收下拳譜苦練',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'art_thunder_blade', name: '驚雷刀' },
              { type: 'martial', amount: 10 },
              { type: 'grantGear', gearId: 'iron-blade' },
              { type: 'narrate', text: '你把鐵刀連譜帶走。練了幾趟才看懂，譜上那一道斜筆原是叫人先轉腕。' },
            ],
          },
        ],
      },
      {
        id: 'pray',
        text: '重新供上，只求心安',
        outcomes: [
          {
            effects: [
              { type: 'maxQi', amount: 15 },
              { type: 'attr', delta: { fuYuan: 2 } },
              { type: 'narrate', text: '你用石砣把譜重新壓在供桌上。鐘再響時，你數着餘聲吐完一口氣。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '不敢久留，離寺',
        outcomes: [{ effects: [{ type: 'narrate', text: '灰還在往下落。你跨出山門，鐘繩晃了兩次便停。' }] }],
      },
    ],
  },
  {
    id: 'secret_snow_hermit',
    title: '雪夜隱士',
    body: '茅屋老人在爐上煮雪，見你掰不開指頭，把斧頭往旁邊挪了挪。「坐這邊。你喘氣怎麼總卡一半？」',
    tags: ['special', 'martial', 'secret', 'qiuyu'],
    weight: 8,
    requirements: { minAge: 16, maxNature: { e: 45 } },
    choices: [
      {
        id: 'learn',
        text: '恭敬求教吐納',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'art_void_breath', name: '空冥吐納' },
              { type: 'maxQi', amount: 30 },
              { type: 'qi', amount: 35 },
              { type: 'narrate', text: '老人叫你等壺嘴冒汽時再把氣吐完。試了半炷香，剛才卡在胸口的那口氣總算下去。' },
            ],
          },
        ],
      },
      {
        id: 'chat',
        text: '只敘家常，不談武學',
        outcomes: [
          {
            effects: [
              { type: 'health', amount: 20 },
              { type: 'attr', delta: { meiLi: 2 } },
              { type: 'narrate', text: '你替他添了幾塊木頭，聽他數村裡今年倒的樹。湯喝完，兩手已能自己繫靴。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '道謝後繼續趕路',
        outcomes: [{ effects: [{ type: 'narrate', text: '老人借你火點燈，叫你跟着籬笆走。到岔路再回望，窗上還留着一點火色。' }] }],
      },
    ],
  },
  {
    id: 'secret_market_duel',
    title: '市井約戰',
    body: '茶客拿筷尖敲着桌。「你這招在我眼前過不了三下。茶錢我付，出去比。」',
    tags: ['special', 'combat', 'secret', 'qiuyu'],
    weight: 10,
    requirements: { minAge: 16, minMartial: 10, minNature: { kuang: 12 } },
    choices: [
      {
        id: 'accept',
        combatIntro: '茶碗還留在桌上。那人踢開長凳，挽起兩手衣袖。',
        text: '應戰比試',
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你把茶碗放下，走到棚外。那人踢開一條長凳，抬手讓你先起招。' },
              { type: 'martial', amount: 2 },
            ],
          },
        ],
      },
      {
        id: 'humble',
        text: '以禮化解',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'reputation', amount: 3 },
              { type: 'narrate', text: '你把茶續滿，請對方坐下指給你看。他看了半天，索性拿筷子在桌上比了一式。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '不與爭鋒，離席',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把茶錢壓在碗下，出棚時背後笑了幾聲。人太多，那人也沒擠過來。' }, { type: 'reputation', amount: -1 }] }],
      },
    ],
  },
  {
    id: 'secret_night_thief',
    title: '夜半盜譜',
    body: '枕下一頁紙被抽出半寸。你一睜眼，窗臺上只剩一隻還沒縮出去的手。',
    tags: ['special', 'combat', 'secret', 'qiuyu'],
    weight: 7,
    requirements: { minAge: 16, minNature: { xie: 10 }, maxNature: { xia: 65 } },
    choices: [
      {
        id: 'chase',
        combatIntro: '窗外的腳印拐進夜巷。取譜的人跑到盡頭，回身拔了刀。',
        text: '追出夜巷',
        outcomes: [{ effects: [{ type: 'narrate', text: '你翻窗追到巷口。黑影走不及，回身亮了刀，堵住那頭的路。' }] }],
      },
      {
        id: 'trap',
        text: '假裝入睡，伺機反制',
        combat: false,
        outcomes: [
          {
            effects: [
              { type: 'money', amount: 15 },
              { type: 'martial', amount: 3 },
              { type: 'narrate', text: '你合眼等他再摸。手一伸過來便被你扣住；那人掙脫，碎銀袋掉在床腳。' },
            ],
          },
        ],
      },
      {
        id: 'yell',
        text: '大喊有賊',
        combat: false,
        outcomes: [{ effects: [{ type: 'narrate', text: '你叫了一聲，隔壁有人提燈跑來。窗外已無人，店家陪你按了按枕底，譜還在。' }] }],
      },
    ],
  },
  {
    id: 'secret_wall_cat',
    title: '危牆夜影',
    body: '危牆上有人腳尖踩着磚縫走。他落到街面，拋給你一頁紙。「先挑穩的磚，別踩裂的。」',
    tags: ['special', 'martial', 'secret'],
    weight: 5,
    requirements: { minAge: 16, once: true, minAttrs: { danShi: 38 }, maxNature: { e: 50 } },
    choices: [
      {
        id: 'learn',
        text: '摹下身法',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'qg_wall_cat', name: '壁虎遊牆' },
              { type: 'martial', amount: 6 },
              {
                type: 'narrate',
                text: '你把指尖探進磚縫，再側一步。照紙上所畫換了腳，身子便能沿牆讓開半尺。',
              },
            ],
          },
        ],
      },
      {
        id: 'chase',
        text: '追問來歷',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 2 },
              { type: 'narrate', text: '你問他是誰。他已拐進側巷，腳跟落在哪兩塊磚上，你倒還看得清楚。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '怕有古怪，離去',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把紙擱回牆腳避風處。牆灰一抖，你就認出方才他沒踩的那幾塊磚。' }] }],
      },
    ],
  },
  {
    id: 'secret_lotus_steps',
    title: '池邊殘步',
    body: '塘石上壓着半頁步圖，墨還濕。走在前頭的人借荷梗一撐，已翻到對岸。',
    tags: ['special', 'martial', 'secret', 'qinggong'],
    weight: 4,
    requirements: {
      minAge: 16,
      once: true,
      minAttrs: { danShi: 40 },
      minNature: { xia: 8 },
      maxNature: { e: 48 },
    },
    choices: [
      {
        id: 'learn',
        text: '讀殘頁習步',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'qg_lotus_steps', name: '踏蓮步' },
              { type: 'martial', amount: 5 },
              {
                type: 'narrate',
                text: '你先挑貼水的葉試腳。頭一下沉了，第二下借着梗往旁一帶，靴面只濕了一點。',
              },
            ],
          },
        ],
      },
      {
        id: 'copy',
        text: '只拓下帶走',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 2 },
              { type: 'narrate', text: '你蹲在石邊抄過步圖，順手在借力那一格點了記號，才把原頁壓回去。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '不驚塘水',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把壓紙的石頭擺穩，從塘邊走開。對岸的人還沒回頭。' }] }],
      },
    ],
  },
];

export const SECRET_ART_EVENTS: GameEvent[] = RAW.map((ev) =>
  withRiskAndThree(
    ev,
    () => [
      { type: 'health', amount: -18 },
      { type: 'condition', id: 'internal' },
    ],
    0.16,
  ),
);
