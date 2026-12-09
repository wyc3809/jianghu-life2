/**
 * 在線奇遇（design/agreed-design-2026-10.md §3.3）。
 * 玩家決定（2026-10-05）：每星期約 2–3 次、只喺在線時彈；揀咗第一個決定先開始計 1–3 日；
 * 考驗用遊戲內進度達成（尋人＝過月、收集＝賺銀兩（任何來源嘅銀兩增加都計）、比試＝演武台過關／打贏交手）；
 * 過期乜都冇；離線時間照計。
 *
 * ⚠ 故事、路線、考驗目標、期限、獎勵範圍屬**測試參數**，玩家睇圖後可改。
 */

/** 兩次奇遇之間（真實時間）：56–84 小時＝每星期約 2–3 次 */
export const ENCOUNTER_GAP_MIN_HOURS = 56;
export const ENCOUNTER_GAP_MAX_HOURS = 84;
/** 新帳戶第一次：在線 10 分鐘後 */
export const ENCOUNTER_FIRST_DELAY_MINUTES = 10;
/** 彈出之後幾耐唔揀就散（未開始計限期） */
export const ENCOUNTER_OFFER_HOURS = 24;

export type TrialKind = 'months' | 'harvest' | 'stages' | 'wins';

export const TRIAL_LABEL: Record<TrialKind, { verb: string; unit: string }> = {
  months: { verb: '過月', unit: '個月' },
  harvest: { verb: '賺取銀兩', unit: '兩' },
  stages: { verb: '演武台再過', unit: '關' },
  wins: { verb: '交手獲勝', unit: '場' },
};

export interface EncounterRoute {
  id: string;
  label: string;
  /** 揀咗之後講乜 */
  story: string;
  /** 考驗：尋人／收集／比試 */
  trialName: string;
  trial: TrialKind;
  target: number;
  /** 限期（日，1–3） */
  days: number;
}

export interface EncounterTemplate {
  id: string;
  title: string;
  story: string;
  routes: EncounterRoute[];
  /** 完成後由呢啲珍本奇功入面揀一門（優先未有嘅） */
  rewards: string[];
}

export const ENCOUNTERS: EncounterTemplate[] = [
  {
    id: 'enc_blood_monk',
    title: '血衣僧',
    story: '破廟外坐着個老僧，僧衣上有大片血污。他聽見你解開乾糧袋，抬頭說：「若有餅，分我半塊。別把水壺遞過來，我這會兒一喝就嗆。」',
    routes: [
      {
        id: 'feed',
        label: '分半塊餅給他',
        story: '老僧吃完半塊餅，在包餅的紙背寫了個地名。「我師弟春末才回來。帶這張去，他認得我的字。」',
        trialName: '尋人',
        trial: 'months',
        target: 3,
        days: 3,
      },
      {
        id: 'spar',
        label: '向老僧請教功夫',
        story: '老僧擦了擦嘴。「我徒弟近日都在演武台。你先去打幾場，打到他肯讓你站在他那頭，再回來。」',
        trialName: '比試',
        trial: 'stages',
        target: 5,
        days: 2,
      },
    ],
    rewards: ['pr_blood_lotus', 'pr_crimson_moon', 'pr_blood_sea'],
  },
  {
    id: 'enc_thunder_widow',
    title: '雷雨夜客',
    story: '客棧門才掩上一半，有人拿手肘擋住門板。來人從頭濕到鞋，背上的長匣還裹得嚴實。「有乾地嗎？給我擱一下這匣子便好。」',
    routes: [
      {
        id: 'shelter',
        label: '讓她進來避雨',
        story: '她把長匣放上凳面，一層層擦乾油布。「這是我丈夫的。師門還在等，偏偏過河的腳錢不夠了。」',
        trialName: '收集',
        trial: 'harvest',
        target: 120,
        days: 3,
      },
      {
        id: 'escort',
        label: '送她一段路',
        story: '出了客棧，女子數了數後頭的腳步聲，便把長匣挪到身後。「又跟來了。你若肯幫我攔住，裡頭的東西分你一份。」',
        trialName: '比試',
        trial: 'wins',
        target: 1,
        days: 1,
      },
    ],
    rewards: ['pr_nine_chain', 'pr_wind_thread', 'pr_thunder_heart', 'pr_star_fall'],
  },
  {
    id: 'enc_iron_mountain',
    title: '鐵山老人',
    story: '山腳有人對着塊大石打拳，每打一回就把拳眼上的石粉擦掉。你站了一陣，他才開口：「站遠些。等這一角敲完，再說。」',
    routes: [
      {
        id: 'learn',
        label: '留步請老人指點',
        story: '老人把石粉拍到鞋尖前的土裡。「要學可以。先替我打聽那帶竹陀螺的孩子。我孫兒跑出去，到今日還沒信。」',
        trialName: '尋人',
        trial: 'months',
        target: 4,
        days: 3,
      },
      {
        id: 'challenge',
        label: '請老人試一試你的功夫',
        story: '老人終於回頭看你站的腳位。「先去演武台打上幾回。台上有人逼你退，打得怎樣才看得準。」',
        trialName: '比試',
        trial: 'stages',
        target: 8,
        days: 2,
      },
    ],
    rewards: ['pr_mountain_split', 'pr_heaven_spear', 'pr_diamond_body', 'pr_vajra_palm'],
  },
  {
    id: 'enc_mist_child',
    title: '霧中孩童',
    story: '霧裡鑽出個孩子，擦過你腰邊便往樹林跑。你一摸，繫錢袋的繩還在，袋子已給他摘了去。',
    routes: [
      {
        id: 'chase',
        label: '追進樹林',
        story: '聲音從樹上傳下來。孩子把錢袋拋還你，自己還蹲在枝頭。「想知道我怎麼上來，帶些吃的來。我餓得不想下去了。」',
        trialName: '收集',
        trial: 'harvest',
        target: 150,
        days: 2,
      },
      {
        id: 'wait',
        label: '在原地等他回來',
        story: '孩子繞回來，雙手把錢袋交還。「你當真沒追。等霧季過了，你來這棵樹下，我教你走那幾步。」',
        trialName: '尋人',
        trial: 'months',
        target: 2,
        days: 1,
      },
    ],
    rewards: ['pr_mist_blind', 'pr_soul_lock', 'pr_seal_meridian', 'pr_floating_blade'],
  },
  {
    id: 'enc_cloud_hermit',
    title: '踏雲隱者',
    story: '崖對面有人收住腳步。你只望見他衣角的霧散開，才看清兩邊隔着一條山隙。他站在那頭，回身朝你望了一眼。',
    routes: [
      {
        id: 'follow',
        label: '沿崖邊找他的足跡',
        story: '崖邊最後一個足印踏得很淺。旁邊的石上有人用尖石新劃一行字：「三月後再來。從下頭的路走。」',
        trialName: '尋人',
        trial: 'months',
        target: 3,
        days: 3,
      },
      {
        id: 'call',
        label: '隔崖叫住他',
        story: '那人把手放到嘴邊，隔崖回了一句：「先找我徒弟打一場。你站得住，再從下頭繞來。」',
        trialName: '比試',
        trial: 'wins',
        target: 1,
        days: 2,
      },
    ],
    rewards: ['pr_cloud_step', 'pr_shadow_flash', 'pr_tide_step', 'pr_void_breath'],
  },
];
