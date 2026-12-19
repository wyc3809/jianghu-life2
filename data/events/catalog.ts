import type { GameEvent } from '@interfaces/lifeEngine';

/** 江湖一生 V1 — 事件資料庫（50） */
export const EVENT_CATALOG: GameEvent[] = [
  {
    id: 'life_birth',
    title: '降生',
    body: '千燈鎮的穩婆把你裹進舊棉襖，騰出一隻手去接熱水。「好了，讓我瞧瞧，是個甚麼脾氣。」',
    weight: 100,
    requirements: { maxAge: 0, once: true },
    choices: [
      {
        id: 'cry',
        text: '放聲啼哭',
        mechanicsText: '哭聲洪亮',
        outcomes: [{ effects: [{ type: 'attr', delta: { genGu: 2 } }, { type: 'narrate', text: '你一哭，門外的人總算敢進來了。穩婆把你交到爹手上：「托住頭。嗓門這麼大，倒省我費心。」' }] }],
      },
      {
        id: 'quiet',
        text: '睜眼看看',
        mechanicsText: '安靜凝視',
        outcomes: [{ effects: [{ type: 'attr', delta: { wuXing: 2 } }, { type: 'narrate', text: '屋裡換了盞燈，你還睜着眼。穩婆把燈挪遠些，叫來看你的人都輕一點。' }] }],
      },
    ],
  },
  {
    id: 'childhood_play',
    title: '童年嬉戲',
    requirements: { minAge: 3, maxAge: 10 },
    choices: [
      {
        id: 'stick',
        text: '拿木劍比畫',
        mechanicsText: '木劍為伴',
        outcomes: [{ effects: [{ type: 'martial', amount: 2 }, { type: 'attr', delta: { danShi: 1 } }, { type: 'narrate', text: '你照說書人講的站法揮了幾下，把木劍磕掉一小截。天黑回家吃飯，端碗時才發覺手腕發酸。' }] }],
      },
      {
        id: 'book',
        text: '偷聽說書',
        outcomes: [{ effects: [{ type: 'attr', delta: { wuXing: 2, meiLi: 1 } }, { type: 'narrate', text: '你在棚邊聽完漏講的半回。說書人講到刺客錯認門牌，朝你一指：「這一段得記牢，下回可要問你。」' }] }],
      },
    ],
  },
  {
    id: 'family_poverty',
    title: '家道中落',
    requirements: { minAge: 6, maxAge: 16 },
    choices: [
      {
        id: 'help',
        text: '到米行幫工',
        mechanicsText: '幫父母分憂',
        outcomes: [{ effects: [{ type: 'money', amount: 5 }, { type: 'attr', delta: { meiLi: 1 } }, { type: 'narrate', text: '你在米行扛了一日米袋，掌櫃把工錢當面數清。回家路上，你買了半袋雜糧。' }] }],
      },
      {
        id: 'complain',
        text: '摔碗抱怨',
        mechanicsText: '怨天尤人',
        outcomes: [{ effects: [{ type: 'attr', delta: { fuYuan: -2 } }, { type: 'reputation', amount: -3 }, { type: 'narrate', text: '你一句話頂了回去，順手把碗摔了。娘沒回嘴，提着空竹筒去鄰家借米。' }] }],
      },
    ],
  },
  {
    id: 'find_coin',
    title: '路拾銅錢',
    requirements: { minAge: 5, maxAge: 20 },
    weight: 15,
    choices: [
      {
        id: 'keep',
        text: '收進懷裡',
        outcomes: [{ effects: [{ type: 'money', amount: 15 }, { type: 'attr', delta: { fuYuan: 1 } }, { type: 'narrate', text: '你把那枚銅錢連紅線一起收好。賣菜人從你身邊走過，又低頭找了一趟。' }] }],
      },
      {
        id: 'return',
        text: '交還失主',
        outcomes: [{ effects: [{ type: 'reputation', amount: 8 }, { type: 'attr', delta: { meiLi: 2 } }, { type: 'narrate', text: '你追上賣菜人，把紅線繫着的銅錢還他。他捏住線頭笑了：「我家孩子用來練穿線的，丟了要問我的。」' }] }],
      },
    ],
  },
  {
    id: 'master_wanderer',
    title: '遊方道人',
    requirements: { minAge: 8, maxAge: 18, once: true },
    choices: [
      {
        id: 'learn',
        text: '請教吐納',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'skill_breath', name: '基礎吐納' },
              { type: 'martial', amount: 3 },
              { type: 'flag', key: 'met_master', value: true },
              { type: 'narrate', text: '道人讓你先把氣吐盡，再照他的數法練了三回。末了，他從袖裡抽出半卷吐納譜：「數亂了，就翻回頭看。」' },
            ],
          },
        ],
      },
      {
        id: 'ignore',
        text: '還碗離開',
        mechanicsText: '匆匆離去',
        outcomes: [{ effects: [{ type: 'narrate', text: '你把水碗還給茶棚，起身告辭。道人擰住葫蘆塞，慢慢往鎮外走。' }] }],
      },
    ],
  },
  {
    id: 'sect_recruit',
    title: '門派招收弟子',
    requirements: { minAge: 12, maxAge: 25, noSect: true, once: true },
    choices: [
      {
        id: 'join',
        text: '報名上山',
        mechanicsText: '拜入山門',
        outcomes: [{ effects: [{ type: 'joinSect' }, { type: 'martial', amount: 5 }, { type: 'narrate', text: '門中人把你的名寫在末行，腰牌交給你收着。「明早別趕着吃，過了山腰才有地方歇。」' }] }],
      },
      {
        id: 'decline',
        text: '謝絕入門',
        mechanicsText: '婉言謝絕',
        outcomes: [{ effects: [{ type: 'attr', delta: { danShi: 1 } }, { type: 'narrate', text: '你把腰牌推回去。門中人點了點頭，將本來替你留的名額劃去。' }] }],
      },
    ],
  },
  {
    id: 'sect_training',
    title: '門派演武',
    requirements: { minAge: 14, sectRequired: true },
    choices: [
      {
        id: 'hard',
        text: '接着練木樁',
        mechanicsText: '苦練不止',
        outcomes: [{ effects: [{ type: 'martial', amount: 6 }, { type: 'health', amount: -5 }, { type: 'narrate', text: '你把歪掉的那一式又打了幾遍，終於能收肘站穩。教習接過木樁，你才發覺手指還在抖。' }] }],
      },
      {
        id: 'rest',
        text: '歇下來調息',
        mechanicsText: '適度調息',
        outcomes: [{ effects: [{ type: 'martial', amount: 3 }, { type: 'health', amount: 5 }, { type: 'narrate', text: '你坐在院邊喘勻了氣。旁邊的師姐打完一式，退回來讓你看她收肘的地方。' }] }],
      },
    ],
  },
  {
    id: 'learn_sword',
    title: '劍譜殘頁',
    requirements: { minAge: 15, minMartial: 5, once: true },
    choices: [
      {
        id: 'study',
        text: '照譜練劍',
        mechanicsText: '日夜鑽研',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'skill_sword_basic', name: '青雲劍法（殘篇）' },
              { type: 'martial', amount: 8 },
              { type: 'attr', delta: { wuXing: 2 } },
              { type: 'narrate', text: '你把殘頁上的圈點一一對過，照着修正出劍的角度。再練幾次，劍鋒便不往外飄了。' },
            ],
          },
        ],
      },
      {
        id: 'sell',
        text: '賣給書商',
        outcomes: [{ effects: [{ type: 'money', amount: 40 }, { type: 'narrate', text: '書商把殘頁夾回書裡，當面點了銀兩給你。「你可想好，一出攤我就另找買主。」' }] }],
      },
    ],
  },
  {
    id: 'love_meet',
    title: '燈會相逢',
    requirements: { minAge: 16, maxAge: 35, once: true, notFlags: ['wugenSevered'] },
    choices: [
      {
        id: 'talk',
        text: '停下來攀談',
        mechanicsText: '主動搭話',
        outcomes: [
          {
            effects: [
              { type: 'memory', npcId: 'lover_candidate', text: '燈會初遇', affinity: 20 },
              { type: 'flag', key: 'romance_started', value: true },
              { type: 'narrate', text: '你請對方替河燈點火，兩人一邊尋那盞燈漂到了哪裡，一邊沿橋欄走。臨走，你們約好下回在橋頭碰面。' },
            ],
          },
        ],
      },
      {
        id: 'shy',
        text: '看一眼便走',
        mechanicsText: '遠遠相望',
        outcomes: [{ effects: [{ type: 'attr', delta: { meiLi: -1 } }, { type: 'narrate', text: '你接回未點的河燈，隨人群走過橋。到另一頭回望時，方才那人已讓位給等着放燈的孩子。' }] }],
      },
    ],
  },
  {
    id: 'love_confess',
    title: '表白心跡',
    requirements: {
      minAge: 18,
      flags: { romance_started: true },
      once: true,
      notFlags: ['wugenSevered'],
    },
    choices: [
      {
        id: 'yes',
        text: '說出心意',
        mechanicsText: '真情告白',
        outcomes: [
          {
            chance: 0.65,
            effects: [
              { type: 'lover', npcId: 'lover_candidate' },
              { type: 'attr', delta: { meiLi: 3 } },
            ],
          },
          {
            chance: 0.35,
            label: '事與願違',
            effects: [{ type: 'narrate', text: '對方把紙袋折起來，說了一句「我以為我們只是朋友」。你在橋上站到衣裳淋透，第二天便發了熱。' }, { type: 'health', amount: -10 }],
          },
        ],
      },
      {
        id: 'wait',
        text: '把話留到下次',
        mechanicsText: '再等等',
        outcomes: [{ effects: [{ type: 'attr', delta: { danShi: -1 } }, { type: 'narrate', text: '你指着橋下問水位，把原先想說的話岔開了。分手時對方站了片刻，見你沒叫住，才往回走。' }] }],
      },
    ],
  },
  {
    id: 'duel_street',
    title: '街頭決鬥',
    requirements: { minAge: 16, minMartial: 10 },
    choices: [
      {
        id: 'fight',
        combatIntro: '兩旁的攤主把竹凳往回拖。街心那人等路空了才拔劍。',
        text: '拔劍應戰',
        outcomes: [
          {
            chance: 0.55,
            effects: [
              { type: 'martial', amount: 4 },
              { type: 'reputation', amount: 10 },
            ],
          },
          {
            chance: 0.45,
            label: '事與願違',
            effects: [{ type: 'health', amount: -25 }, { type: 'narrate', text: '你擋到第三招，肋下挨了一劍，坐倒在攤腳旁。賣豆腐的丟過來一條布：「先按住，別急着站。」' }],
          },
        ],
      },
      {
        id: 'flee',
        text: '收劍讓路',
        mechanicsText: '避其鋒芒',
        outcomes: [{ effects: [{ type: 'reputation', amount: -5 }, { type: 'attr', delta: { danShi: -2 } }, { type: 'narrate', text: '你往人群後讓，把街心留給對手。剛挪走攤子的賣豆腐人嘆了一聲，又把豆腐抬了回來。' }] }],
      },
    ],
  },
  {
    id: 'bandit_raid',
    title: '山賊劫道',
    requirements: { minAge: 14 },
    choices: [
      {
        id: 'defend',
        combatIntro: '你讓商旅從巷口先過。一匹馬已停在鑼下，馬上那人握着刀。',
        text: '護商隊進鎮',
        mechanicsText: '護送商旅',
        outcomes: [
          {
            chance: 0.5,
            effects: [{ type: 'money', amount: 25 }, { type: 'reputation', amount: 12 }, { type: 'health', amount: -15 }],
          },
          {
            chance: 0.5,
            label: '事與願違',
            effects: [
              { type: 'narrate', text: '山賊攔住最後那輛車，撬下幾口箱子。你扶着受傷的手讓車夫先走，回到鎮上才翻出錢袋找人治傷。' },
              { type: 'health', amount: -30 },
              { type: 'money', amount: -10 },
            ],
          },
        ],
      },
      {
        id: 'hide',
        text: '躲開山賊',
        mechanicsText: '躲入草叢',
        combat: false,
        outcomes: [{ effects: [{ type: 'attr', delta: { danShi: -1 } }, { type: 'narrate', text: '你伏在牆外的草叢裡，等到馬蹄聲過了才起身。城門邊翻倒了一隻車簍，沒人顧得上撿。' }] }],
      },
    ],
  },
  {
    id: 'wealth_trade',
    title: '商路機緣',
    requirements: { minAge: 18, minAttrs: { wuXing: 45 } },
    choices: [
      {
        id: 'invest',
        text: '出銀入股',
        mechanicsText: '投資貨棧',
        outcomes: [{ effects: [{ type: 'money', amount: 60 }, { type: 'attr', delta: { fuYuan: 1 } }, { type: 'narrate', text: '你付了船訂，掌櫃在貨單上補了你的名字。布運到對岸售清，他按先前說好的份額把銀兩送來。' }] }],
      },
      {
        id: 'pass',
        text: '拒絕入股',
        mechanicsText: '穩妥為上',
        outcomes: [{ effects: [{ type: 'money', amount: 10 }, { type: 'narrate', text: '你謝絕入股，只替掌櫃把貨單誦給不識字的船家聽。船將離岸，掌櫃塞來一點茶錢。' }] }],
      },
    ],
  },
  {
    id: 'plague',
    title: '瘟疫蔓延',
    requirements: { minAge: 10 },
    weight: 8,
    choices: [
      {
        id: 'aid',
        text: '留街上煮粥',
        mechanicsText: '施粥救患',
        outcomes: [{ effects: [{ type: 'health', amount: -15 }, { type: 'reputation', amount: 15 }, { type: 'narrate', text: '你抬了幾趟水，又替藥童把粥分到病人門前。收鍋後腿直發軟，最後一桶水是街坊替你抬回去的。' }] }],
      },
      {
        id: 'flee_city',
        text: '出鎮避疫',
        mechanicsText: '離城避禍',
        outcomes: [{ effects: [{ type: 'money', amount: -20 }, { type: 'health', amount: 5 }, { type: 'narrate', text: '你付錢搭了輛出鎮的車，在郊外找間空房住下。夜裡終於睡得踏實，隔日才有力氣添水煮飯。' }] }],
      },
    ],
  },
  {
    id: 'martial_tournament',
    title: '武林大會',
    requirements: { minAge: 20, minMartial: 25, once: true },
    choices: [
      {
        id: 'enter',
        text: '上擂台比武',
        mechanicsText: '登台比武',
        outcomes: [
          {
            chance: 0.4,
            effects: [
              { type: 'reputation', amount: 30 },
              { type: 'martial', amount: 10 },
              { type: 'money', amount: 50 },
            ],
          },
          {
            chance: 0.6,
            label: '波折',
            effects: [{ type: 'narrate', text: '你挨了幾下才撐到終場，管事把名字寫在榜中間。下臺時你又走了一遍輸掉的步子，終於看出自己在哪一拍慢了。' }, { type: 'health', amount: -20 }, { type: 'martial', amount: 3 }],
          },
        ],
      },
      {
        id: 'watch',
        text: '在棚下看招',
        mechanicsText: '旁觀學藝',
        outcomes: [{ effects: [{ type: 'martial', amount: 5 }, { type: 'attr', delta: { wuXing: 2 } }, { type: 'narrate', text: '你坐完三場比試，照着一位落敗弟子的步子，在地上劃出鞋印。原來他退的那一步，早把自己逼到了臺邊。' }] }],
      },
    ],
  },
  {
    id: 'inner_power',
    title: '內力突破',
    requirements: { minAge: 18, minMartial: 20, once: true },
    choices: [
      {
        id: 'breakthrough',
        text: '閉關七日運氣',
        mechanicsText: '閉關七日',
        outcomes: [
          {
            chance: 0.6,
            effects: [
              { type: 'martial', amount: 12 },
              { type: 'attr', delta: { genGu: 3 } },
              { type: 'learnSkill', skillId: 'skill_internal', name: '混元心法' },
            ],
          },
          {
            chance: 0.4,
            label: '事與願違',
            effects: [{ type: 'health', amount: -20 }, { type: 'narrate', text: '那口氣走到胸前便岔了，你叩了一下門，彎腰吐出血來。師兄推門進來，把你和蒲團一併拖到外頭。' }],
          },
        ],
      },
    ],
  },
  {
    id: 'betray_sect',
    title: '師門猜忌',
    requirements: { minAge: 22, sectRequired: true },
    choices: [
      {
        id: 'explain',
        text: '向掌門說清楚',
        mechanicsText: '稟明掌門',
        outcomes: [{ effects: [{ type: 'reputation', amount: 5 }, { type: 'narrate', text: '你按時日把經過說了一遍。掌門問了兩次消息是從哪來的，最後把你和師兄都喊回桌前：「再把這一段對一遍。」' }] }],
      },
      {
        id: 'leave',
        text: '退還腰牌下山',
        mechanicsText: '憤而離山',
        outcomes: [{ effects: [{ type: 'leaveSect' }, { type: 'martial', amount: 2 }, { type: 'narrate', text: '你把腰牌留在原來坐的凳面上，從正門下山。守門弟子認出那塊牌，這回沒有照例叫你師兄。' }] }],
      },
    ],
  },
  {
    id: 'elder_task',
    title: '長老密令',
    requirements: { minAge: 25, sectRequired: true, minMartial: 30 },
    choices: [
      {
        id: 'accept',
        text: '把信送到本人手裡',
        mechanicsText: '奉命行事',
        outcomes: [{ effects: [{ type: 'money', amount: 35 }, { type: 'martial', amount: 5 }, { type: 'reputation', amount: 8 }, { type: 'narrate', text: '收信人當面拆封，讀完便取紙寫了回帖。你連夜送回山門，長老摸了摸兩處印痕，才給你發腳錢。' }] }],
      },
      {
        id: 'refuse',
        text: '稱病不接差事',
        mechanicsText: '稱病推辭',
        outcomes: [{ effects: [{ type: 'reputation', amount: -8 }, { type: 'narrate', text: '你說身上不舒服，這一趟走不了。長老問了聲可要叫大夫，收回信，轉手交給了門邊候着的弟子。' }] }],
      },
    ],
  },
  {
    id: 'rival_challenge',
    title: '宿敵挑戰',
    requirements: { minAge: 20, minMartial: 15 },
    choices: [
      {
        id: 'duel',
        combatIntro: '你照帖上時辰走到場中。對手把戰帖塞進衣襟，問你從哪一招起。',
        text: '應約交手',
        mechanicsText: '應戰',
        outcomes: [
          {
            chance: 0.5,
            effects: [{ type: 'martial', amount: 6 }, { type: 'reputation', amount: 15 }],
          },
          {
            chance: 0.5,
            label: '事與願違',
            effects: [{ type: 'narrate', text: '對方步步逼近，把你擠到空地邊的牆角。你挨了一拳才知道背後已沒路，最後扶着牆等他收手。' }, { type: 'health', amount: -35 }],
          },
        ],
      },
    ],
  },
  {
    id: 'treasure_map',
    title: '藏寶圖',
    requirements: { minAge: 18, minAttrs: { fuYuan: 50 }, once: true },
    choices: [
      {
        id: 'dig',
        text: '在兩石之間掘土',
        mechanicsText: '按圖尋寶',
        outcomes: [
          {
            chance: 0.7,
            effects: [{ type: 'money', amount: 120 }, { type: 'martial', amount: 3 }],
          },
          {
            chance: 0.3,
            label: '事與願違',
            effects: [{ type: 'health', amount: -25 }, { type: 'narrate', text: '鐵鏟掀開表土，一截竹釘彈出，扎進你小腿。你坐在石邊包好傷口才去看，坑底已有人翻過。' }],
          },
        ],
      },
    ],
  },
  {
    id: 'wine_poet',
    title: '酒肆詩會',
    requirements: { minAge: 16, minAttrs: { meiLi: 40 } },
    choices: [
      {
        id: 'recite',
        text: '即席續詩',
        mechanicsText: '即興吟詩',
        outcomes: [{ effects: [{ type: 'reputation', amount: 12 }, { type: 'attr', delta: { meiLi: 2 } }, { type: 'narrate', text: '你念了自己添上的末句。角落那人點了點前頭兩個字：「把這兩個換掉，這一回就通了。」說罷叫夥計開壇。' }] }],
      },
      {
        id: 'drink',
        text: '坐下喝酒',
        mechanicsText: '只顧暢飲',
        outcomes: [{ effects: [{ type: 'health', amount: -5 }, { type: 'money', amount: -8 }, { type: 'narrate', text: '你沒接詩，只替那人斟滿一碗。散席前你付了酒錢，伏在桌上，到夥計收碗才醒。' }] }],
      },
    ],
  },
  {
    id: 'assassin',
    title: '殺手夜襲',
    requirements: { minAge: 22, minMartial: 20 },
    choices: [
      {
        id: 'fight',
        combatIntro: '巷子只夠一人轉身。你抵住牆站穩，窄處已有劍尖刺來。',
        text: '轉身還擊',
        mechanicsText: '反殺',
        outcomes: [
          {
            chance: 0.45,
            effects: [{ type: 'martial', amount: 8 }, { type: 'money', amount: 30 }],
          },
          {
            chance: 0.55,
            label: '事與願違',
            effects: [{ type: 'narrate', text: '來人的匕首先刺中你肩頭。你反手把他按倒，屋裡有人開窗時，你正扯着衣角按住傷處。' }, { type: 'health', amount: -40 }],
          },
        ],
      },
      {
        id: 'escape',
        text: '由窗翻走',
        mechanicsText: '翻窗逃走',
        outcomes: [{ effects: [{ type: 'health', amount: -10 }, { type: 'reputation', amount: -10 }, { type: 'narrate', text: '你扶着窗框翻進臨街的屋子，肩頭在窗扣擦破了一道。等趕到人多的地方，追來的腳步已聽不見。' }] }],
      },
    ],
  },
  {
    id: 'parent_ill',
    title: '父母染恙',
    requirements: { minAge: 12, maxAge: 40, once: true },
    choices: [
      {
        id: 'care',
        text: '留在床前照料',
        mechanicsText: '床前盡孝',
        outcomes: [{ effects: [{ type: 'money', amount: -25 }, { type: 'attr', delta: { meiLi: 3, fuYuan: 2 } }, { type: 'narrate', text: '你付了藥錢，回去把涼掉的那帖重煎一遍。天快亮時，病人總算自己端得起碗。' }] }],
      },
      {
        id: 'doctor',
        text: '請大夫上門',
        mechanicsText: '請名醫診治',
        outcomes: [{ effects: [{ type: 'money', amount: -50 }, { type: 'reputation', amount: 5 }, { type: 'narrate', text: '大夫診過脈，當面寫清每帖怎樣煎。你結了診金，鄰居在門外接過藥包，說灶火還沒熄。' }] }],
      },
    ],
  },
  {
    id: 'war_draft',
    title: '征召從軍',
    requirements: { minAge: 18, maxAge: 45 },
    weight: 6,
    choices: [
      {
        id: 'serve',
        text: '跟隊出征',
        mechanicsText: '從軍出征',
        outcomes: [{ effects: [{ type: 'martial', amount: 10 }, { type: 'health', amount: -25 }, { type: 'reputation', amount: 10 }, { type: 'narrate', text: '你隨隊出了鎮，學會在馬蹄逼近時把隊形站住。回來點名那日，你胳膊的傷還得請人換布。' }] }],
      },
      {
        id: 'bribe',
        text: '賄差役除名',
        mechanicsText: '設法逃避',
        outcomes: [{ effects: [{ type: 'money', amount: -40 }, { type: 'reputation', amount: -15 }, { type: 'narrate', text: '你把銀兩塞進差役袖裡，名冊果然略過了你。排在後頭的鄰人看得清楚，上路時沒有跟你道別。' }] }],
      },
    ],
  },
  {
    id: 'inn_brawl',
    title: '客棧鬥毆',
    requirements: { minAge: 15 },
    choices: [
      {
        id: 'join',
        text: '上前動手',
        mechanicsText: '捲入其中',
        outcomes: [{ effects: [{ type: 'health', amount: -12 }, { type: 'martial', amount: 2 }, { type: 'narrate', text: '你擋開推來的桌子，接了幾拳，肩膀也撞上櫃面。小二等兩邊都喘定了，才過來問碎碗算誰的。' }] }],
      },
      {
        id: 'mediate',
        text: '分開打架兩桌',
        mechanicsText: '居中調停',
        outcomes: [{ effects: [{ type: 'reputation', amount: 6 }, { type: 'attr', delta: { meiLi: 1 } }, { type: 'narrate', text: '你叫兩桌各留一人，把旁邊的朋友先勸回座上。小二抄下破了幾隻碗，兩人這才肯一起把賬付了。' }] }],
      },
    ],
  },
  {
    id: 'secret_manual',
    title: '密室經書',
    requirements: { minAge: 20, minAttrs: { wuXing: 55 }, once: true },
    choices: [
      {
        id: 'read',
        text: '照掌譜試招',
        mechanicsText: '研讀經書',
        outcomes: [
          {
            effects: [
              { type: 'learnSkill', skillId: 'skill_palm', name: '降龍十八掌（殘）' },
              { type: 'martial', amount: 15 },
              { type: 'narrate', text: '你依末頁的手勢翻掌，把前面不明白的兩式接了起來。再走一遍，終於能照着殘譜打出那一掌。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'gamble',
    title: '賭坊際遇',
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'play',
        text: '再押一注',
        mechanicsText: '小賭怡情',
        outcomes: [
          { chance: 0.4, effects: [{ type: 'money', amount: 30 }] },
          {
            chance: 0.6,
            label: '事與願違',
            effects: [{ type: 'narrate', text: '骰盅揭開，那幾個點一個也沒押中。莊家伸手收走錢，你面前只剩桌上一圈杯印。' }, { type: 'money', amount: -25 }],
          },
        ],
      },
      {
        id: 'quit',
        text: '收錢離桌',
        mechanicsText: '見好就收',
        outcomes: [{ effects: [{ type: 'attr', delta: { danShi: 1 } }, { type: 'narrate', text: '你把沒押出去的錢數齊，收回荷包。莊家見你起身，順手把凳位讓給了下一個客人。' }] }],
      },
    ],
  },
  {
    id: 'rescue_child',
    title: '落水孩童',
    requirements: { minAge: 10, maxAge: 50 },
    choices: [
      {
        id: 'save',
        text: '下水拉孩子',
        mechanicsText: '跳水救人',
        outcomes: [{ effects: [{ type: 'reputation', amount: 10 }, { type: 'health', amount: -8 }, { type: 'attr', delta: { danShi: 2 } }, { type: 'narrate', text: '你拉着孩子的後領游到岸邊，幾雙手一齊把他接了上去。有人拿了條布巾給你，這才看見你手臂劃破了一道。' }] }],
      },
    ],
  },
  {
    id: 'herb_gather',
    title: '採藥深山',
    requirements: { minAge: 12 },
    choices: [
      {
        id: 'go',
        text: '按圖上山採藥',
        mechanicsText: '入山採藥',
        outcomes: [
          { chance: 0.6, effects: [{ type: 'money', amount: 20 }, { type: 'health', amount: 5 }] },
          {
            chance: 0.4,
            label: '事與願違',
            effects: [{ type: 'narrate', text: '你在碎石坡滑了一跤，順着坡滾下去。籃子掉進溝裡夠不着，你拖着受傷的腿沿原路回去。' }, { type: 'health', amount: -15 }],
          },
        ],
      },
    ],
  },
  {
    id: 'sect_promotion',
    title: '晉升內門',
    requirements: { minAge: 20, sectRequired: true, minMartial: 35, once: true },
    choices: [
      {
        id: 'trial',
        text: '上場應試',
        mechanicsText: '參加考核',
        outcomes: [
          {
            chance: 0.55,
            effects: [{ type: 'martial', amount: 8 }, { type: 'reputation', amount: 12 }, { type: 'flag', key: 'inner_disciple', value: true }],
          },
          {
            chance: 0.45,
            label: '事與願違',
            effects: [{ type: 'narrate', text: '最後一步站急了，鞋底在地上磨出一道印。長老把簽退回來：「重新練好這一步，下回再上場。」' }],
          },
        ],
      },
    ],
  },
  {
    id: 'love_rival',
    title: '情敵出現',
    requirements: { minAge: 18, flags: { romance_started: true } },
    choices: [
      {
        id: 'confront',
        text: '攔人問清那封信',
        mechanicsText: '當面對質',
        combat: false,
        outcomes: [
          { chance: 0.5, effects: [{ type: 'reputation', amount: 5 }, { type: 'martial', amount: 2 }] },
          {
            chance: 0.5,
            label: '事與願違',
            effects: [
              { type: 'narrate', text: '你問得太急，對方攥着未拆的信走了。回家飯上了桌，你連筷子都沒拿，等人來了又叫人走。' },
              { type: 'health', amount: -15 },
              { type: 'memory', npcId: 'lover_candidate', text: '因爭執疏遠', affinity: -15 },
            ],
          },
        ],
      },
      {
        id: 'trust',
        text: '讓對方帶信離開',
        mechanicsText: '選擇信任',
        combat: false,
        outcomes: [{ effects: [{ type: 'attr', delta: { meiLi: 2 } }, { type: 'narrate', text: '你把想問的那句收住，讓人帶着信先走。到橋另一頭，對方回身朝你點了一下頭。' }] }],
      },
    ],
  },
  {
    id: 'monk_alms',
    title: '僧侶化緣',
    requirements: { minAge: 8 },
    choices: [
      {
        id: 'give',
        text: '把銅錢放進缽裡',
        mechanicsText: '布施銀錢',
        outcomes: [{ effects: [{ type: 'money', amount: -5 }, { type: 'attr', delta: { fuYuan: 3 } }, { type: 'narrate', text: '你往缽裡放了幾枚銅錢。和尚數出其中一枚，叫來避雨的小孩：「拿去買熱餅，記得分你妹一半。」' }] }],
      },
      {
        id: 'listen',
        text: '坐下聽和尚講',
        mechanicsText: '聽經半日',
        outcomes: [{ effects: [{ type: 'attr', delta: { wuXing: 2 } }, { type: 'narrate', text: '你在長凳上坐到雨小。和尚講到一半停下來，把缽挪給旁人騰地方：「後半段，下回遇見再講。」' }] }],
      },
    ],
  },
  {
    id: 'blacksmith',
    title: '名匠鑄劍',
    requirements: { minAge: 18, minMoney: 50, once: true },
    choices: [
      {
        id: 'buy',
        text: '付銀買新劍',
        mechanicsText: '重金求劍',
        outcomes: [{ effects: [{ type: 'money', amount: -50 }, { type: 'martial', amount: 5 }, { type: 'narrate', text: '你付了銀兩，把新劍提到門外試了兩下。鐵匠見你握得太靠前，出來替你把手往後挪了些。' }] }],
      },
      {
        id: 'apprentice',
        text: '留下拉風箱學打鐵',
        mechanicsText: '學徒打雜',
        outcomes: [{ effects: [{ type: 'martial', amount: 3 }, { type: 'money', amount: -10 }, { type: 'narrate', text: '你交了工料錢，替鐵匠拉了一下午風箱。他叫你只看鐵色：「到這個紅，才輪到你下錘。」' }] }],
      },
    ],
  },
  {
    id: 'court_summon',
    title: '朝廷徵召',
    requirements: { minAge: 25, minReputation: 30 },
    choices: [
      {
        id: 'serve_court',
        text: '在官府名冊上簽名',
        mechanicsText: '入朝為官',
        outcomes: [{ effects: [{ type: 'money', amount: 80 }, { type: 'reputation', amount: 20 }, { type: 'flag', key: 'court_official', value: true }, { type: 'narrate', text: '你在名冊寫上姓名。差役領你見過管事，回頭把一個裝着俸錢的封包交給你：「明早別走正門，從側廊報到。」' }] }],
      },
      {
        id: 'decline_court',
        text: '交回文書謝絕',
        mechanicsText: '辭不就徵',
        outcomes: [{ effects: [{ type: 'reputation', amount: 5 }, { type: 'narrate', text: '你把文書親手交回。差役查過印角，當面劃去了候錄簿上的名字，客氣地送你出門。' }] }],
      },
    ],
  },
  {
    id: 'jianghu_rumor',
    title: '江湖傳聞',
    requirements: { minAge: 14 },
    weight: 12,
    choices: [
      {
        id: 'investigate',
        text: '循茶客口供去查',
        mechanicsText: '追查真相',
        outcomes: [
          { chance: 0.5, effects: [{ type: 'martial', amount: 4 }, { type: 'money', amount: 15 }] },
          {
            chance: 0.5,
            label: '事與願違',
            effects: [{ type: 'narrate', text: '你按茶客說的位置找去，等着你的卻是設局的人。挨了幾下才逃回茶棚，門邊那張凳子早已空了。' }, { type: 'health', amount: -10 }],
          },
        ],
      },
      {
        id: 'ignore_rumor',
        text: '喝完茶便走',
        mechanicsText: '一笑置之',
        outcomes: [{ effects: [{ type: 'attr', delta: { wuXing: 1 } }, { type: 'narrate', text: '你付了茶錢便走。隔壁桌才換了一撥客，傳聞已從橋頭搬到了碼頭。' }] }],
      },
    ],
  },
  {
    id: 'poison_test',
    title: '試毒疑雲',
    requirements: { minAge: 20, sectRequired: true },
    choices: [
      {
        id: 'taste',
        text: '親口試藥',
        mechanicsText: '親自試毒',
        outcomes: [
          { chance: 0.6, effects: [{ type: 'reputation', amount: 10 }, { type: 'attr', delta: { danShi: 3 } }] },
          {
            chance: 0.4,
            label: '事與願違',
            effects: [{ type: 'narrate', text: '藥才沾舌，你就扶着桌子乾嘔。管藥的人趕緊撤碗，接下來幾天你喝粥都得停一停再嚥。' }, { type: 'health', amount: -30 }],
          },
        ],
      },
      {
        id: 'send',
        text: '讓弟子試',
        outcomes: [{ effects: [{ type: 'reputation', amount: -12 }, { type: 'narrate', text: '你把藥碗推到弟子面前。旁邊幾人都看見了，散了之後，輪值煎藥那一欄沒人肯簽。' }] }],
      },
    ],
  },
  {
    id: 'wedding',
    title: '好友婚禮',
    requirements: { minAge: 18 },
    choices: [
      {
        id: 'gift',
        text: '送禮入席',
        mechanicsText: '厚禮出席',
        outcomes: [{ effects: [{ type: 'money', amount: -15 }, { type: 'reputation', amount: 6 }, { type: 'narrate', text: '你把賀禮交到禮簿那桌。主人認出你的名字，親手把你領到空位，先給你添了一杯酒。' }] }],
      },
      {
        id: 'perform',
        text: '到院裡演一套拳',
        mechanicsText: '獻藝助興',
        outcomes: [{ effects: [{ type: 'reputation', amount: 10 }, { type: 'martial', amount: 1 }, { type: 'narrate', text: '你走到院裡打了一套拳，收勢時刻意給追看的孩子留了地方。主人在席上等你，叫人把那份熱菜端了回來。' }] }],
      },
    ],
  },
  {
    id: 'night_assault',
    title: '夜練劍法',
    requirements: { minAge: 14, minMartial: 8 },
    choices: [
      {
        id: 'practice',
        text: '到院裡練劍',
        mechanicsText: '月下苦練',
        outcomes: [{ effects: [{ type: 'martial', amount: 4 }, { type: 'health', amount: -3 }, { type: 'narrate', text: '你把那一式拆開重練，劍尖到最後總算不往旁邊偏。收劍回屋，虎口已磨破了一小塊。' }] }],
      },
    ],
  },
  {
    id: 'caravan_guard',
    title: '護鏢任務',
    requirements: { minAge: 17, minMartial: 12 },
    choices: [
      {
        id: 'guard',
        text: '接鏢跟車',
        mechanicsText: '押鏢千里',
        outcomes: [
          { chance: 0.65, effects: [{ type: 'money', amount: 45 }, { type: 'martial', amount: 3 }] },
          {
            chance: 0.35,
            label: '事與願違',
            effects: [
              { type: 'narrate', text: '轉過岔口有人劫車，你挨了幾記悶棍才把人逼退。貨保住了，鏢主只給了些腳錢，讓你先去上藥。' },
              { type: 'health', amount: -22 },
              { type: 'money', amount: 10 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'lost_in_forest',
    title: '迷失林海',
    requirements: { minAge: 10, maxAge: 30 },
    choices: [
      {
        id: 'calm',
        text: '循水聲找出路',
        mechanicsText: '靜心辨位',
        outcomes: [{ effects: [{ type: 'attr', delta: { wuXing: 2, danShi: 1 } }, { type: 'narrate', text: '你沿水聲慢慢下坡，再也沒遇到那根倒木。到溪邊，沿岸石上有人踩過一道窄路。' }] }],
      },
      {
        id: 'panic',
        text: '闖過灌木找路',
        mechanicsText: '慌亂奔逃',
        outcomes: [{ effects: [{ type: 'health', amount: -12 }, { type: 'narrate', text: '你撥開灌木硬闖了幾步，讓刺條劃破了臉。腳下又是那根倒木，你這才停下來。' }] }],
      },
    ],
  },
  {
    id: 'sect_library',
    title: '藏經閣',
    requirements: { minAge: 16, sectRequired: true },
    choices: [
      {
        id: 'steal_read',
        text: '趁值守下樓偷閱',
        mechanicsText: '偷閱秘笈',
        outcomes: [
          { chance: 0.5, effects: [{ type: 'martial', amount: 7 }, { type: 'attr', delta: { wuXing: 3 } }] },
          {
            chance: 0.5,
            label: '事與願違',
            effects: [
              { type: 'narrate', text: '守閣人提着燈上來，你抄的那半頁還攤在桌上。次日受過戒尺，借簿上也多了一行關於你的記錄。' },
              { type: 'reputation', amount: -15 },
              { type: 'health', amount: -10 },
            ],
          },
        ],
      },
      {
        id: 'proper',
        text: '登記借閱',
        mechanicsText: '正規借閱',
        outcomes: [{ effects: [{ type: 'martial', amount: 4 }, { type: 'narrate', text: '你把要借的卷名寫進簿。值守翻出書，將燈往你這頭挪了一點：「你抄完這頁，我再送回去。」' }] }],
      },
    ],
  },
  {
    id: 'old_age_reflect',
    title: '江湖回首',
    requirements: { minAge: 60 },
    weight: 20,
    choices: [
      {
        id: 'write',
        text: '把遊記寫下去',
        mechanicsText: '撰寫遊記',
        outcomes: [{ effects: [{ type: 'reputation', amount: 15 }, { type: 'narrate', text: '你從一條忘了名字的山路寫起，又補了沿途能借宿的幾處屋檐。有人借讀，你便在卷尾替他畫了一個岔口。' }] }],
      },
      {
        id: 'teach',
        text: '到院裡教孩子',
        mechanicsText: '傳功後輩',
        outcomes: [{ effects: [{ type: 'reputation', amount: 20 }, { type: 'flag', key: 'legacy_teacher', value: true }, { type: 'narrate', text: '你到院裡替孩子們把腳一隻隻擺正。有個練了幾趟總算沒晃，你把他叫過來，讓他去教旁邊那個。' }] }],
      },
    ],
  },
  {
    id: 'fatal_illness',
    title: '惡疾纏身',
    requirements: { minAge: 55 },
    weight: 15,
    choices: [
      {
        id: 'fight',
        text: '買藥再試一次',
        mechanicsText: '求醫問藥',
        outcomes: [
          { chance: 0.5, effects: [{ type: 'money', amount: -60 }, { type: 'health', amount: 20 }] },
          { chance: 0.5, label: '事與願違', effects: [{ type: 'money', amount: -60 }, { type: 'health', amount: -40 }, { type: 'narrate', text: '藥錢照付，喝下去卻還是昏沉。等你能認出床邊的人，家人說已換了好幾回藥渣。' }] },
        ],
      },
      {
        id: 'accept',
        text: '留家歇養',
        mechanicsText: '安然面對',
        outcomes: [{ effects: [{ type: 'attr', delta: { danShi: 3 } }, { type: 'narrate', text: '你請家人把四處替你問藥的人都勸回去，搬了把椅子坐到窗邊。有人送來一碗粥，你叫他也坐下吃點。' }] }],
      },
    ],
  },
  {
    id: 'final_duel',
    title: '生涯之戰',
    requirements: { minAge: 40, minMartial: 50, once: true },
    choices: [
      {
        id: 'all_in',
        combatIntro: '對手移開界石旁的兵器架，空出一塊能轉身的地方。',
        text: '上擂台打最後一場',
        mechanicsText: '全力一戰',
        outcomes: [
          { chance: 0.55, effects: [{ type: 'reputation', amount: 40 }, { type: 'martial', amount: 5 }] },
          { chance: 0.45, label: '事與願違', effects: [{ type: 'health', amount: -60 }, { type: 'reputation', amount: -10 }, { type: 'narrate', text: '你撐到最後一招，膝蓋一軟便伏倒在臺上。旁人拿門板將你抬下去，名牌是管事替你摘的。' }] },
        ],
      },
      {
        id: 'retire',
        text: '當眾洗手收兵',
        mechanicsText: '金盆洗手',
        combat: false,
        outcomes: [{ effects: [{ type: 'flag', key: 'retired', value: true }, { type: 'martial', amount: -5 }, { type: 'narrate', text: '你在堂下洗完手，把刀鞘交給替你收兵器的人。約戰的等了一會兒，自己取下了你的名牌。' }] }],
      },
    ],
  },
  {
    id: 'inheritance',
    title: '家族傳承',
    body: '家人都到了，桌心只擱一份族規。長輩把空着的末行指給你看，問往後由誰收這份原件。',
    requirements: { minAge: 30, minMoney: 100, once: true },
    choices: [
      {
        id: 'pass',
        text: '把族規交給後人',
        mechanicsText: '立族規傳後人',
        outcomes: [{ effects: [{ type: 'flag', key: 'family_legacy', value: true }, { type: 'reputation', amount: 10 }, { type: 'narrate', text: '你在規矩末行填上照管家事的人，叫全家傳着看了一遍。長輩撥了撥印紙：「印蓋下去，原件就由你收好。」' }] }],
      },
    ],
  },
  {
    id: 'random_fortune',
    title: '算命先生',
    requirements: { minAge: 12 },
    weight: 10,
    choices: [
      {
        id: 'pay',
        text: '付錢擲卦',
        mechanicsText: '花錢算命',
        outcomes: [{ effects: [{ type: 'money', amount: -8 }, { type: 'attr', delta: { fuYuan: 2 } }, { type: 'narrate', text: '你付了錢，把銅錢拋在卦紙上。先生沒急着開口，先問你那件事打算哪天去做，再叫你等到路乾了才動身。' }] }],
      },
    ],
  },
  {
    id: 'kidnap_plot',
    title: '綁架陰謀',
    requirements: { minAge: 16, minAttrs: { danShi: 35 } },
    choices: [
      {
        id: 'rescue',
        text: '摸進柴房救人',
        mechanicsText: '營救人質',
        outcomes: [
          { chance: 0.5, effects: [{ type: 'reputation', amount: 18 }, { type: 'health', amount: -18 }] },
          {
            chance: 0.5,
            label: '事與願違',
            effects: [
              { type: 'narrate', text: '你摸進柴房，只見柱邊剩一截繩頭。守衛聽見門響趕來，你挨了幾下打，才從進來的矮牆翻出去。' },
              { type: 'health', amount: -35 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'peaceful_year',
    title: '歲月靜好',
    requirements: { minAge: 1 },
    weight: 25,
    choices: [
      {
        id: 'rest',
        text: '修牆曬醬',
        mechanicsText: '平淡度日',
        outcomes: [{ effects: [{ type: 'health', amount: 5 }, { type: 'attr', delta: { fuYuan: 1 } }, { type: 'narrate', text: '你把鬆掉的幾塊磚補回去，才把醬缸挪到太陽下。晚上點着燈，把話本剩下的半回看完了。' }] }],
      },
    ],
  },
  {
    id: 'accident_fall',
    title: '失足墜崖',
    // 一世一次；壞結果由即死改重傷（2026-10-25 審計，冇老死後可重複即死事件遲早必中）
    requirements: { minAge: 15, once: true },
    weight: 5,
    choices: [
      {
        id: 'lucky',
        text: '抓住藤蔓',
        outcomes: [
          { chance: 0.7, effects: [{ type: 'attr', delta: { fuYuan: 2 } }, { type: 'martial', amount: 2 }] },
          {
            chance: 0.3,
            label: '事與願違',
            effects: [
              { type: 'health', amount: -9999 },
              { type: 'injury', part: 'leg', tier: 'heavy' },
              { type: 'narrate', text: '藤蔓一斷，你跌在半坡一塊亂石上。腿疼得動不了，只得貼着石面喊，直到上頭有人應了一聲。' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'meet_hermit',
    title: '世外高人',
    requirements: { minAge: 25, minAttrs: { fuYuan: 55 }, once: true },
    choices: [
      {
        id: 'kowtow',
        text: '請老人教步法',
        mechanicsText: '拜師求道',
        outcomes: [
          {
            effects: [
              { type: 'martial', amount: 20 },
              { type: 'learnSkill', skillId: 'skill_hermit', name: '逍遙步' },
              { type: 'flag', key: 'hermit_student', value: true },
              { type: 'narrate', text: '老人沿石階走了一回，叫你只看他落腳的位置。「別趕。先把後腳提起來。」你又跟他走了一遭。' },
            ],
          },
        ],
      },
      {
        id: 'miss',
        text: '向老人告辭',
        mechanicsText: '錯過機緣',
        outcomes: [{ effects: [{ type: 'narrate', text: '你站了一會兒，還是向老人辭行。他收起茶碗，指了指回程那條不積泥的路。' }] }],
      },
    ],
  },
  {
    id: 'wugen_encounter',
    title: '無根門說客',
    requirements: { minAge: 16, maxAge: 50, noSect: true, once: true },
    weight: 5,
    choices: [
      {
        id: 'accept',
        text: '收下無根門的地址',
        mechanicsText: '應允奇緣',
        outcomes: [
          {
            effects: [
              { type: 'flag', key: 'wugenInvited', value: true },
              { type: 'narrate', text: '你將地址記熟，灰袍人低聲補了句：「到那巷裡，只敲最末一扇門。」說完便沿牆轉走。' },
            ],
          },
        ],
      },
      {
        id: 'decline',
        text: '謝絕無根門之邀',
        mechanicsText: '婉言謝絕',
        outcomes: [
          {
            effects: [
              { type: 'attr', delta: { danShi: 1 } },
              { type: 'narrate', text: '你把紙條還給那人。灰袍人接過去，順手在手心搓成一小團，沒有再留你。' },
            ],
          },
        ],
      },
    ],
  },
];

export const EVENT_COUNT = EVENT_CATALOG.length;

/** 依標題／id 補 tags，供人生階段權重使用 */
for (const ev of EVENT_CATALOG) {
  if (ev.tags?.length) continue;
  const tags: string[] = [];
  if (/child|birth|family|parent|童年|父母|襁褓|降生|嬉戲/.test(ev.id + ev.title)) tags.push('childhood', 'family');
  if (/love|romance|表白|燈會|情敵|眷屬/.test(ev.id + ev.title)) tags.push('romance');
  if (/duel|assassin|bandit|rival|combat|決鬥|殺手|山賊|宿敵|比武/.test(ev.id + ev.title))
    tags.push('combat', 'martial');
  if (/sect|master|門派|拜|劍譜|內力|藏經|晉升/.test(ev.id + ev.title)) tags.push('martial');
  if (/old|fatal|花甲|惡疾|遲暮|生涯/.test(ev.id + ev.title)) tags.push('old_age');
  if (/die|墜崖|身亡/.test(ev.id + ev.title)) tags.push('death');
  if (tags.length) ev.tags = tags;
}
