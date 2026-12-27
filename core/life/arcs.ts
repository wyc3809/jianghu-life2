import { changeAttribute } from './attributeGrowth';
import type { GameEvent, LifeGameState, WuxiaAttribute } from '@interfaces/lifeEngine';
import { getRng } from '@core/random';
import { rememberNpc, ensureStarterNpcs } from './npcCatalog';
import { pushChronicle } from './chronicle';
import { preferredArcIds } from './lifeVariance';
import { dominantNature } from './nature';
import { QD_ARC_PRIORITY, QD_ARC_UNLOCK, QD_NPC } from '@data/redesign/qiandengBonds';

/** 短弧：5–6 拍人生片段，可絕交／結緣分岔 */
export interface LifeArcState {
  id: string;
  title: string;
  beat: number;
  maxBeats: number;
  npcId: string;
  monthsLeft: number;
  /** severed | bonded | undefined */
  branch?: 'severed' | 'bonded';
}

type ArcBeat = {
  opening: string;
  approach: string;
  result: string;
  memory: string;
  affinity: number;
  location?: string;
};

/** 落幕回報：屬性種類 + 數值 + 顯示字句 */
export type ArcRewardKind = 'martial' | 'health' | 'money' | 'reputation' | WuxiaAttribute;

export type ArcReward = {
  kind: ArcRewardKind;
  amount: number;
  label: string;
};

type ArcDef = {
  id: string;
  title: string;
  npcId: string;
  maxBeats: number;
  canStart: (state: LifeGameState) => boolean;
  beats: ArcBeat[];
  /** 可選絕交／深交嘅拍數，可多於一個 */
  severAtBeats?: number[];
  severMemory?: string;
  bondMemory?: string;
  /** 落幕回報（資料驅動，見 applyArcReward） */
  reward: ArcReward;
  /** 完成旗標名；預設 `arc_done_${id}` */
  doneFlag?: string;
  /** 千燈鎮主線人物：有得開時優先（data/redesign/qiandengBonds.ts） */
  qiandeng?: boolean;
};

function applyArcReward(state: LifeGameState, reward: ArcReward): string {
  const c = state.character;
  switch (reward.kind) {
    case 'martial':
      c.martial += reward.amount;
      break;
    case 'health':
      c.health = Math.min(c.maxHealth, c.health + reward.amount);
      break;
    case 'money':
      c.money += reward.amount;
      break;
    case 'reputation':
      c.reputation += reward.amount;
      break;
    default:
      changeAttribute(c, reward.kind, reward.amount);
  }
  return reward.label;
}

function arcDoneFlag(def: ArcDef): string {
  return def.doneFlag ?? `arc_done_${def.id}`;
}

const ARC_DEFS: ArcDef[] = [
  // ———— 千燈鎮主線人物（2026-12-19）————
  {
    id: 'arc_qd_zhou',
    title: '斷水餘音',
    npcId: QD_NPC.zhou,
    maxBeats: 5,
    severAtBeats: [2],
    severMemory: '不再叫你進院掃地',
    bondMemory: '把你當自家武館的人',
    reward: { kind: 'martial', amount: 3, label: '武學＋3' },
    doneFlag: 'arc_done_qd_zhou',
    qiandeng: true,
    // 周百川北上之前：贈刀之後至第十一幕前
    canStart: (s) => !s.character.flags.arc_done_qd_zhou && Number(s.character.flags.qd_page ?? 0) >= QD_ARC_UNLOCK.zhou && Number(s.character.flags.qd_page ?? 0) < 15,
    beats: [
      {
        opening: '天剛亮，周百川蹲在武館門口剝花生，殼丟了一地。見你經過，他把掃帚往你那邊一推。',
        approach: '接過掃帚掃院子',
        result: '你掃到槐樹底下，他才慢吞吞站起來。「掃地也講腳步。左腳先，別讓塵往人臉上飛。」',
        memory: '替他掃了一回院子',
        affinity: 6,
        location: '周家武館',
      },
      {
        opening: '院裡只剩你一個。周百川端着茶碗出來，看你劈了半天柴，忽然叫停。',
        approach: '問他哪裡劈得不對',
        result: '「力氣全用在手上了。」他接過柴刀，刀背輕輕一壓，木柴自己裂成兩半。「刀是腰送出去的。」',
        memory: '教你用腰送刀',
        affinity: 8,
      },
      {
        opening: '入夜，武館後院亮着一盞燈。周百川把那柄鏽刀橫在膝上，用舊布一寸寸地擦。',
        approach: '坐到他身邊',
        result: '他沒趕你走，只把燈芯撥亮些。「這刀當年斬過一條河的水。說出去沒人信，你聽聽就算。」',
        memory: '陪他擦了一夜舊刀',
        affinity: 10,
      },
      {
        opening: '岳長風帶着幾個弟子在場邊練樁。周百川朝你招手，往場中扔了兩根木棍。',
        approach: '下場陪他走兩招',
        result: '你連攻三下，三下都打在他擋好的地方。他收棍時有點喘，卻笑了。「再過兩年，我就打不過你了。」',
        memory: '在場上陪他走了兩招',
        affinity: 12,
      },
      {
        opening: '周百川把一塊寫着「周」字的木牌掛到牆上，下面空着一個釘子。',
        approach: '問那個空釘子留給誰',
        result: '「留給往後不想走的人。」他拍拍手上的灰。「你要是哪天走了，牌子我替你收着。」',
        memory: '在牆上給你留了一個釘子',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_qd_shen',
    title: '爐邊帳簿',
    npcId: QD_NPC.shen,
    maxBeats: 5,
    severAtBeats: [2],
    severMemory: '把你從帳簿上劃掉了',
    bondMemory: '准你隨時來打鐵',
    reward: { kind: 'money', amount: 40, label: '銀兩＋40' },
    doneFlag: 'arc_done_qd_shen',
    qiandeng: true,
    canStart: (s) => !s.character.flags.arc_done_qd_shen && Number(s.character.flags.qd_page ?? 0) >= QD_ARC_UNLOCK.shen,
    beats: [
      {
        opening: '鐵匠鋪的爐火正旺。沈長庚一手拉風箱，一手翻帳簿，見你進門便把帳簿遞過來。',
        approach: '替他念帳',
        result: '你念到第三頁，他喊停。「周百川三兩七錢，劉屠戶一兩二錢，餘下的都是好人。」他在周百川的名字上又畫了一圈。',
        memory: '替他念過一回帳',
        affinity: 6,
        location: '沈記鐵匠鋪',
      },
      {
        opening: '沈長庚把一塊燒紅的鐵夾上砧，讓你掄錘。第一錘就砸歪了。',
        approach: '穩住再掄',
        result: '你砸到第十錘，鐵才有個刀胚的樣子。他把刀胚丟進水裡，嘶的一聲。「手上有繭了，以後別說自己沒幹過活。」',
        memory: '陪你打出第一塊刀胚',
        affinity: 8,
      },
      {
        opening: '一個外地客人嫌刀貴，拍着櫃台要沈長庚減價。沈長庚不吭聲，只看了你一眼。',
        approach: '替他把刀的好處說清',
        result: '你把刀刃對着光，指出回火的紋路。客人掏了全數銀子。沈長庚等人走遠，才把一角碎銀推給你。「嘴比錘子好用。」',
        memory: '幫他守住了一把刀的價錢',
        affinity: 10,
      },
      {
        opening: '入夜收爐，沈長庚從爐灰裡扒出一塊黑鐵，說是十幾年前從周百川那柄刀上崩下來的。',
        approach: '問他為甚麼留着',
        result: '「替人修刀，碎片不能丟。哪天刀的主人回來，得讓他知道刀受過多少苦。」他把黑鐵用油紙包好，放回原處。',
        memory: '讓你看過那塊崩下的刀鐵',
        affinity: 12,
      },
      {
        opening: '沈長庚翻開帳簿最後一頁，那裡寫着你的名字，後面一個數也沒有。',
        approach: '問他這筆帳怎麼算',
        result: '「不算。」他把帳簿合上，擱到樑上。「鎮上總得有一個人，我不跟他記帳。」',
        memory: '帳簿上你那一欄永遠空着',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_qd_su',
    title: '百草堂夜診',
    npcId: QD_NPC.su,
    maxBeats: 5,
    severAtBeats: [2],
    severMemory: '只當你是尋常病人',
    bondMemory: '把百草堂後門的鑰匙給你',
    reward: { kind: 'health', amount: 30, label: '氣血回復' },
    doneFlag: 'arc_done_qd_su',
    qiandeng: true,
    canStart: (s) => !s.character.flags.arc_done_qd_su && Number(s.character.flags.qd_page ?? 0) >= QD_ARC_UNLOCK.su,
    beats: [
      {
        opening: '百草堂的藥櫃有一百零八格。蘇問春站在梯上，叫你把第三排左數第七格的藥遞上去。',
        approach: '替她遞藥',
        result: '你遞錯了兩回。第三回對了，她才把藥倒進秤盤。「當歸和獨活長得像，用起來差得遠。記住氣味。」',
        memory: '替她遞過一回藥',
        affinity: 6,
        location: '百草堂',
      },
      {
        opening: '半夜有人拍門。一個漁家孩子發高燒，母親抱着他跪在門口。蘇問春披着外衣，叫你去燒水。',
        approach: '燒水守火',
        result: '你守着爐子到天亮。孩子的燒退了，母親留下一串小魚。蘇問春把魚分你一半。「熬夜的人，先吃。」',
        memory: '陪她守過一夜病人',
        affinity: 8,
      },
      {
        opening: '蘇問春翻出一張舊方子，紙邊燒焦了一角。她說這是她師父臨終留下的，缺了最後一味藥。',
        approach: '陪她一味一味試',
        result: '你們試到第五味，她在紙上補了兩個字，又劃掉。「師父寫方子，從不寫自己用不起的藥。」她把方子收進抽屜。',
        memory: '陪她試過師父的舊方',
        affinity: 10,
      },
      {
        opening: '周百川又來討回元丹下酒。蘇問春板着臉，把藥瓶塞到你手裡，叫你看着他吃。',
        approach: '盯着周百川吃藥',
        result: '周百川吃一顆，嘆一口氣。蘇問春在櫃台後偷偷笑了。「鎮上的人，只有你管得住他。」',
        memory: '替她管住了周百川',
        affinity: 12,
      },
      {
        opening: '蘇問春把一把舊銅鑰匙放在桌上，說是百草堂後門的。',
        approach: '收下鑰匙',
        result: '「哪天你在外頭受了傷，別等天亮，從後門進來。」她頓了頓。「藥錢照算，一文也不能少。」',
        memory: '把後門鑰匙交給你',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_qd_han',
    title: '缺指信差',
    npcId: QD_NPC.han,
    maxBeats: 5,
    severAtBeats: [2],
    severMemory: '不再替你捎信',
    bondMemory: '認你做雁門的自己人',
    reward: { kind: 'danShi', amount: 1, label: '膽識＋1' },
    doneFlag: 'arc_done_qd_han',
    qiandeng: true,
    // 第一章讀完：韓七每隔幾月南下替周百川送信
    canStart: (s) => !s.character.flags.arc_done_qd_han && Boolean(s.character.flags.qd_ending),
    beats: [
      {
        opening: '渡口又泊了那條小船。韓七赤着腳坐在船頭，朝你揚了揚手裡的信。「周百川寫的。字醜，你將就着看。」',
        approach: '接過信',
        result: '信上只有三行：雁門雪大，霍長風還在，叫你院子記得掃。韓七看你讀完，才伸手要回信紙。「他說讀完要燒掉。」',
        memory: '替周百川捎來第一封信',
        affinity: 6,
        location: '千燈渡口',
      },
      {
        opening: '韓七在茶樓請你喝酒，喝到第三碗，把缺了一指的右手攤在桌上。',
        approach: '問他手指怎麼沒的',
        result: '「雁門關外，替霍大哥擋了一刀。」他把手收回去。「那刀是周百川砍的。他不知道，你也別告訴他。」',
        memory: '把缺指的來歷告訴你',
        affinity: 8,
      },
      {
        opening: '韓七要北上，船錢卻不夠。他蹲在渡口數銅板，數了兩遍都差一點。',
        approach: '替他補上船錢',
        result: '他沒道謝，只把一枚雁形銅扣塞給你。「到了雁門，拿這個找人，沒人敢攔你。」',
        memory: '替他補過一回船錢',
        affinity: 10,
      },
      {
        opening: '這回韓七帶來的不是信，是一小包雁門的土。他說是霍長風叫他帶的。',
        approach: '問霍長風的近況',
        result: '「能下床了，天天坐在關口看南邊。」韓七把土包交給你。「他說千燈鎮的人收了他的難民，這包土算是謝禮。」',
        memory: '帶來霍長風的謝禮',
        affinity: 12,
      },
      {
        opening: '天還沒亮，韓七在渡口等你，船上多放了一雙新草鞋。',
        approach: '到渡口送他',
        result: '「下回不是我來送信了。」他把草鞋往你懷裡一塞。「雁門關外見。」小船轉過山腳，你才發覺草鞋裡夾着一張路線圖。',
        memory: '在渡口約你雁門關外見',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_lu_ink',
    title: '硯生授字',
    npcId: 'npc_lu_yansheng',
    maxBeats: 5,
    severAtBeats: [2],
    severMemory: '與你絕了紙緣',
    bondMemory: '認你為忘年筆友',
    reward: { kind: 'wuXing', amount: 1, label: '悟性＋1' },
    doneFlag: 'arc_done_lu',
    canStart: (s) => !s.character.flags.arc_done_lu,
    beats: [
      {
        opening: "茶棚的人換過兩輪座，陸硯生還在一張舊紙上描同一個字。對面空着一把椅。",
        approach: "坐下跟他寫字",
        result: "硯生把紙翻到背面。「先寫你的姓。字熟，手才知道在哪兒使勁。」",
        memory: '與你對坐寫字',
        affinity: 8,
        location: '千燈鎮',
      },
      {
        opening: "夜雨從棚沿滴進來。硯生用指尖壓住你那張紙，停在末一個字的轉角。",
        approach: "請他改那一筆",
        result: "他只添了一點墨，讓墨自己洇開。「這裡空着，你的字才站得住。」",
        memory: '雨夜改你敗筆',
        affinity: 10,
      },
      {
        opening: "硯生替你倒了第二碗茶，隨口問你是哪裡人。",
        approach: "說說自己的來處",
        result: "你只提了個地名。硯生把硯臺推過來，接着磨墨，沒再問下一句。",
        memory: '不問來處',
        affinity: 8,
      },
      {
        opening: "硯生推來一本薄冊，封口的線剛縫好。",
        approach: "接過薄冊",
        result: "他塞了張空箋在冊尾。「等你寫滿了，單把這張寄給我。」",
        memory: '贈你薄冊',
        affinity: 12,
      },
      {
        opening: "硯生在鎮口等你。天還沒亮，他把昨晚夾在冊尾的空箋又抽了出來。",
        approach: "到鎮口跟他道別",
        result: "他在箋背寫下收信的茶棚，才把紙摺回冊裡。「出門在外，字別寫太小。」",
        memory: '鎮口揮手',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_shen_heal',
    title: '暮晴診脈',
    npcId: 'npc_shen_muqing',
    maxBeats: 5,
    severAtBeats: [2],
    severMemory: '與你生分了',
    bondMemory: '允你有難來醫館',
    reward: { kind: 'health', amount: 12, label: '氣血略復' },
    doneFlag: 'arc_done_shen',
    canStart: (s) => !s.character.flags.arc_done_shen,
    beats: [
      {
        opening: "沈暮晴正替人纏手腕。一卷乾布滾到你腳邊，她抬眼示意你撿起來。",
        approach: "幫暮晴遞布",
        result: "你把布頭拉直。她繫好結才道：「替他撐一撐手，別讓他自己用力。」",
        memory: '見你停步觀診',
        affinity: 6,
        location: '千燈鎮醫館',
      },
      {
        opening: "桌上排着三包藥，最後一包的門牌在鎮外。暮晴提了藥箱，正愁騰不出手。",
        approach: "替暮晴送藥",
        result: "你跟她送完三戶。她把一包金瘡藥夾進你的腰帶。「下次見血，先壓住。」",
        memory: '與你同行送藥',
        affinity: 12,
      },
      {
        opening: "雨打得門板響，有人攙着傷者撞進醫館。暮晴已搶到床邊，叫你過來搭手。",
        approach: "幫她按住傷口",
        result: "你替她壓到血止才鬆手。暮晴一邊數藥布，一邊低低說了聲謝。",
        memory: '雨夜同診',
        affinity: 10,
      },
      {
        opening: "暮晴看見你抬手時避着舊傷，從藥案後拉出一張凳。",
        approach: "請暮晴看看舊傷",
        result: "她沿傷處按了兩下。「下回逞強前，想想這一按要疼到幾時。醫館晚點才關門。」",
        memory: '囑你勿逞強',
        affinity: 14,
      },
      {
        opening: "你要離開醫館，暮晴取下檐下那盞快燒乾的小燈。",
        approach: "到門前與她道別",
        result: "她添好油，把燈掛到最高處。「夜裡回來，過橋就能看見。門栓我留半扇。」",
        memory: '檐下掛燈',
        affinity: 16,
      },
    ],
  },
  {
    id: 'arc_yue_spar',
    title: '長風試拳',
    npcId: 'npc_yue_changfeng',
    maxBeats: 6,
    severAtBeats: [3],
    severMemory: '嫌你心浮',
    bondMemory: '收你半個徒弟',
    reward: { kind: 'martial', amount: 1, label: '武學＋1' },
    doneFlag: 'arc_done_yue',
    canStart: (s) => s.character.martial >= 10 && !s.character.flags.arc_done_yue,
    beats: [
      {
        opening: "周家武館的教頭岳長風把練棍橫在臂上，看你在門前停步。",
        approach: "下場給教頭試招",
        result: "他把棍擲給你。「站穩再接。人還沒站住，兵器急甚麼？」",
        memory: '以木棍試你拳腳',
        affinity: 5,
        location: '周家武館',
      },
      {
        opening: "長風轉到你側後方，等你又打出昨日那一式。",
        approach: "請教頭看出拳",
        result: "他按下你的肩頭。「鬆開。後腳一蹬，你再試拳頭能走多遠。」",
        memory: '點破你肩緊',
        affinity: 10,
      },
      {
        opening: "武館傳來三聲鑼。長風替你留了個場上的位置，這回親自站在對面。",
        approach: "上場跟教頭比試",
        result: "長風收拳時讓你半招。等你站定，他才說：「知道哪裡慢了，下回就別等我讓。」",
        memory: '館中讓你半招',
        affinity: 12,
      },
      {
        opening: "上回長風讓你半招。今日他在地上畫了兩道線，叫你把馬步站在線內。",
        approach: "照線站馬步",
        result: "你站到腿顫。長風抬腳擦掉一條線。「腳底先穩。華山臺上沒人替你畫線。」",
        memory: '罰你馬步',
        affinity: 9,
      },
      {
        opening: "長風的桌上壓着兩張帖子，其中一張邊角寫了你的名字。",
        approach: "問他華山的帖子",
        result: "他把那張帖子抽給你。「幾時開臺都寫在上頭。記得來，看別人怎樣出腳。」",
        memory: '囑你上華山見世面',
        affinity: 15,
      },
      {
        opening: "出門時，長風還在武館那隻破砂袋旁等你。",
        approach: "向教頭辭行",
        result: "他拍了拍袋口。「打輸了就回來。這口袋補過三遍，還打得。」",
        memory: '囑你輸了練砂袋',
        affinity: 16,
      },
    ],
  },
  {
    id: 'arc_xiao_case',
    title: '鐵樑斷案',
    npcId: 'npc_xiao_tieliang',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你礙手礙腳',
    bondMemory: '認你做半個徒弟捕快',
    reward: { kind: 'reputation', amount: 8, label: '名望＋8' },
    canStart: (s) => s.character.reputation >= 20 && !s.character.flags.arc_done_arc_xiao_case,
    beats: [
      {
        opening: "捕快蕭鐵樑在你面前坐下，從布裡倒出半塊舊腰牌。",
        approach: "看看舊案腰牌",
        result: "「三年前那樁滅門案，起出來的物件就剩這個。」他把斷口朝燈轉過來。",
        memory: '甩腰牌問案',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "蕭鐵樑捎來鑰匙，說舊案的宅子今日可以進去。",
        approach: "跟蕭鐵樑重查焦宅",
        result: "他用刀背撥開焦土，底下只有一層乾灰。「火從外頭起，屋門又是上了閂的。」",
        memory: '陪查焦土現場',
        affinity: 9,
      },
      {
        opening: "焦宅量過一遍，蕭鐵樑從縣衙借出當日口供。",
        approach: "陪他對照口供",
        result: "他把手指停在一個名字上。「當時說他離了鎮。我上午還看見他買酒。」",
        memory: '翻出舊口供',
        affinity: 10,
      },
      {
        opening: "蕭鐵樑窗紙多了一個洞，地上那枝箭纏着字條。",
        approach: "拆下箭上的字條",
        result: "字條只寫「別查了」。蕭鐵樑折了箭桿，收起箭頭。「縣裡弓鋪少，總有人認得。」",
        memory: '陪他撅斷警告箭',
        affinity: 12,
      },
      {
        opening: "押走真兇後，蕭鐵樑提着一隻布囊來找你。",
        approach: "去看舊案收尾",
        result: "他把新找着的半塊腰牌扣上舊的，斷口正合。「卷宗裡，我把你的名字也寫上了。」",
        memory: '破案分腰牌',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_li_escort',
    title: '天生問鏢',
    npcId: 'npc_li_tiansheng',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你太急躁',
    bondMemory: '認你做出師鏢師',
    reward: { kind: 'martial', amount: 2, label: '武學＋2' },
    canStart: (s) => s.character.martial >= 20 && !s.character.flags.arc_done_arc_li_escort,
    beats: [
      {
        opening: "黎天生把一截斷刀擱在桌上，刀背積着一層黑垢。",
        approach: "問他斷刀的來歷",
        result: "「那趟鏢在西口讓人劫了。清點時少了個人，只拾回這截刀。」",
        memory: '拍斷刀問路',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "黎天生備了兩匹馬，斷刀用舊布裹在鞍邊。",
        approach: "陪他重走鏢路",
        result: "他下馬在崖邊量了幾步。「兄弟就是在這裡跌下去的。車一多，這地方連轉身都難。」",
        memory: '同行舊鏢路',
        affinity: 9,
      },
      {
        opening: "黎天生拿木刀磕了磕車轅，叫你站在車和他中間。",
        approach: "跟他學護鏢的擋法",
        result: "你連退兩次，他都讓你守住車轅。「擋到車走了就算贏。先追出去，鏢就丟了。」",
        memory: '授你護身刀法',
        affinity: 10,
      },
      {
        opening: "鎮上落下一張新鏢旗，有人借黎天生的名字在西口攔車。",
        approach: "與他核對冒名的鏢旗",
        result: "黎天生摸到旗上多縫的一道紅線，叫你認清楚。「這趟我自己去問。」",
        memory: '陪他拆穿冒名者',
        affinity: 12,
      },
      {
        opening: "西口的舊帳終於了結。黎天生帶來一個窄布包，裡頭還有皮革味。",
        approach: "聽他說舊案如何了結",
        result: "他打開布包，將鬆動的刀柄按回新鞘。「鞘配好了。刀你帶走，我不再押這一條路。」",
        memory: '贈你斷刀柄',
        affinity: 15,
      },
    ],
  },
  {
    id: 'arc_liu_embroidery',
    title: '靜姝繡緣',
    npcId: 'npc_liu_jingshu',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '不再讓你進繡莊',
    bondMemory: '認你做能聽懂她手勢的人',
    reward: { kind: 'danShi', amount: 3, label: '膽識＋3' },
    canStart: (s) => dominantNature(s.character) === 'xia' && !s.character.flags.arc_done_arc_liu_embroidery,
    beats: [
      {
        opening: "繡架上的帕子只繡了一半。柳靜姝見你進來，揭開遮帕，手指停在繡出的火光上。",
        approach: "看看她要你留意哪裡",
        result: "她先比出自家門樓，再點火地裡那一角。你這才看出她繡的是滅門那夜。",
        memory: '見她繡火光帕',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "柳靜姝把那角往燈下挪，從繡架邊拾起一根比髮絲更細的線。",
        approach: "辨認帕角的令牌",
        result: "她補上兩道金線，繡成一枚令牌的缺口，還指着缺口點了好幾次。",
        memory: '認出令牌繡樣',
        affinity: 9,
      },
      {
        opening: "柳靜姝把帕子裹好，指了指鎮口教人編草鞋的老人。",
        approach: "拿帕子去問老人",
        result: "老人翻了一眼就認出令牌，說是個早已散了的鏢局。他還畫下鏢局舊門上的三個字。",
        memory: '陪她查令牌來歷',
        affinity: 10,
      },
      {
        opening: "回到繡莊，柳靜姝讓你等一等，手上那針遲遲沒有落下。",
        approach: "等她自己說完",
        result: "她鬆開針，生澀地叫了你的名字。這回她沒有用手勢再說一次。",
        memory: '聽她喚你名字',
        affinity: 13,
      },
      {
        opening: "繡莊開門那天，架上換了新繡布。柳靜姝從抽屜裡取出那方早先的帕子。",
        approach: "看看她繡完的帕子",
        result: "她把帕子送給你，手指在最後那幾針上停了一瞬，然後比了個謝字。",
        memory: '收她繡成的帕子',
        affinity: 15,
      },
    ],
  },
  {
    id: 'arc_shangguan_gamble',
    title: '上九賭局',
    npcId: 'npc_shangguan_jiu',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你多管閒事',
    bondMemory: '認你做賭桌上唯一信得過的人',
    reward: { kind: 'money', amount: 40, label: '銀兩＋40' },
    canStart: (s) => dominantNature(s.character) === 'e' && !s.character.flags.arc_done_arc_shangguan_gamble,
    beats: [
      {
        opening: "上官九用獨眼瞄了你一下，把骰盅推過半張桌。「這把我押自己的命。你坐不坐？」",
        approach: "坐下看這副骰子",
        result: "你才伸手，他就扣住了盅。「先說好了。肯陪我賭，就得看着我掀。」",
        memory: '應他一賭',
        affinity: 5,
        location: '千燈鎮',
      },
      {
        opening: "上官九裝骰子時，你聽見骰子碰了兩回盅沿。桌上的銀子已擺齊。",
        approach: "盯着他的手搖骰",
        result: "你盯着也沒看清他的老千。上官九笑着捲走銀子，數到一半又推回給你。",
        memory: '見他出千又還銀',
        affinity: 8,
      },
      {
        opening: "酒喝到第二輪，上官九把空凳踢到自己身邊，過了一陣才肯開口。",
        approach: "聽他說賭坊舊事",
        result: "「以前他就坐這張。」上官九說到某夜賭坊關門的時刻，手裡的酒一滴也沒再喝。",
        memory: '聽他提舊夥計',
        affinity: 10,
      },
      {
        opening: "有人來追舊債，把賬單按在骰盅上，袖下亮出一寸刀。",
        approach: "隔開上官九和債主",
        result: "你替上官九擋過刀口。他罵你管得太寬，去撿骰子時卻連拿了兩次。",
        memory: '替他擋一刀',
        affinity: 12,
      },
      {
        opening: "上官九空手進門，袖口叮叮碰了兩下。",
        approach: "等他把袖中物拿出",
        result: "他交出一副做過記號的骰子。「記住手感。哪天在別人桌上摸到一樣的，早點走。」",
        memory: '得他贈記號骰子',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_pang_frontier',
    title: '鐵衣歸邊',
    npcId: 'npc_pang_tieyi',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你礙他報仇',
    bondMemory: '認你做能託付後事的人',
    reward: { kind: 'martial', amount: 2, label: '武學＋2' },
    canStart: (s) => !s.character.flags.arc_done_arc_pang_frontier,
    beats: [
      {
        opening: "龐鐵衣坐在城門口曬甲片，把一片寫着舊營號的翻給你看。",
        approach: "問那支舊部的下落",
        result: "「一營沒剩幾個。出發前卻有一份調令，我至今想知道是誰簽的。」",
        memory: '聽他提通敵疑雲',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "龐鐵衣把舊營的路標一個個畫在泥上，最後留了一處空白。",
        approach: "聽他講那道調令",
        result: "他用指尖點在沒畫完的位置。「命令從正營來。我們便在這裡改道，一隊也沒回來。」",
        memory: '聽他述覆沒經過',
        affinity: 9,
      },
      {
        opening: "有人送來當年的調兵文書。龐鐵衣對着燈，看了很久也沒去碰紙上的墨。",
        approach: "與他核對調兵文書",
        result: "你翻到簽名處，紙背起了一層毛，原本的名字被擦過。龐鐵衣用乾布把紙收起。",
        memory: '陪他查調兵文書',
        affinity: 11,
      },
      {
        opening: "龐鐵衣從鏢局回來，停在門外，把手上的舊甲片攥得發響。",
        approach: "問鏢局查到誰",
        result: "他說簽令的人如今在裡頭當差，連名字都換了。你見他把甲片重新別回腰上。",
        memory: '陪他尋當年主謀',
        affinity: 12,
      },
      {
        opening: "調令的來歷已查清。龐鐵衣把舊甲扣好，朝城外走去。",
        approach: "陪他向邊塞致祭",
        result: "他迎着邊塞方向拜了三拜。起身後，把那一片甲留在路石上。",
        memory: '陪他祭拜舊部',
        affinity: 15,
      },
    ],
  },
  {
    id: 'arc_tan_story',
    title: '笑生說江',
    npcId: 'npc_tan_xiaosheng',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌他把你說得太假',
    bondMemory: '認他是江湖上第一個真故事',
    reward: { kind: 'reputation', amount: 10, label: '名望＋10' },
    canStart: (s) => s.character.reputation >= 15 && !s.character.flags.arc_done_arc_tan_story,
    beats: [
      {
        opening: "談笑生把醒木拍了兩下，叫住剛進茶棚的你。「今日的後起之秀到了。給這人搬張凳。」",
        approach: "聽他怎麼說到你",
        result: "座下先有人笑，談笑生等笑聲停盡才開講。才講一句，你就聽出他把巷名說錯了。",
        memory: '被他編入說書',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "散場後，談笑生捧着一卷沒抄完的書帖來找你。",
        approach: "跟他對一對那場仗",
        result: "「名字先不論。那人到底左腳先進，還是右腳先進？」他換了支筆，將你說的記下。",
        memory: '被他追問細節',
        affinity: 8,
      },
      {
        opening: "茶棚重新開講，談笑生將改過的書帖縛在桌腳下。",
        approach: "聽一回新書",
        result: "這回他把巷名說準了。外鎮客聽完還沒走，特意回頭問你一句姓甚麼。",
        memory: '聽他把你說出名',
        affinity: 11,
      },
      {
        opening: "一位客人將銀子排到醒木前，低聲教談笑生把你換成壞人。",
        approach: "看他如何答那客人",
        result: "談笑生拿醒木把銀子一錠錠推回。「要我改個錯字可以。這回這段書照舊講。」",
        memory: '見他拒賄不昧良心',
        affinity: 13,
      },
      {
        opening: "談笑生把原本的書帖封好，醒木卻還沒收走。",
        approach: "當面謝他這一段書",
        result: "他從封紙裡空出一行。「往後再打出甚麼事，先到茶棚說一聲。我給你留位。」",
        memory: '應他往後說新故事',
        affinity: 15,
      },
    ],
  },
  {
    id: 'arc_zhan_rival',
    title: '驚鴻論劍',
    npcId: 'npc_zhan_jinghong',
    maxBeats: 6,
    severAtBeats: [2, 4],
    severMemory: '嫌你不夠痛快',
    bondMemory: '認你做劍下唯一對手',
    reward: { kind: 'martial', amount: 2, label: '武學＋2' },
    canStart: (s) => s.character.martial >= 25 && !s.character.flags.arc_done_arc_zhan_rival,
    beats: [
      {
        opening: "展驚鴻將劍尖點在地上，白袖往後一拂。「有人提過你。肯動手給我看一招麼？」",
        approach: "拔劍同她過招",
        result: "你進到她身前，她移劍讓出半步，又把空處封了。兩人收劍時，誰也沒有再進。",
        memory: '應她比武之邀',
        affinity: 6,
        location: '周家武館',
      },
      {
        opening: "展驚鴻把第一次沒分高下的那片空地掃乾淨，插了半截枯枝當界。",
        approach: "照新界再試一招",
        result: "你們打到枯枝折斷，仍分不出先後。她收劍後只說：「這一腳，比上回快。」",
        memory: '與她首戰平手',
        affinity: 9,
      },
      {
        opening: "展驚鴻在土上劃了一條劍線，線到半途就斷了。",
        approach: "請她指出劍路斷處",
        result: "她拿劍尖點了你的手腕。「一翻腕，肋下就空了。下次沒人替你喊停。」",
        memory: '受她指點破綻',
        affinity: 10,
      },
      {
        opening: "快馬傳來她要尋仇的風聲。展驚鴻的帖子送到，上頭只寫了比劍時辰。",
        approach: "看她約在哪裡論劍",
        result: "你循帖子找到她。她正在試磨好的劍刃，見你還帶着傳聞，笑了一聲。",
        memory: '澄清論劍非尋仇',
        affinity: 11,
      },
      {
        opening: "劍線上的空當你已練熟。展驚鴻把昨日折掉的枯枝重新插了起來。",
        approach: "赴她最後一次比劍",
        result: "你多進半步，她再沒留出劍路。「半招。這局算你的。」說完先收了劍。",
        memory: '再戰險勝半招',
        affinity: 13,
      },
      {
        opening: "展驚鴻把馬牽到路口，劍穗已解了一股。",
        approach: "送她到路口",
        result: "她把那股劍穗繫在你的劍柄上。「別剪短。下次出劍，我一眼就認得。」",
        memory: '得她留贈劍穗',
        affinity: 16,
      },
    ],
  },
  {
    id: 'arc_zhuo_sect',
    title: '凌雲山門',
    npcId: 'npc_zhuo_lingyun',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你不識抬舉',
    bondMemory: '認你做華山臺上的對手兼朋友',
    reward: { kind: 'reputation', amount: 12, label: '名望＋12' },
    canStart: (s) => s.character.reputation >= 30 && !s.character.flags.arc_done_arc_zhuo_sect,
    beats: [
      {
        opening: "酒樓有人提起你。另一桌的卓凌雲穿着華山勁裝，聽完才起身過來。",
        approach: "請卓凌雲同桌",
        result: "他報了姓名，自己側坐半席，先問你師承，再替你續酒。",
        memory: '被名門弟子搭話',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "卓凌雲另訂了一桌酒，對席的人還未來，只留了兩隻空杯。",
        approach: "同他喝酒答話",
        result: "他問的都是你在哪裡學拳，你答的都是哪道菜合口。喝完一壺，誰也沒有追問。",
        memory: '與他對飲探底',
        affinity: 8,
      },
      {
        opening: "卓凌雲把杯口壓住一封華山來的消息，免得旁桌看見。",
        approach: "問他論劍的時日",
        result: "他將消息攤開，只指了開臺那一行。「到時我也在。這句話先說好。」",
        memory: '聽他提華山論劍',
        affinity: 10,
      },
      {
        opening: "席間有華山弟子用出身擠兌你。卓凌雲把空杯往桌面一放。",
        approach: "聽他當面回話",
        result: "「你去跟這位過兩招，再回來說門第。」卓凌雲說完，又讓人添一張凳。",
        memory: '見他為你辯白',
        affinity: 12,
      },
      {
        opening: "分別前，卓凌雲從那身勁裝裡抽出一張蓋了掌印的帖子。",
        approach: "收下他的引薦帖",
        result: "他將帖子遞過來。「上華山報我的名。臺上輪到你時，便當不認得我。」",
        memory: '得他引薦帖',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_tie_ring',
    title: '無敵擂臺',
    npcId: 'npc_tie_wudi',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你太假仁假義',
    bondMemory: '認你做擂臺上的招牌',
    reward: { kind: 'danShi', amount: 4, label: '膽識＋4' },
    canStart: (s) => s.character.attributes.danShi >= 60 && !s.character.flags.arc_done_arc_tie_ring,
    beats: [
      {
        opening: "鐵無敵敲響開臺鑼，目光掃過一排候場的人，敲到你面前便停了。",
        approach: "到鑼下問擂臺規矩",
        result: "「站在紅線裡才算開打。」他掀起臺沿的布，叫你順手摸清臺階在哪。",
        memory: '被他相中上臺',
        affinity: 5,
        location: '千燈鎮',
      },
      {
        opening: "臺下剛走了一個跛着腳的敗者。鐵無敵下來，先撿掉階前鬆動的木釘。",
        approach: "聽他講臺上的分寸",
        result: "「對方退到線邊，手就收住。」鐵無敵指了指門外等人的家屬。「還有家得回。」",
        memory: '受他提點臺規',
        affinity: 8,
      },
      {
        opening: "有莊家往鐵無敵掌心塞了一塊銀，說讓你輸半招就行。",
        approach: "等他回絕莊家",
        result: "鐵無敵當着你的面把銀子丟回去。「擂臺若靠算盤分勝負，這面鑼拆了便是。」",
        memory: '見他拒絕放水',
        affinity: 10,
      },
      {
        opening: "名次還沒寫上公牌。鐵無敵叫住你，留出了最後一場的臺子。",
        approach: "上臺打一場",
        result: "你把對手逼出紅線。鐵無敵還沒等記名人落筆，就先扯起嗓子喝彩。",
        memory: '得他親自喝彩',
        affinity: 12,
      },
      {
        opening: "鐵無敵把擂臺邊那支令旗拔下來，在手裡抖去一層灰。",
        approach: "去接他手上令旗",
        result: "「這旗往門邊一放，場子就撥給你。」他掃了眼臺板。「打壞了一起來釘。」",
        memory: '得他贈令旗',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_tong_troupe',
    title: '三通百戲',
    npcId: 'npc_tong_santong',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你不肯陪他賣藝',
    bondMemory: '認你做班子的義兄弟',
    reward: { kind: 'meiLi', amount: 4, label: '魅力＋4' },
    canStart: (s) => s.character.attributes.meiLi >= 40 && !s.character.flags.arc_done_arc_tong_troupe,
    beats: [
      {
        opening: "童三通正替把戲班綁繩，見你踩石樁還站得穩，拍了拍身邊空出的一根。",
        approach: "上樁給班主瞧瞧",
        result: "你踩上去沒搖晃。童三通把繩頭交來。「明日隨我出一場，先掙頓飯。」",
        memory: '被他邀入班子',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "人群圍了半圈，童三通把演出用的長竿靠到你手邊。",
        approach: "跟把戲班走一場",
        result: "你把長竿翻過肩，臺下有人叫好。下了樁，童三通從髮邊摘走一枚觀眾扔來的銅子。",
        memory: '陪他登台獻藝',
        affinity: 8,
      },
      {
        opening: "晚風把空鑼吹響了一下。童三通對着沒幾枚錢的盤子，算了兩遍。",
        approach: "陪童三通收攤",
        result: "他把銅子分給班裡的孩子。「今兒摔了兩個。人家沒停腳，連摔成怎樣也沒看清。」",
        memory: '聽他訴賣藝苦處',
        affinity: 9,
      },
      {
        opening: "幾個地痞踢翻了臺前的凳子。童三通忙着把班裡孩子往後趕。",
        approach: "擋住來砸場的人",
        result: "你守在凳前，把地痞往外逼。等人散盡，童三通回頭數了遍孩子，這才向你行禮。",
        memory: '護他班子退地痞',
        affinity: 12,
      },
      {
        opening: "童三通在臺布下面翻了許久，取出一副班裡最老的銅鈴。",
        approach: "收下班裡的銅鈴",
        result: "他搖了兩聲，讓你分辨長短。「別處有同行聽了，就知道你跟過我的班。」",
        memory: '得他贈鎮班銅鈴',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_liaochen_monk',
    title: '了塵一帚',
    npcId: 'npc_liaochen',
    maxBeats: 6,
    severAtBeats: [2, 4],
    severMemory: '嫌你塵緣未了',
    bondMemory: '認你有幾分悟性',
    reward: { kind: 'wuXing', amount: 4, label: '悟性＋4' },
    canStart: (s) => s.character.attributes.wuXing >= 70 && !s.character.flags.arc_done_arc_liaochen_monk,
    beats: [
      {
        opening: "藏經閣前，了塵拿舊帚把落葉掃出一條窄路，正好掃到你鞋邊。",
        approach: "停腳陪了塵說話",
        result: "他把帚柄扶正。「這兒刮了三十年風。施主要過去，等我掃完眼前這一尺。」",
        memory: '見他掃地三十年',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "了塵右手掃地，左掌一直垂在身側，腳卻踩得四平八穩。",
        approach: "問他怎麼不習武",
        result: "他把帚交過來，讓你順勢掃一遭。「光看我拿的是掃帚，你漏看了我怎樣站。」",
        memory: '聽他論掃地即修行',
        affinity: 8,
      },
      {
        opening: "了塵把掃帚擱在欄邊，一隻手掌轉向你。",
        approach: "輕輕出一拳試試",
        result: "你本想同他玩笑，拳頭卻叫他按得退了三步。他拾起帚，把石上的灰掃出去。",
        memory: '見識他深藏武學',
        affinity: 10,
      },
      {
        opening: "你再出拳前，了塵叫你留意身後那摞剛理好的經卷。",
        approach: "慢下來再練一拳",
        result: "你差點撞到書架。他伸手扶住經卷。「拳還沒到，眼睛就追着輸贏去了。」",
        memory: '受他點破貪念',
        affinity: 11,
      },
      {
        opening: "月色從檐下漏進來，了塵在舊帚旁騰出兩尺乾地。",
        approach: "跟了塵學一口吐納",
        result: "他只教一次怎樣收氣，隨後自己掃地。你坐到瓦上的霜化了，才起身告別。",
        memory: '得他授吐納心法',
        affinity: 13,
      },
      {
        opening: "你又到藏經閣。前一夜下了霜，石上卻沒見一條掃出的路。",
        approach: "到檐下看看了塵",
        result: "欄邊只靠着那把舊帚。你把它移進乾處，替他掃完石上那一尺。",
        memory: '見他悄然離去留掃帚',
        affinity: 15,
      },
    ],
  },
  {
    id: 'arc_ouyang_sword',
    title: '鑄劍無聲',
    npcId: 'npc_ouyang_zhu',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你不懂他的沉默',
    bondMemory: '認你懂他手勢裡的話',
    reward: { kind: 'genGu', amount: 4, label: '根骨＋4' },
    canStart: (s) => s.character.attributes.genGu >= 70 && !s.character.flags.arc_done_arc_ouyang_sword,
    beats: [
      {
        opening: "鑄劍師歐陽鑄說不了話。他從砧邊拉過凳，指指你，再指指那把粗胚。",
        approach: "坐下接過粗胚劍",
        result: "劍還帶着爐溫。歐陽鑄拿竹片比了個弧，提醒你看刃口差在哪兒。",
        memory: '得他遞粗胚劍',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "爐火照亮歐陽鑄的左臂。有道舊疤藏在袖沿下，落錘時才看得見。",
        approach: "留心他如何落錘",
        result: "他發現你在看，將那邊袖口再捲高些，照舊用傷過的手握鉗。",
        memory: '見他臂上舊疤',
        affinity: 9,
      },
      {
        opening: "礦石堆到門邊，歐陽鑄空着手比了兩次爐口的高度。",
        approach: "幫歐陽鑄把礦石搬進去",
        result: "你把最後一塊擦乾才遞給他。他用拇指比了個好，還讓你靠近看爐火。",
        memory: '助他搬運礦石',
        affinity: 10,
      },
      {
        opening: "有人把一張兇器的圖樣攤在砧上，先付一半銀。歐陽鑄拿起圖卻沒去看銀。",
        approach: "看鑄劍師怎麼處置",
        result: "他將圖推回，當面潑熄爐火。那人等了半晌，只好把銀子一併帶走。",
        memory: '見他拒鑄凶器',
        affinity: 12,
      },
      {
        opening: "爐上最後一把劍已經成形，歐陽鑄取來他自己用的劍穗。",
        approach: "陪他把最後一把劍做完",
        result: "他將舊穗繫上新劍，兩手托到你面前。你接過劍，他才把爐門合好。",
        memory: '得他封爐之作',
        affinity: 15,
      },
    ],
  },
  {
    id: 'arc_xuanxuzi_taoist',
    title: '玄虛譎語',
    npcId: 'npc_xuanxuzi',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你太把他當回事',
    bondMemory: '認你是聽得懂瘋話的人',
    reward: { kind: 'wuXing', amount: 3, label: '悟性＋3' },
    canStart: (s) => dominantNature(s.character) === 'kuang' && !s.character.flags.arc_done_arc_xuanxuzi_taoist,
    beats: [
      {
        opening: "玄虛子倒坐在一頭瘸驢上，袖子往前飄，手卻指着身後的你。",
        approach: "扶他把驢拉住",
        result: "他坐正才笑道：「看你這身骨頭。三十年後回來告訴我，是先生還是瘋子。」",
        memory: '被他當面戲言',
        affinity: 5,
        location: '千燈鎮',
      },
      {
        opening: "玄虛子在同一張紙上寫了四個字，先倒着讀，又從中間起頭。",
        approach: "聽完他那串怪話",
        result: "頭三句都不搭界，第四句卻問中了你一直躲着不答的事。他見你不接，便把紙摺了。",
        memory: '被他點中心事',
        affinity: 8,
      },
      {
        opening: "劣酒剩了個底，玄虛子忽然放下杯，往常搖晃的手也停住了。",
        approach: "等他說那句正經話",
        result: "他問你走過的路，有沒有哪一段肯再走一次。問完一口喝盡，自己沒有答。",
        memory: '陪他夜飲聽真話',
        affinity: 10,
      },
      {
        opening: "玄虛子把驢拴到樹下，掐着牠喘氣的快慢教你。",
        approach: "照他的怪法調息",
        result: "你按那拍子吐納，試了三次，氣竟順到不必再數。他解下驢繩，叫你自己記住。",
        memory: '得他授荒唐呼吸法',
        affinity: 11,
      },
      {
        opening: "玄虛子把籤插進鞍袋，回頭喊你來取。",
        approach: "接他留下的籤",
        result: "他說的頭半句你聽不懂。走到驛亭真遇上那件事時，你才記起他說的後半句。",
        memory: '得他留讖語',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_yiwuya_chess',
    title: '無涯一局',
    npcId: 'npc_yi_wuya',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你棋品太差',
    bondMemory: '認你是唯一贏過他的人',
    reward: { kind: 'wuXing', amount: 5, label: '悟性＋5' },
    canStart: (s) => s.character.attributes.wuXing >= 60 && !s.character.flags.arc_done_arc_yiwuya_chess,
    beats: [
      {
        opening: "山中棋亭，弈無涯把一盒白子往對座推了推。「贏了我教你一事，輸了就陪我下滿百局。」",
        approach: "坐到弈無涯對面",
        result: "你拾了白子。他落第一子的位置平常得很，手指卻一直壓着那一角的棋盤。",
        memory: '應他一局棋約',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "弈無涯把上一局的白子收回，讓你自己挑一處重新開始。",
        approach: "跟他重下一局",
        result: "你還是輸了，空出的角比上回更小。他指上那裡。「你不服，就從這個地方再算。」",
        memory: '敗局後受他點評',
        affinity: 8,
      },
      {
        opening: "棋盤剩下一小塊死地。弈無涯沒去收子，反倒叫你先落一手。",
        approach: "重算棋盤上的死角",
        result: "你按他說的走了一手，原先封住的那一眼才露出來。他只道：「算漏的人也會有我。」",
        memory: '聽他以棋論江湖',
        affinity: 10,
      },
      {
        opening: "你的棋盒已換過一次繩。弈無涯今天把棋盤轉正，沒再讓你先行。",
        approach: "跟他下一局較真的",
        result: "弈無涯盯着末子看了半晌，終於承認是你贏。收子時難得沒有再笑你。",
        memory: '首勝他一局',
        affinity: 12,
      },
      {
        opening: "弈無涯擦乾那副舊棋盤，把裂的那角朝你轉了過來。",
        approach: "收下這副棋盤",
        result: "他把黑白棋袋一併交給你。「想不通時就擺回原局。別急着另起一盤。」",
        memory: '得他贈舊棋盤',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_du_herb',
    title: '若蘭問藥',
    npcId: 'npc_du_ruolan',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你福緣太淺',
    bondMemory: '認你有幾分醫緣',
    reward: { kind: 'fuYuan', amount: 4, label: '福緣＋4' },
    canStart: (s) => s.character.attributes.fuYuan >= 60 && !s.character.flags.arc_done_arc_du_herb,
    beats: [
      {
        opening: "杜若蘭拿兩個顏色不同的紙包配藥，抬起頭，問你近幾日睡得好不好。",
        approach: "向杜若蘭問一副藥",
        result: "她翻出單獨一包放到你面前。「藥引我一會兒寫上。今晚別同桌上那些一起吃。」",
        memory: '被她看出氣色異狀',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "杜若蘭寫來的藥引你從未聽過。藥攤今日一開張，她便叫你過秤。",
        approach: "試過藥再向她回話",
        result: "你把照方用藥後的變化說給她聽。她只記前後時辰，沒問你覺得這方從哪裡來。",
        memory: '見識她藥引之效',
        affinity: 9,
      },
      {
        opening: "關了攤，杜若蘭把今日的方收進一個很舊的醫箱。",
        approach: "問她最早在哪裡學藥",
        result: "她從箱蓋摸出一張師承帖。「那位神醫收我時，連這箱也只剩下一個鎖扣。」",
        memory: '得知她師承神醫',
        affinity: 10,
      },
      {
        opening: "有人把一張索毒方的字據拍上藥攤，叫杜若蘭今日就交。",
        approach: "替杜若蘭擋在攤前",
        result: "你把字據原樣退回，等那人離開。杜若蘭先清點攤上的藥包，再請你留下。",
        memory: '替她擋逼獻毒方',
        affinity: 12,
      },
      {
        opening: "杜若蘭從舊箱抽出一本脫線的藥典，書頁的藥味比鋪上還濃。",
        approach: "接藥典聽她交代",
        result: "「這頁上有毒方。知道哪幾味要分開，才算會用。」她說罷，把書交給你。",
        memory: '得她傳授藥典',
        affinity: 15,
      },
    ],
  },
  {
    id: 'arc_qian_pawn',
    title: '有道當鋪',
    npcId: 'npc_qian_youdao',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你不懂銀錢規矩',
    bondMemory: '認你是講信用的主顧',
    reward: { kind: 'money', amount: 30, label: '銀兩＋30' },
    canStart: (s) => s.character.money <= 20 && !s.character.flags.arc_done_arc_qian_pawn,
    beats: [
      {
        opening: "錢有道隔着當鋪的櫃欄推過算盤，眼睛先落到你磨破的袖沿。",
        approach: "到櫃前問典當規矩",
        result: "「先說要當幾日，再談值幾文。」他把一張當票往你這邊轉正。",
        memory: '被他看穿窮相',
        affinity: 5,
        location: '千燈鎮',
      },
      {
        opening: "櫃上有人拿兩件外觀一樣的小物來典。錢有道將其中一件按住。",
        approach: "看他如何驗看當物",
        result: "他叫你反過來看底。替換的那件缺一點舊磨痕，算盤上的價錢也少了一截。",
        memory: '受他教辨當鋪行規',
        affinity: 8,
      },
      {
        opening: "錢有道收了櫃，在一疊舊票裡抽出自己當東西那張。",
        approach: "聽他講早年的當票",
        result: "「那時比你有錢。輪到來寫這張，就知道一堆房地契換不了幾晚安穩。」他收回票。",
        memory: '聽他述家道中落',
        affinity: 9,
      },
      {
        opening: "新上門的人把當物往櫃裡塞，連價也不等問。錢有道掃了你一眼。",
        approach: "依他的眼色看當物",
        result: "你在底面認出街坊尋失物時畫出的缺口，等客人走遠才同錢有道說清。",
        memory: '助他察覺贓物',
        affinity: 11,
      },
      {
        opening: "錢有道撥好算盤，把一紙未寫數目的借據攤在欄外。",
        approach: "與掌櫃當面定還款",
        result: "他點出一筆本錢，叫你自己寫歸還的日子。「寫得下來的，我才借。」",
        memory: '得他借本錢',
        affinity: 13,
      },
    ],
  },
  {
    id: 'arc_jiang_river',
    title: '大浪漕運',
    npcId: 'npc_jiang_dalang',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你不夠江湖義氣',
    bondMemory: '認你做半個漕幫自己人',
    reward: { kind: 'money', amount: 35, label: '銀兩＋35' },
    canStart: (s) => Boolean(s.character.sectId) && !s.character.flags.arc_done_arc_jiang_river,
    beats: [
      {
        opening: "漕幫舵主江大浪站在船頭，槳還未收起，便問你肯不肯跑一趟夜航。",
        approach: "上船跟江大浪夜航",
        result: "他把纜繩丟給你。「繩打兩道。這條江夜裡漲得快，聽我數拍才下槳。」",
        memory: '應他夜航之邀',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "船行到窄處，側舷有根鐵鉤擦過木板。江大浪已扳槳回頭。",
        approach: "同他守住船舷",
        result: "你劈開鉤索，他把船橫過來。水匪追不上船尾，只剩幾聲罵落在江上。",
        memory: '並肩擊退水匪',
        affinity: 10,
      },
      {
        opening: "靠岸以後，江大浪在碼頭看見一張官府的新收費榜，沒跟着人群往前。",
        approach: "問他這張榜的舊帳",
        result: "他指着榜上那粒印記。「前年扣我們船的也是這印。到今日，人回來了，船沒有。」",
        memory: '聽他述漕幫舊怨',
        affinity: 9,
      },
      {
        opening: "碼頭上兩方人守着同一根繫船樁。江大浪抱臂等着，有人將兩份單據遞給你。",
        approach: "把碼頭兩邊叫齊對單據",
        result: "你分清哪船先靠哪船後靠，兩邊把纜各挪一尺。江大浪這才叫手下讓路。",
        memory: '替他斡旋碼頭糾紛',
        affinity: 11,
      },
      {
        opening: "江大浪把船頭那面小旗降了半桿，示意你再近一點。",
        approach: "去見江大浪辭行",
        result: "他將旗捲好給你。「下回過渡口，拿旗給收纜的看。夜裡也會有人替你靠岸。」",
        memory: '得他贈漕幫令旗',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_su_courtesan',
    title: '小蟬歌盡',
    npcId: 'npc_su_xiaochan',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你看輕她',
    bondMemory: '認你是唯一沒把她當貨物看的人',
    reward: { kind: 'meiLi', amount: 5, label: '魅力＋5' },
    canStart: (s) => s.character.attributes.meiLi >= 60 && !s.character.flags.arc_done_arc_su_courtesan,
    beats: [
      {
        opening: "蘇小蟬唱完一曲，讓簾外的人把空杯收走，只留下一張寫着你姓名的箋。",
        approach: "等她收琴後說話",
        result: "她從簾裡問這姓名的末字怎麼讀。你說了兩遍，她拿筆照音記在箋背。",
        memory: '得她隔簾遞箋',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "客散後，蘇小蟬蹲在窗底收理舊譜，最上頭那一張的紙比別張粗得多。",
        approach: "聽她講最早學的曲子",
        result: "她說進這行前，下雨就在門口唱這一曲。說到那戶教她的人，她用手背拂過紙邊的舊油漬。",
        memory: '聽她述舊時身世',
        affinity: 9,
      },
      {
        opening: "有恩客抓着簾繩不放，非要蘇小蟬出來陪酒，掌櫃也不敢趕。",
        approach: "請那客人放開簾繩",
        result: "你替她把簾繩收回。客人出門後，蘇小蟬把該收的曲錢付給琴師，才回頭向你點頭。",
        memory: '替她解圍護場',
        affinity: 11,
      },
      {
        opening: "蘇小蟬問前幾日你走的是哪道城門，說她還從未往那面出去過。",
        approach: "同她說城門外的路",
        result: "你數了三條路給她聽。她聽完一條便記住一個渡口，又問哪面能不用隨別人的車。",
        memory: '聽她問江湖自主路',
        affinity: 10,
      },
      {
        opening: "贖身字據已收好。蘇小蟬扣了琴箱，手上只剩一支戴舊的玉簪。",
        approach: "送她出門",
        result: "她把玉簪交給你，自己清唱了一小段。這回唱到哪裡收聲，由她自己決定。",
        memory: '得她留贈玉簪',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_mai_agency',
    title: '九鏢護行',
    npcId: 'npc_mai_jiubiao',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你多管鏢局的事',
    bondMemory: '認你做鏢局信得過的護院',
    reward: { kind: 'money', amount: 50, label: '銀兩＋50' },
    canStart: (s) => s.character.money >= 100 && !s.character.flags.arc_done_arc_mai_agency,
    beats: [
      {
        opening: "麥九鏢把重貨壓上後車，鑰匙發了三把，桌上還有一份空着的鏢單。",
        approach: "問他這趟押甚麼",
        result: "總鏢頭把鏢單交給你。「貨重。山道騎馬的只有你，後車有事頭一個喊你。」",
        memory: '應他押鏢之邀',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "車隊進了狹道，前車的馬先絆了一下，樹後傳來腳步。麥九鏢按住箱上的鎖。",
        approach: "跟他守住鏢車",
        result: "你們等山賊露臉才把人趕出車道。人退後，麥九鏢先趴下檢查軸上的繩結。",
        memory: '聯手擊退劫鏢賊',
        affinity: 10,
      },
      {
        opening: "車歇在棧裡，麥九鏢趁人去打水，單叫你來看一口從未掀過的箱。",
        approach: "追問箱底藏的貨",
        result: "他只讓你看了眼貨單背面，說上一手多裝了一樣，見官就麻煩。",
        memory: '聽他坦言鏢貨蹊蹺',
        affinity: 9,
      },
      {
        opening: "前路有人打聽鏢車時辰，麥九鏢把舊路圖壓在箱邊等你。",
        approach: "勸他改走不顯眼的路",
        result: "你問清哪些人知道箱底的事。他索性收起舊圖，當夜改走支道，原路關口後來果然出了事。",
        memory: '助他改道避劫',
        affinity: 12,
      },
      {
        opening: "貨主已點過最後一口箱。麥九鏢把你的工錢擺在桌角，旁邊另有一包。",
        approach: "同他清點這趟的賞銀",
        result: "他把兩包一併推過來。「下回遇上這種鏢，我頭一個去講給你聽。」",
        memory: '得他雙倍賞銀',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_ayigulli_trade',
    title: '古麗西市',
    npcId: 'npc_ayigulli',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你信不過外鄉人',
    bondMemory: '認你做東土第一個朋友',
    reward: { kind: 'fuYuan', amount: 3, label: '福緣＋3' },
    canStart: (s) => s.character.money >= 50 && !s.character.flags.arc_done_arc_ayigulli_trade,
    beats: [
      {
        opening: "阿依古麗往桌上鋪開一匹錦，自己用小刀挑起挨近布邊的一股絲。",
        approach: "停步看看西市的錦",
        result: "「光看正面，容易讓人騙。」她反過布面讓你摸，說價錢等摸清了再談。",
        memory: '見她攤開異域錦緞',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "阿依古麗抖開布卷時，一粒細沙滾進了算盤底。",
        approach: "問她一路怎麼東來",
        result: "她從那粒沙講到封山的雪。說到遇沙匪那天，用三顆算珠比出商隊拆成的三路。",
        memory: '聽她述西來艱險',
        affinity: 9,
      },
      {
        opening: "西市商販把阿依古麗的攤移出棚下，推說自己先付了市租。",
        approach: "替她核對兩家的租牌",
        result: "你叫管市的攤開兩塊租牌，紅印日期都一樣。商販把棚腳抬高，終於將她的攤推回半尺。",
        memory: '替她說公道話',
        affinity: 10,
      },
      {
        opening: "阿依古麗從箱裡摸出兩塊看着一般的石頭，讓你先掂重量。",
        approach: "跟她學辨西域珍品",
        result: "她將石頭對換，叫你再看透光的紋路。這次沒等她提示，你便挑出真的那塊。",
        memory: '受她教辨西域珍品',
        affinity: 9,
      },
      {
        opening: "西去的駝隊已到街口。阿依古麗把最後一個包裹單擱在手上，沒馱上去。",
        approach: "到街口替她送行",
        result: "她從包裹拆出護身符，替你繫上外繩。「往東走也帶着。磨斷了，再來找我換。」",
        memory: '得她贈護身符',
        affinity: 13,
      },
    ],
  },
  {
    id: 'arc_bu_herbmountain',
    title: '長生採藥',
    npcId: 'npc_bu_changsheng',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你採藥太貪心',
    bondMemory: '認你識得山裡的規矩',
    reward: { kind: 'fuYuan', amount: 3, label: '福緣＋3' },
    canStart: (s) =>
      dominantNature(s.character) !== 'kuang' && !s.character.flags.arc_done_arc_bu_herbmountain,
    beats: [
      {
        opening: "採藥翁卜長生蹲在崖邊，拈下草尖一粒露，問你認不認得眼前這株。",
        approach: "蹲下看看那株藥草",
        result: "你伸手要摸，他先掀起底下一片葉，讓你只憑背面那一圈細毛辨認。",
        memory: '被他考問識藥',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "卜長生背着半空的簍走在前頭，一路不肯把同一株多採一枝。",
        approach: "跟他上山採藥",
        result: "你跟了一整日。他最後在泥裡壓回三段草根。「留它一層土。明年你才有得採。」",
        memory: '陪他採藥聽規矩',
        affinity: 9,
      },
      {
        opening: "風過石口，卜長生停下撥開荒草，露出幾個舊人的紮營石圈。",
        approach: "聽他說山裡那場大劫",
        result: "他將當年誰先下山、誰留在石圈逐一說過。講完又將草葉覆回去，讓路人踏不着舊圈。",
        memory: '聽他述舊年大劫',
        affinity: 8,
      },
      {
        opening: "林後有野獸踏歪了一截樹根。卜長生的藥簍還在樹底，沒來得及去拿。",
        approach: "擋開野獸護他退到石後",
        result: "你把野獸趕離樹根。卜長生撿回簍，難得誇了一句：「知道先讓人退，算有出息。」",
        memory: '替他擋野獸',
        affinity: 11,
      },
      {
        opening: "卜長生把厚圖冊舖在石上，每一頁都夾着一片乾葉。",
        approach: "接過他的山草圖冊",
        result: "他把常去那條路的圖折出一角。「先認這幾株。往後上山，有錯了自己添在旁邊。」",
        memory: '得他傳藥草圖冊',
        affinity: 13,
      },
    ],
  },
  {
    id: 'arc_tian_farmer',
    title: '守拙耕讀',
    npcId: 'npc_tian_shouzhuo',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你靜不下心',
    bondMemory: '認你是能陪他種地的人',
    reward: { kind: 'health', amount: 15, label: '氣血略復' },
    canStart: (s) => s.character.reputation <= 5 && !s.character.flags.arc_done_arc_tian_farmer,
    beats: [
      {
        opening: "田守拙把鋤頭靠到田埂，喝了口水，腳下讓出一小畦還沒翻的土。",
        approach: "接鋤陪老翁翻土",
        result: "「刀光見過了，試試這一畝。」他教你踩鋤頭時先等泥自己鬆開。",
        memory: '聽他問田地與江湖',
        affinity: 5,
        location: '千燈鎮',
      },
      {
        opening: "太陽過了田尾，田守拙還剩東邊一列沒耕。你的腰才直起來一回。",
        approach: "陪他把最後一列耕完",
        result: "你累得靠在埂上，老人背朝田笑得直抖。摸到你掌上起的水泡，他才替你換小把的鋤。",
        memory: '陪他耕地一日',
        affinity: 8,
      },
      {
        opening: "田守拙從柴房找出一截埋進草裡的舊劍鞘，繫繩還在。",
        approach: "問他手裡的舊劍鞘",
        result: "他說少年時這口鞘跟他跑過好幾處，後來算算走路的日子，還是回來種了這塊田。",
        memory: '聽他述棄劍歸田',
        affinity: 9,
      },
      {
        opening: "水沿田埂鑽了個洞。田守拙站在一腳深的泥裡，旁邊堆了些裝土的舊袋。",
        approach: "同他堵住田埂漏眼",
        result: "你們把濕土一袋袋壓回埂下，守到流水拐走。田裡剩半面水，稻苗還立着。",
        memory: '陪他加固田埂',
        affinity: 10,
      },
      {
        opening: "新米開始打包，田守拙在曬場多編了一隻小筐，挪到你面前。",
        approach: "去幫他捆好新米",
        result: "他裝了一筐推給你。「下回過埂，抓兩把回來給我煮。好不好，鍋裡就知道。」",
        memory: '得他贈新米一筐',
        affinity: 12,
      },
    ],
  },
  {
    id: 'arc_qin_retired',
    title: '孤劍歸隱',
    npcId: 'npc_qin_gujian',
    maxBeats: 6,
    severAtBeats: [2, 4],
    severMemory: '嫌你太執著於劍',
    bondMemory: '認你是唯一勸得動他重新握劍的人',
    reward: { kind: 'martial', amount: 1, label: '武學＋1' },
    canStart: (s) =>
      s.character.martial >= 30 && dominantNature(s.character) === 'xia' && !s.character.flags.arc_done_arc_qin_retired,
    beats: [
      {
        opening: "秦孤劍在茅屋外劈柴，舊劍插在地上，刃背鏽到了泥線。",
        approach: "問秦孤劍能否學劍",
        result: "他用斧柄碰了碰劍身。「十年沒見它出土。要看招，你先跟我把柴劈完。」",
        memory: '見他劍插地十年',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "秦孤劍把柴堆平，從桌腳抽出一張舊戰帖，姓名只剩半邊。",
        approach: "聽他說從前那場論劍",
        result: "他逐個數出哪些人還活着。數到最後一位，他把帖子擱到燈外，沒再續聲。",
        memory: '聽他述封劍緣由',
        affinity: 9,
      },
      {
        opening: "秦孤劍把木劍削好，前頭沒留劍尖，交給你只試走位。",
        approach: "同他先練基本功",
        result: "你在泥地走到腳印疊在一起。他才伸手點正你的一步，也讓你多出一劍。",
        memory: '陪他練基本功',
        affinity: 10,
      },
      {
        opening: "屋前的坡有人叫秦孤劍的舊稱，手上還帶着早年的兵器。",
        approach: "看他如何回舊仇人",
        result: "你要上前，他先按下你的手。「這是來找我對帳的。站檐下，等他們把話講完。」",
        memory: '見他攔你護他',
        affinity: 11,
      },
      {
        opening: "來問舊帳的人走後，秦孤劍站在鏽劍前，腳邊掃開了一小片地。",
        approach: "看他拔劍示範",
        result: "他一把拔劍，只走一式。劍收得太快，他叫你不用看末尾，先記剛起手時那一腳。",
        memory: '得他破例拔劍演式',
        affinity: 13,
      },
      {
        opening: "秦孤劍把先前劍插進地裡的洞理了理。柴堆旁已放好你的行囊。",
        approach: "帶着他教的一式告辭",
        result: "他把鏽劍按回原處，又踩實四周的泥。「上路吧。那一腳記得，便用不着帶劍走。」",
        memory: '得他傾囊相授',
        affinity: 16,
      },
    ],
  },
  {
    id: 'arc_jingming_nun',
    title: '靜明荒寺',
    npcId: 'npc_jingming',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你擾她清修',
    bondMemory: '認你是荒寺難得的訪客',
    reward: { kind: 'fuYuan', amount: 4, label: '福緣＋4' },
    canStart: (s) => s.character.attributes.danShi <= 30 && !s.character.flags.arc_done_arc_jingming_nun,
    beats: [
      {
        opening: "荒寺裡只有一位靜明師太在誦經。你踩到門邊碎瓦，她替你把蒲團推開半個。",
        approach: "在靜明旁坐下",
        result: "她將經卷闔住。「借宿就在這張蒲團上。若是有人追你，先說有幾個。」",
        memory: '被她看穿來意',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "大殿燻黑的柱腳還在，靜明用手指擦去一層灰，下面露出舊時的紅漆。",
        approach: "問起寺中那場大火",
        result: "她指出寺裡原有幾口香爐，又說火後收起了哪幾口。剩下這一殿，她自己每日開門。",
        memory: '聽她述荒寺舊事',
        affinity: 8,
      },
      {
        opening: "雨漏進佛殿，靜明拿兩個盆接水，伸手夠不到最外面一片瓦。",
        approach: "同她把漏瓦補好",
        result: "你踩木梯換下破瓦，她拿盆在下面接。兩道雨線合成一道，終於流到屋外。",
        memory: '陪她修補佛殿',
        affinity: 9,
      },
      {
        opening: "有人進寺，伸腳踢開靜明接水的盆，說這處殿往後歸他們。",
        approach: "攔住來佔荒寺的人",
        result: "你把他們逼出門檻。靜明先把盆扶正，然後才過來向你合掌。",
        memory: '替她趕走地痞',
        affinity: 11,
      },
      {
        opening: "暮色下來，靜明重新擺好那張舊蒲團，在一處裂縫上畫了小點。",
        approach: "跟她坐定練一口氣",
        result: "她讓你聽外門撞了幾回才出聲。「先把氣吐完。門響它的，你坐你的。」",
        memory: '得她授安神心法',
        affinity: 13,
      },
    ],
  },
  {
    id: 'arc_zeng_widow',
    title: '阿珠寡居',
    npcId: 'npc_zeng_azhu',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你礙她報仇',
    bondMemory: '認你是唯一勸得住她的人',
    reward: { kind: 'reputation', amount: 5, label: '名望＋5' },
    canStart: (s) => dominantNature(s.character) === 'xie' && !s.character.flags.arc_done_arc_zeng_widow,
    beats: [
      {
        opening: "邊村路窄，曾阿珠拿着扁擔攔在中間，先問你是衙門的，還是替仇家探路的。",
        approach: "站在原地同她說清來路",
        result: "你拿出過路腰牌讓她看。阿珠確認沒有官印，才把扁擔從路中移走。",
        memory: '被她狠厲盤問',
        affinity: 4,
        location: '千燈鎮',
      },
      {
        opening: "曾阿珠帶你進屋，桌上有隻缺口碗。她把碗口轉到自己那邊，仍沒替你添水。",
        approach: "聽她說丈夫怎樣沒回來",
        result: "她講到械鬥那晚，能記起幾聲木門響，卻始終弄不清丈夫在哪一處倒下。",
        memory: '聽她述亡夫冤情',
        affinity: 9,
      },
      {
        opening: "曾阿珠拿了鑰匙來找你，說亡夫留下的東西都藏在舊箱底。",
        approach: "陪她從舊箱找證物",
        result: "你們翻出一件帶缺口的鐵物。曾阿珠將它擱到桌上，叫你認住缺口的形狀。",
        memory: '陪她翻查舊物證',
        affinity: 10,
      },
      {
        opening: "有人告訴她仇家今晚會在村口喝酒。曾阿珠已經拿起一壺自己盛的酒。",
        approach: "把她那壺酒勸下來",
        result: "你把查到的證物攤開，問她這壺若送出去，明日還能不能講清原案。她終於把酒放回。",
        memory: '勸住她行毒計',
        affinity: 12,
      },
      {
        opening: "曾阿珠將亡夫的遺物裹進舊布，手在打結時停了兩回。",
        approach: "替她收好亡夫遺物",
        result: "她將布包交過來，這回沒轉臉避你的眼。「若能有個公道，回來講給我聽。」",
        memory: '得她托付亡夫遺物',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_chen_elder',
    title: '耆年訓族',
    npcId: 'npc_chen_qinian',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你不守族規',
    bondMemory: '認你為家族撐得住場面的後生',
    reward: { kind: 'reputation', amount: 6, label: '名望＋6' },
    canStart: (s) => s.character.childrenCount > 0 && !s.character.flags.arc_done_arc_chen_elder,
    beats: [
      {
        opening: "陳耆年拄杖來敲門，從衣裡取出一張沒填的譜頁。「聽說你已經有後，這一行該填上了。」",
        approach: "請族老進屋說族譜",
        result: "他只問出生的日子，沒急着寫名字。你報日子時，他已把頁尾新的位置指了給你。",
        memory: '被他提族譜事',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "陳耆年帶來整本舊譜，幾處的墨色都不同，最邊一頁還少了半角。",
        approach: "跟族老翻一遍舊譜",
        result: "他說一筆是分家時添的，一筆是族人回鄉補的。講到少掉的那頁，他先把它夾好才續聲。",
        memory: '聽他述先祖規矩',
        affinity: 8,
      },
      {
        opening: "兩房同時來問田產，人挨着桌腳，把陳耆年擠到牆邊。",
        approach: "請兩房坐下對田產",
        result: "族老把席間留給你。你叫兩房各攤開手裡的地單，他才補說哪塊原來是共用的。",
        memory: '替族中主持公道',
        affinity: 11,
      },
      {
        opening: "按族規定了產地後，另一房堵在門口討說法。陳耆年提杖站到你身旁。",
        approach: "同族老當面講清族規",
        result: "你翻到原先那一條。陳耆年接過舊譜往門外一站，自己接下那一房的責問。",
        memory: '得他替你擋風波',
        affinity: 12,
      },
      {
        opening: "陳耆年磨了最後一捧墨，將那張空頁壓回族譜原處。",
        approach: "看他替孩子入譜",
        result: "他寫下你這一支的名字和生辰，留下一段空的。「你家再添人，前頭不用另重抄。」",
        memory: '得他添名入族譜',
        affinity: 15,
      },
    ],
  },
  {
    id: 'arc_ran_matchmaker',
    title: '巧言保媒',
    npcId: 'npc_ran_qiaoyan',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌你辜負一番好意',
    bondMemory: '認你是講良心的主顧',
    reward: { kind: 'meiLi', amount: 3, label: '魅力＋3' },
    canStart: (s) => !s.character.loverId && !s.character.flags.arc_done_arc_ran_matchmaker,
    beats: [
      {
        opening: "冉巧言進門就擱下三張紅紙，連茶也沒來得及喝，問你先聽哪一家的。",
        approach: "請媒婆坐下慢慢說",
        result: "她將三張攤開，按遠近重排了一遍。「門第容易問，人脾氣要等常見他的街坊回來。」",
        memory: '被她說起親事',
        affinity: 5,
        location: '千燈鎮',
      },
      {
        opening: "冉巧言往紅紙上再抄了幾個名字，另將幾項嫁妝的數劃掉重寫。",
        approach: "同她細看三家的情形",
        result: "她說過門第、脾氣和嫁妝，卻把其中一戶的住處問了你兩次，自己也答不上來。",
        memory: '聽她細數三門親事',
        affinity: 7,
      },
      {
        opening: "冉巧言找着那戶的側門，正門掛的名字和紅紙上有一字不一樣。",
        approach: "陪她去那戶重新打聽",
        result: "你們在後巷問到另一種說法。冉巧言把紅紙摺進衣袖，回來一路沒再拿出。",
        memory: '陪她探親事口風',
        affinity: 9,
      },
      {
        opening: "兩方都催冉巧言送信，她把原定要派出去的人一一喊回。",
        approach: "同她把這門親先攔下",
        result: "你把新打聽的事交代清楚。她把案上紅紙反扣。「這門不能保。我自己去退信。」",
        memory: '見她及時攔下錯配',
        affinity: 10,
      },
      {
        opening: "退信都送回之後，冉巧言帶着一張新紙來謝你。",
        approach: "聽她往後怎樣保媒",
        result: "她把要先問的幾項一一列上，將嫁妝挪到最後一行。「今次幸好你肯陪我再問。」",
        memory: '得她認可你的人品',
        affinity: 13,
      },
    ],
  },
  {
    id: 'arc_guan_relative',
    title: '世通認親',
    npcId: 'npc_guan_shitong',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '徹底斷了這門親戚',
    bondMemory: '認他做遠房但真實的親戚',
    reward: { kind: 'money', amount: 25, label: '銀兩＋25' },
    canStart: (s) => s.character.money >= 80 && !s.character.flags.arc_done_arc_guan_relative,
    beats: [
      {
        opening: "關世通在門外喊你侄兒，手上攥着一張摺爛的舊世系紙。",
        approach: "先聽他如何論親",
        result: "他濕了眼，只顧重說從前的年分。你把紙攤開，叫他先指出你們哪一輩相連。",
        memory: '被他認作侄兒',
        affinity: 4,
        location: '千燈鎮',
      },
      {
        opening: "關世通第二回登門，已準備好一張借據，名字和數目都填上了。",
        approach: "問清他借銀的去處",
        result: "他一會兒說還屋錢，一會兒又說要做本錢。你把借據留在桌邊，沒有落筆。",
        memory: '被他開口借銀',
        affinity: -3,
      },
      {
        opening: "借據上的姓、住處都對得上，但鄰里說關世通常在牌桌上待到半夜。",
        approach: "去查關世通的底細",
        result: "舊譜證實他確是遠親，牌桌上的舊賬也是真的。回去時，你把兩件事一併記下。",
        memory: '查出他底細',
        affinity: 6,
      },
      {
        opening: "關世通帶了新借據，一見原先那張還沒簽，聲音就提高了。",
        approach: "當面回絕這一筆銀",
        result: "他惱起來說了幾句難聽話，撕完新借據，卻沒有立刻出門。",
        memory: '被他惱羞出言',
        affinity: -5,
      },
      {
        opening: "幾回借銀未果，關世通今天沒帶借據，只把那張老世系紙拿在手裡。",
        approach: "等他說來找你的實情",
        result: "他說真正怕的是年老時屋裡沒人。說完把老紙往你這邊挪了挪，再沒提銀子。",
        memory: '聽他吐露真心話',
        affinity: 8,
      },
    ],
  },
  {
    id: 'arc_gong_oldfriend',
    title: '守義還債',
    npcId: 'npc_gong_shouyi',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌他攀扯舊情',
    bondMemory: '認他是父親真正的故人',
    reward: { kind: 'reputation', amount: 5, label: '名望＋5' },
    canStart: (s) => !s.character.flags.arc_done_arc_gong_oldfriend,
    beats: [
      {
        opening: "自稱你父親故友的龔守義在門邊報了全名，還說得出你家昔日的落腳處。",
        approach: "問他怎麼認得父親",
        result: "他說你父親救過他一命，連那日住的店也還認得。提到名字時，他把帽子摘了。",
        memory: '得知他與父輩舊交',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "龔守義掏出一張舊路單，背面有熟悉的字跡，指了一處你沒去過的驛站。",
        approach: "聽父親年輕時的舊事",
        result: "他先講令尊怎樣在驛站出糗，再講旁人求助時怎樣回頭。你從未在家裡聽過這些。",
        memory: '聽他述父輩往事',
        affinity: 9,
      },
      {
        opening: "有人等在龔守義下榻的門外，開口便叫他從前用的別名。",
        approach: "問龔守義與來人有何舊怨",
        result: "他將舊路單推開，把當年哪些人同路、哪些人結仇說了出來。這才解釋他先前何以改名。",
        memory: '見他遭仇家尋事',
        affinity: 8,
      },
      {
        opening: "尋仇的人還在等答覆，龔守義已把舊日欠下的事逐條記在紙上。",
        approach: "替他同仇家理清舊帳",
        result: "你照紙上一條條把事說開，對方終於收手。龔守義只說：「令尊那回也是這樣替我站過。」",
        memory: '替他解舊日恩怨',
        affinity: 12,
      },
      {
        opening: "龔守義來辭行，手裡多了一只舊皮囊，系口的繩已掉了一半。",
        approach: "看看他要交還的舊物",
        result: "他拆開皮囊，取出你父親當年留下的物件。「我替他帶了太久。現在交還給你。」",
        memory: '得他歸還父親舊物',
        affinity: 14,
      },
    ],
  },
  {
    id: 'arc_shi_orphan',
    title: '石忠護主',
    npcId: 'npc_shi_zhong',
    maxBeats: 5,
    severAtBeats: [1, 3],
    severMemory: '嫌他礙手礙腳',
    bondMemory: '認他做生死相隨的家臣',
    reward: { kind: 'danShi', amount: 3, label: '膽識＋3' },
    canStart: (s) => s.character.reputation >= 10 && !s.character.flags.arc_done_arc_shi_orphan,
    beats: [
      {
        opening: "石忠在路前跪了一膝，把父親留下的家將牌雙手舉起，請你看牌上的字。",
        approach: "收起牌，請少年起身",
        result: "他報上姓名，說父親臨終讓他來你家。你等他起身，先問他吃沒吃過晚飯。",
        memory: '被他跪求投靠',
        affinity: 6,
        location: '千燈鎮',
      },
      {
        opening: "石忠有了住處，還在夜裡一遍遍練步，燈從他的房搬到了院裡。",
        approach: "請他收功歇息",
        result: "他說想早些有用，練到再晚也不肯吹燈。你替他將院燈挪回房，又約他白日再練。",
        memory: '見他刻苦練功',
        affinity: 9,
      },
      {
        opening: "有人從暗處伸手時，石忠搶先擋到你側前頭，腳下已站不穩。",
        approach: "扶石忠退到安全處",
        result: "你扶他坐下裹傷。他等血止慢慢笑了一下，只問那一下可有碰到你。",
        memory: '替你擋暗算受傷',
        affinity: 12,
      },
      {
        opening: "石忠父親的家將牌翻過背面，名冊的字與舊報上的死因對不起來。",
        approach: "去核實他父親的死因",
        result: "你翻出被挪到後面的原卷。上頭有人加過一筆，昔日的戰死是拿來遮冤案的。",
        memory: '查出他父親死於冤案',
        affinity: 10,
      },
      {
        opening: "冤案的卷終於重開，石忠帶着家將牌等在判案處門口。",
        approach: "陪他替父親領回清名",
        result: "你把改過的名冊交給他。他行完大禮重新站直。「往後有事，請同我說一聲。」",
        memory: '替他洗清父親冤屈',
        affinity: 15,
      },
    ],
  },
];

export function getArcDef(id: string): ArcDef | undefined {
  return ARC_DEFS.find((a) => a.id === id);
}

/** 全部短弧因緣定義（測試／工具用；遊戲內請走 getArcDef／maybeStartLifeArc） */
export function listArcDefs(): readonly ArcDef[] {
  return ARC_DEFS;
}

export function isArcVisitReady(state: LifeGameState): boolean {
  return Boolean(state.lifeArc && state.lifeArc.monthsLeft <= 0);
}

export function buildArcVisitEvent(state: LifeGameState, beatOverride?: number): GameEvent | null {
  const arc = state.lifeArc;
  if (!arc) return null;
  const def = getArcDef(arc.id);
  if (!def) return null;
  const beat = beatOverride ?? arc.beat;
  const beatDef = def.beats[beat];
  if (!beatDef) return null;
  const npcName = state.npcs[arc.npcId]?.name ?? '故人';
  const choices: GameEvent['choices'] = [
    {
      id: 'go',
      text: beatDef.approach,
      mechanicsText: '推門進去',
      outcomes: [
        {
          effects: [
            {
              type: 'narrate',
              text: beatDef.result,
            },
          ],
        },
      ],
    },
    {
      id: 'later',
      text: '改日再訪故人',
      mechanicsText: '巷口停一停，改日再說',
      outcomes: [
        {
          effects: [
            {
              type: 'narrate',
              text: `你托人給${npcName}捎了句話，過些日子再來。`,
            },
          ],
        },
      ],
    },
  ];

  // 中段分岔：絕交／深交（可多於一拍）
  if (def.severAtBeats?.includes(beat)) {
    choices.push({
      id: 'sever',
      text: '同故人道別',
      mechanicsText: '拱手一別，這緣就此淡了',
      outcomes: [
        {
          effects: [
            {
              type: 'narrate',
              text: `你把告別的話說清。${npcName}起身送了幾步，便折回去了。`,
            },
          ],
        },
      ],
    });
    choices.push({
      id: 'bond',
      text: '同故人把心事說開',
      mechanicsText: '把心裏那點猶豫說開',
      outcomes: [
        {
          effects: [
            {
              type: 'narrate',
              text: `${beatDef.result} 你們又談了一陣。${npcName}請你下回來時先捎個信。`,
            },
          ],
        },
      ],
    });
  }

  return {
    id: `arc_visit_${arc.id}_${beat}`,
    title: `故人·${def.title}`,
    body: beatDef.opening,
    weight: 40,
    tags: ['arc', 'story'],
    choices,
  };
}

export function listArcBonusEvents(state: LifeGameState): GameEvent[] {
  if (!isArcVisitReady(state)) return [];
  const ev = buildArcVisitEvent(state);
  return ev ? [ev] : [];
}

export function lookupArcEvent(state: LifeGameState, eventId: string): GameEvent | null {
  if (!eventId.startsWith('arc_visit_')) return null;
  const live = buildArcVisitEvent(state);
  if (live && live.id === eventId) return live;
  const m = /^arc_visit_(arc_[a-z_]+)_(\d+)$/.exec(eventId);
  if (!m) return null;
  const arcId = m[1]!;
  const beat = Number(m[2]);
  const def = getArcDef(arcId);
  if (!def) return null;
  const shadow: LifeGameState = {
    ...state,
    lifeArc:
      state.lifeArc?.id === arcId
        ? { ...state.lifeArc, beat, monthsLeft: 0 }
        : {
            id: arcId,
            title: def.title,
            beat,
            maxBeats: def.maxBeats,
            npcId: def.npcId,
            monthsLeft: 0,
          },
  };
  return buildArcVisitEvent(shadow, beat);
}

export function maybeStartLifeArc(state: LifeGameState): string[] {
  if (state.lifeArc) return [];
  ensureStarterNpcs(state);
  const rng = getRng();
  // 短弧升主線：提高啟動率，讓一世更容易記住一個人際
  if (!rng.chance(0.34)) return [];
  const prefer = preferredArcIds(state);
  let candidates = ARC_DEFS.filter((d) => d.canStart(state) && state.npcs[d.npcId]?.alive);
  if (!candidates.length) return [];
  const preferred = candidates.filter((d) => prefer.includes(d.id));
  // 千燈鎮主線人物優先（2026-12-19）；冇得開先行原有偏好
  const town = candidates.filter((d) => d.qiandeng);
  if (town.length && rng.chance(QD_ARC_PRIORITY)) candidates = town;
  else if (preferred.length && rng.chance(0.7)) candidates = preferred;
  const def = rng.pick(candidates);
  state.lifeArc = {
    id: def.id,
    title: def.title,
    beat: 0,
    maxBeats: def.maxBeats,
    npcId: def.npcId,
    monthsLeft: rng.nextInt(0, 2),
  };
  const npc = state.npcs[def.npcId]?.name ?? '故人';
  const line = `有人問你可有空去見${npc}。`;
  pushChronicle(state, [line]);
  return [line];
}

export function tickLifeArc(state: LifeGameState): string[] {
  ensureStarterNpcs(state);
  const lines: string[] = [];
  if (!state.lifeArc) {
    lines.push(...maybeStartLifeArc(state));
    return lines;
  }
  const arc = state.lifeArc;
  if (arc.monthsLeft > 0) {
    arc.monthsLeft -= 1;
  }
  return lines;
}

function markArcDone(state: LifeGameState, def: ArcDef): void {
  state.character.flags[arcDoneFlag(def)] = true;
}

/** 「推門進去」／結緣：寫入本拍、推進下一拍或落幕 */
export function resolveArcVisitGo(state: LifeGameState, mode: 'go' | 'bond' = 'go'): string[] {
  ensureStarterNpcs(state);
  const arc = state.lifeArc;
  if (!arc) return [];
  const def = getArcDef(arc.id);
  if (!def) {
    state.lifeArc = undefined;
    return [];
  }
  const beat = def.beats[arc.beat];
  if (!beat) {
    state.lifeArc = undefined;
    return [];
  }

  const lines: string[] = [];
  if (beat.location) state.character.location = beat.location;
  const affinity = mode === 'bond' ? beat.affinity + 6 : beat.affinity;
  const memory = mode === 'bond' && def.bondMemory ? def.bondMemory : beat.memory;
  lines.push(...rememberNpc(state, arc.npcId, memory, affinity));

  if (mode === 'bond') {
    arc.branch = 'bonded';
    state.character.flags[`arc_bond_${def.id}`] = true;
    lines.push('你們互留了可以捎信的住處。');
  }

  lines.push(applyArcReward(state, def.reward));

  arc.beat += 1;
  if (arc.beat >= arc.maxBeats) {
    markArcDone(state, def);
    if (arc.branch === 'bonded') {
      state.character.flags.legacy_friend = def.npcId;
      lines.push(`臨別前，你們把各自的住處又對了一遍。`);
    } else {
      lines.push(`你陪故人走了最後一程。`);
    }
    state.lifeArc = undefined;
  } else {
    const rng = getRng();
    arc.monthsLeft = rng.nextInt(2, 5);
    lines.push(`下次會面約在 ${arc.monthsLeft} 個月後。`);
  }
  return lines;
}

/** 疏遠斷緣 */
export function resolveArcVisitSever(state: LifeGameState): string[] {
  const arc = state.lifeArc;
  if (!arc) return [];
  const def = getArcDef(arc.id);
  if (!def) {
    state.lifeArc = undefined;
    return [];
  }
  const lines = rememberNpc(state, arc.npcId, def.severMemory ?? '與你疏遠', -12);
  arc.branch = 'severed';
  markArcDone(state, def);
  state.character.flags[`arc_sever_${def.id}`] = true;
  state.lifeArc = undefined;
  lines.push(`你們自此疏遠，往後也沒有再相約。`);
  return lines;
}

export function resolveArcVisitLater(state: LifeGameState): string[] {
  const arc = state.lifeArc;
  if (!arc) return [];
  const rng = getRng();
  arc.monthsLeft = rng.nextInt(1, 2);
  return [`你把會面的日子推後 ${arc.monthsLeft} 個月。`];
}

export function lifeArcStatusLine(state: LifeGameState): string | null {
  const arc = state.lifeArc;
  if (!arc) return null;
  const npc = state.npcs[arc.npcId]?.name ?? '故人';
  const ready = arc.monthsLeft <= 0 ? '· 可往一見' : `· ${arc.monthsLeft}月後可再訪`;
  return `因緣「${arc.title}」· 與${npc}${ready}`;
}
