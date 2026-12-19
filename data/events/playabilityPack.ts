import type { GameEvent } from '@interfaces/lifeEngine';

/** 可玩性擴充包：職業／門派政治／殘譜／旅途 */
export const PLAYABILITY_EVENTS: GameEvent[] = [
  {
    id: 'play_career_offer',
    title: '行當招手',
    body: '千燈鎮口貼着三張招工紙，鏢局、衙門、醫館各佔一處。牆腳有人兜售舊羅盤，見你停步，低聲問：「要找差事，還是要自己找東西？」',
    tags: ['ordinary', 'career'],
    weight: 9,
    requirements: { minAge: 18, notFlags: ['career_id'] },
    choices: [
      {
        id: 'escort',
        text: '到鏢局報名',
        mechanicsText: '投鏢局',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '鏢頭收了你的名字，遞來鏢旗和預支的工錢。「明日打頭車，認得旗便跟上。」' },
              { type: 'flag', key: 'career_id', value: 'escort' },
              { type: 'money', amount: 10 },
              { type: 'reputation', amount: 1 },
            ],
          },
        ],
      },
      {
        id: 'constable',
        text: '領捕快腰牌',
        mechanicsText: '應捕快',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '捕頭核過你的籍貫，發了腰牌。「碰到人報案，先記住他住哪條巷。」' },
              { type: 'flag', key: 'career_id', value: 'constable' },
              { type: 'reputation', amount: 3 },
              { type: 'nature', delta: { xia: 1 } },
            ],
          },
        ],
      },
      {
        id: 'healer',
        text: '背藥箱行醫',
        mechanicsText: '做遊醫',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '掌櫃給你一口藥箱，又補了些買藥的本錢。箱裡夾着頭一戶病家的門牌。' },
              { type: 'flag', key: 'career_id', value: 'healer' },
              { type: 'money', amount: 6 },
              { type: 'nature', delta: { xia: 1, e: -1 } },
            ],
          },
        ],
      },
      {
        id: 'tomb',
        text: '領短鏟探墓',
        mechanicsText: '去摸金',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '那人把短鏟往你手裡一塞，先給了銀子。唸到要去的墳號，他才抬眼看四周。' },
              { type: 'flag', key: 'career_id', value: 'tomb' },
              { type: 'money', amount: 18 },
              { type: 'nature', delta: { xie: 1, e: 1 } },
              { type: 'reputation', amount: -2 },
            ],
          },
        ],
      },
      {
        id: 'decline',
        text: '謝過幾處招募',
        mechanicsText: '不做行當',
        outcomes: [
          {
            weight: 1,
            effects: [{ type: 'narrate', text: '你把招工紙看完，沒有報名。收紙的夥計搬着梯子過來，替下一張騰出地方。' }],
          },
        ],
      },
    ],
  },
  {
    id: 'play_career_job',
    title: '本業差事',
    body: '鏢頭把貨單攤開。「三車貨得在日落前過嶺。前一趟回來，車棚多了兩個箭孔。」',
    tags: ['ordinary', 'career'],
    weight: 11,
    requirements: { minAge: 18, flags: { career_id: 'escort' } },
    choices: [
      {
        id: 'take',
        text: '接鏢護貨',
        outcomes: [
          {
            weight: 2,
            effects: [
              { type: 'narrate', text: '你護車過嶺，逼退山口的劫匪。貨主挨車查了封條，另外添了賞錢。' },
              { type: 'money', amount: 22 },
              { type: 'martial', amount: 1 },
              { type: 'reputation', amount: 1 },
            ],
          },
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '劫匪撬開一口銀箱。你護住後車，回來清點時才發現腕上也挨了一下。' },
              { type: 'money', amount: -8 },
              { type: 'health', amount: -12 },
            ],
          },
        ],
      },
      {
        id: 'skip',
        text: '把這趟鏢讓給同伴',
        mechanicsText: '推給別人',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你沒接貨單。鏢頭劃去你的名字，旁邊幾個等活的鏢師都看着。' },
              { type: 'reputation', amount: -1 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'play_career_constable',
    title: '衙門差票',
    body: '捕頭拿差票在桌上一拍。「城外又丟了貨。守城卒見人往河灘走，你去看看那排腳印。」',
    tags: ['ordinary', 'career'],
    weight: 11,
    requirements: { minAge: 18, flags: { career_id: 'constable' } },
    choices: [
      {
        id: 'hunt',
        text: '連夜緝捕',
        outcomes: [
          {
            weight: 2,
            effects: [
              { type: 'narrate', text: '你沿着河灘的泥印拿住了盜首。翌日領賞，苦主來縣門前認出了你。' },
              { type: 'money', amount: 14 },
              { type: 'reputation', amount: 3 },
              { type: 'nature', delta: { xia: 1 } },
            ],
          },
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '盜匪把你引進林裡。你擦破了膝，回衙時只帶回一隻空鞋。捕頭看也沒看。' },
              { type: 'reputation', amount: -2 },
              { type: 'health', amount: -6 },
            ],
          },
        ],
      },
      {
        id: 'bribe',
        text: '收錢放人',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你收銀放了盜匪。他走得急，掩在路邊的贓物還在，隔日便有人來問你。' },
              { type: 'money', amount: 30 },
              { type: 'nature', delta: { e: 2, xia: -1 } },
              { type: 'reputation', amount: -3 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'play_career_healer',
    title: '求醫者至',
    body: '門外有人扶牆咳了一陣，帕角見紅。他抬起藥方。「昨日抓到一半。剩下兩味，今日還有嗎？」',
    tags: ['ordinary', 'career'],
    weight: 11,
    requirements: { minAge: 18, flags: { career_id: 'healer' } },
    choices: [
      {
        id: 'heal',
        text: '義診施藥',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你出了藥錢，把缺的兩味補齊。過些時日，那人把洗淨的藥罐送回來，又帶來一位求診的街坊。' },
              { type: 'money', amount: -4 },
              { type: 'reputation', amount: 4 },
              { type: 'nature', delta: { xia: 2 } },
            ],
          },
        ],
      },
      {
        id: 'charge',
        text: '照價收藥錢',
        mechanicsText: '照市收錢',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你照藥價收錢，把兩包藥分開紮好。「這包早上煎，另一包留到晚上。」' },
              { type: 'money', amount: 12 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'play_career_tomb',
    title: '廢塚夜色',
    body: '舊墓的石門半開，門縫擠着斷掉的木楔。羅盤針碰了兩下盒沿，裡頭有碎石落地。',
    tags: ['ordinary', 'career'],
    weight: 10,
    requirements: { minAge: 18, flags: { career_id: 'tomb' } },
    choices: [
      {
        id: 'enter',
        text: '從石門縫進去',
        mechanicsText: '摸進去',
        outcomes: [
          {
            weight: 2,
            effects: [
              { type: 'narrate', text: '你從石座下掏出幾件古物，背後還壓着半卷殘譜。出門後，你才在月下把泥抖乾淨。' },
              { type: 'money', amount: 28 },
              { type: 'flag', key: '_roll_fragment', value: true },
              { type: 'nature', delta: { xie: 1 } },
            ],
          },
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你踩斷墓道底下的一根細繩，石屑迎面砸下。爬出來時，錢袋破了，肩頭也見了血。' },
              { type: 'health', amount: -18 },
              { type: 'money', amount: -5 },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '收起羅盤回去',
        mechanicsText: '今夜不作',
        outcomes: [
          {
            weight: 1,
            effects: [{ type: 'narrate', text: '你收了羅盤，鞋尖把石門外的碎瓦踢回原處。墓裡那道縫還開着。' }],
          },
        ],
      },
    ],
  },
  {
    id: 'play_sect_politics',
    title: '山門風波',
    body: '執事的位置空了。兩名師兄各抄了一份候選名冊，名字都把自己排在頭個。長老把門關上，叫你留下。',
    tags: ['ordinary', 'sect', 'politics'],
    weight: 12,
    requirements: { minAge: 17, flags: { joined_sect: true } },
    choices: [
      {
        id: 'side_elder',
        text: '向長老遞帖表態',
        mechanicsText: '站長老一邊',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你把名帖交給長老。隔日站早課，你的位置挪到了頭排。' },
              { type: 'reputation', amount: 2 },
              { type: 'flag', key: 'sect_politics_elder', value: true },
              { type: 'martial', amount: 1 },
            ],
          },
        ],
      },
      {
        id: 'mediate',
        text: '約兩位師兄當面談',
        mechanicsText: '兩邊勸和',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你請兩人當面拆了各自的名冊，先定誰管庫、誰輪值。到散場，兩人肯共用一份差簿。' },
              { type: 'nature', delta: { xia: 1 } },
              { type: 'reputation', amount: 1 },
            ],
          },
        ],
      },
      {
        id: 'ambush',
        text: '暗裡絆對手一腳',
        mechanicsText: '暗中踢一腳',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你使絆子讓那師兄在會上出了醜。替你跑腿的人送來銀子，說對方已在打聽誰做的。' },
              { type: 'nature', delta: { e: 1, xie: 1 } },
              { type: 'flag', key: 'sect_rival_anger', value: true },
              { type: 'money', amount: 8 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'play_sect_namecard',
    title: '名帖往來',
    body: '外派使者帶着兩份名帖，一份有掌門印，一份還沒署名。師門叫你迎客，他坐下便問：「貴派今冬操練在哪一處？」',
    tags: ['ordinary', 'sect', 'politics'],
    weight: 10,
    requirements: { minAge: 17, flags: { joined_sect: true } },
    choices: [
      {
        id: 'courteous',
        text: '奉茶回帖',
        mechanicsText: '以禮相待',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你回了帖子，另叫人添茶。使者把那份空帖收起來，答應日後先互通腳程。' },
              { type: 'reputation', amount: 2 },
              { type: 'nature', delta: { xia: 1 } },
              { type: 'money', amount: -3 },
            ],
          },
        ],
      },
      {
        id: 'probe',
        text: '問他帶了幾名弟子',
        mechanicsText: '試其深淺',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你從住處問到隨行人數，使者一時說漏了另有幾個人宿在鎮外。你記下客棧的名字。' },
              { type: 'martial', amount: 1 },
              { type: 'flag', key: 'rumor_boost', value: 1 },
            ],
          },
        ],
      },
      {
        id: 'insult',
        text: '原帖退回，送客下山',
        mechanicsText: '冷臉逐客',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你把帖子原封送還。人剛下山，守門弟子便來報，他的同伴還在山口等着。' },
              { type: 'reputation', amount: -2 },
              { type: 'nature', delta: { kuang: 1 } },
              { type: 'world', delta: { danger: 3 } },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'play_fragment_peddler',
    title: '殘譜貨郎',
    body: '舊書攤下墊着半卷焦紙。貨郎見你盯着缺角，抽紙出來說：「三卷能拼全，這一卷你先看紙背的頁碼。」',
    tags: ['ordinary', 'manual'],
    weight: 8,
    requirements: { minAge: 16 },
    choices: [
      {
        id: 'buy',
        text: '花二十四兩買下',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你按所開的價付銀，貨郎拿麻紙包了殘譜，把露在外頭的焦角也一一收好。' },
              { type: 'money', amount: -24 },
              { type: 'flag', key: '_roll_fragment', value: true },
            ],
          },
        ],
      },
      {
        id: 'haggle',
        text: '壓到十二兩買譜',
        mechanicsText: '殺價硬購',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '貨郎收了十二兩，沒把另外兩卷的下落告訴你。你攤開新買的半卷，頁碼倒能接上。' },
              { type: 'money', amount: -12 },
              { type: 'flag', key: '_roll_fragment', value: true },
              { type: 'nature', delta: { xie: 1 } },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '把殘譜還給貨郎',
        mechanicsText: '搖頭離開',
        outcomes: [
          {
            weight: 1,
            effects: [{ type: 'narrate', text: '你把殘紙推回去，只記得缺的那半個頁碼。貨郎拿它墊回攤腳。' }],
          },
        ],
      },
    ],
  },
  {
    id: 'play_region_sword',
    title: '劍塚夜聲',
    body: '劍塚下的風鑽進石縫，鐵器在裡頭響了一聲。劍柄露在外面，旁邊還夾着一片有字的竹簡。',
    tags: ['ordinary', 'travel', 'region'],
    weight: 14,
    requirements: { minAge: 16, flags: { travel_region: '劍塚' } },
    choices: [
      {
        id: 'draw',
        text: '拔出石縫裡的劍',
        mechanicsText: '拔劍一試',
        outcomes: [
          {
            weight: 1,
            effects: [
              { type: 'narrate', text: '你退半步拔劍，才看出劍槽的走勢。鬆開劍柄後，你又拾起石縫旁的殘簡。' },
              { type: 'martial', amount: 2 },
              { type: 'flag', key: '_roll_fragment', value: true },
            ],
          },
        ],
      },
      {
        id: 'leave',
        text: '收手離開劍塚',
        mechanicsText: '不敢驚動',
        outcomes: [
          {
            weight: 1,
            effects: [{ type: 'narrate', text: '你拾起掉在路口的燈，沒碰石縫中的劍。走出幾步，鐵聲又響了一下。' }],
          },
        ],
      },
    ],
  },
];
