import {courtGift} from '@core/life/trainingCourt';
import { setEquippedTitles, syncTitles } from '@core/life/titles';
import { equippedMartialState } from '@core/life/loadoutPreview';
import { ensureCombatPreset, setDuelGear } from '@core/life/loadoutPresets';
import { useAncestryStore } from '../ancestryStore';
import { produce } from 'immer';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { equipGear, resolveGearCompare as resolveGearCompareAction } from '@core/life/equipment';
import { sanitizePlayerLine } from '@core/life/playerText';
import { ensureNewbieReward, startNewbieTrial } from '@core/life/goals';
import { startChapterDuel } from '@core/life/qiandeng';
import { startYanmenDuel, yanmenProgress } from '@core/life/yanmen';
import { claimBanditRewards } from '@core/life/banditRewards';
import { claimGuildCo } from '@core/life/guildCo';
import { NEWBIE_TRIAL } from '@data/redesign/newbie';
import { newbieActive } from '@core/life/goals';
import type { LifeStore } from '../lifeStore';
import { APPEARANCE_HEADS, APPEARANCE_OUTFITS, APPEARANCE_TONES, appearanceKey, appearanceOf, readAppearance } from '@interfaces/appearance';
import { canWearCostume,isCostumeId,isFashionId } from '@interfaces/costumes';
import { applySectWarSeat } from '@core/life/sectWarHonor';
import { challengeWorldBoss, claimWorldBossReward, markWorldBossSharedWin, noteWorldBossRank, type WorldBossFightResult } from '@core/life/worldBoss';
import { WORLD_BOSS_SHARED_BONUS } from '@data/redesign/worldBossParams';
import { reforgeGear, resolveReforge, forgeItem, markForgeSeen, mergeForgeTables, meltForgedGear, type ForgeFailReason, type ForgeRequest } from '@core/life/forge';
import { dismantleWeapon, refineWeapon, type RefineResult } from '@core/life/weaponRefine';
import { claimSeasonRewards } from '@core/life/seasonRewards';

export function createCharacterSlice(
  set: (partial: Partial<LifeStore>) => void,
  get: () => LifeStore,
  save: (state: LifeGameState, immediate?: boolean) => void,
): Pick<LifeStore, 'worldBossSharedWin' | 'worldBossClaim' | 'seasonRewardClaim' | 'banditRewardClaim' | 'guildCoClaim' | 'worldBossChallenge' | 'forgeStart' | 'forgeMarkSeen' | 'forgeMerge' | 'reforge' | 'resolveReforge' | 'meltForged' | 'refineWeapon' | 'dismantleWeapon' | 'equipOwned' | 'prepareNewbieEquipment' | 'resolveGearCompare' | 'startNewbieTrial' | 'startChapterDuel' | 'setMartialSlot' | 'setAppearance' | 'recordSectWarSeat' | 'setTitles' | 'checkTitles' | 'receiveRankTitles'> {
  return {
    setTitles: ids => {
      const { state, combatReplay } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat || combatReplay) return false;
      let accepted = false;
      const next = produce(state, draft => { accepted = setEquippedTitles(draft, ids); });
      if (!accepted) return false;
      if (next !== state) {
        void save(next);
        set({ state: next });
      }
      return true;
    },
    checkTitles: announce => {
      const { state, combatReplay } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat || combatReplay) return;
      const next = produce(state, draft => { syncTitles(draft, announce); });
      if (next === state) return;
      void save(next);
      set({ state: next });
    },
    receiveRankTitles: ({ crown, four }) => {
      const { state, combatReplay } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive) return;
      const flags = state.character.flags;
      if ((crown === undefined || crown === (flags.online_rank_one_verified === true))
        && four === (flags.online_top_four_verified === true)) return;
      const verify = (life: LifeGameState) => produce(life, draft => {
        const current = draft.character.flags;
        if (crown) current.online_rank_one_verified = true;
        if (crown === false) delete current.online_rank_one_verified;
        if (four) current.online_top_four_verified = true;
        else delete current.online_top_four_verified;
        if (four || crown) syncTitles(draft, false);
      });
      const next = verify(state);
      if (next === state) return;
      void save(next);
      set({ state: next, ...(combatReplay && { combatReplay: { ...combatReplay, next: verify(combatReplay.next) } }) });
    },
    worldBossSharedWin: (rankTier) => {
      const { state } = get();
      if (!state) return;
      let changed = false;
      const next = produce(state, (draft) => {
        if (rankTier !== undefined && rankTier >= 0) changed = noteWorldBossRank(draft, rankTier) || changed;
        changed = markWorldBossSharedWin(draft) || changed;
      });
      if (!changed) return;
      save(next);
      set({ state: next });
    },

    seasonRewardClaim: (rewards) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !rewards?.length) return [];
      let lines: string[] = [];
      const next = produce(state, (draft) => { lines = claimSeasonRewards(draft, rewards); });
      if (!lines.length) return [];
      save(next);
      set({ state: next });
      return lines;
    },

    guildCoClaim: (co) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !co) return [];
      let lines: string[] = [];
      const next = produce(state, (draft) => { lines = claimGuildCo(draft, co); });
      if (!lines.length) return [];
      save(next);
      set({ state: next });
      return lines;
    },

    banditRewardClaim: (rewards) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !rewards?.length) return [];
      let lines: string[] = [];
      const next = produce(state, (draft) => { lines = claimBanditRewards(draft, rewards);
        if(lines.length){const gift=courtGift(draft,'野外',Date.now());if(gift)lines.push(gift);} });
      if (!lines.length) return [];
      save(next);
      set({ state: next });
      return lines;
    },

    worldBossClaim: (server) => {
      const { state } = get();
      if (!state || state.phase !== 'playing') return [];
      let lines: string[] = [];
      const next = produce(state, (draft) => { lines = claimWorldBossReward(draft, Date.now(), WORLD_BOSS_SHARED_BONUS, server)?.lines ?? [];
        if(lines.length)lines.push(courtGift(draft,'世界首領',Date.now())); });
      if (next === state) return [];
      save(next);
      set({ state: next });
      return lines;
    },

    worldBossChallenge: (shared?: { ratio: number; sharedWin?: boolean; rankTier?: number }) => {
      const { state } = get();
      if (!state || state.pendingCombat) return { ok: false as const, reason: 'not_playing' as const };
      let out: ReturnType<typeof challengeWorldBoss> = { ok: false, reason: 'not_playing' };
      const next = produce(state, (draft) => { out = challengeWorldBoss(draft, Date.now(), shared); });
      if (!out.ok) return out;
      save(next, true);
      set({ state: next });
      return out as { ok: true; result: WorldBossFightResult | null; ratio: number; newBest: boolean };
    },

    forgeStart: (req: ForgeRequest) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat) return { ok: false, reason: 'not_playing' as ForgeFailReason };
      let reason: ForgeFailReason | undefined;
      const next = produce(state, (draft) => {
        const r = forgeItem(draft, req);
        if (!r.ok) reason = r.reason;
      });
      if (reason) return { ok: false, reason };
      // 結果先存檔，介面之後先播動畫（中途退出唔會重抽）
      save(next, true);
      set({ state: next });
      return { ok: true };
    },

    forgeMerge: (rarity) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat) return null;
      let out: ReturnType<typeof mergeForgeTables> = null;
      const next = produce(state, (draft) => { out = mergeForgeTables(draft, rarity); });
      if (!out) return null;
      save(next, true);
      set({ state: next });
      return out;
    },

    reforge: (id) => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat) return false;
      let ok = false;
      const next = produce(state, (draft) => { ok = Boolean(reforgeGear(draft, id)); });
      if (!ok) return false;
      save(next, true);
      set({ state: next });
      return true;
    },
    resolveReforge: (takeNew) => {
      const { state } = get();
      if (!state) return;
      const next = produce(state, (draft) => { resolveReforge(draft, takeNew); });
      save(next, true);
      set({ state: next });
    },

    forgeMarkSeen: () => {
      const { state } = get();
      if (!state?.character.forgeLast || state.character.forgeLast.seen) return;
      const next = produce(state, (draft) => { markForgeSeen(draft); });
      save(next);
      set({ state: next });
    },

    meltForged: (id: string) => {
      const { state } = get();
      if (!state || state.phase !== 'playing') return { ok: false, refund: 0 };
      let out: { ok: boolean; refund: number; reason?: string } = { ok: false, refund: 0 };
      const next = produce(state, (draft) => { out = meltForgedGear(draft, id); });
      if (!out.ok) return out;
      save(next);
      set({ state: next });
      return out;
    },

    refineWeapon: (id: string) => {
      const { state, combatReplay } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat || combatReplay) return { ok: false };
      let out: RefineResult = { ok: false };
      const next = produce(state, (draft) => { out = refineWeapon(draft, id); });
      if (!out.ok) return out;
      save(next, true);
      set({ state: next });
      return out;
    },

    dismantleWeapon: (id: string) => {
      const { state, combatReplay } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat || combatReplay) return { ok: false, iron: 0, silver: 0 };
      let out: ReturnType<typeof dismantleWeapon> = { ok: false, iron: 0, silver: 0 };
      const next = produce(state, (draft) => { out = dismantleWeapon(draft, id); });
      if (!out.ok) return out;
      save(next, true);
      set({ state: next });
      return out;
    },

    recordSectWarSeat: seat => {
      const { state } = get();
      if (!state || state.phase !== 'playing') return;
      let changed = false;
      const next = produce(state, (draft) => { changed = applySectWarSeat(draft, seat); });
      if (!changed) return;
      void save(next);
      set({ state: next });
    },
    setAppearance: value => {
      const {state,combatReplay}=get();
      if(!state||state.phase!=='playing'||!state.character.alive||state.pendingCombat||combatReplay)return false;
      if(!value||!APPEARANCE_HEADS.includes(value.head)||!APPEARANCE_OUTFITS.includes(value.outfit)||!APPEARANCE_TONES.includes(value.tone))return false;
      if(value.costume!==undefined&&(!isCostumeId(value.costume)||!canWearCostume(state.character,value.costume)))return false;
      if(value.fashion!==undefined&&!isFashionId(value.fashion))return false;
      const previous=readAppearance(state.character.appearance??appearanceOf(state.character));
      const nextValue=readAppearance(value);
      if(isFashionId(nextValue.costume))nextValue.fashion=nextValue.costume;
      else if(nextValue.costume&&nextValue.fashion===undefined)nextValue.fashion=previous.fashion;
      if(appearanceKey(previous)===appearanceKey(nextValue)&&previous.fashion===nextValue.fashion)return true;
      const next=produce(state,draft=>{draft.character.appearance=nextValue;});
      void save(next,true);set({state:next});return true;
    },
    prepareNewbieEquipment: () => {
      const { state } = get();
      if (!state || !state.character.alive || state.phase !== 'playing' || state.pendingCombat || !newbieActive(state)) return;
      const next = produce(state, draft => { ensureNewbieReward(draft); });
      if (next === state) return;
      void save(next); set({ state: next });
    },
    setMartialSlot: (slot, skillId, preset = 'normal') => {
      const { state, combatReplay } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive || state.pendingCombat || combatReplay) return false;
      const meta = useAncestryStore.getState().meta;
      const next = equippedMartialState(state, meta, slot, skillId, preset);
      if (next === state) return false;
      void save(next);
      set({ state: next });
      return true;
    },
    startNewbieTrial: () => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || state.pendingCombat) return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = startNewbieTrial(draft);
      });
      if (!logs.length) return;
      void save(next);
      set({ state: next, flashLines: [], lastResult: null });
    },
    startChapterDuel: () => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || state.pendingCombat) return;
      let logs: string[] = [];
      const next = produce(state, (draft) => {
        logs = yanmenProgress(draft).action === 'duel' ? startYanmenDuel(draft) : startChapterDuel(draft);
      });
      if (!logs.length) return;
      void save(next);
      set({ state: next, flashLines: [], lastResult: null });
    },

    equipOwned: (gearId: string, preset = 'normal') => {
      const { state } = get();
      if (!state || state.phase !== 'playing' || !state.character.alive) return;
      if (state.pendingCombat) return;
      let msg = '';
      const next = produce(state, (draft) => {
        if (gearId === NEWBIE_TRIAL.rewardGearId) ensureNewbieReward(draft);
        ensureCombatPreset(draft.character);
        if (preset === 'duel') msg = setDuelGear(draft.character, gearId) ? '已更新對戰裝備。' : '未能更換對戰裝備。';
        else msg = equipGear(draft, gearId);
      });
      void save(next);
      set({
        state: next,
        sealText: '裝',
        flashLines: [],
        lastResult: {
          title: '整裝',
          choiceText: '換裝',
          feedback: sanitizePlayerLine(msg),
          deltas: [],
        },
      });
    },

    resolveGearCompare: (action: 'equip' | 'keep') => {
      const { state } = get();
      if (!state?.pendingGearCompare) return;
      const next = produce(state, (draft) => {
        resolveGearCompareAction(draft, action);
      });
      void save(next);
      set({ state: next, flashLines: [] });
    },
  };
}
