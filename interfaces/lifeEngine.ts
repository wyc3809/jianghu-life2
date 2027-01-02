import { courtSchema, type Court } from './trainingCourt';
import { MARTIAL_LOADOUT_LIMIT } from '@data/redesign/testParams';
import { z } from 'zod';
import { characterAppearanceSchema, type CharacterAppearance } from './appearance';

/** 根骨、悟性、福緣、魅力、膽識 */
/** 轉世／祖祠天賦項；鍵名沿用舊存檔（2027-01-02 五項屬性已移除） */
export const talentKeys = ['genGu', 'wuXing', 'fuYuan', 'meiLi', 'danShi'] as const;
export type TalentKey = (typeof talentKeys)[number];

export const talentLabels: Record<TalentKey, string> = {
  genGu: '氣血',
  wuXing: '內力',
  fuYuan: '攻擊',
  meiLi: '防禦',
  danShi: '暴擊',
};

/** 心性：俠、邪、狂、惡 */
export const natureKeys = ['xia', 'xie', 'kuang', 'e'] as const;
export type NatureAttr = (typeof natureKeys)[number];

export const natureLabels: Record<NatureAttr, string> = {
  xia: '俠',
  xie: '邪',
  kuang: '狂',
  e: '惡',
};

export type NatureState = Record<NatureAttr, number>;

export interface NatureGate {
  min?: Partial<Record<NatureAttr, number>>;
  max?: Partial<Record<NatureAttr, number>>;
}

/** 天下四維 */
export const worldAttrKeys = ['order', 'danger', 'economy', 'rumors'] as const;
export type WorldAttr = (typeof worldAttrKeys)[number];

export const worldAttrLabels: Record<WorldAttr, string> = {
  order: '秩序',
  danger: '險惡',
  economy: '市面',
  rumors: '傳聞',
};


const injuryPartSchema = z.enum(['head', 'torso', 'arm', 'leg']);
const injuryTierSchema = z.enum(['light', 'heavy', 'crippled']);
const partialNatureSchema = z.partialRecord(z.enum(natureKeys), z.number());
const partialWorldSchema = z.partialRecord(z.enum(worldAttrKeys), z.number());

export const requirementSchema = z.object({
  minAge: z.number().optional(),
  maxAge: z.number().optional(),
  /** 修為境界上限（含）：超過就唔再出。未寫但有舊 maxAge 時按 LEGACY_MAX_AGE_TIER 換算 */
  maxTier: z.number().optional(),
  /** 修為境界下限（含）：未到就唔出（2026-11-28 境界事件包） */
  minTier: z.number().optional(),
  minNature: partialNatureSchema.optional(),
  maxNature: partialNatureSchema.optional(),
  flags: z.record(z.string(), z.union([z.boolean(), z.number(), z.string()])).optional(),
  notFlags: z.array(z.string()).optional(),
  sectRequired: z.boolean().optional(),
  noSect: z.boolean().optional(),
  minMoney: z.number().optional(),
  minHealth: z.number().optional(),
  minMartial: z.number().optional(),
  minReputation: z.number().optional(),
  /** 身有傷殘先出（奇遇醫殘） */
  hasCrippled: z.boolean().optional(),
  once: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  anyTag: z.array(z.string()).optional(),
});

export type EventRequirement = z.infer<typeof requirementSchema>;

export const effectSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('narrate'), text: z.string() }),
  z.object({ type: z.literal('nature'), delta: partialNatureSchema }),
  z.object({ type: z.literal('world'), delta: partialWorldSchema }),
  z.object({ type: z.literal('money'), amount: z.number() }),
  z.object({ type: z.literal('health'), amount: z.number() }),
  z.object({ type: z.literal('reputation'), amount: z.number() }),
  z.object({ type: z.literal('martial'), amount: z.number() }),
  z.object({ type: z.literal('flag'), key: z.string(), value: z.union([z.boolean(), z.number(), z.string()]) }),
  z.object({ type: z.literal('learnSkill'), skillId: z.string(), name: z.string().optional() }),
  z.object({ type: z.literal('joinSect'), sectId: z.string().optional(), sectName: z.string().optional() }),
  z.object({ type: z.literal('leaveSect') }),
  z.object({ type: z.literal('relationship'), npcId: z.string(), delta: z.number() }),
  z.object({ type: z.literal('lover'), npcId: z.string() }),
  z.object({ type: z.literal('worldFlag'), key: z.string(), value: z.union([z.boolean(), z.number(), z.string()]) }),
  z.object({ type: z.literal('die'), reason: z.string().optional() }),
  z.object({ type: z.literal('memory'), npcId: z.string(), text: z.string(), affinity: z.number().optional() }),
  z.object({ type: z.literal('grantGear'), gearId: z.string() }),
  z.object({ type: z.literal('maxHealth'), amount: z.number() }),
  z.object({ type: z.literal('maxQi'), amount: z.number() }),
  z.object({ type: z.literal('qi'), amount: z.number() }),
  z.object({ type: z.literal('condition'), id: z.string() }),
  z.object({ type: z.literal('injury'), tier: injuryTierSchema, part: injuryPartSchema.optional() }),
  z.object({ type: z.literal('cure_crippled'), part: injuryPartSchema.optional() }),
  z.object({
    type: z.literal('practice'),
    action: z.enum(['train_martial', 'train_internal', 'temper_body', 'forge', 'seek_master']),
  }),
]);

export type GameEffect = z.infer<typeof effectSchema>;

export const outcomeSchema = z.object({
  id: z.string().optional(),
  label: z.string().optional(),
  weight: z.number().optional(),
  chance: z.number().min(0).max(1).optional(),
  effects: z.array(effectSchema),
});

export const choiceSchema = z.object({
  id: z.string(),
  text: z.string(),
  /** 舊有文字推導規則使用的固定語意；文案改寫不改變心性、關路或RNG。 */
  mechanicsText: z.string().optional(),
  /**
   * 呢個選項係咪開打回合制交手。未寫：event 有 `combat` 標籤且唔係逃避選項先開打；
   * true／false 直接覆寫。唔再用 event id 估（2026-10-25 審計 A1）。
   */
  combat: z.boolean().optional(),
  /** 交手開始前的一句敘事。 */
  combatIntro: z.string().optional(),
  requirements: requirementSchema.optional(),
  outcomes: z.array(outcomeSchema).min(1),
});

export const gameEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string().optional(),
  tags: z.array(z.string()).optional(),
  weight: z.number().optional(),
  requirements: requirementSchema.optional(),
  choices: z.array(choiceSchema).min(1),
  /** 無選項時自動執行第一個 choice 的第一個 outcome */
  autoAdvance: z.boolean().optional(),
});

export type GameEvent = z.infer<typeof gameEventSchema>;
export type EventChoice = z.infer<typeof choiceSchema>;
export type EventOutcome = z.infer<typeof outcomeSchema>;

export interface LifeNpc {
  id: string;
  name: string;
  gender: 'male' | 'female';
  role: 'parent' | 'master' | 'lover' | 'rival' | 'friend' | 'stranger';
  affinity: number;
  memories: string[];
  alive: boolean;
}

export interface LifeSect {
  id: string;
  name: string;
  rank: 'outer' | 'inner' | 'elite' | 'elder';
  merit: number;
}

/** 部位傷勢（design/gdd/injury-system.md） */
export type InjuryPart = 'head' | 'torso' | 'arm' | 'leg';
export type InjuryTier = 'light' | 'heavy' | 'crippled';
export interface LifeInjury {
  part: InjuryPart;
  tier: InjuryTier;
  /** 剩餘月數；null＝傷殘（永久） */
  monthsLeft: number | null;
  /** 傷從何來（人物欄顯示） */
  cause: string;
}

export interface LifeCondition {
  id: string;
  name: string;
  monthsLeft: number;
  severity: number;
}

export interface WorldState {
  order: number;
  danger: number;
  economy: number;
  rumors: number;
  seasonMood: string;
  lastWorldShift: string;
}

export interface StoryState {
  chapter: number;
  title: string;
  goal: string;
  progress: number;
  nextMilestone: number;
}

/** 打造裝備（GearDef 形狀＋打造資料）；詳細型別見 core/life/forge.ts */
export interface ForgedGearRecord {
  id: string;
  name: string;
  slot: string;
  rarity: string;
  [key: string]: unknown;
}

/** 一次打造嘅逐敲紀錄：每敲揭開後嘅稀有度同全部已揭數值文字 */
export interface ForgeSessionRecord {
  itemId: string;
  tableRarity: string;
  finalRarity: string;
  heat: string;
  cost: number;
  strikes: { rarity: string; upgraded: boolean; lines: string[] }[];
  special?: string;
  seen: boolean;
}

/** 裝備欄：原三格必有；頭飾、鞋具、披風（2026-11-28）舊存檔可能冇，當空置 */
export interface EquipmentSlots {
  weapon: string | null;
  armor: string | null;
  accessory: string | null;
  head?: string | null;
  feet?: string | null;
  cloak?: string | null;
}

export interface MartialPreset {
  external: (string | null)[];
  internal: string | null;
  qinggong: string | null;
  equipment: EquipmentSlots;
}

export interface LifeCharacter {
  name: string;
  gender: 'male' | 'female';
  /** 純外觀：全系統共用，不提供能力或裝備加成。 */
  appearance?: CharacterAppearance;
  /** 舊存檔相容欄位；不再增長、顯示或參與玩法。 */
  age: number;
  alive: boolean;
  health: number;
  maxHealth: number;
  money: number;
  reputation: number;
  martial: number;
  qi: number;
  maxQi: number;
  /** 行動力：處理事件／勞動會耗損，隨時間回復；耗盡前會擋住新的事件抉擇 */
  actionPoints: number;
  birthplace: string;
  location: string;
  conditions: LifeCondition[];
  /** 部位傷勢；每部位最多一條。舊存檔無此欄＝無傷 */
  injuries?: LifeInjury[];
  /** 已移除嘅舊屬性：固定值，只為資料格式相容（data/redesign/baseStats.ts） */
  attributes: Record<TalentKey, number>;
  /** 心性：俠、邪、狂、惡 */
  nature: NatureState;
  skills: string[];
  /** 武學階位 0–3：略有小成→神乎其技 */
  skillRanks: Record<string, number>;
  /** 朝下一階累積的戰鬥等值進度 */
  skillProgress: Record<string, number>;
  /** 升至下一階所需戰鬥等值次數 */
  skillAdvanceNeed: Record<string, number>;
  gear: string[];
  equipment: EquipmentSlots;
  /** 主修：招式／內功／身法各一門（未揀＝預設第一門學識嘅，見 core/life/schools.ts） */
  mainArts?: { external?: string; internal?: string; qinggong?: string };
  /** 五格外功；內功及身法獨立保存。 */
  equippedArts?: (string | null)[];
  supportArts?: { internal: string | null; qinggong: string | null };
  /** 普通配搭沿用原欄位；對戰配搭獨立保存並共用收藏。 */
  combatLoadout?: MartialPreset;
  /** 鍛造台存量（按稀有度；2026-11-28，見 design/gdd/forge-system.md） */
  forgeTables?: Partial<Record<'common' | 'fine' | 'rare' | 'epic' | 'mythic' | 'divine', number>>;
  /** 打造裝備定義（形狀同 data/equipment/catalog.ts GearDef，id 以 forged: 開頭；讀檔時登記） */
  forgedGear?: ForgedGearRecord[];
  /** 最近一次打造嘅逐敲紀錄（未播完嘅動畫可以重播） */
  forgeLast?: ForgeSessionRecord | null;
  /** 裝備重鍊：未決定取捨嘅新詞條（同一件裝備 id） */
  forgeReroll?: ForgedGearRecord | null;
  /** 兵器淬鍊星數（兵器 id → 星；2026-12-22，見 design/gdd/weapon-refine.md） */
  weaponRefine?: Record<string, number>;
  /** 淬鐵存量（淬鍊材料） */
  quenchIron?: number;
  /** 秘笈升階（帳戶家族收藏嘅鏡像，畀戰鬥計威力用；見 core/life/gacha.ts） */
  manualStars?: Record<string, number>;
  /** 武學突破重數（帳戶收藏嘅鏡像；見 core/life/artBreak.ts） */
  artBreaks?: Record<string, number>;
  /** 外功七卷：已得嘅卷號（1–7）；冇記錄＝只有卷一 */
  volumes?: Record<string, number[]>;
  sectId: string | null;
  /** 門中地位 0記名弟子–7掌門；名稱依 content/sects/sects.json。 */
  sectStanding: number;
  loverId: string | null;
  /** 已有子女數 */
  childrenCount: number;
  /** 此生子女上限（開局 1–5） */
  childrenMax: number;
  monthsSinceLastBirth: number;
  flags: Record<string, boolean | number | string>;
  family: {
    fatherName?: string;
    motherName?: string;
    childrenNames?: string[];
  };
  stats: {
    yearsLived: number;
    eventsSeen: number;
    combats: number;
    combatsWon: number;
    lovers: number;
    wealthPeak: number;
    monthsLived: number;
  };
  /** 放置修為：實時累積、到頂需突破先可再升 */
  cultivation: {
    /** 現時境界內已累積嘅修為 */
    xp: number;
    /** 境界索引，對應 core/life/cultivation.ts 嘅 CULTIVATION_TIERS */
    tier: number;
    /** 境界滿咗之後暫存嘅修為（有上限），突破後撥入新境界；舊存檔冇＝0 */
    reserve?: number;
    /** 分段境界（先天之境至破碎虛空）嘅段數：0 初期、1 中期、2 後期、3 圓滿 */
    stage?: number;
  };
}

export interface PendingEvent {
  eventId: string;
  year: number;
  month?: number;
  kind?: 'ordinary' | 'special' | 'story';
}

/** 華山論劍報名快照（可對戰、可存檔） */
export interface ContestantBuild {
  appearance?: CharacterAppearance;
  id: string;
  name: string;
  martial: number;
  reputation?: number;
  age?: number;
  /** 新人物快照已包含裝備上限；舊快照保持原有加法語義。 */
  capsIncludeGear?: boolean;
  /** 裝備品階威力已計入（EA0.179.0）；舊快照冇，重播用原數 */
  gearPower?: boolean;
  maxHealth: number;
  maxQi: number;
  /** 只有移除屬性之前嘅舊快照先有；重播舊賽果要用返佢 */
  attributes?: Record<TalentKey, number>;
  /** 轉世天賦（已換算做數值） */
  talent?: { attack: number; defense: number; critRate: number };
  skills: string[];
  skillRanks: Record<string, number>;
  gear: string[];
  equipment: LifeCharacter['equipment'];
  isPlayer?: boolean;
  /** 外功七卷：自動比武用嘅外功同已得卷號 */
  autoArt?: string;
  autoVols?: number[];
  /** 每回合輪一門：輪替次序同各自已得卷（冇就淨用 autoArt） */
  autoArts?: { id: string; vols: number[] }[];
  manualStars?: Record<string, number>;
  /** 武學突破重數（帳戶收藏嘅鏡像；見 core/life/artBreak.ts） */
  artBreaks?: Record<string, number>;
}

export interface HuashanBracketMatch {
  id: string;
  round: 1 | 2 | 3;
  aId: string;
  bId: string;
  winnerId?: string;
  log?: string[];
  resolved: boolean;
}

/** 自動戰鬥演出：逐招紀錄（玩家方 vol＝外功第幾卷） */
/** 敵人特性 id（同 data/foes/traits.ts FoeTraitId 一致） */
export type CombatTraitId = 'guard' | 'charge' | 'drain' | 'combo' | 'thorns' | 'enrage';
/** 一次特性觸發（演出彈字用） */
export interface CombatTraitFx {
  kind: CombatTraitId;
  value: number;
}

/** 只供演出：已經由戰鬥結算套用嘅敵方狀態。 */
export type CombatFoeCue = 'bleed' | 'stagger' | 'break';

export interface CombatReplayHit {
  side: 'player' | 'foe';
  moveName: string;
  vol?: number;
  skillId?: string;
  /** 只記核心明確提供嘅暴擊；缺省唔以卷數推測。 */
  crit?: boolean;
  /** 今招造成嘅傷害（0＝落空／被架） */
  damage: number;
  playerHp: number;
  foeHp: number;
  /** 今招觸發嘅敵人特性（鐵布衫、反震、蓄力、狂怒、噬血、連擊） */
  traitFx?: CombatTraitFx[];
  foeCue?: CombatFoeCue;
  /** 蛇盤當次實際疊層，5 代表毒發。 */
  venom?: number;
  heroBleed?: boolean;
  /** 三派相剋：今招剋中／被剋 */
  school?: 'win' | 'lose';
}

export interface CombatReplay {
  playerAppearance?: CharacterAppearance;
  foeAppearance?: CharacterAppearance;
  title: string;
  playerName: string;
  foeName: string;
  playerMaxHp: number;
  foeMaxHp: number;
  startPlayerHp: number;
  startFoeHp: number;
  /** 敵人係首領（演出用大隻剪影） */
  foeBoss?: boolean;
  /** 敵人層級（精英金邊、首領朱砂邊） */
  foeTier?: 'minion' | 'elite' | 'boss';
  /** 敵人特性（光環色、登場名牌） */
  foeTrait?: CombatTraitId;
  /** 敵人名號 */
  foeTitle?: string;
  /** 對手流派（三派相剋） */
  foeSchool?: 'xueren' | 'jingang' | 'qingling';
  /** 玩家主修外功（顯示七卷用） */
  artId?: string;
  /** 玩家已得嘅卷 */
  vols?: number[];
  /** 自動戰鬥輪替嘅外功（每回合輪一門）同各自已得嘅卷 */
  arts?: { id: string; vols: number[] }[];
  rounds: { round: number; hits: CombatReplayHit[] }[];
  outcome: 'resolve' | 'won' | 'lost' | 'ended';
}

/** 單淘汰八強賽（P0：幽靈對手） */
export interface HuashanBracketState {
  seasonKey: string;
  contestants: Record<string, ContestantBuild>;
  playerId: string;
  matches: HuashanBracketMatch[];
  pendingMatchId?: string;
  status: 'active' | 'completed';
  placement?: number;
  lastDuelLog?: string[];
  /** 最近一場（玩家）論劍嘅自動戰鬥演出 */
  lastDuelReplay?: CombatReplay;
}

export const huashanBracketSchema = z
  .object({
    seasonKey: z.string(),
    contestants: z.record(z.string(), z.any()),
    playerId: z.string(),
    matches: z.array(
      z.object({
        id: z.string(),
        round: z.union([z.literal(1), z.literal(2), z.literal(3)]),
        aId: z.string(),
        bId: z.string(),
        winnerId: z.string().optional(),
        log: z.array(z.string()).optional(),
        resolved: z.boolean(),
      }),
    ),
    pendingMatchId: z.string().optional(),
    status: z.enum(['active', 'completed']),
    placement: z.number().optional(),
    lastDuelLog: z.array(z.string()).optional(),
    lastDuelReplay: z.any().optional(),
  })
  .optional();

/** 自立門派徒弟：獨立成長軌跡（唔同於玩家本人嘅武學階位系統，簡化版） */
export interface Disciple {
  id: string;
  name: string;
  gender: 'male' | 'female';
  /** 資質 0–100，收徒時擲出，決定成長速度 */
  aptitude: number;
  /** 忠誠 0–100，過低會離門 */
  loyalty: number;
  /** 主修武學（傳自師父） */
  skillId: string;
  /** 階位 0–3，同玩家武學階位同一套稱謂 */
  rank: number;
  progress: number;
  advanceNeed: number;
  monthsWithSect: number;
  status: 'training' | 'graduated' | 'left' | 'died';
}

/** 玩家自立嘅門派（有別於 sects：加入既有門派） */
export interface FoundedSect {
  id: string;
  name: string;
  founderName: string;
  foundedYear: number;
  /** 門派聲望，累積轉化做江湖排名加成 */
  fame: number;
  disciples: Disciple[];
  maxDisciples: number;
}

/** 舊版滿階用Infinity，JSON會變null；只承接為不可再升的有限門檻。 */
const savedAdvanceNeedSchema = z.preprocess(
  value => value === null || value === Number.POSITIVE_INFINITY ? Number.MAX_SAFE_INTEGER : value,
  z.number(),
);

/** 自立門派亦須經真驗證保存，不能被根狀態schema當未知欄位丟走。 */
export const foundedSectSchema = z.object({
  id:z.string(), name:z.string(), founderName:z.string(), foundedYear:z.number(), fame:z.number(), maxDisciples:z.number(),
  disciples:z.array(z.object({
    id:z.string(), name:z.string(), gender:z.enum(['male','female']), aptitude:z.number(), loyalty:z.number(),
    skillId:z.string(), rank:z.number(), progress:z.number(), advanceNeed:savedAdvanceNeedSchema,
    monthsWithSect:z.number(), status:z.enum(['training','graduated','left','died']),
  })),
}).nullable().optional();

/** 值得全屏儀式特效嘅時刻（UI 逐個播放後由 store 移除） */
export type LifeMoment =
  | { kind: 'learn'; name: string }
  | { kind: 'rank'; name: string; rank: number; rankName: string }
  | { kind: 'title'; label: string; tier: number }
  | { kind: 'injury'; part: InjuryPart; tier: InjuryTier }
  | { kind: 'cure'; part: InjuryPart }
  | { kind: 'loot'; gearId: string };

export interface LifeGameState {
  version: 1;
  seed: number;
  court?: Court;
  rngState: string;
  year: number;
  month: number;
  character: LifeCharacter;
  npcs: Record<string, LifeNpc>;
  sects: Record<string, { id: string; name: string }>;
  /** 玩家自立門派（開宗立派），未開宗時為 undefined */
  foundedSect?: FoundedSect | null;
  world: WorldState;
  story: StoryState;
  specialEventCountdown: number;
  worldFlags: Record<string, boolean | number | string>;
  completedEvents: string[];
  /** 近期出現過的事件（用於約 50 月內去重） */
  recentEvents?: { id: string; at: number }[];
  /** 路遇交手倒數：約 6–12 月遇敵一次 */
  combatEncounterCountdown?: number;
  /** 首領奇遇倒數：約 4–9 月檢一次 */
  bossEncounterCountdown?: number;
  pending: PendingEvent | null;
  pendingCombat?: PendingCombat | null;
  /** 新獲裝備待確認是否換上（彈窗詢問，見 InkGearCompareModal） */
  pendingGearCompare?: { gearId: string } | null;
  /** 待播特效時刻（學新武學／武學升階／稱號晉升），見 core/life/moments.ts */
  moments?: LifeMoment[];
  /** 本月剩餘修煉行動次數（每月三次） */
  practiceActionsLeft?: number;
  lifeLog: string[];
  phase: 'create' | 'playing' | 'summary';
  summaryText?: string;
  tab?: 'home' | 'person' | 'jianghu' | 'practice';
  /** 華山論劍淘汰賽（幽靈對手 P0） */
  huashan?: HuashanBracketState;
  /** 短弧因緣（非章節） */
  lifeArc?: {
    id: string;
    title: string;
    beat: number;
    maxBeats: number;
    npcId: string;
    monthsLeft: number;
    branch?: 'severed' | 'bonded';
  };
}

/** 裝備獨特效果的戰鬥形狀（實際定義在 data/equipment/catalog.ts 嘅 GearSpecialEffect） */
export interface CombatGearSpecial {
  kind: 'burst' | 'stun_proc' | 'revive' | 'dodge_counter';
  name: string;
  description: string;
  chance?: number;
  power?: number;
}

/** 內功／輕功嘅場上特色總和（core/life/artPassives.ts） */
export interface ArtPassives {
  attackPct?: number;
  lifesteal?: number;
  lowHpAttack?: number;
  hpRegen?: number;
  startWard?: number;
  controlResist?: number;
  rally?: number;
  opener?: number;
  dodgeQi?: number;
  qiPower?: number;
  critBonus?: number;
  counter?: number;
  phantom?: number;
}

export interface CombatFighterState {
  appearance?: CharacterAppearance;
  name: string;
  hp: number;
  maxHp: number;
  qi: number;
  maxQi: number;
  attack: number;
  defense: number;
  hitBonus: number;
  /** 閃避加成：降低敵方命中機率（0–0.45 建議上限） */
  evasion: number;
  qiRegen: number;
  qiRegenPercent?: number;
  /** 事件對手的整次連段數；不會逐段再扣內力。 */
  actionHits?: number;
  blind: number;
  isPlayer: boolean;
  stun: number;
  /** 解暈後保護至下一次正常行動完成。 */
  stunProtected?: boolean;
  controlResistance?: number;
  bleedDamage: number;
  bleedTurns: number;
  /** 破綻：受傷多幾成、仲有幾多回合 */
  sunder?: number;
  sunderTurns?: number;
  defenseMod: number;
  reflect: number;
  /** 蓄勢：下一擊威力倍率加成 */
  chargeBonus: number;
  /** 裝備附加（戰鬥推演用） */
  gearPierce?: number;
  gearLifesteal?: number;
  gearBleedChance?: number;
  /** 已裝備嘅紫（epic）以上獨特效果（形狀對應 data/equipment/catalog.ts 嘅 GearSpecialEffect） */
  gearSpecials?: CombatGearSpecial[];
  /** 復活型特效（如金絲軟甲）本場戰鬥已用過 */
  usedGearRevive?: boolean;
  /** 披風反擊：每次輪到自己行動前最多還一擊 */
  usedGearCounter?: boolean;
  /** 內功運轉模式 id（龜息／虎嘯／鶴翔／蛇盤），null／缺省＝未運轉 */
  internalMode?: string | null;
  /** 本派（三派相剋：對手出招以呢個計剋制） */
  school?: 'xueren' | 'jingang' | 'qingling';
  /** 內功輕功場上特色 */
  arts?: ArtPassives;
  /** 護體氣勁：先替氣血擋傷 */
  ward?: number;
  /** 下一次出手傷害減幾成（卸勁） */
  weakened?: number;
  /** 仲可以必閃幾多擊 */
  phantomLeft?: number;
  /** 本場已翻身 */
  rallied?: boolean;
  /** 蛇盤模式疊毒層數 */
  venomStacks?: number;
  /** 武學等值（等級壓制用；玩家＝角色武學，敵人＝按難度換算） */
  martial?: number;
}

export interface PendingCombat {
  id: string;
  source: 'spar' | 'event' | 'bandit' | 'road';
  title: string;
  turn: number;
  phase: 'player' | 'enemy' | 'resolve' | 'ended';
  player: CombatFighterState;
  foe: CombatFighterState;
  log: string[];
  usedExternalSkillIds: string[];
  /** 招式剩餘冷卻回合（moveId → 回合數） */
  moveCooldowns?: Record<string, number>;
  /** 本輪剛設冷卻、下一輪結束時才遞減 */
  cooldownSkipTick?: string[];
  rewardOnWin?: {
    money?: number;
    reputation?: number;
    martial?: number;
    gearId?: string;
    skillId?: string;
    skillName?: string;
  };
  rewardOnLose?: { money?: number; reputation?: number };
  eventId?: string;
  foePower?: 'weak' | 'normal' | 'strong' | 'boss';
  /** 首領二階段是否已觸發 */
  bossPhase2?: boolean;
  /** 已取消（2026-11-29）：舊存檔可能仍有，唔再生效 */
  lifeOrDeath?: boolean;
  /** 已取消（2026-11-29）：舊存檔可能仍有，唔再生效 */
  riskConfirmed?: boolean;
  /** 玩家最近出招 id 歷史（連招系統用，最多 3 招） */
  moveHistory?: string[];
  /** 最近一回合雙方架勢（虛／實／架），供架勢視覺化顯示 */
  lastPlayerStance?: 'xu' | 'shi' | 'jia';
  lastFoeStance?: 'xu' | 'shi' | 'jia';
  /** 本場曾否燃燒真氣絕地反擊（戰後留內傷） */
  usedDesperateBurn?: boolean;
  /** 敵方是否已跪地求饒（可選「廢武功」處置） */
  foeSurrendered?: boolean;
  /** 敵人最近一招名（自動戰鬥演出用） */
  lastFoeMoveName?: string;
  /** 敵人層級（第 20 項敵人圖鑑：小兵／精英／首領） */
  foeTier?: 'minion' | 'elite' | 'boss';
  /** 敵人特性（data/foes/traits.ts；精英係首領特性弱化版） */
  foeTrait?: CombatTraitId;
  /** 敵人名號（圖鑑有先有） */
  foeTitle?: string;
  /** 敵人已出手次數（蓄力計數） */
  foeTraitStrikes?: number;
  /** 最近一次出手觸發嘅特性（自動戰鬥演出用；每次 playerCombatTurn 重設） */
  lastTraitFx?: CombatTraitFx[];
}

export const lifeCharacterSchema = z.object({
  name: z.string(),
  gender: z.enum(['male', 'female']),
  appearance: characterAppearanceSchema.optional().catch(undefined),
  age: z.number(),
  alive: z.boolean(),
  health: z.number(),
  maxHealth: z.number(),
  money: z.number(),
  reputation: z.number(),
  martial: z.number(),
  qi: z.number().default(80),
  maxQi: z.number().default(120),
  actionPoints: z.number().default(100),
  birthplace: z.string().default('千燈鎮'),
  location: z.string().default('千燈鎮'),
  conditions: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        monthsLeft: z.number(),
        severity: z.number(),
      }),
    )
    .default([]),
  injuries: z
    .array(
      z.object({
        part: injuryPartSchema,
        tier: injuryTierSchema,
        monthsLeft: z.number().nullable(),
        cause: z.string(),
      }),
    )
    .optional(),
  attributes: z.record(z.enum(talentKeys), z.number()),
  nature: z
    .object({
      xia: z.number(),
      xie: z.number(),
      kuang: z.number(),
      e: z.number(),
    })
    .default({ xia: 12, xie: 8, kuang: 10, e: 6 }),
  skills: z.array(z.string()),
  skillRanks: z.record(z.string(), z.number()).default({}),
  skillProgress: z.record(z.string(), z.number()).default({}),
  skillAdvanceNeed: z.record(z.string(), savedAdvanceNeedSchema).default({}),
  gear: z.array(z.string()).default(['old-sword', 'plain-robe']),
  equipment: z
    .object({
      weapon: z.string().nullable(),
      armor: z.string().nullable(),
      accessory: z.string().nullable(),
      head: z.string().nullable().optional(),
      feet: z.string().nullable().optional(),
      cloak: z.string().nullable().optional(),
    })
    .default({ weapon: 'old-sword', armor: 'plain-robe', accessory: null }),
  mainArts: z
    .object({ external: z.string().optional(), internal: z.string().optional(), qinggong: z.string().optional() })
    .optional(),
  equippedArts: z.array(z.string().nullable()).max(MARTIAL_LOADOUT_LIMIT).optional(),
  supportArts: z.object({ internal: z.string().nullable(), qinggong: z.string().nullable() }).optional(),
  combatLoadout: z.object({
    external: z.array(z.string().nullable()).max(MARTIAL_LOADOUT_LIMIT),
    internal: z.string().nullable(), qinggong: z.string().nullable(),
    equipment: z.object({
      weapon: z.string().nullable(), armor: z.string().nullable(), accessory: z.string().nullable(),
      head: z.string().nullable().optional(), feet: z.string().nullable().optional(), cloak: z.string().nullable().optional(),
    }),
  }).optional(),
  forgeTables: z.record(z.string(), z.number()).optional(),
  forgedGear: z.array(z.object({ id: z.string(), name: z.string(), slot: z.string(), rarity: z.string() }).passthrough()).optional(),
  forgeReroll: z.object({ id: z.string(), name: z.string(), slot: z.string(), rarity: z.string() }).passthrough().nullable().optional(),
  forgeLast: z.object({
    itemId: z.string(), tableRarity: z.string(), finalRarity: z.string(), heat: z.string(), cost: z.number(),
    strikes: z.array(z.object({ rarity: z.string(), upgraded: z.boolean(), lines: z.array(z.string()) })),
    special: z.string().optional(), seen: z.boolean(),
  }).nullable().optional(),
  weaponRefine: z.record(z.string(), z.number()).optional(),
  quenchIron: z.number().optional(),
  manualStars: z.record(z.string(), z.number()).optional(),
  artBreaks: z.record(z.string(), z.number()).optional(),
  volumes: z.record(z.string(), z.array(z.number())).optional(),
  sectId: z.string().nullable(),
  sectStanding: z.number().default(0),
  loverId: z.string().nullable(),
  childrenCount: z.number().default(0),
  childrenMax: z.number().default(3),
  monthsSinceLastBirth: z.number().default(99),
  flags: z.record(z.string(), z.union([z.boolean(), z.number(), z.string()])),
  family: z.object({
    fatherName: z.string().optional(),
    motherName: z.string().optional(),
    childrenNames: z.array(z.string()).optional(),
  }),
  stats: z.object({
    yearsLived: z.number(),
    eventsSeen: z.number(),
    combats: z.number(),
    combatsWon: z.number(),
    lovers: z.number(),
    wealthPeak: z.number(),
    monthsLived: z.number().default(0),
  }),
  cultivation: z
    .object({
      xp: z.number(),
      tier: z.number(),
      /** 分段境界嘅段數（0–3）；舊存檔冇＝0 */
      stage: z.number().int().min(0).max(3).optional(),
      reserve: z.number().min(0).optional(),
    })
    .default({ xp: 0, tier: 0 }),
});

export const lifeGameStateSchema = z.object({
  version: z.literal(1),
  seed: z.number(),
  court: courtSchema.optional(),
  rngState: z.string(),
  year: z.number(),
  month: z.number().default(1),
  character: lifeCharacterSchema,
  npcs: z.record(
    z.string(),
    z.object({
      id: z.string(),
      name: z.string(),
      gender: z.enum(['male', 'female']),
      role: z.enum(['parent', 'master', 'lover', 'rival', 'friend', 'stranger']),
      affinity: z.number(),
      memories: z.array(z.string()),
      alive: z.boolean(),
    }),
  ),
  sects: z.record(z.string(), z.object({ id: z.string(), name: z.string() })),
  foundedSect: foundedSectSchema,
  world: z
    .object({
      order: z.number(),
      danger: z.number(),
      economy: z.number(),
      rumors: z.number(),
      seasonMood: z.string(),
      lastWorldShift: z.string(),
    })
    .default({
      order: 55,
      danger: 30,
      economy: 50,
      rumors: 35,
      seasonMood: '平穩',
      lastWorldShift: '千燈鎮外風聲尚穩。',
    }),
  story: z
    .object({
      chapter: z.number(),
      title: z.string(),
      goal: z.string(),
      progress: z.number(),
      nextMilestone: z.number(),
    })
    .default({
      chapter: 1,
      title: '千燈初醒',
      goal: '在千燈鎮立足，認識江湖的第一批人。',
      progress: 0,
      nextMilestone: 6,
    }),
  specialEventCountdown: z.number().default(12),
  worldFlags: z.record(z.string(), z.union([z.boolean(), z.number(), z.string()])),
  completedEvents: z.array(z.string()),
  recentEvents: z
    .array(z.object({ id: z.string(), at: z.number() }))
    .optional()
    .default([]),
  combatEncounterCountdown: z.number().optional().default(8),
  bossEncounterCountdown: z.number().optional().default(6),
  pending: z
    .object({
      eventId: z.string(),
      year: z.number(),
      month: z.number().optional(),
      kind: z.enum(['ordinary', 'special', 'story']).optional(),
    })
    .nullable(),
  pendingCombat: z.any().nullable().optional(),
  pendingGearCompare: z.object({ gearId: z.string() }).nullable().optional(),
  moments: z
    .array(
      z.union([
        z.object({ kind: z.literal('learn'), name: z.string() }),
        z.object({ kind: z.literal('rank'), name: z.string(), rank: z.number(), rankName: z.string() }),
        z.object({ kind: z.literal('title'), label: z.string(), tier: z.number() }),
        z.object({ kind: z.literal('injury'), part: injuryPartSchema, tier: injuryTierSchema }),
        z.object({ kind: z.literal('cure'), part: injuryPartSchema }),
        z.object({ kind: z.literal('loot'), gearId: z.string() }),
      ]),
    )
    .optional(),
  practiceActionsLeft: z.number().default(3),
  lifeLog: z.array(z.string()),
  phase: z.enum(['create', 'playing', 'summary']),
  summaryText: z.string().optional(),
  tab: z.enum(['home', 'person', 'jianghu', 'practice']).optional(),
  huashan: huashanBracketSchema,
  lifeArc: z
    .object({
      id: z.string(),
      title: z.string(),
      beat: z.number(),
      maxBeats: z.number(),
      npcId: z.string(),
      monthsLeft: z.number(),
      branch: z.enum(['severed', 'bonded']).optional(),
    })
    .optional(),
});
