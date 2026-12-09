import type { GameEvent } from '@interfaces/lifeEngine';
import { withRiskAndThree } from '@core/life/choiceEnrich';

export type BossFightConfig = {
  foeName: string;
  foePower: 'boss';
  /** 首領戰輸咗同普通戰一樣撤退受傷（2026-11-29 玩家決定取消生死戰） */
  rewardOnWin: {
    money?: number;
    reputation?: number;
    martial?: number;
    gearId?: string;
    skillId?: string;
    skillName?: string;
  };
};

/** 首領戰結算：勝後掉落 */
export const BOSS_FIGHT_CONFIG: Record<string, BossFightConfig> = {
  boss_scarlet_viper: {
    foeName: '赤練娘',
    foePower: 'boss',
    rewardOnWin: {
      money: 45,
      reputation: 12,
      martial: 8,
      skillId: 'art_shadow_needle',
      skillName: '無影針訣',
      gearId: 'sleeve-darts',
    },
  },
  boss_iron_chariot: {
    foeName: '鐵甲車',
    foePower: 'boss',
    rewardOnWin: {
      money: 55,
      reputation: 10,
      martial: 10,
      skillId: 'art_hook_silk',
      skillName: '鐵線鉤法',
      gearId: 'twin-hooks',
    },
  },
  boss_wandering_monk: {
    foeName: '瘋癲僧',
    foePower: 'boss',
    rewardOnWin: {
      money: 38,
      reputation: 15,
      martial: 12,
      skillId: 'qg_canopy_void',
      skillName: '凌虛步',
      gearId: 'pine-staff',
    },
  },
  boss_black_wind: {
    foeName: '黑風寨主',
    foePower: 'boss',
    rewardOnWin: {
      money: 50,
      reputation: 8,
      martial: 9,
      skillId: 'art_meteor_palm',
      skillName: '流星掌',
      gearId: 'meteor-whip',
    },
  },
  boss_frost_blade: {
    foeName: '霜刀客',
    foePower: 'boss',
    rewardOnWin: {
      money: 48,
      reputation: 11,
      martial: 10,
      skillId: 'art_thunder_blade',
      skillName: '驚雷刀',
      gearId: 'crescent-blade',
    },
  },
  boss_lute_ferry: {
    foeName: '琵琶舫主',
    foePower: 'boss',
    rewardOnWin: {
      money: 42,
      reputation: 14,
      martial: 8,
      skillId: 'art_whip_silk',
      skillName: '柔絲鞭法',
      gearId: 'meteor-whip',
    },
  },
  boss_sand_scorpion: {
    foeName: '沙蠍客',
    foePower: 'boss',
    rewardOnWin: {
      money: 44,
      reputation: 9,
      martial: 9,
      skillId: 'art_sand_palm',
      skillName: '流沙掌',
      gearId: 'bronze-spear',
    },
  },
  boss_mirror_lake: {
    foeName: '鏡湖隱士',
    foePower: 'boss',
    rewardOnWin: {
      money: 40,
      reputation: 16,
      martial: 11,
      skillId: 'art_mirror_breath',
      skillName: '澄心鏡息',
      gearId: 'jade-token',
    },
  },
};

const RUMORS: GameEvent[] = [
  {
    id: 'rumor_scarlet',
    title: '茶棚耳語',
    body: '茶博士替你添水，順手把茶棚外的竹簾拉低。「千燈外有個穿紅的。她不翻銀袋，只問人袖中有沒有暗器和殘譜。」',
    tags: ['special', 'rumor', 'secret'],
    weight: 6,
    requirements: { minAge: 18, once: true, notFlags: ['rumor_boss_scarlet'] },
    choices: [
      {
        id: 'listen',
        text: '問她叫甚麼',
        mechanicsText: '默記於心',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_scarlet', value: true },
              { type: 'narrate', text: '你問她叫甚麼。茶博士把水壺放回爐上，只答了三字：「赤練娘。」' },
            ],
          },
        ],
      },
      {
        id: 'ask',
        text: '添茶錢問袖針',
        mechanicsText: '追問細節',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_scarlet', value: true },
              { type: 'money', amount: -2 },
              { type: 'narrate', text: '茶錢又添兩文，他才指給你看竹柱上的針孔。「裙赤袖長。她問你要不要坐，先瞧她右手。」' },
            ],
          },
        ],
      },
      {
        id: 'ignore',
        text: '問下個落腳處',
        mechanicsText: '只當閒話',
        outcomes: [{ effects: [{ type: 'narrate', text: '你喝完茶，問下一程哪裡還有落腳的店。茶博士也就把簾子捲回去了。' }] }],
      },
    ],
  },
  {
    id: 'rumor_iron',
    title: '官道鐵輪',
    body: '商隊牽回一輛斷軸的車。夥計提着還能用的車輪來換錢。「官道口有輛包鐵的，車主連路錢都拿秤來稱。」',
    tags: ['special', 'rumor', 'secret'],
    weight: 5,
    requirements: { minAge: 20, once: true, notFlags: ['rumor_boss_iron'] },
    choices: [
      {
        id: 'mark',
        text: '請商旅指路',
        mechanicsText: '記下方位',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_iron', value: true },
              { type: 'narrate', text: '你請商旅在路圖上點出攔車的位置。那人拿指節敲了敲兩道車轍的交口。' },
            ],
          },
        ],
      },
      {
        id: 'warn',
        text: '提醒待發商隊',
        mechanicsText: '轉告路人',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_iron', value: true },
              { type: 'reputation', amount: 2 },
              { type: 'narrate', text: '你把險處說給等着出發的腳夫。他們把車拉回棚裡，有人問過你的姓名，往客棧報信。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '改走野徑',
        outcomes: [{ effects: [{ type: 'narrate', text: '你改走兩旁長滿蒿草的小路。到驛亭，鞋上的泥結了厚厚一層。' }] }],
      },
    ],
  },
  {
    id: 'rumor_monk',
    title: '破廟酒氣',
    body: '賣酒人把破廟退回的空罈擱上秤。「他邊敲木魚邊算酒錢，還說叫人來接三掌，一掌算一碗。」',
    tags: ['special', 'rumor', 'secret'],
    weight: 5,
    requirements: { minAge: 17, once: true, notFlags: ['rumor_boss_monk'], minNature: { xia: 6 } },
    choices: [
      {
        id: 'seek',
        text: '問哪一座廟',
        mechanicsText: '心生好奇',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_monk', value: true },
              { type: 'narrate', text: '你向賣酒人打聽破廟是哪一座。他說順着牆上新刷的白灰走，門前有三隻酒碗。' },
            ],
          },
        ],
      },
      {
        id: 'pray',
        text: '遙遙合十',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_monk', value: true },
              { type: 'attr', delta: { fuYuan: 1 } },
              { type: 'narrate', text: '你朝破廟方向合掌。賣酒人少找了一文，數到最後又撿出來放還你手裡。' },
            ],
          },
        ],
      },
      {
        id: 'avoid',
        text: '避開廟口',
        mechanicsText: '不去招惹',
        outcomes: [{ effects: [{ type: 'narrate', text: '岔口一邊傳來木魚聲。你把腳轉向另一邊，天黑前進了村。' }] }],
      },
    ],
  },
  {
    id: 'rumor_black',
    title: '黑風過林',
    body: '獵戶扛回一捆劈柴，柴梢讓鐵鞭削齊了。「黑風寨主在林口問誰帶兵刃。答了話的，他就請來試鞭。」',
    tags: ['special', 'rumor', 'secret'],
    weight: 5,
    requirements: { minAge: 22, once: true, notFlags: ['rumor_boss_black'] },
    choices: [
      {
        id: 'ready',
        text: '借磨石開刃',
        mechanicsText: '磨刀以待',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_black', value: true },
              { type: 'martial', amount: 1 },
              { type: 'narrate', text: '你借獵戶的磨石重新開刃。他替你轉了半面石頭，讓你再磨平一處卷口。' },
            ],
          },
        ],
      },
      {
        id: 'scout',
        text: '問獵戶寨門',
        mechanicsText: '探聽寨口',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_black', value: true },
              { type: 'narrate', text: '獵戶用柴枝在地上畫了一個圈。「寨門在兩棵倒松後頭，別把曬皮的架子當門。」' },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '沿溪走出林緣',
        mechanicsText: '遠走他鄉',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把入林的路讓給獵戶，沿溪走出樹蔭。聽得見水車時，已望不見寨口。' }] }],
      },
    ],
  },
  {
    id: 'rumor_frost',
    title: '北嶺寒刀',
    body: '北嶺客商剛解下結霜的綁腿。「那刀客站在雪脊等人。刀連鞘一抬，車腳的霜就散開了。」',
    tags: ['special', 'rumor', 'secret'],
    weight: 4,
    requirements: { minAge: 21, once: true, notFlags: ['rumor_boss_frost'] },
    choices: [
      {
        id: 'note',
        text: '問清雪道位置',
        mechanicsText: '記下刀勢',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_frost', value: true },
              { type: 'narrate', text: '你把客商手指的山口記下。他說莫走背陰處，霜刀客就在那裡來回踩出一條長道。' },
            ],
          },
        ],
      },
      {
        id: 'buy',
        text: '買件厚襖',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_frost', value: true },
              { type: 'money', amount: -5 },
              { type: 'narrate', text: '你拿銀子換了件厚襖，叫店家把領口再縫緊些。回頭看，北嶺的雪已壓到山腰。' },
            ],
          },
        ],
      },
      {
        id: 'ignore',
        text: '改日上北嶺',
        mechanicsText: '不當回事',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把去北嶺的日子挪後。客商聽罷，順手把你的乾糧包換了層油紙。' }] }],
      },
    ],
  },
  {
    id: 'rumor_lute',
    title: '河舫夜曲',
    body: '船家正往纜繩上打第三個結。「水上若有人彈琵琶，別應聲。昨夜有個應了，船回來時，槳還在，人不在。」',
    tags: ['special', 'rumor', 'secret'],
    weight: 4,
    requirements: { minAge: 19, once: true, notFlags: ['rumor_boss_lute'], maxNature: { e: 55 } },
    choices: [
      {
        id: 'listen',
        text: '隔岸傾聽',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_lute', value: true },
              { type: 'narrate', text: '你靠岸多聽了一程。那曲子每到第七聲就停。船家說，那是舫主等人答話的地方。' },
            ],
          },
        ],
      },
      {
        id: 'coin',
        text: '付銀問舫的位置',
        mechanicsText: '丟錢問訊',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_lute', value: true },
              { type: 'money', amount: -3 },
              { type: 'narrate', text: '船家掂過銀子，壓低船燈，指給你看河心那船尾兩盞並排的燈。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '取消夜渡',
        mechanicsText: '連夜改道',
        outcomes: [{ effects: [{ type: 'narrate', text: '你取消了夜渡。挑行李的人把包裹搬上陸路的牛車，船纜便沒解開。' }] }],
      },
    ],
  },
  {
    id: 'rumor_sand',
    title: '沙道蝎影',
    body: '西來的夥計洗了三遍眼，指縫還掉沙。「沙蠍客專挑帶武器的。那一掌先揚土，人看不清，他才上前。」',
    tags: ['special', 'rumor', 'secret'],
    weight: 4,
    requirements: { minAge: 20, once: true, notFlags: ['rumor_boss_sand'] },
    choices: [
      {
        id: 'note',
        text: '問枯井位置',
        mechanicsText: '記下沙道',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_sand', value: true },
              { type: 'narrate', text: '你記下兩口枯井的位置。夥計說那人多在兩井之間下手，等逆風才露面。' },
            ],
          },
        ],
      },
      {
        id: 'buy',
        text: '買塊面紗',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_sand', value: true },
              { type: 'money', amount: -4 },
              { type: 'narrate', text: '你買塊面紗。賣布人把兩條帶子改長，教你繫在耳後，省得迎面一陣風就鬆脫。' },
            ],
          },
        ],
      },
      {
        id: 'ignore',
        text: '取消西行驛馬',
        mechanicsText: '不當回事',
        outcomes: [{ effects: [{ type: 'narrate', text: '你沒有訂西行的驛馬。夥計把還在滴水的洗眼盆倒了，替你另指一條路。' }] }],
      },
    ],
  },
  {
    id: 'rumor_mirror',
    title: '鏡湖夜燈',
    body: '漁人收網時看了眼對岸。「那盞燈一亮，就有人去試鏡湖先生的吐納。接得下的，他才肯教下一口氣。」',
    tags: ['special', 'rumor', 'secret'],
    weight: 4,
    requirements: {
      minAge: 18,
      once: true,
      notFlags: ['rumor_boss_mirror'],
      minNature: { xia: 10 },
      maxNature: { e: 45 },
    },
    choices: [
      {
        id: 'seek',
        text: '問上岸石階',
        mechanicsText: '願一訪湖',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_mirror', value: true },
              { type: 'narrate', text: '你記下上岸的石階。漁人又叮囑，水漲時只剩最上頭一級，到了才能認出。' },
            ],
          },
        ],
      },
      {
        id: 'pray',
        text: '隔岸一禮',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'rumor_boss_mirror', value: true },
              { type: 'attr', delta: { fuYuan: 1 } },
              { type: 'narrate', text: '你朝燈下行禮。漁人見你不急着上船，便讓你在岸邊看完一回收網。' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '沿岸回去',
        mechanicsText: '不去打擾',
        outcomes: [{ effects: [{ type: 'narrate', text: '你替漁人解開一個死結，便沿岸回去。湖上的燈沒動，柴門也始終合着。' }] }],
      },
    ],
  },
];

const FIGHTS: GameEvent[] = [
  {
    id: 'boss_scarlet_viper',
    title: '赤練娘',
    body: '茶桌邊一根針穿過半塊豆糕。紅裙女人收回手。「手伸出來。先讓我瞧瞧你袖中藏的是甚麼。」',
    tags: ['special', 'combat', 'boss', 'secret'],
    weight: 4,
    requirements: { minAge: 20, minMartial: 28, once: true },
    choices: [
      {
        id: 'fight',
        text: '拔刃應戰',
        combatIntro: '你一手推開茶桌，一手拔刃。她的兩根袖針這才同時露出。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你推開茶桌亮兵刃。赤練娘將長袖一抖，露出指間第二根針。' }] }],
      },
      {
        id: 'fight_kill',
        text: '搶她持針那一側',
        mechanicsText: '存心取她性命',
        combatIntro: '你直逼她持針那側。赤練娘沒起身，袖口已朝你抬起。',
        requirements: { minNature: { e: 18 } },
        outcomes: [{ effects: [{ type: 'narrate', text: '你不等她托起袖口，先壓向她站着的那一邊。赤練娘夾緊手中短針。' }] }],
      },
      {
        id: 'flee',
        text: '抽身退入人群',
        requirements: { maxNature: { kuang: 45 } },
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你退到燒水的銅壺後，順着端茶的人群走出棚外。再回頭，赤練娘還坐在原座。' },
              { type: 'reputation', amount: -2 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'boss_iron_chariot',
    title: '鐵甲車',
    body: '鐵甲車橫在兩棵白楊之間，最後一線路也給輪子佔了。魁梧漢子撩簾道：「要從這裡過？把錢袋拿來我看看。」',
    tags: ['special', 'combat', 'boss', 'secret'],
    weight: 4,
    requirements: { minAge: 22, minMartial: 28, once: true },
    choices: [
      {
        id: 'fight',
        text: '繞到鐵車旁',
        mechanicsText: '破車斬將',
        combatIntro: '你繞向甲縫，車主一腳踏住輪轂，攔在你與車身之間。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你走到近輪處，看清了甲片之間的縫。車簾一掀，車主踏上輪轂。' }] }],
      },
      {
        id: 'pay',
        text: '亮出銀子試探',
        mechanicsText: '拋銀試探',
        combatIntro: '你讓他看過銀子。「不夠。」車主撩簾下來，將去路堵住。',
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你拿銀子讓他看。車主併起車簾，兩手扶住門框。「我收的不是這個數。」' },
              { type: 'money', amount: -20 },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '繞道而行',
        requirements: { minNature: { xia: 8 } },
        outcomes: [{ effects: [{ type: 'narrate', text: '你循來路轉下田埂。再聽見車輪軋石，已隔了一道乾溝。' }] }],
      },
    ],
  },
  {
    id: 'boss_wandering_monk',
    title: '瘋癲僧',
    body: '破廟供桌下排着三隻酒碗。瘋僧把木魚推到一旁，空出掌心。「小友，吃酒還是試手？兩樣都行。」',
    tags: ['special', 'combat', 'boss', 'secret'],
    weight: 3,
    requirements: {
      minAge: 18,
      minAttrs: { wuXing: 48 },
      once: true,
      minNature: { xia: 8 },
    },
    choices: [
      {
        id: 'fight',
        text: '在蒲團前接掌',
        mechanicsText: '合掌應掌',
        combatIntro: '你在蒲團前站定。瘋僧把酒撒在地上，騰出一雙手來。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你將袖口折短。瘋僧赤足下了蒲團，掌心還沾着木魚上的香灰。' }] }],
      },
      {
        id: 'wine',
        text: '陪飲三碗',
        combatIntro: '第三碗放下去時，他已把凳子拖離你腳邊。「起來，走我這一步看看。」',
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你捧起第三碗時，瘋僧把凳子挪開。「酒先擱下。來，我看看你這一步還站不站得穩。」' },
              { type: 'health', amount: -8 },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '合十告退',
        requirements: { maxNature: { kuang: 40 } },
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你立在門檻外合掌。瘋僧沒追，從裡頭敲了一記木魚才唱起經來。' },
              { type: 'attr', delta: { fuYuan: 1 } },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'boss_black_wind',
    title: '黑風寨主',
    body: '林口有道鐵鏈拖過泥地。寨主拉回鞭梢，把你腳前的落葉掃開。「帶兵刃的，留下招式再走。」',
    tags: ['special', 'combat', 'boss', 'secret'],
    weight: 4,
    requirements: { minAge: 24, minMartial: 34, once: true },
    choices: [
      {
        id: 'fight',
        text: '直取寨主',
        combatIntro: '你向握鞭的手搶去。寨主鞭梢曳地，抬起前一瞬還拖着落葉。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你搶向握鞭那隻手。寨主腳跟一轉，鞭端自泥地抬起。' }] }],
      },
      {
        id: 'fight_kill',
        text: '迫近寨主',
        mechanicsText: '打算斬草除根',
        combatIntro: '你越過泥地的鞭痕逼近。寨主將鞭換手，喝退兩旁的人。',
        requirements: { minNature: { e: 22 } },
        outcomes: [{ effects: [{ type: 'narrate', text: '你直奔寨主，不接他後頭的話。寨主將鞭柄換到另一手，叫左右退開。' }] }],
      },
      {
        id: 'flee',
        text: '借樹影遁走',
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你從兩株松樹中間鑽過，伏在樹根後直到鐵鏈聲退遠。出林時，衣角還釘着松針。' },
              { type: 'reputation', amount: -3 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'boss_frost_blade',
    title: '霜刀客',
    body: '北嶺雪地只有一行往返的腳印。刀客拇指一推，鞘口掉下一片霜。「肯試刀就上來，旁邊那塊石頭站得住。」',
    tags: ['special', 'combat', 'boss', 'secret'],
    weight: 3,
    requirements: { minAge: 21, minMartial: 30, once: true },
    choices: [
      {
        id: 'fight',
        text: '拔刀相對',
        combatIntro: '你踏上石頭，兩刃還沒挨着，刀客先挪開了半步。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你踩上石頭亮刀。刀客移過半步，兩腳之間的雪先開了一道縫。' }] }],
      },
      {
        id: 'talk',
        text: '問他的師承',
        mechanicsText: '先問來歷',
        combatIntro: '你才問師承，刀客便讓刀身離鞘寸許。「你先接一招，再答。」',
        requirements: { minNature: { xia: 12 } },
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你問他出自哪一家。刀客掀開刀鞘。「你若還站着，我再答你。」' },
            ],
          },
        ],
      },
      {
        id: 'flee',
        text: '退回南坡',
        requirements: { maxNature: { kuang: 50 } },
        outcomes: [{ effects: [{ type: 'narrate', text: '你照原腳印退到南坡。到了避風處才發覺，自己的刀鞘也結了霜。' }] }],
      },
    ],
  },
  {
    id: 'boss_lute_ferry',
    title: '琵琶舫主',
    body: '河心那艘畫舫燈火未熄，舫主卻停在最後一聲。「上船的朋友，輪到你答。用甚麼答，由你。」',
    tags: ['special', 'combat', 'boss', 'secret'],
    weight: 3,
    requirements: {
      minAge: 19,
      minMartial: 30,
      once: true,
      maxNature: { e: 60 },
    },
    choices: [
      {
        id: 'fight',
        text: '上舫接招',
        mechanicsText: '以武接曲',
        combatIntro: '你扶欄上舫。最後一聲弦音落定，舫主已把手移向長鞭。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你扶緊舫欄站住。舫主撥了最後一下，手便移向座旁的長鞭。' }] }],
      },
      {
        id: 'fight_kill',
        text: '打算拆了這舫',
        combatIntro: '你不在舫口停，直迫到桅下。舫主把跳板前的凳子踢翻，起身相迎。',
        requirements: { minNature: { e: 20, kuang: 15 } },
        outcomes: [{ effects: [{ type: 'narrate', text: '你向桅繩那邊進了一步。舫主放下琵琶，用腳把通往跳板的凳子踢開。' }] }],
      },
      {
        id: 'flee',
        text: '跳上鄰船',
        mechanicsText: '跳幫離去',
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你踩住鄰船船舷翻了過去。船家急着解繩，上一聲琵琶還沒散。' },
              { type: 'reputation', amount: -1 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'boss_sand_scorpion',
    title: '沙蠍客',
    body: '沙道上的風剛轉，兩排腳印便給抹平。沙蠍客從背風坡走出來。「兵器擱地上。等我走了，再睜眼。」',
    tags: ['special', 'combat', 'boss', 'secret'],
    weight: 3,
    requirements: { minAge: 20, minMartial: 32, once: true },
    choices: [
      {
        id: 'fight',
        text: '抬袖護眼接掌',
        mechanicsText: '閉氣硬接',
        combatIntro: '你抬袖蒙住眼角，立在背風面。沙蠍客反掌，露出指間一撮沙。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你抬袖護眼，在背風處站定。沙蠍客抬起手，指縫裡還夾着細沙。' }] }],
      },
      {
        id: 'fight_kill',
        text: '沿坡腳逼近',
        mechanicsText: '打算埋了他',
        combatIntro: '你貼住坡腳直進。沙蠍客把那掌沙揚上風頭，自己從坡側踅了下來。',
        requirements: { minNature: { e: 20 } },
        outcomes: [{ effects: [{ type: 'narrate', text: '你貼着坡腳逼近，避開他手指那片地。沙蠍客反手將一捧沙揚上了風頭。' }] }],
      },
      {
        id: 'flee',
        text: '退回綠洲',
        requirements: { maxNature: { kuang: 48 } },
        outcomes: [{ effects: [{ type: 'narrate', text: '你背風退過枯井，到了綠洲才把臉迎向水面。水罐裡浮起一層細沙。' }] }],
      },
    ],
  },
  {
    id: 'boss_mirror_lake',
    title: '鏡湖隱士',
    body: '湖畔一盞油燈映着兩塊石墩。隱士盤膝在其中一塊。「坐下。跟得住我三口氣，便教你澄心的法子。」',
    tags: ['special', 'combat', 'boss', 'secret'],
    weight: 3,
    requirements: {
      minAge: 18,
      minMartial: 28,
      once: true,
      minNature: { xia: 10 },
      maxNature: { e: 48 },
    },
    choices: [
      {
        id: 'fight',
        text: '坐下跟他調息',
        mechanicsText: '以息相迎',
        combatIntro: '你循石墩坐下調息。隱士聽過第一口氣，才慢慢抬掌。',
        outcomes: [{ effects: [{ type: 'narrate', text: '你坐上空着的石墩，調勻第一口氣。隱士伸掌放在膝上，水面才起一圈細紋。' }] }],
      },
      {
        id: 'talk',
        text: '先請教心法',
        combatIntro: '你出言求教。隱士把燈移到墩畔。「先照我做一遍。」話完便出掌。',
        requirements: { minNature: { xia: 16 } },
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你問第一口氣該怎麼走。隱士把燈移到兩人中間。「先跟一口。能跟得上，再問。」' },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '合十告退',
        requirements: { maxNature: { kuang: 42 } },
        outcomes: [
          {
            effects: [
              { type: 'narrate', text: '你起身還禮。隱士挪回那盞燈，讓你看清渡頭最後一級石階。' },
              { type: 'attr', delta: { fuYuan: 1 } },
            ],
          },
        ],
      },
    ],
  },
];

export const BOSS_ENCOUNTER_EVENTS: GameEvent[] = [...RUMORS, ...FIGHTS].map((ev) =>
  withRiskAndThree(
    ev,
    () => [
      { type: 'health', amount: -16 },
      { type: 'money', amount: -8 },
    ],
    0.12,
  ),
);

export function getBossFightConfig(eventId: string): BossFightConfig | undefined {
  return BOSS_FIGHT_CONFIG[eventId];
}
