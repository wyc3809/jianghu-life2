import { lookupAftermathEvent, nextAftermathEvent } from './aftermath';
import { isLegacyEventPaused } from '@data/redesign/legacyFeatures';
import { REALM_EVENT_MONTH_CHANCE, REALM_PACK_EVENTS } from '@data/events/realmPack';
import { rollEventForgeDrop } from './forge';
import type { EventChoice, GameEvent, LifeGameState } from '@interfaces/lifeEngine';
import { gameEventSchema } from '@interfaces/lifeEngine';
import { adaptLanternStory, LANTERN_STORY_EVENTS, nextLanternStoryId } from './lanternStory';
import { applyEffects } from './effects';
import { meetsRequirements } from './requirements';
import {
  isEventOnRepeatCooldown,
  markEventComplete,
  snapshotRng,
  syncRngFromState,
} from './gameState';
import { buildLifeSummary } from './summary';
import { pushChronicle } from './chronicle';
import { simulateMonthBody, seasonLabel } from './monthly';
import { recordDeath } from './death';
import { RANDOM_PACK_EVENTS } from './packAdapter';
import { ORDINARY_EVENTS } from '@data/events/ordinary';
import { EVENT_CATALOG } from '@data/events/catalog';
import { SECRET_ART_EVENTS } from '@data/events/secretArts';
import { BOSS_ENCOUNTER_EVENTS, getBossFightConfig } from '@data/events/bossEncounters';
import { settleNewbie } from './goals';
import { addJadePending } from './jadePending';
import { JADE_PER_MONTH } from '@data/redesign/testParams';
import { PRACTICE_WANDER_EVENTS } from '@data/events/practiceWander';
import { PLAYABILITY_EVENTS } from '@data/events/playabilityPack';
import { JIANGHU_EXTRA_EVENTS } from '@data/events/jianghuExtra100';
import {
  JINYONG_TROPE_EVENTS,
  JINYONG_SPECIAL_EVENTS,
  JINYONG_ORDINARY_EVENTS,
} from '@data/events/jinyongTropes';
import { createRng, getRng } from '@core/random';
import { rollAdventureGear } from '@data/equipment/catalog';
import { grantGear } from './equipment';
import { withRiskAndThree, jitterEffectsForRoll } from './choiceEnrich';
import { pickPackEvent, getPackChoice } from './jianghuEventRepository';
import { resolvePackOutcomes } from './outcomeResolver';
import { isFleeChoice, startCombat } from './combat';
import { applyChoiceNature } from './nature';
import { enforceMartialCap, grantEventCultivation, rewriteMartialGainText } from './cultivation';
import { retireLife } from './retire';
import { LEGACY_FEATURES_ENABLED } from '@data/redesign/legacyFeatures';
import { ROAD_ENCOUNTER_EVENTS } from '@data/events/roadEncounters';
import { NATURE_ARC_EVENTS } from '@data/events/natureArcs';
import { applyNarrateOverrideToEffects } from '@data/events/narrateOverrides';
import { lookupEventBody } from '@data/events/eventBodies';
import {
  lookupArcEvent,
  isArcVisitReady,
  buildArcVisitEvent,
  resolveArcVisitGo,
  resolveArcVisitLater,
  resolveArcVisitSever,
} from './arcs';
import { gearAcquisitionLine, partitionStoryAndDeltas, sanitizePlayerLines } from './playerText';
import { quietMonthLine, scrubAiSlop } from './sceneCopy';
import {
  applyEventPatches,
  getEventPatch,
  loadEventOverrides,
  subscribeEventOverrides,
} from './eventOverrides';
import { getChoiceResultNarrate, previewEventOutcome } from './resultNarrate';
import { applyBondSideEffects, pickBondEvent } from './bonds';
import { rollRandomFragment } from './manualFragments';
import {
  applyPathAndEcho,
  buildLegacyScriptEvent,
  decorateEventBody,
  takeEchoLine,
  varianceWeight,
} from './lifeVariance';
import { INJURY_CURE_EVENTS } from '@data/events/injuryCures';

function buildStoryFeedback(logs: string[], fallback = '事已了結。'): string {
  const cleaned = logs
    .filter((l) => l && !/\[object Object\]/i.test(l))
    .map((l) => scrubAiSlop(l))
    .filter(Boolean);
  const { story } = partitionStoryAndDeltas(cleaned);
  return story || fallback;
}

function mergeOutcomePresentation(
  logs: string[],
  deltas: string[],
  fallback = '事已了結。',
): { feedback: string; deltas: string[] } {
  const parted = partitionStoryAndDeltas(logs);
  // logs 裡已有的消長不要再從 deltas 加一次，否則會被 merge 成雙倍
  const extras = deltas.filter((d) => !logs.includes(d));
  return {
    feedback: parted.story || fallback,
    deltas: sanitizePlayerLines([...parted.deltas, ...extras]),
  };
}

function enrichLegacyEvent(event: GameEvent): GameEvent {
  if (event.choices.length >= 3 && event.choices.every((c) => c.outcomes.length >= 2)) {
    return event;
  }
  // 手寫多分支（chance/label 事與願違／波折）嘅選擇原樣保留，唔畀自動
  // fair/mixed/ill 派生蓋過——否則死亡／波折分支會靜靜消失。
  const authoredById = new Map(
    event.choices.filter((c) => c.outcomes.length >= 2).map((c) => [c.id, c] as const),
  );
  const enriched = withRiskAndThree(
    event,
    () => [
      { type: 'health', amount: -6 },
      { type: 'money', amount: -3 },
    ],
    0.14,
  );
  if (!authoredById.size) return enriched;
  return {
    ...enriched,
    choices: enriched.choices.map((c) => authoredById.get(c.id) ?? c),
  };
}

const ENRICHED_CATALOG = EVENT_CATALOG.map(enrichLegacyEvent);

export function validateEvent(raw: unknown): GameEvent {
  return gameEventSchema.parse(raw);
}

export function validateEvents(raw: unknown[]): GameEvent[] {
  return raw.map((e) => gameEventSchema.parse(e));
}

export function getEventById(catalog: GameEvent[], id: string): GameEvent | undefined {
  if (catalogById && (catalog === cachedCatalog || catalog.length === cachedCatalog?.length)) {
    const hit = catalogById.get(id);
    if (hit) return hit;
  }
  return catalog.find((e) => e.id === id);
}

let rawCachedCatalog: GameEvent[] | null = null;
let rawCatalogById: Map<string, GameEvent> | null = null;
let cachedCatalog: GameEvent[] | null = null;
let catalogById: Map<string, GameEvent> | null = null;

/** 原始目錄（未套用手機覆寫）；編輯器以此為底稿 */
export function rawCatalog(): GameEvent[] {
  if (!rawCachedCatalog) {
    rawCachedCatalog = [
      ...ORDINARY_EVENTS,
      ...JIANGHU_EXTRA_EVENTS,
      ...JINYONG_TROPE_EVENTS,
      ...ROAD_ENCOUNTER_EVENTS,
      ...NATURE_ARC_EVENTS,
      ...PRACTICE_WANDER_EVENTS,
      ...PLAYABILITY_EVENTS,
      ...SECRET_ART_EVENTS,
      ...INJURY_CURE_EVENTS,
      ...BOSS_ENCOUNTER_EVENTS,
      ...ENRICHED_CATALOG,
      ...RANDOM_PACK_EVENTS,
      ...REALM_PACK_EVENTS,
      ...LANTERN_STORY_EVENTS,
    ];
    rawCatalogById = new Map(rawCachedCatalog.map((e) => [e.id, e]));
  }
  return rawCachedCatalog;
}

export function getRawEventById(id: string): GameEvent | undefined {
  rawCatalog();
  return rawCatalogById?.get(id);
}

/** 套用手機覆寫後的事件池（無覆寫時回傳原陣列引用） */
export function livePool(source: GameEvent[]): GameEvent[] {
  return applyEventPatches(source);
}

/** 覆寫變更時清快取，下一 tick 重建 */
export function invalidateCatalogCache(): void {
  cachedCatalog = null;
  catalogById = null;
}

/** 合併：日常 + 江湖百事 + 金庸橋段 + 路遇 + 修煉機緣 + 秘傳 + 舊目錄 + 百人包（單例快取，含覆寫） */
export function fullCatalog(): GameEvent[] {
  if (!cachedCatalog) {
    loadEventOverrides();
    cachedCatalog = applyEventPatches(rawCatalog());
    catalogById = new Map(cachedCatalog.map((e) => [e.id, e]));
  }
  return cachedCatalog;
}

loadEventOverrides();
subscribeEventOverrides(() => {
  invalidateCatalogCache();
});

/** O(1) 查主目錄；測試若傳入局部子集仍走線性掃描 */
export function lookupEvent(id: string): GameEvent | undefined {
  fullCatalog();
  return catalogById?.get(id);
}

/**
 * 解析當前 pending 事件（含動態短弧 arc_visit_*，不在靜態目錄內）
 * 若 pending 指向已失效 id，回傳 null（呼叫端可清掉卡死）
 */
export function resolvePendingEvent(state: LifeGameState): GameEvent | null {
  if (!state.pending) return null;
  const id = state.pending.eventId;
  if (isLegacyEventPaused(id)) return null;
  let raw: GameEvent | null = null;
  if (id === 'play_master_fork' || id === 'play_lover_fork') {
    const cached = state.character.flags._pending_bond_json;
    if (typeof cached === 'string' && cached) {
      try {
        raw = JSON.parse(cached) as GameEvent;
      } catch {
        /* fall through */
      }
    }
  } else if (id.startsWith('legacy_script_')) {
    raw = buildLegacyScriptEvent(state);
    if (raw && raw.id !== id) raw = null;
  }
  if (!raw) {
    raw = lookupEvent(id) ?? getEventById(fullCatalog(), id) ?? lookupArcEvent(state, id) ?? lookupAftermathEvent(state, id);
  }
  if (!raw) return null;
  raw = adaptLanternStory(state, raw);
  const authored = getEventPatch(raw.id)?.body ?? lookupEventBody(raw.id) ?? raw.body;
  const body = decorateEventBody(state, authored);
  if (body === (raw.body ?? '').trim()) return raw;
  return { ...raw, body };
}

/** 清除無法解析的 pending，避免「有按鈕卻翻唔到頁」 */
export function clearDanglingPending(state: LifeGameState): boolean {
  if (!state.pending) return false;
  if (resolvePendingEvent(state)) return false;
  state.pending = null;
  return true;
}

export function listEligibleEvents(catalog: GameEvent[], state: LifeGameState): GameEvent[] {
  // 出生、幼年專屬及老年惡疾不再進入主角的月度事件池；保留舊ID解析。
  const retired = new Set(['life_birth', 'childhood_play', 'fatal_illness']);
  const eligible = catalog.filter((e) => !retired.has(e.id) && !isLegacyEventPaused(e.id) && meetsRequirements(state, e.requirements, e.id));
  const fresh = eligible.filter((e) => {
    return !isEventOnRepeatCooldown(state, e.id);
  });
  if (fresh.length) return fresh;
  // 池子被冷卻抽乾：只由最耐冇見過嗰三分一揀，唔會連住兩次撞同一件
  const seenAt = new Map((state.recentEvents ?? []).map((r) => [r.id, r.at]));
  return [...eligible].sort((a, b) => (seenAt.get(a.id) ?? -1) - (seenAt.get(b.id) ?? -1)).slice(0, Math.ceil(eligible.length / 3));
}

/** 高好感 NPC 略抬相關故事／人情事件權重 */
function relationshipBias(state: LifeGameState, event: GameEvent): number {
  const npcs = Object.values(state.npcs ?? {});
  if (!npcs.length) return 1;
  const best = Math.max(0, ...npcs.map((n) => n.affinity ?? 0));
  const tags = event.tags ?? [];
  if (best >= 40 && (tags.includes('story') || tags.includes('romance') || tags.includes('family'))) {
    return 1.35;
  }
  if (best <= -20 && (tags.includes('combat') || tags.includes('road'))) {
    return 1.2;
  }
  // 絕交旗標：壓低同名弧再觸發（已由 arc_done 處理）；略抬「人情冷」日常
  if (state.character.flags.arc_sever_arc_shen_heal || state.character.flags.arc_sever_arc_lu_ink) {
    if (tags.includes('ordinary')) return 1.1;
  }
  return 1;
}

function weightedPick(state: LifeGameState, events: GameEvent[]): GameEvent | null {
  if (!events.length) return null;
  const rng = getRng();
  const weighted = events.map((e) => ({
    e,
    w: Math.max(
      0.05,
      (e.weight ?? 10) *
        relationshipBias(state, e) *
        varianceWeight(state, e),
    ),
  }));
  const total = weighted.reduce((s, x) => s + x.w, 0);
  let roll = rng.nextFloat() * total;
  for (const x of weighted) {
    roll -= x.w;
    if (roll <= 0) return x.e;
  }
  return weighted[weighted.length - 1]!.e;
}

export function pickOutcomeForChoice(
  state: LifeGameState,
  outcomes: EventChoice['outcomes'],
): EventChoice['outcomes'][number] {
  syncRngFromState(state);
  const rng = getRng();
  const hasChance = outcomes.some((o) => o.chance !== undefined);
  if (hasChance) {
    for (const o of outcomes) {
      if (rng.chance(o.chance ?? 1)) {
        snapshotRng(state);
        return o;
      }
    }
    snapshotRng(state);
    return outcomes[outcomes.length - 1];
  }
  const total = outcomes.reduce((s, o) => s + (o.weight ?? 1), 0);
  let roll = rng.nextFloat() * total;
  for (const o of outcomes) {
    roll -= o.weight ?? 1;
    if (roll <= 0) {
      snapshotRng(state);
      return o;
    }
  }
  snapshotRng(state);
  return outcomes[outcomes.length - 1];
}

export interface ResolveResult {
  state: LifeGameState;
  logs: string[];
  deltas: string[];
  feedback: string;
  died: boolean;
}

function applyChoiceInner(
  state: LifeGameState,
  event: GameEvent,
  choiceId: string,
): ResolveResult {
  if (isLegacyEventPaused(event.id)) return { state, logs: [], deltas: [], feedback: '此項已暫停。', died: false };
  syncRngFromState(state);
  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) {
    return { state, logs: ['無此選擇。'], deltas: [], feedback: '無此選擇。', died: false };
  }
  if (!meetsRequirements(state, choice.requirements)) {
    return { state, logs: ['條件不足。'], deltas: [], feedback: '條件不足。', died: false };
  }

  const tags = event.tags ?? [];
  const mechanicsText = choice.mechanicsText ?? choice.text;
  // 金盆洗手：呢個選項先寫 retired 先算（舊檔已有旗標唔會無故歸隱）
  const wasRetired = Boolean(state.character.flags.retired);

  // 戰鬥事件：選項寫明 combat 就照寫；未寫就係 combat 標籤＋非逃避選項 → 回合制交手。
  // 唔再用 event id 估（id 含 rival 嘅故人短弧會死循環，2026-10-25 審計 A1）。
  const startsCombat = choice.combat ?? (tags.includes('combat') && !isFleeChoice(choice.id, mechanicsText));
  if (startsCombat) {
    // 開打會跳過選項結果；選項入面嘅旗標（完成標記等）照寫，免得同一事件重複彈出
    if (choice.outcomes.length === 1) {
      for (const eff of choice.outcomes[0]!.effects) {
        if (eff.type === 'flag') state.character.flags[eff.key] = eff.value;
      }
    }
    const bossCfg = tags.includes('boss') ? getBossFightConfig(event.id) : undefined;
    const foeName =
      bossCfg?.foeName ??
      (/assassin|殺手/.test(event.id + event.title)
        ? '蒙面殺手'
        : event.id === 'lantern_story_watch' ? '守倉刀客'
        : /bandit|賊|山/.test(event.id + event.title)
          ? '山賊'
          : /rival|宿敵/.test(event.id + event.title)
            ? '宿敵'
            : event.title.slice(0, 6) || '來敵');
    const logs = startCombat(state, {
      source: 'event',
      title: tags.includes('boss') ? `首領·${event.title}` : event.title,
      foeName,
      foePower: bossCfg?.foePower ?? (event.id === 'lantern_story_watch' ? 'weak' : state.character.martial > 60 ? 'strong' : 'normal'),
      rewardOnWin:
        bossCfg?.rewardOnWin ??
        { money: 8, reputation: 2, martial: 2 },
      rewardOnLose: { money: -5, reputation: -1 },
      eventId: event.id,
    });
    markEventComplete(state, event.id);
    grantEventCultivation(state);
    const deltas: string[] = [];
    const natureLines = applyChoiceNature(state, mechanicsText);
    if (natureLines.length) {
      deltas.push(...natureLines);
    }
    const { pathLines } = applyPathAndEcho(state, mechanicsText, event);
    if (pathLines.length) {
      deltas.push(...pathLines);
    }
    const authoredPrelude = tags.includes('town_lantern') ? getChoiceResultNarrate(event, choiceId) : undefined;
    const prelude = choice.combatIntro ?? authoredPrelude ?? `${foeName}擋住去路，你站定接招。`;
    logs.unshift(prelude);
    const feedback = buildStoryFeedback(logs, prelude);
    pushChronicle(state, [`「${event.title}」——${choice.text}`, feedback, ...deltas]);
    snapshotRng(state);
    return { state, logs, deltas, feedback, died: false };
  }

  let logs: string[] = [];
  let deltas: string[] = [];
  let feedback = '事已了結。';
  let died = false;

  // Pack v1：OutcomeResolver 依 op/path/value/chance 執行
  const packChoice = tags.includes('pack') ? getPackChoice(event.id, choiceId) : undefined;
  if (packChoice) {
    const resolved = resolvePackOutcomes(state, packChoice);
    logs = [...resolved.logs];
    deltas = [...resolved.deltas];
    died = resolved.died;
    if (resolved.success) {
      const rng = getRng();
      if (rng.chance(0.22)) {
        const gearId = rollAdventureGear(rng);
        if (gearId) {
          const name = grantGear(state, gearId, { newOnly: true });
          if (name) {
            const line = gearAcquisitionLine(name);
            logs.push(line);
            deltas.push(line);
          }
        }
      }
    }
    const editedResult = resolved.success ? getEventPatch(event.id)?.choices?.[choiceId]?.narrate?.trim() : undefined;
    if (editedResult) logs = logs.map(line => line === resolved.feedback ? editedResult : line);
    feedback = editedResult || resolved.feedback;
  } else {
    const outcome = pickOutcomeForChoice(state, choice.outcomes);
    const rng = getRng();
    const isIll = outcome.id?.endsWith('_ill') || outcome.label === '事與願違';
    const isMainResult = outcome === previewEventOutcome(choice) && !isIll && outcome.label !== '波折' && !outcome.id?.endsWith('_mixed');
    // 結果正文要跟實際抽中嘅分支走：順遂先同編修器「結果敘事」對齊；波折／事與願違
    // 本身已帶貼題敘事（socialMixed／illExtras／negativeFactory 等），唔應該被永遠
    // 正面嘅「順遂」文字蓋過——否則故事講好結果，數值卻扣血扣銀，兜唔攏。
    const resultNarrate = isMainResult ? getChoiceResultNarrate(event, choiceId) : undefined;
    const effectsForApply =
      !isMainResult
        ? outcome.effects
        : resultNarrate
          ? outcome.effects.map((e, i, arr) => {
              const firstNarr = arr.findIndex((x) => x.type === 'narrate');
              if (e.type === 'narrate' && i === firstNarr) return { ...e, text: resultNarrate };
              return e;
            })
          : applyNarrateOverrideToEffects(event.id, choiceId, outcome.effects);
    const hasNarrate = effectsForApply.some((e) => e.type === 'narrate');
    const withNarrate =
      resultNarrate && !hasNarrate
        ? [{ type: 'narrate' as const, text: resultNarrate }, ...effectsForApply]
        : effectsForApply;
    const jittered = jitterEffectsForRoll(withNarrate, rng.nextFloat());
    const applied = applyEffects(state, jittered);
    logs = applied.logs;
    deltas = applied.deltas;
    died = applied.died;
    if (!isIll && (tags.includes('secret') || tags.includes('special'))) {
      if (rng.chance(0.22)) {
        const gearId = rollAdventureGear(rng);
        if (gearId) {
          const name = grantGear(state, gearId, { newOnly: true });
          if (name) {
            const line = gearAcquisitionLine(name);
            logs.push(line);
            deltas.push(line);
          }
        }
      }
    }
    // 結果匣主文：同編修器結果敘事一致（唔經 scrub 改寫手寫正文）
    feedback = resultNarrate?.trim() || buildStoryFeedback(logs, '事已了結。');
  }

  const natureLines = applyChoiceNature(state, mechanicsText);
  if (natureLines.length) {
    deltas.push(...natureLines);
  }

  const { pathLines } = applyPathAndEcho(state, mechanicsText, event);
  // 關路提示走芯片／年譜，唔併入結果主文（避免蓋過編修器敘事）
  if (pathLines.length) {
    deltas.push(...pathLines);
  }

  // 可玩性副作用：殘譜／絆線
  if (state.character.flags._roll_fragment) {
    delete state.character.flags._roll_fragment;
    const fragLines = rollRandomFragment(state);
    if (fragLines.length) {
      logs.push(...fragLines);
      deltas.push(...fragLines.filter((l) => /殘譜|合璧|武學/.test(l)));
    }
  }
  if (tags.includes('bond') || tags.includes('master') || tags.includes('romance')) {
    logs = applyBondSideEffects(state, logs);
    delete state.character.flags._pending_bond_json;
  }

  // 故人短弧：相見／結緣落拍；絕交斷緣；改日只延遲
  if (tags.includes('arc') || event.id.startsWith('arc_visit_')) {
    let arcLines: string[] = [];
    if (choiceId === 'sever' || /疏遠|斷了|絕交|拱手一別|就此淡了/.test(mechanicsText)) {
      arcLines = resolveArcVisitSever(state);
    } else if (choiceId === 'later' || /改日|他日|稍後|離開|不往|巷口停/.test(mechanicsText)) {
      arcLines = resolveArcVisitLater(state);
    } else if (choiceId === 'bond' || /深結|以心相交|猶豫說開/.test(mechanicsText)) {
      arcLines = resolveArcVisitGo(state, 'bond');
    } else {
      arcLines = resolveArcVisitGo(state, 'go');
    }
    if (arcLines.length) {
      logs.push(...arcLines);
      for (const line of arcLines) {
        if (/武學|書頁|氣血|悟性/.test(line)) deltas.push(line);
      }
    }
  }

  // 故事主文不含數值消長；消長只留下面芯片
  const presented = mergeOutcomePresentation(
    logs.filter((l) => !l.startsWith('心性有變') && !/^[俠邪狂惡][+\-]+$/.test(l)),
    deltas,
    feedback,
  );
  feedback = presented.feedback;
  deltas = presented.deltas;

  markEventComplete(state, event.id);
  grantEventCultivation(state);
  state.pending = null;
  const titleForLog = event.title;
  pushChronicle(state, [`「${titleForLog}」——${choice.text}`, feedback, ...deltas]);

  if (LEGACY_FEATURES_ENABLED && !wasRetired && state.character.flags.retired === true && state.character.alive) {
    // 事件歸隱唔限境界；結算同死亡一樣（審計 C2）。傳承暫停期間金盆洗手只係敘事，唔結束今世
    // （2026-11-16 連動檢視 L2，玩家揀「改返只係敘事」）
    retireLife(state, true);
    snapshotRng(state);
    return { state, logs, deltas, feedback, died: false };
  }

  if (died || !state.character.alive) {
    if (!state.character.flags.death_cause) {
      recordDeath(state, '際遇難測，墨盡人散。');
    } else {
      state.character.alive = false;
    }
    state.phase = 'summary';
    state.summaryText = buildLifeSummary(state);
  }

  snapshotRng(state);
  return { state, logs, deltas, feedback, died };
}

function shouldTriggerSpecial(state: LifeGameState): boolean {
  if (!Number.isFinite(state.specialEventCountdown)) {
    state.specialEventCountdown = getRng().nextInt(5, 12);
  }
  state.specialEventCountdown -= 1;
  return state.specialEventCountdown <= 0;
}

/** 路遇遇敵節奏：約 6–12 個月一次 */
function shouldTriggerRoadCombat(state: LifeGameState): boolean {
  const rng = getRng();
  if (!Number.isFinite(state.combatEncounterCountdown)) {
    state.combatEncounterCountdown = rng.nextInt(10, 18);
  }
  state.combatEncounterCountdown = (state.combatEncounterCountdown ?? 9) - 1;
  return (state.combatEncounterCountdown ?? 0) <= 0;
}

/** 首領檢定節奏：約 4–9 個月一次（再加機率） */
function shouldTriggerBossCheck(state: LifeGameState): boolean {
  const rng = getRng();
  if (!Number.isFinite(state.bossEncounterCountdown)) {
    state.bossEncounterCountdown = rng.nextInt(4, 9);
  }
  state.bossEncounterCountdown = (state.bossEncounterCountdown ?? 6) - 1;
  return (state.bossEncounterCountdown ?? 0) <= 0;
}

function pickBossEvent(state: LifeGameState): GameEvent | null {
  const rng = getRng();
  const bossPool = listEligibleEvents(livePool(BOSS_ENCOUNTER_EVENTS), state);
  if (!bossPool.length) return null;
  const fights = bossPool.filter((e) => (e.tags ?? []).includes('boss') && e.id.startsWith('boss_'));
  // 有可戰首領時優先交手，避免長期只抽傳聞
  const pool = fights.length && rng.chance(0.78) ? fights : bossPool;
  return weightedPick(state, pool);
}

function startMonthInner(state: LifeGameState): LifeGameState {
  if (!state.character.alive || state.phase !== 'playing') return state;
  if (state.pending) return state;
  if (state.pendingCombat) return state;

  syncRngFromState(state);
  const rng = getRng();

  settleNewbie(state);
  addJadePending(state, JADE_PER_MONTH);

  // calendar
  state.month += 1;
  if (state.month > 12) {
    state.month = 1;
    state.year += 1;
    state.character.stats.yearsLived += 1;
  }
  state.character.stats.monthsLived += 1;

  simulateMonthBody(state);

  const echo = takeEchoLine(state);
  if (echo) {
    pushChronicle(state, [echo]);
  }

  if (!state.character.alive) {
    if (!state.character.flags.death_cause) {
      recordDeath(state, '氣血耗盡，墨盡人散。');
    }
    state.phase = 'summary';
    state.summaryText = buildLifeSummary(state);
    pushChronicle(state, [String(state.character.flags.death_cause ?? '氣血耗盡，墨盡人散。')]);
    snapshotRng(state);
    return state;
  }


  let event: GameEvent | null = null;
  let kind: 'ordinary' | 'special' | 'story' = 'ordinary';

  // 傳承專屬劇本：來世前幾個月優先
  if (!event) {
    const legacyEv = buildLegacyScriptEvent(state);
    if (legacyEv) {
      event = legacyEv;
      kind = 'story';
    }
  }

  // 師徒／俠侶心結
  if (!event) {
    const bondEv = pickBondEvent(state);
    if (bondEv) {
      event = bondEv;
      kind = 'story';
      state.character.flags._pending_bond_json = JSON.stringify(bondEv);
    }
  }

  // 故人拍數到期：本月優先掛訪故人，唔同其他事件搶池、亦唔在冷卻期重抽
  if (!event && isArcVisitReady(state)) {
    const arcEv = buildArcVisitEvent(state);
    if (arcEv) {
      event = arcEv;
      kind = 'story';
    }
  }

  // 鎮上支線由抉擇決定下一幕，唔入隨機事件池。
  if (!event) {
    const lanternId = nextLanternStoryId(state);
    if (lanternId) {
      event = lookupEvent(lanternId) ?? null;
      if (event) kind = 'story';
    }
  }

  // 雙章餘波連載：夠間隔就出下一幕
  if (!event) {
    const aftermath = nextAftermathEvent(state);
    if (aftermath) { event = aftermath; kind = 'story'; }
  }

  // 首領：優先於路遇；機率適中，配合線性戰鬥難度
  if (!event && shouldTriggerBossCheck(state)) {
    if (rng.chance(0.38)) {
      event = pickBossEvent(state);
      if (event) kind = 'special';
    }
    state.bossEncounterCountdown = rng.nextInt(5, 11);
  }

  // 路遇遇敵節奏：約 10–18 月一次（池細，2027-01-01 由 6–12 放疏減少重複）
  if (!event && shouldTriggerRoadCombat(state)) {
    const roadSource = livePool(ROAD_ENCOUNTER_EVENTS);
    const roadPool = listEligibleEvents(roadSource, state);
    event = weightedPick(state, roadPool.length ? roadPool : roadSource);
    kind = 'ordinary';
    state.combatEncounterCountdown = rng.nextInt(10, 18);
  }

  // 月中額外首領機率（倒數未到亦可偶發）；「打聽傳聞」加成已隨功能刪除（2026-10-14）
  if (!event) {
    if (rng.chance(0.04)) {
      event = pickBossEvent(state);
      if (event) kind = 'special';
    }
    if (!event && shouldTriggerSpecial(state)) {
      // 秘傳／金庸奇遇池唔可以永遠俾 100 條 pack 池搶晒——各半機率邊個先揀，揀唔到先 fallback 去對方
      const pickPack = (): GameEvent | null => {
        const packPick = pickPackEvent(state);
        return packPick ? (livePool(RANDOM_PACK_EVENTS).find((e) => e.id === packPick.id) ?? null) : null;
      };
      const pickSecret = (): GameEvent | null => {
        const secretPool = listEligibleEvents(
          livePool([...SECRET_ART_EVENTS, ...JINYONG_SPECIAL_EVENTS, ...INJURY_CURE_EVENTS]),
          state,
        );
        return weightedPick(state, secretPool);
      };
      event = rng.chance(0.5) ? (pickSecret() ?? pickPack()) : (pickPack() ?? pickSecret());
      kind = 'special';
      state.specialEventCountdown = rng.nextInt(5, 12);
    }
  }

  // 境界事件包（2026-11-28）：每月約兩成機會由本境界事件抽；用衍生亂數，唔郁全域 RNG 序列
  if (!event) {
    const realmPool = listEligibleEvents(livePool(REALM_PACK_EVENTS), state);
    if (realmPool.length) {
      const rr = createRng((state.seed ^ Math.imul(state.year * 12 + state.month + 1, 0x51ed27)) >>> 0);
      if (rr.nextFloat() < REALM_EVENT_MONTH_CHANCE) {
        const total = realmPool.reduce((n, e) => n + (e.weight ?? 10), 0);
        let roll = rr.nextFloat() * total;
        event = realmPool.find((e) => (roll -= e.weight ?? 10) <= 0) ?? realmPool[realmPool.length - 1]!;
        kind = (event.tags ?? []).includes('special') ? 'special' : 'ordinary';
      }
    }
  }

  // 修煉類（打坐、苦練、淬體、鍛造、尋訪）2027-01-01 起唔再入過月池，修煉頁已經做得到；定義保留俾舊存檔解析。

  // 先檢定首領、奇遇同境界事件。剩低冇要事嘅月份留一行年譜。
  if (!event && rng.chance(0.4)) {
    pushChronicle(state, [quietMonthLine(state.year, state.month, seasonLabel(state.month))]);
    snapshotRng(state);
    return state;
  }

  if (!event) {
    const pool = listEligibleEvents(
      livePool([
        ...ORDINARY_EVENTS,
        ...JIANGHU_EXTRA_EVENTS,
        ...PLAYABILITY_EVENTS,
        ...JINYONG_ORDINARY_EVENTS,
        ...ENRICHED_CATALOG.filter((e) => e.id !== 'life_birth'),
      ]),
      state,
    ).filter((e) => !(e.tags ?? []).includes('pack') && !(e.tags ?? []).includes('arc'));
    event = weightedPick(state, pool);
    kind = 'ordinary';
  }

  if (event) {
    state.pending = {
      eventId: event.id,
      year: state.year,
      month: state.month,
      kind,
    };
  } else {
    pushChronicle(state, [quietMonthLine(state.year, state.month, seasonLabel(state.month))]);
  }

  snapshotRng(state);
  return state;
}

/** @deprecated use startMonth */
export function startYear(state: LifeGameState, _catalog?: GameEvent[]): LifeGameState {
  return startMonth(state);
}

export function pickYearEvent(catalog: GameEvent[], state: LifeGameState): GameEvent | null {
  syncRngFromState(state);
  const event = weightedPick(state, listEligibleEvents(catalog, state));
  snapshotRng(state);
  return event;
}

export function resolvePendingAuto(state: LifeGameState, event: GameEvent): ResolveResult {
  const choice = event.choices[0];
  const outcome = choice.outcomes[0];
  const { logs, died, deltas } = applyEffects(state, outcome.effects);
  markEventComplete(state, event.id);
  state.pending = null;
  const feedback = logs[0] ?? '事畢。';
  pushChronicle(state, [`「${event.title}」`, feedback, ...deltas]);
  if (died) {
    state.phase = 'summary';
    state.summaryText = buildLifeSummary(state);
  }
  snapshotRng(state);
  return { state, logs, deltas, feedback, died };
}

/** 處理一個事件選項；完結時守武學上限（2026-11-28 節奏檢視 P5） */
export function applyChoice(state: LifeGameState, event: GameEvent, choiceId: string): ResolveResult {
  const before = state.character.martial;
  // 暫停、無此選擇、條件不足等冇結算嘅情況唔擲鍛造台（要喺結算前判斷）
  const choice = event.choices.find((ch) => ch.id === choiceId);
  const resolvable = !isLegacyEventPaused(event.id) && Boolean(choice) && meetsRequirements(state, choice?.requirements);
  const r = applyChoiceInner(state, event, choiceId);
  const cap = enforceMartialCap(r.state, before);
  const out = cap.overflow <= 0 ? r : { ...r, logs: rewriteMartialGainText(r.logs, cap), deltas: rewriteMartialGainText(r.deltas, cap) };
  // 奇遇首次：機會跌鍛造台（2026-11-28）
  const forgeLine = out.died || !resolvable ? null : rollEventForgeDrop(out.state, event);
  return forgeLine ? { ...out, logs: [...out.logs, forgeLine], deltas: [...out.deltas, forgeLine.replace(/。$/, '')] } : out;
}

/** 一次過月最多自動連過幾多個平靜月 */
export const QUIET_MONTH_RUN = 12;

/**
 * 過月（介面用）：平靜嘅月自動連過，直到有事、要交手、有大事要睇為止。回傳過咗幾多個月。
 */
export function passMonths(state: LifeGameState): number {
  for (let n = 1; ; n++) {
    startMonth(state);
    if (state.pending || state.pendingCombat || state.phase !== 'playing' || !state.character.alive || state.moments?.length || n >= QUIET_MONTH_RUN) return n;
  }
}

/** 推進一個月；完結時守武學上限 */
export function startMonth(state: LifeGameState): LifeGameState {
  const before = state.character.martial;
  const r = startMonthInner(state);
  enforceMartialCap(r, before);
  return r;
}
