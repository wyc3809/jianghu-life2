import type { AncestryMeta } from '@interfaces/ancestry';
import { isSparGate, recordGateLoss, startGateTry } from '@core/life/sparGate';
import {accrueCourt,courtGift} from '@core/life/trainingCourt';
import { pushChronicle } from '@core/life/chronicle';
import { syncForgedRegistry } from '@core/life/forge';
import { rebirth, rebirthCount } from '@core/life/rebirth';
import { recomputeCapBonuses } from '@core/life/equipment';
import { advanceStory, chapterOne, scheduleChapter } from '@core/life/qiandeng';
import { advanceYanmen, scheduleYanmen } from '@core/life/yanmen';
import { LEGACY_FEATURES_ENABLED } from '@data/redesign/legacyFeatures';
import { awardSparStageForgeTable } from '@core/life/forge';
import { awardSparBossIron } from '@core/life/weaponRefine';
import { useAncestryStore } from '../ancestryStore';
import { COACH_HINTS, coachHintFlag } from '@core/life/coachHints';
import { BREAKTHROUGH_FIRST_JADE, BREAKTHROUGH_JADE_STEP } from '@data/redesign/martialEconomyParams';
import { settleSparTraining } from '@core/life/sparTraining';
import { accrueIdleSilver, harvestIdleSilver } from '@core/life/idleHarvest';
import { addJadePending } from '@core/life/jadePending';
import { JADE_PER_SPAR_SCENE } from '@data/redesign/testParams';
import { produce } from 'immer';
import { shiftMoment } from '@core/life/moments';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { createNewLife, migrateLifeState, syncRngFromState, type CreateLifeOptions } from '@core/life/gameState';
import {
  clearDanglingPending,
  resolvePendingEvent,
  passMonths,
} from '@core/life/eventEngine';
import { entranceNew, markEntrance, settleStarterGuide } from '@core/life/starterGuide';
import { mayStartOffline, setCloudClaim, withinReach } from '../../cloud/offlineStart';
import { claimCloudSlot } from '../../cloud/cloud';
import { queueCloudSync } from '../../cloud/sync';
import { loadLifeSave, persistLife } from '@core/life/saveIndexedDb';
import { installPersistLifecycle } from '../persistSchedule';
import {
  claimOnlineHuashan,
  applySijueTitle,
} from '@core/life/huashan';
import {
  foundSect as foundSectAction,
  recruitDisciple as recruitDiscipleAction,
  teachDisciple as teachDiscipleAction,
} from '@core/life/foundedSect';
import { withEmptySlot } from '../saveSlot';
import { loadAncestry } from '../ancestryMeta';
import { sanitizePlayerLine } from '@core/life/playerText';
import {
  applyOfflineCultivation,
  attemptCultivationBreakthrough,
  grantSparCultivation,
  tickCultivation as tickCultivationCore,
  type BreakthroughResult,
} from '@core/life/cultivation';
import { takeRecoveryPill } from '@core/life/recoveryPill';
import { hasEnoughActionPoints, tickActionPoints } from '@core/life/actionPoints';
import { track } from '../../telemetry/events';
import { sparStageClearXp, sparStageRewardFor, type SparProgress } from '@core/life/sparDuel';
import { canRetire, retireLife, RETIRE_CAUSE } from '@core/life/retire';
import { addCultivationXp } from '@core/life/cultivation';
import type { LifeStore } from '../lifeStore';
import { wildXpMultiplier } from '../../cloud/liveBoost';

/** 由新一世開局年譜抽出接班相關嘅句（前世、承祧／血脈、銀庫、裝備庫、祖蔭） */
export function successionLines(lifeLog: string[]): string[] {
  return lifeLog.filter((l) => /^前世「|承祧|血脈未斷|家族銀庫|家族裝備庫|^祖蔭：/.test(l));
}

/** 呢個帳戶抽過卡：再開新局唔使重新開放入口 */
function playedBefore(ancestry: string): boolean {
  try { return Number((JSON.parse(ancestry) as AncestryMeta).gacha?.pulls ?? 0) > 0; } catch { return false; }
}

export function createProgressionSlice(
  set: (partial: Partial<LifeStore>) => void,
  get: () => LifeStore,
  save: (state: LifeGameState, immediate?: boolean) => void,
): Pick<
  LifeStore,
  | 'bootstrap'
  | 'beginCreate'
  | 'cancelCreate'
  | 'newLife'
  | 'continueLife'
  | 'advanceMonth'
  | 'retire'
  | 'dismissCoach'
  | 'markCoachSeen'
  | 'resumeCoach'
  | 'ackMoment'
  | 'clearResult'
  | 'setTab'
  | 'setDebugOpen'
  | 'importState'
  | 'clearSeal'
  | 'huashanClaim'
  | 'huashanSijue'
  | 'foundSect'
  | 'recruitDisciple'
  | 'teachDisciple'
  | 'takePill'
  | 'readChapter'
  | 'scheduleChapter'
  | 'tickCultivation'
  | 'sparStrike'
  | 'sparFoeDefeated'
  | 'sparStageClear'
  | 'sparSetStage'
  | 'sparGateStart'
  | 'sparGateLost'
  | 'sparSyncHealth'
  | 'openEntrance'
  | 'attemptBreakthrough'
  | 'rebirth'
  | 'clearBreakthroughResult'
  | 'clearOfflineGain'
  | 'clearSuccession'
  | 'harvestIdle'
> {
  return {
    bootstrap: async () => {
      if (get().bootstrapped) return;
      installPersistLifecycle();
      set({ bootstrapped: true });
    },

    beginCreate: () => { if (!get().state) set({ creating: true }); },
    cancelCreate: () => set({ creating: false }),

    newLife: async (opts?: CreateLifeOptions | number) => withEmptySlot(async () => {
      if (get().state || !get().creating) return false;
      // 暫停期間不讀取／套用舊祖蔭；原帳戶資料留存。
      const base: CreateLifeOptions = typeof opts === 'number' ? { seed: opts } : (opts ?? {});
      const state = createNewLife({ ...base, ancestry: LEGACY_FEATURES_ENABLED ? (base.ancestry ?? loadAncestry()) : undefined });
      let ancestry: string | null = null;
      try { ancestry = localStorage.getItem('jianghu_ancestry_v1'); } catch { /* 可能只有 IndexedDB 可用 */ }
      if (ancestry && playedBefore(ancestry)) delete state.character.flags.starter_guide;
      if (mayStartOffline()) {
        // 連唔到雲端照樣開卷，恢復連線後先認領
        try { if (!await withinReach(claimCloudSlot(state, ancestry))) return false; }
        catch (error) { if (!mayStartOffline() || !setCloudClaim('waiting')) throw error; }
      } else if (!await claimCloudSlot(state, ancestry)) return false;
      await persistLife(state);
      queueCloudSync(state);
      track('life_create', {
        seed: state.seed,
        hasLegacy: LEGACY_FEATURES_ENABLED && Boolean(typeof opts === 'object' && opts && 'legacy' in opts && opts.legacy),
      });
      set({
        state,
        creating: false,
        sealText: state.character.flags.qd_origin ? null : '生',
        flashLines: [],
        lastResult: null,
      });
      return true;
    }),

    continueLife: async () => {
      const loaded = await loadLifeSave();
      if (!loaded) return false;
      const state = migrateLifeState(loaded.state);
      syncRngFromState(state);
      track('life_resume', { year: state.year });
      const elapsedMs = Date.now() - loaded.savedAt;
      accrueCourt(state,Date.now(),true);
      const offline = applyOfflineCultivation(state, elapsedMs);
      // 掛機銀兩：同修為一樣最多計 48 小時，入「待收成」
      const offlineSilver = accrueIdleSilver(state, offline.countedSeconds);
      if (state.court || offline.gainedXp > 0 || offlineSilver >= 1) {
        track('cultivation_offline_gain', {
          gainedXp: Math.round(offline.gainedXp),
          countedSeconds: Math.round(offline.countedSeconds),
        });
        void save(state);
      }
      set({
        state,
        creating: false,
        sealText: null,
        flashLines: [],
        lastResult: null,
        offlineGain:
          offline.gainedXp > 0 || offlineSilver >= 1
            ? {
                silver: Math.floor(offlineSilver),
                xp: Math.round(offline.gainedXp),
                countedMs: Math.round(offline.countedSeconds * 1000),
                timeCapped: offline.timeCapped,
                tierCapped: offline.tierCapped,
                reserveXp: Math.round(offline.reserveGained),
                reserveCapped: offline.reserveCapped,
              }
            : null,
      });
      return true;
    },

    advanceMonth: () => {
      const { state } = get();
      if (!state || state.pendingCombat || state.phase !== 'playing' || !state.character.alive) return;
      if (state.pending && !resolvePendingEvent(state)) {
        const fixed = produce(state, (draft) => {
          clearDanglingPending(draft);
        });
        void save(fixed);
        set({ state: fixed });
      }
      const current = get().state;
      if (!current || current.pending || current.pendingCombat) return;
      // 氣力（疲勞度）見底唔准翻頁——歇息回氣先好繼續
      if (!hasEnoughActionPoints(current)) return;
      if (get().lastResult) set({ lastResult: null });
      const next = produce(current, (draft) => {
        if (!draft.character.flags.coach_flipped) draft.character.flags.coach_flipped = true;
        passMonths(draft);
      });
      if (next.phase === 'summary') {
        track('life_death', { cause: String(next.character.flags.death_cause ?? '') });
      } else {
        track('month_advance', { month: next.month, year: next.year });
      }
      void save(next);
      set({
        state: next,
        sealText: next.phase === 'summary' ? '終' : '月',
        flashLines: [],
      });
    },

    retire: () => {
      if(!LEGACY_FEATURES_ENABLED)return;
      const { state } = get();
      if (!state || !canRetire(state).ok) return;
      const next = produce(state, (draft) => {
        retireLife(draft);
      });
      track('life_death', { cause: RETIRE_CAUSE });
      void save(next);
      set({ state: next, sealText: '終', flashLines: [] });
    },

    ackMoment: moment => {
      const { state } = get();
      const index = state?.moments?.indexOf(moment) ?? -1;
      if (!state || index < 0) return;
      const next = produce(state, (draft) => {
        shiftMoment(draft, index);
      });
      void save(next);
      set({ state: next });
    },

    dismissCoach: () => {
      const { state } = get();
      if (!state) return;
      const next = produce(state, (draft) => {
        draft.character.flags.coach_done = true;
      });
      track('coach_dismiss');
      void save(next);
      set({ state: next });
    },

    markCoachSeen: (hint) => {
      const { state } = get();
      if (!state || !COACH_HINTS.includes(hint) || state.character.flags.coach_done || state.character.flags[coachHintFlag(hint)]) return;
      const next = produce(state, draft => { draft.character.flags[coachHintFlag(hint)] = true; });
      void save(next, true);
      set({ state: next });
    },

    openEntrance: (id) => {
      const { state } = get();
      if (!state || !entranceNew(state, id)) return;
      const next = produce(state, draft => { markEntrance(draft, id); });
      void save(next);
      set({ state: next });
    },

    resumeCoach: () => {
      const { state } = get();
      if (!state) return;
      const next = produce(state, draft => {
        draft.character.flags.coach_done = false;
        for (const hint of COACH_HINTS) delete draft.character.flags[coachHintFlag(hint)];
      });
      void save(next); set({ state: next });
    },

    clearResult: () => set({ lastResult: null, flashLines: [] }),

    setTab: (tab) => {
      const { state } = get();
      if (!state) return;
      set({ state: { ...state, tab } });
    },

    setDebugOpen: (open: boolean) => set({ debugOpen: open }),

    importState: (state: LifeGameState) => {
      const migrated = migrateLifeState(state);
      void save(migrated);
      set({ state: migrated });
    },

    clearSeal: () => set({ sealText: null }),

    huashanSijue: (key, week, announce) => {
      const { state } = get();
      if (!state) return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = applySijueTitle(draft, key, week, announce);
      });
      if (next === state) return;
      void save(next);
      set(logs.length
        ? { state: next, sealText: '劍', flashLines: [], lastResult: { title: '華山四絕', choiceText: '自號', feedback: sanitizePlayerLine(logs.join('\n')), deltas: [] } }
        : { state: next });
    },

    huashanClaim: (season, placement, wins) => {
      const { state } = get();
      if (!state) return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        const previous=draft.character.flags.huashan_claimed;
        logs = claimOnlineHuashan(draft, season, placement, wins);
        if(previous!==draft.character.flags.huashan_claimed)logs.push(courtGift(draft,'華山論劍',Date.now()));
      });
      void save(next);
      set({
        state: next,
        sealText: '劍',
        flashLines: [],
        lastResult: {
          title: '華山論劍',
          choiceText: '領取名次獎勵',
          feedback: sanitizePlayerLine(logs.join('\n')),
          deltas: [],
        },
      });
    },

    foundSect: (sectName: string) => {
      const { state } = get();
      if (!state) return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = foundSectAction(draft, sectName);
      });
      void save(next);
      set({
        state: next,
        sealText: next.foundedSect ? '宗' : null,
        flashLines: [],
        lastResult: {
          title: '開宗立派',
          choiceText: '開山立派',
          feedback: sanitizePlayerLine(logs.join('\n')),
          deltas: [],
        },
      });
    },

    recruitDisciple: () => {
      const { state } = get();
      if (!state) return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = recruitDiscipleAction(draft);
      });
      void save(next);
      set({
        state: next,
        sealText: '收',
        flashLines: [],
        lastResult: {
          title: '收徒',
          choiceText: '收徒入門',
          feedback: sanitizePlayerLine(logs.join('\n')),
          deltas: [],
        },
      });
    },

    teachDisciple: (discipleId: string) => {
      const { state } = get();
      if (!state) return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = teachDiscipleAction(draft, discipleId);
      });
      void save(next);
      set({
        state: next,
        sealText: '教',
        flashLines: [],
        lastResult: {
          title: '指導弟子',
          choiceText: '親自指點',
          feedback: sanitizePlayerLine(logs.join('\n')),
          deltas: [],
        },
      });
    },

    scheduleChapter: () => {
      const { state } = get();
      if (!state) return;
      const next = produce(state, draft => { if (Number(draft.character.flags.qd_page ?? 0) >= chapterOne.length) scheduleYanmen(draft); else scheduleChapter(draft); });
      if (next === state) return;
      set({ state: next });
      void save(next, true);
    },

    readChapter: (page, answer) => {
      const { state } = get();
      if (!state) return;
      const next = produce(state, draft => { if (Number(draft.character.flags.qd_page ?? 0) >= chapterOne.length) advanceYanmen(draft, page, answer); else advanceStory(draft, page, answer); });
      if (next === state) return;
      set({ state: next });
      void save(next, true);
    },

    takePill: () => {
      const { state } = get();
      if (!state) return;
      const now = Date.now();
      const next = produce(state, draft => { takeRecoveryPill(draft, now); });
      if (next === state) return;
      set({ state: next });
      void save(next, true);
    },

    tickCultivation: (deltaSeconds: number) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive) return;
      const next = produce(state, (draft) => {
        // 野外掛機：修為 ×WILD_XP_MUL（只限同遊頁開住、伺服器確認身處野外，見 src/cloud/liveBoost.ts）
        tickCultivationCore(draft, deltaSeconds * wildXpMultiplier());
        accrueCourt(draft,Date.now());
        tickActionPoints(draft, deltaSeconds);
        accrueIdleSilver(draft, deltaSeconds);
      });
      save(next, false);
      set({ state: next });
    },

    sparFoeDefeated: usedArts => {
      const state=get().state;
      if(!state||state.phase!=='playing'||!state.character.alive)return;
      const next=produce(state,draft=>{settleSparTraining(draft,usedArts);});
      save(next,false);set({state:next});
    },
    sparStrike: () => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive) return 0;
      let gained = 0;
      const next = produce(state, (draft) => {
        gained = grantSparCultivation(draft);
      });
      if (gained > 0) {
        save(next, false);
        set({ state: next });
      }
      return gained;
    },

    sparStageClear: (clearedStage: number) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive) return { silver: 0, xp: 0, jade: 0, iron: 0, table: null };
      const reward = sparStageRewardFor(state, clearedStage);
      let xp = 0, jade = 0, iron = 0, table: string | null = null;
      const next = produce(state, (draft) => {
        const c = draft.character;
        c.money += reward.silver;
        const g = addCultivationXp(draft, sparStageClearXp(draft, clearedStage));
        xp = g.toXp + g.toReserve;
        // 演武台每過 10 關（換場景）送免費玉石；每代各自計
        if (clearedStage % 10 === 0 && Number(c.flags.spar_jade_stage ?? 0) < clearedStage) {
          c.flags.spar_jade_stage = clearedStage;
          addJadePending(draft, JADE_PER_SPAR_SCENE);
          jade = JADE_PER_SPAR_SCENE;
        }
        c.flags.spar_stage = clearedStage + 1;
        if (clearedStage === 40 && !c.flags.qd_duel_won) {
          c.flags.qd_duel_won = true;
          if (c.flags.qd_page === 16 && String(c.flags.qd_choices ?? '').length > 11) {
            c.flags.qd_page = 17;
            c.flags.qd_next_stage = 41;
          }
        }
        // 演武每 10 關首領首次擊破必跌鍛造台（2026-11-28）
        table = awardSparStageForgeTable(draft, clearedStage);
        // 演武每 10 關首領首次擊破得淬鐵（2026-12-22 兵器淬鍊）
        iron = awardSparBossIron(draft, clearedStage);
      });
      save(next, false);
      set({ state: next });
      track('spar_stage_clear', { stage: clearedStage });
      return { silver: reward.silver, xp, jade, iron, table };
    },

    sparSyncHealth: (health: number, progress?: SparProgress) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat || !Number.isFinite(health)) return;
      const nextHealth = Math.max(1, Math.min(state.character.maxHealth, Math.round(health)));
      const f = state.character.flags;
      const progressSame = !progress || (f.spar_progress_stage === progress.stage && f.spar_progress_idx === progress.idx && f.spar_progress_foe_hp === Math.round(progress.foeHp));
      if (nextHealth === state.character.health && progressSame) return;
      const next = produce(state, (draft) => {
        draft.character.health = nextHealth;
        // 演武今關進度：離開遊戲再返嚟由同一個敵人、同樣血量接住打
        if (progress) {
          draft.character.flags.spar_progress_stage = progress.stage;
          draft.character.flags.spar_progress_idx = progress.idx;
          draft.character.flags.spar_progress_foe_hp = Math.round(progress.foeHp);
        }
      });
      save(next, false);
      set({ state: next });
    },

    sparGateStart: (stage: number) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive) return false;
      if (!isSparGate(stage)) return true;
      let ok = false;
      const next = produce(state, (draft) => { ok = startGateTry(draft, stage, Date.now()); });
      if (!ok) return false;
      // 先存檔先開打，中途離開都計一次
      save(next, true);
      set({ state: next });
      return true;
    },

    sparGateLost: (stage: number, hpLeft: number) => {
      const { state } = get();
      if (!state || !state.character.alive || !isSparGate(stage)) return null;
      let before: number | null = null;
      const next = produce(state, (draft) => { before = recordGateLoss(draft, stage, hpLeft); });
      save(next, false);
      set({ state: next });
      return before;
    },

    sparSetStage: (stage: number) => {
      const { state } = get();
      if (!state) return;
      const next = produce(state, (draft) => {
        draft.character.flags.spar_stage = Math.max(1, Math.floor(stage));
      });
      save(next, false);
      set({ state: next });
    },

    rebirth: (plan) => {
      const { state } = get();
      if (!state) return false;
      // 先將上一世玉石、成就入帳，再重置
      useAncestryStore.getState().checkMilestones();
      const cur = get().state!;
      let ok = false;
      const next = produce(cur, (draft) => {
        ok = rebirth(draft, plan);
        if (!ok) return;
        syncForgedRegistry(draft);
        recomputeCapBonuses(draft.character);
        draft.character.health = draft.character.maxHealth;
        draft.character.qi = draft.character.maxQi;
        pushChronicle(draft, [`前塵如夢，你帶着一身武學，踏入第 ${rebirthCount(draft.character) + 1} 世。`]);
      });
      if (!ok) return false;
      save(next, true);
      set({ state: next, flashLines: [], lastResult: null, breakthroughResult: null, sealText: '生' });
      useAncestryStore.getState().checkMilestones();
      queueCloudSync(get().state!);
      return true;
    },

    attemptBreakthrough: () => {
      let { state } = get();
      if (!state) return;
      useAncestryStore.getState().checkMilestones();
      state=get().state!;
      const highestBefore = useAncestryStore.getState().meta.economy?.highestTier ?? state.character.cultivation.tier;
      let result: BreakthroughResult = { success: false, lines: [], oldTierName: '' };
      const next = produce(state, (draft) => {
        result = attemptCultivationBreakthrough(draft);
        if (result.success) settleStarterGuide(draft);
      });
      void save(next);
      track('cultivation_breakthrough', { success: result.success });
      set({
        state: next,
        flashLines: [],
        breakthroughResult: null,
      });
      useAncestryStore.getState().checkMilestones();
      const highestAfter = useAncestryStore.getState().meta.economy?.highestTier ?? highestBefore;
      if(result.success) {
        result.jadeGain = 0;
        for(let tier=highestBefore+1;tier<=highestAfter;tier++)result.jadeGain += BREAKTHROUGH_FIRST_JADE + (tier-1)*BREAKTHROUGH_JADE_STEP;
        if(result.jadeGain)result.lines.push(`首次境界獎勵：玉石＋${result.jadeGain}。`);
      }
      set({breakthroughResult:result});
    },

    clearBreakthroughResult: () => set({ breakthroughResult: null }),

    clearOfflineGain: () => set({ offlineGain: null }),
    clearSuccession: () => set({ succession: null }),
    harvestIdle: () => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive) return 0;
      let got = 0;
      const next = produce(state, (draft) => {
        got = harvestIdleSilver(draft);
      });
      if (got <= 0) return 0;
      save(next);
      set({ state: next });
      return got;
    },
  };
}
