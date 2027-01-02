import { encountersHeld } from '@core/life/starterGuide';
import { breakArt } from '@core/life/artBreak';
import { studyWithPages } from '@core/life/pagePractice';
import { LEGACY_FEATURES_ENABLED } from '@data/redesign/legacyFeatures';
import { selectDailyTask, claimDailyTask, claimGrowthGuide, receiveOnlineJade, receiveOnlinePaidJade } from '@core/life/accountEconomy';
/**
 * 祖蔭（帳戶層、跨世永久）：localStorage `jianghu_ancestry_v1`，同人生存檔分開，
 * 「重新開始」都唔會清。私隱模式寫唔到就只留喺記憶體。
 * 規則：design/gdd/ancestral-merit.md；邏輯：core/life/ancestry.ts。
 */
import { queueCloudSync } from '../cloud/sync';
import { create } from 'zustand';
import {courtGift} from '@core/life/trainingCourt';
import { produce } from 'immer';
import type { AncestryMeta } from '@interfaces/ancestry';
import type { TalentKey } from '@interfaces/lifeEngine';
import {
  buySecondSlot,
  buyTalent,
  recordLife,
  toggleFamilyArt,
  unlockArt,
  type MeritGain,
} from '@core/life/ancestry';
import { useLifeStore } from './lifeStore';
import { loadAncestry, persistAncestry } from './ancestryMeta';
import { schedulePersist } from './persistSchedule';
import { settleLifeIntoAccount } from '@core/life/accountSettle';
import {
  exchangePages,
  grantTestPaidJade,
  exchangeSilverForPages,
  exchangePagesForIron,
  manualUpgradeSilver,
  pull,
  pulpManual,
  setWish,
  selectSchoolGachaPool,
  upgradeManual,
  type BannerId,
  type PullResult,
} from '@core/life/gacha';
import { collectionVolumes } from '@core/life/volumes';
import { getSkillDef } from '@data/skills/catalog';
import { activeSchoolGachaPool } from '@core/life/schoolGachaPools';
import {
  chooseEncounterRoute,
  claimEncounter,
  dismissEncounterOffer,
  tickEncounter,
} from '@core/life/encounters';

export { loadAncestry };

interface AncestryStore {
  meta: AncestryMeta;
  /** 呢一世結算咗幾多（總結頁顯示） */
  award: MeritGain | null;
  panelOpen: boolean;
  /** 啱啱達成嘅家族里程碑（toast 用），例如「開枝散葉 · 祖蔭＋3」 */
  milestoneToast: string[];
  /** 檢查家族里程碑：首次達成即入祖蔭（帳戶層，同一個只領一次） */
  checkMilestones: () => void;
  clearMilestoneToast: () => void;
  /** 人生去到總結：結算一次（靠角色 flag 防重複） */
  awardCurrentLife: () => void;
  buyTalent: (attr: TalentKey) => void;
  unlockArt: (skillId: string) => void;
  buySecondSlot: () => void;
  toggleFamilyArt: (skillId: string) => void;
  setPanelOpen: (open: boolean) => void;
  /** 啱啱入帳嘅免費玉石（toast 用） */
  jadeToast: number;
  clearJadeToast: () => void;
  selectDaily: (id:string) => void;
  claimDaily: (id:string) => void;
  claimGuide: (id:string) => void;
  receiveOnlineJade: (source:string,total:number,paidTotal?:number)=>void;
  /** 抽卡；返回結果（玉石唔夠＝null） */
  gachaPull: (banner: BannerId, n: number) => PullResult[] | null;
  lastPull: PullResult[] | null;
  lastPullSource: { banner: BannerId; poolId: string } | null;
  setWish: (banner: BannerId, artId: string) => void;
  selectSchoolPool: (banner: BannerId, poolId: string) => void;
  upgradeManual: (artId: string) => void;
  pulpManual: (artId: string) => void;
  exchangePages: (artId: string, volume?: number) => void;
  /** 武學突破一重 */
  breakArt: (artId: string) => void;
  /** 書頁研習：加今世熟練；唔得就 null */
  studyManual: (artId: string) => string[] | null;
  /** 今世銀兩換帳戶書頁（每日有上限） */
  buySilverPages: () => void;
  /** 書頁換淬鐵 */
  buyPageIron: () => void;
  /** 測試版：領付費玉石測試額度（每日一次） */
  grantTestJade: () => void;
  /** 由家族收藏學一門秘笈（今世角色） */
  learnManual: (artId: string) => void;
  /** 在線奇遇：定時叫（只喺開住遊戲時） */
  encounterTick: (now: number, arrival?: boolean) => void;
  /** 奇遇彈窗開住（彈出／玩家撳返） */
  encounterOpen: boolean;
  setEncounterOpen: (open: boolean) => void;
  chooseEncounter: (routeId: string) => void;
  dismissEncounter: () => void;
  claimEncounter: () => string | null;
  /** 啱啱領到嘅傳承（彈窗顯示） */
  encounterReward: string | null;
  clearEncounterReward: () => void;
}

function mutate(get: () => AncestryStore, set: (p: Partial<AncestryStore>) => void, fn: (m: AncestryMeta) => boolean) {
  const next = structuredClone(get().meta);
  if (!fn(next)) return;
  persistAncestry(next);
  set({ meta: next });
  queueCloudSync(useLifeStore.getState().state);
}

export const useAncestryStore = create<AncestryStore>()((set, get) => ({
  meta: loadAncestry(),
  award: null,
  panelOpen: false,
  milestoneToast: [],
  checkMilestones: () => {
    const life = useLifeStore.getState().state;
    if (!life) return;
    const meta = structuredClone(get().meta);
    let result = { milestones: [] as { label: string; merit: number }[], jade: 0, metaChanged: false, lifeChanged: false };
    const next = produce(life, (draft) => {
      result = settleLifeIntoAccount(meta, draft);
    });
    if (result.metaChanged) {
      persistAncestry(meta);
      set({
        meta,
        ...(result.milestones.length
          ? { milestoneToast: result.milestones.map((m) => `${m.label} · 祖蔭＋${m.merit}`) }
          : {}),
        ...(result.jade >= 10 ? { jadeToast: get().jadeToast + result.jade } : {}),
      });
      queueCloudSync(life);
    }
    if (result.lifeChanged) {
      useLifeStore.setState({ state: next });
      schedulePersist(next, { immediate: false });
    }
  },
  clearMilestoneToast: () => set({ milestoneToast: [] }),
  awardCurrentLife: () => {
    if(!LEGACY_FEATURES_ENABLED)return;
    const life = useLifeStore.getState().state;
    if (!life || life.phase !== 'summary' || life.character.flags.ancestry_awarded) return;
    const meta = structuredClone(get().meta);
    let gain: MeritGain = { total: 0, parts: [] };
    const next = produce(life, (draft) => {
      gain = recordLife(meta, draft);
    });
    persistAncestry(meta);
    set({ meta, award: gain });
    // produce 出嚟嘅物件係凍結嘅；importState 會跑遷移，交一份可改嘅副本
    useLifeStore.getState().importState(structuredClone(next));
  },
  buyTalent: (attr) => LEGACY_FEATURES_ENABLED && mutate(get, set, (m) => buyTalent(m, attr)),
  unlockArt: (id) => LEGACY_FEATURES_ENABLED && mutate(get, set, (m) => unlockArt(m, id)),
  buySecondSlot: () => LEGACY_FEATURES_ENABLED && mutate(get, set, (m) => buySecondSlot(m)),
  toggleFamilyArt: (id) => LEGACY_FEATURES_ENABLED && mutate(get, set, (m) => toggleFamilyArt(m, id)),
  setPanelOpen: (open) => set({ panelOpen: LEGACY_FEATURES_ENABLED && open }),
  jadeToast: 0,
  clearJadeToast: () => set({ jadeToast: 0 }),
  receiveOnlineJade: (source,total,paidTotal=0) => { get().checkMilestones(); let gain=0;mutate(get,set,m=>{gain=receiveOnlineJade(m,source,total)+receiveOnlinePaidJade(m,source,paidTotal);return gain>0;});if(gain)set({jadeToast:get().jadeToast+gain}); },
  selectDaily: id => { get().checkMilestones(); mutate(get,set,m => selectDailyTask(m,id)); },
  claimDaily: id => { get().checkMilestones(); mutate(get,set,m => claimDailyTask(m,id)); },
  claimGuide: id => { const state=useLifeStore.getState().state; if(state){get().checkMilestones();mutate(get,set,m=>claimGrowthGuide(m,state,id));} },
  lastPull: null,
  lastPullSource: null,
  gachaPull: (banner, n) => {
    const next = structuredClone(get().meta);
    const res = pull(next, banner, n);
    if (!res) return null;
    persistAncestry(next);
    set({ meta: next, lastPull: res, lastPullSource: { banner, poolId: activeSchoolGachaPool(next, banner).id } });
    queueCloudSync(useLifeStore.getState().state);
    get().checkMilestones(); // 即刻將升階鏡像去角色
    return res;
  },
  setWish: (banner, id) => mutate(get, set, (m) => setWish(m, banner, id)),
  selectSchoolPool: (banner, id) => mutate(get, set, (m) => selectSchoolGachaPool(m, banner, id)),
  upgradeManual: (id) => {
    const life = useLifeStore.getState().state;
    if (!manualUpgradeSilver(get().meta, id) || !life) {
      mutate(get, set, (m) => upgradeManual(m, id));
      get().checkMilestones();
      return;
    }
    // 第 4、5 階要今世銀兩：同時改帳戶同角色
    if (life.phase !== 'playing' || !life.character.alive) return;
    const meta = structuredClone(get().meta);
    let ok = false;
    const next = produce(life, (draft) => { ok = upgradeManual(meta, id, draft.character); });
    if (!ok) return;
    persistAncestry(meta);
    set({ meta });
    useLifeStore.setState({ state: next });
    schedulePersist(next, { immediate: true });
    queueCloudSync(next);
    get().checkMilestones();
  },
  studyManual: (id) => {
    const life = useLifeStore.getState().state;
    if (!life) return null;
    const meta = structuredClone(get().meta);
    let lines: string[] | null = null;
    const next = produce(life, (draft) => { lines = studyWithPages(meta, draft, id); });
    if (!lines) return null;
    persistAncestry(meta);
    set({ meta });
    useLifeStore.setState({ state: next });
    schedulePersist(next, { immediate: true });
    queueCloudSync(next);
    return lines;
  },
  buyPageIron: () => {
    const life = useLifeStore.getState().state;
    if (!life || life.phase !== 'playing' || !life.character.alive) return;
    const meta = structuredClone(get().meta);
    let gained = 0;
    const next = produce(life, (draft) => { gained = exchangePagesForIron(meta, draft.character, Date.now()); });
    if (!gained) return;
    persistAncestry(meta);
    set({ meta });
    useLifeStore.setState({ state: next });
    schedulePersist(next, { immediate: true });
    queueCloudSync(next);
  },
  breakArt: (id) => { mutate(get, set, (m) => breakArt(m, id)); get().checkMilestones(); },
  pulpManual: (id) => mutate(get, set, (m) => pulpManual(m, id)),
  exchangePages: (id, volume) => { mutate(get, set, (m) => exchangePages(m, id, volume)); get().checkMilestones(); },
  grantTestJade: () => mutate(get, set, (m) => grantTestPaidJade(m, Date.now()) > 0),
  encounterOpen: false,
  encounterReward: null,
  setEncounterOpen: (open) => set({ encounterOpen: open }),
  clearEncounterReward: () => set({ encounterReward: null }),
  encounterTick: (now, arrival) => {
    const life = useLifeStore.getState().state;
    if (encountersHeld(life)) return;
    const next = structuredClone(get().meta);
    const before = JSON.stringify(next.encounter ?? null);
    const r = tickEncounter(next, life, now, arrival);
    if (JSON.stringify(next.encounter ?? null) === before) return;
    persistAncestry(next);
    set({ meta: next, ...(r === 'offered' ? { encounterOpen: true } : r === 'offer_lapsed' ? { encounterOpen: false } : {}) });
    if (r !== 'progress') queueCloudSync(life);
  },
  chooseEncounter: (routeId) => {
    const life = useLifeStore.getState().state;
    if (!life) return;
    mutate(get, set, (m) => chooseEncounterRoute(m, life, routeId, Date.now()));
  },
  dismissEncounter: () => {
    mutate(get, set, (m) => {
      dismissEncounterOffer(m, Date.now());
      return true;
    });
    set({ encounterOpen: false });
  },
  claimEncounter: () => {
    const next = structuredClone(get().meta);
    const id = claimEncounter(next, Date.now());
    if (!id) return null;
    persistAncestry(next);
    set({ meta: next, encounterReward: id, encounterOpen: true });
    const life=useLifeStore.getState().state;
    if(life?.phase==='playing'&&life.character.alive){
      const updated=produce(life,draft=>{courtGift(draft,'奇遇',Date.now());});
      if(updated!==life){useLifeStore.setState({state:updated});schedulePersist(updated,{immediate:true});}
    }
    queueCloudSync(useLifeStore.getState().state);
    get().checkMilestones(); // 新卷同步落角色
    return id;
  },
  buySilverPages: () => {
    const life = useLifeStore.getState().state;
    if (!life || life.phase !== 'playing' || !life.character.alive) return;
    const meta = structuredClone(get().meta);
    let gained = 0;
    const next = produce(life, (draft) => {
      gained = exchangeSilverForPages(meta, draft.character, Date.now());
    });
    if (!gained) return;
    persistAncestry(meta);
    set({ meta });
    useLifeStore.setState({ state: next });
    schedulePersist(next, { immediate: true });
    queueCloudSync(next);
  },
  learnManual: (id) => {
    const life = useLifeStore.getState().state;
    if (!life || life.phase !== 'playing' || !life.character.alive) return;
    if (!get().meta.manuals?.[id] || life.character.skills.includes(id) || !getSkillDef(id)) return;
    const next = produce(life, (draft) => {
      const c = draft.character;
      c.volumes = { ...c.volumes, ...(collectionVolumes(get().meta, id).length ? { [id]: collectionVolumes(get().meta, id) } : {}) };
      c.skills.push(id);
      c.skillRanks = { ...(c.skillRanks ?? {}), [id]: c.skillRanks?.[id] ?? 0 };
      c.skillProgress = { ...(c.skillProgress ?? {}), [id]: c.skillProgress?.[id] ?? 0 };
    });
    useLifeStore.setState({ state: next });
    schedulePersist(next, { immediate: true });
    get().checkMilestones(); // 連收藏嘅卷一齊同步
  },
}));
