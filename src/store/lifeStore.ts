import type { Entrance } from '@data/redesign/entrances';
import { creditWeekPacks, type WeekPack } from '@core/life/weekPacks';
import type {CourtAction,Strike} from '@interfaces/trainingCourt';
import type { ForgeFailReason, ForgeRequest } from '@core/life/forge';
import type { WorldBossFightResult } from '@core/life/worldBoss';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { CombatReplay, LifeGameState, LifeMoment } from '@interfaces/lifeEngine';
import type { LearnMoment } from '@core/life/moments';
import type { BreakthroughResult } from '@core/life/cultivation';
import type { CoachHint } from '@core/life/coachHints';
import { fullCatalog } from '@core/life/eventEngine';
import { subscribeEventOverrides } from '@core/life/eventOverrides';
import { schedulePersist } from './persistSchedule';
import { type PracticeActionId } from '@core/life/actions';
import { type CombatFoeDisposition } from '@core/life/combat';
import { createCharacterSlice } from './slices/characterSlice';
import { createEventSlice } from './slices/eventSlice';
import { createCombatSlice } from './slices/combatSlice';
import { createProgressionSlice } from './slices/progressionSlice';

/** 隨手機覆寫熱更新；勿在模組頂層固定死引用 */
let CATALOG = fullCatalog();
subscribeEventOverrides(() => {
  CATALOG = fullCatalog();
});

export interface LastResult {
  title: string;
  feedback: string;
  deltas: string[];
  choiceText: string;
  learnBeforeText?: LearnMoment[];
  /** 交手結果（2026-12-20 統一戰鬥畫面）：有就用統一結算頁顯示 */
  battle?: BattleOutcome;
}

/** 事件交手結果：勝（true）、敗（false）、遁走或收場（null） */
export interface BattleOutcome {
  won: boolean | null;
  foe: string;
  /** 0–3；只有打贏先有 */
  stars?: 0 | 1 | 2 | 3;
  fled?: boolean;
  /** 輸咗先有：變強建議 */
  tip?: import('@core/life/battleCompare').StrengthTip | null;
}

/** 閉關所得（離線收益）彈窗資料 */
export interface OfflineGainInfo {
  xp: number;
  /** 離線期間累積入「待收成」嘅銀兩 */
  silver?: number;
  /** 實際計咗幾多離線時間（ms，已按上限截斷） */
  countedMs: number;
  /** 離開時間長過上限，多出嚟嘅修持流走咗 */
  timeCapped: boolean;
  /** 境界已滿：多出嘅修為入咗儲備 */
  tierCapped: boolean;
  /** 其中入咗儲備嘅修為 */
  reserveXp: number;
  /** 儲備都滿咗，有修為流走 */
  reserveCapped: boolean;
}

export interface LifeStore {
  state: LifeGameState | null;
  debugOpen: boolean;
  bootstrapped: boolean;
  sealText: string | null;
  flashLines: string[];
  /** 付費修煉連撳：飄字資料（唔彈結果卡）；seq 遞增 */
  practiceBurst: { seq: number; actionId: PracticeActionId; lines: string[]; insight: boolean } | null;
  lastResult: LastResult | null;
  creating: boolean;
  scheduleChapter: () => void;
  bootstrap: () => Promise<void>;
  beginCreate: () => void;
  cancelCreate: () => void;
  newLife: (opts?: import('@core/life/gameState').CreateLifeOptions | number) => Promise<boolean>;
  continueLife: () => Promise<boolean>;
  advanceMonth: () => void;
  /** 主動歸隱傳位（第 8 境起）：結束今世入總結頁，傳承同死亡一樣 */
  retire: () => void;
  choose: (choiceId: string) => void;
  /** 無可選抉擇時暫避；label：顯示喺結果嘅所擇（例如「一笑置之」） */
  dismissEvent: () => void;
  dismissCoach: () => void;
  /** 首次展示即保存已讀；不變更任務、裝備或獎勵。 */
  markCoachSeen: (hint: CoachHint) => void;
  /** 只重開提示，不重設實際進度或已領獎勵。 */
  resumeCoach: () => void;
  /** 補足今日好友送嘅礦洞精力，回傳得幾多 */
  settleGifts: (day: string, claimed: number) => number;
  openEntrance: (id: Entrance) => void;
  /** 比較前修復舊版遺失的已得試煉兵器，不代玩家換裝。 */
  prepareNewbieEquipment: () => void;
  /** 免費保存純外觀，不改裝備、配搭、能力或獎勵。 */
  setAppearance: (value: import('@interfaces/appearance').CharacterAppearance) => boolean;
  /** 門派會武本屆席次：記本屆榮銜（職位服）並排一次本屆俸祿玉石 */
  recordSectWarSeat: (seat: import('@core/life/sectWarHonor').SectWarSeat) => void;
  /** 特效時刻播完：移出佇列（見 core/life/moments.ts） */
  ackMoment: (moment: LifeMoment) => void;
  trainCourt:(action:CourtAction)=>Strike|null;
  practice: (actionId: PracticeActionId, opts?: { sectId?: string; artId?: string; insight?: boolean }) => void;
  combatMove: (moveId: string) => void;
  /** 自動戰鬥：計好成場（未套用），畀介面逐招演出 */
  combatAuto: () => void;
  /** 自動戰鬥演出完／跳過：套用結果 */
  combatAutoCommit: () => void;
  /** 自動戰鬥演出中：演出資料＋打完嘅狀態 */
  combatReplay: { replay: CombatReplay; next: LifeGameState; logs: string[] } | null;
  /** 五格外功＋獨立內功及身法；指定欄位先替換，收藏武學可同時習得。 */
  setTitles: (ids: readonly string[]) => boolean;
  checkTitles: (announce: boolean) => void;
  receiveRankTitles: (proof: { crown: boolean | undefined; four: boolean }) => void;
  setMartialSlot: (slot: number, skillId: string | null, preset?: 'normal' | 'duel') => boolean;
  /** 舊入口兼容，人物介面改用五格裝備。 */
  /** 新手試煉：開打（贏咗得有用裝備） */
  startNewbieTrial: () => void;
  /** 主線第十二幕〈試刀〉 */
  startChapterDuel: () => void;
  combatSetInternalMode: (modeId: string | null) => void;
  combatResolveFoe: (disposition: CombatFoeDisposition) => void;
  clearResult: () => void;
  setTab: (tab: NonNullable<LifeGameState['tab']>) => void;
  setDebugOpen: (open: boolean) => void;
  importState: (state: LifeGameState) => void;
  clearSeal: () => void;
  /** 華山論劍全服週賽：領取上屆名次獎勵（每屆一次） */
  huashanClaim: (season: string, placement: number, wins: (1 | 2 | 3)[]) => void;
  /** 華山四絕：記低本週稱號（announce＝自己揀，出結果卡） */
  huashanSijue: (key: import('@data/redesign/sijueParams').SijueKey, week: string, announce: boolean) => void;
  /** 免費換裝（不耗修煉次數） */
  equipOwned: (gearId: string, preset?: 'normal' | 'duel') => void;
  /** 全服總覽回報：記低預計排名段；全服討伐成功而自己有出手就記低，下週論功多一台 */
  worldBossSharedWin: (rankTier?: number) => void;
  /** 世界首領：換週後派上週獎勵（server＝伺服器定案嘅排名段），回傳提示文字 */
  worldBossClaim: (server?: { tier?: number; sharedWin?: boolean }) => string[];
  /** 多人季末獎勵：領鍛造台（玉石由伺服器入帳），回傳敘事行 */
  seasonRewardClaim: (rewards: import('@core/life/seasonRewards').SeasonRewardRecord[] | undefined) => string[];
  /** 幫會每日共修獎勵（每段一次） */
  guildCoClaim: (co: import('@core/life/guildCo').GuildCoView | undefined) => string[];
  /** 頻道山賊獎勵（伺服器 banditRewards，高水位領一次） */
  banditRewardClaim: (rewards: import('@interfaces/online').OnlineBanditReward[] | undefined) => string[];
  /** 世界首領挑戰一次（shared＝全服模式由伺服器計好嘅結果） */
  worldBossChallenge: (shared?: { ratio: number; sharedWin?: boolean; rankTier?: number }) =>
    | { ok: true; result: WorldBossFightResult | null; ratio: number; newBest: boolean }
    | { ok: false; reason: 'no_tries' | 'not_playing' };
  /** 鍛造台：打造（結果即時存檔，之後介面播動畫） */
  forgeStart: (req: ForgeRequest) => { ok: boolean; reason?: ForgeFailReason };
  /** 鍛造動畫播完或跳過 */
  /** 三張同品鍛造台合成高一品；回傳新品階，唔得就 null */
  forgeMerge: (rarity: import('@data/equipment/catalog').GearRarity) => import('@data/equipment/catalog').GearRarity | null;
  forgeMarkSeen: () => void;
  /** 裝備重鍊：付銀兩出新詞條，再揀換唔換 */
  reforge: (id: string) => boolean;
  resolveReforge: (takeNew: boolean) => void;
  /** 轉世：分配天賦點後重置今世；唔符合條件回傳 false */
  rebirth: (plan: import('@core/life/rebirth').TalentPlan) => boolean;
  /** 熔煉打造品，退回部分銀兩 */
  meltForged: (id: string) => { ok: boolean; refund: number; reason?: string };
  /** 兵器淬鍊一次（銀兩＋淬鐵） */
  refineWeapon: (id: string) => import('@core/life/weaponRefine').RefineResult;
  /** 拆解兵器得淬鐵（打造品另退銀兩） */
  dismantleWeapon: (id: string) => { ok: boolean; reason?: string; iron: number; silver: number };
  /** 「獲得新裝備」彈窗：換上或先收好 */
  resolveGearCompare: (action: 'equip' | 'keep') => void;
  foundSect: (sectName: string) => void;
  recruitDisciple: () => void;
  teachDisciple: (discipleId: string) => void;
  /** 放置修為：實時累積（deltaSeconds 由 UI 嘅 ticker 計出） */
  takePill: () => void;
  readChapter: (page: number, answer?: '甲' | '乙') => void;
  tickCultivation: (deltaSeconds: number) => void;
  /** 主畫面切磋演武：俠客每擊中敵影一次嘅修為回饋，回傳實際入賬數（0＝已到頂或未開局） */
  sparStrike: () => number;
  sparFoeDefeated: (usedArts: string[]) => void;
  /** 演武台：首領倒下過關（銀兩＋修為），記低去到第幾關；回傳實際獎勵 */
  sparStageClear: (clearedStage: number) => { silver: number; xp: number; jade: number; iron: number; table: string | null };
  /** 演武台：敗退後記低退返嘅關數 */
  sparSetStage: (stage: number) => void;
  /** 開始挑戰首領；關卡首領扣今日次數，用完回傳 false */
  sparGateStart: (stage: number) => boolean;
  /** 關主敗退：記低首領剩餘氣血，回傳之前最好成績 */
  sparGateLost: (stage: number, hpLeft: number) => number | null;
  /** 演武對練氣血同步；唔會令角色死亡。 */
  sparSyncHealth: (health: number, progress?: import('@core/life/sparDuel').SparProgress) => void;
  /** 突破：修為滿咗先可以觸發 */
  attemptBreakthrough: () => void;
  /** 突破結果：驅動專屬彈窗＋升級動畫（null＝冇要顯示） */
  breakthroughResult: BreakthroughResult | null;
  clearBreakthroughResult: () => void;
  /** 上次讀檔嘅離線收益彈窗資料（null＝冇要顯示） */
  offlineGain: OfflineGainInfo | null;
  clearOfflineGain: () => void;
  /** 後人接班：開局一次過顯示承接咗乜（家族銀庫、裝備庫、承祧） */
  succession: string[] | null;
  clearSuccession: () => void;
  /** 掛機收成：待收成銀兩入袋，返回收咗幾多 */
  harvestIdle: () => number;
  collectWeek: (uid:string, days:number[], packs:WeekPack[]) => number;
}

async function save(state: LifeGameState, immediate = true) {
  schedulePersist(state, { immediate });
}

export const useLifeStore = create<LifeStore>()(
  immer((set, get) => ({
    state: null,
    collectWeek: (uid,days,packs) => {
      let count=0;
      set(draft=>{
        if (draft.state) count=creditWeekPacks(draft.state,uid,days,packs);
      });
      const state=get().state;
      if (count && state) void save(state);
      return count;
    },
    debugOpen: false,
    bootstrapped: false,
    sealText: null,
    flashLines: [],
    combatReplay: null,
    lastResult: null,
    practiceBurst: null,
    creating: false,
    offlineGain: null,
    succession: null,
    breakthroughResult: null,

    ...createProgressionSlice(set, get, save),
    ...createEventSlice(set, get, save),
    ...createCombatSlice(set, get, save),
    ...createCharacterSlice(set, get, save),
  })),
);

export { CATALOG as LIFE_CATALOG };
