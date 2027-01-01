import { memoryLines } from './qiandengOrigin';
import { LEGACY_FEATURES_ENABLED, isLegacyEventPaused } from '@data/redesign/legacyFeatures';
import { convertCloakSpecials, syncForgedRegistry } from './forge';
import { backfillSparIron } from './weaponRefine';
import { ensureCombatPreset } from './loadoutPresets';
import { martialSlots, supportMartialSlots } from './martialLoadout';
import type { LifeCharacter, LifeGameState, WuxiaAttribute } from '@interfaces/lifeEngine';
import { wuxiaAttributeKeys } from '@interfaces/lifeEngine';
import { initRng, getRng, getRngState } from '@core/random';
import {
  chineseSurnameOf,
  randomChineseName,
  randomChineseSurname,
  resetIdCounter,
  withChineseSurname,
} from '@core/ids';
import { alignClanSurnames, randomChineseMotherName } from './clanNames';
import { SECT_CONTENT } from '@data/content/packs';
import { rollLifetimeChildrenMax } from './family';
import { defaultNature, applyNatureDelta } from './nature';
import { makeStoryState, makeWorldState } from './monthly';
import { baseHpCap, baseQiCap, recomputeCapBonuses } from './equipment';
import { applyLegacyToCharacter, type LegacyCarry } from './legacy';
import { ensureStarterNpcs } from './npcCatalog';
import { ensureLifeTheme, scheduleLegacyScripts, themeHintLine } from './lifeVariance';
import { syncAchievements } from './achievements';
import { wuxiaAttributeLabels } from '@interfaces/lifeEngine';
import type { NatureAttr } from '@interfaces/lifeEngine';
import { convertCharacterArts } from './artRetire';
import { migrateInjuries } from './injuries';
import { applyAncestry } from './ancestry';
import { CULTIVATION_TIERS, LEGACY_TIER_MAP } from './cultivation';

export const SECT_DEFS = SECT_CONTENT.map((s) => ({
  id: s.id,
  name: s.name,
  hint: s.hint,
  trait: s.trait,
  natureGate: s.natureGate,
}));

function createAttributes(rng: ReturnType<typeof getRng>): Record<WuxiaAttribute, number> {
  const attrs = {} as Record<WuxiaAttribute, number>;
  for (const k of wuxiaAttributeKeys) {
    attrs[k] = rng.nextInt(30, 75);
  }
  return attrs;
}

export interface CreateLifeOptions {
  openingMemories?: string;
  appearance?: import('@interfaces/appearance').CharacterAppearance;
  seed?: number;
  name?: string;
  gender?: 'male' | 'female';
  birthplace?: string;
  /** 人生題眼；不填則天定 */
  lifeTheme?: import('./lifeVariance').LifeThemeId | 'fate';
  /** 少時往事結算：屬性／心性加成與年譜 */
  originBonuses?: {
    attributes?: Partial<Record<WuxiaAttribute, number>>;
    nature?: Partial<Record<NatureAttr, number>>;
    chronicle?: string[];
  };
  /** 前世傳承；轉世時帶入 */
  legacy?: LegacyCarry;
  /** 首局教練（預設開） */
  skipCoach?: boolean;
  /** 帳戶祖蔭（天賦＋家傳武學）；開局套用 */
  ancestry?: import('@interfaces/ancestry').AncestryMeta;
}

export function createNewLife(options: CreateLifeOptions | number = {}): LifeGameState {
  const supplied: CreateLifeOptions = typeof options === 'number' ? { seed: options } : options;
  const opts = LEGACY_FEATURES_ENABLED ? supplied : {...supplied,ancestry:undefined,legacy:undefined};
  const memories = memoryLines(opts.openingMemories ?? '');
  const s = opts.seed ?? (Date.now() & 0xffffffff);
  resetIdCounter(0);
  initRng(s);
  const rng = getRng();

  const gender: 'male' | 'female' = opts.gender ?? (rng.chance(0.5) ? 'male' : 'female');
  // 族譜血脈同姓：本人／父母共用一姓（有遺產則承先祖姓）
  const clanSurname = opts.legacy?.ancestorName
    ? chineseSurnameOf(opts.legacy.ancestorName)
    : opts.name?.trim()
      ? chineseSurnameOf(opts.name.trim())
      : randomChineseSurname();
  const name = opts.name?.trim()
    ? withChineseSurname(clanSurname, opts.name.trim())
    : randomChineseName(clanSurname);
  const birthplace = opts.birthplace || opts.legacy?.birthplace || '千燈鎮';
  const fatherName = randomChineseName(clanSurname);
  const motherName = randomChineseMotherName(clanSurname);
  const attrs = createAttributes(rng);
  const maxHealth = 180 + Math.floor(attrs.genGu * 2.2);
  const maxQi = 140 + Math.floor(attrs.wuXing * 2);

  const character: LifeCharacter = {
    name,
    gender,
    ...(opts.appearance ? { appearance: { ...opts.appearance } } : {}),
    age: 16,
    alive: true,
    health: maxHealth,
    maxHealth,
    money: rng.nextInt(60, 120),
    reputation: 0,
    martial: 8,
    qi: maxQi,
    maxQi,
    actionPoints: 100,
    birthplace,
    location: birthplace,
    conditions: [],
    attributes: attrs,
    nature: defaultNature(),
    skills: ['基礎吐納', 'art_river_fist'],
    equippedArts: ['art_river_fist', null, null, null, null],
    supportArts: { internal: '基礎吐納', qinggong: null },
    skillRanks: { 基礎吐納: 0, art_river_fist: 0 },
    skillProgress: { 基礎吐納: 0, art_river_fist: 0 },
    skillAdvanceNeed: {
      基礎吐納: rng.nextInt(10, 30),
      art_river_fist: rng.nextInt(10, 30),
    },
    gear: ['old-sword', 'plain-robe'],
    equipment: { weapon: 'old-sword', armor: 'plain-robe', accessory: null },
    sectId: null,
    sectStanding: 0,
    loverId: null,
    childrenCount: 0,
    childrenMax: rollLifetimeChildrenMax(rng),
    monthsSinceLastBirth: 99,
    flags: {
      ladder_v2: true,
      baseMaxHp: maxHealth,
      baseMaxQi: maxQi,
      ...(memories.length ? { qd_page: memories.length, qd_origin: opts.openingMemories! } : {}),
      legacy_generation: opts.legacy?.generation ?? 1,
      ...(opts.skipCoach || opts.legacy ? { coach_done: true } : {}),
      // 新手流程（挑戰→得裝備→換裝→下個目標）只畀全新角色；接班後人同測試用 skipCoach 唔行
      ...(opts.skipCoach || opts.legacy ? {} : { newbie_active: true }),
    },
    family: { fatherName, motherName, childrenNames: [] },
    stats: {
      yearsLived: 0,
      monthsLived: 0,
      eventsSeen: 0,
      combats: 0,
      combatsWon: 0,
      lovers: 0,
      wealthPeak: 0,
    },
    cultivation: { xp: 0, tier: 0 },
  };
  character.flags.economy_baseline_tier = 0;
  character.stats.wealthPeak = character.money;

  const originLines: string[] = [];
  if (opts.originBonuses) {
    const attrDelta = opts.originBonuses.attributes ?? {};
    for (const k of wuxiaAttributeKeys) {
      const d = attrDelta[k];
      if (!d) continue;
      attrs[k] = Math.max(1, Math.min(100, attrs[k] + d));
      originLines.push(`${wuxiaAttributeLabels[k]}${d > 0 ? '＋' : ''}${d}`);
    }
    character.attributes = attrs;
    if (opts.originBonuses.nature) {
      originLines.push(...applyNatureDelta(character, opts.originBonuses.nature));
    }
    // 少時加成後重算氣血／內力上限
    const newMaxHp = 180 + Math.floor(attrs.genGu * 2.2);
    const newMaxQi = 140 + Math.floor(attrs.wuXing * 2);
    character.maxHealth = newMaxHp;
    character.health = newMaxHp;
    character.maxQi = newMaxQi;
    character.qi = newMaxQi;
    character.flags.baseMaxHp = newMaxHp;
    character.flags.baseMaxQi = newMaxQi;
  }

  recomputeCapBonuses(character);

  const npcs: LifeGameState['npcs'] = {
    parent_father: {
      id: 'parent_father',
      name: fatherName,
      gender: 'male',
      role: 'parent',
      affinity: 80,
      memories: ['子女遠行'],
      alive: true,
    },
    parent_mother: {
      id: 'parent_mother',
      name: motherName,
      gender: 'female',
      role: 'parent',
      affinity: 85,
      memories: ['子女遠行'],
      alive: true,
    },
  };

  const sects: LifeGameState['sects'] = {};
  for (const def of SECT_DEFS) {
    sects[def.id] = { id: def.id, name: def.name };
  }

  const year = 18;
  const month = 1;
  const lifeLog = [
    ...memories,
    ...(opts.originBonuses?.chronicle ?? []),
    memories.length ? `【千燈鎮】${name}年滿十六，聽說周家武館丟了刀，便往武館看榜。` : `【${year}年${month}月·${birthplace}】${name}辭別父母，踏上江湖。`,
    `根骨 ${attrs.genGu} · 悟性 ${attrs.wuXing} · 福緣 ${attrs.fuYuan} · 魅力 ${attrs.meiLi} · 膽識 ${attrs.danShi}`,
    `心性 俠${character.nature.xia} · 邪${character.nature.xie} · 狂${character.nature.kuang} · 惡${character.nature.e}`,
    `氣血上限 ${character.maxHealth} · 內力上限 ${character.maxQi}`,
    ...(originLines.length ? [`少時成形：${originLines.join(' · ')}`] : []),
  ];

  const state: LifeGameState = {
    version: 1,
    seed: s,
    rngState: getRngState(),
    year,
    month,
    character,
    npcs,
    sects,
    world: makeWorldState(),
    story: makeStoryState(),
    specialEventCountdown: rng.nextInt(3, 10),
    worldFlags: {},
    completedEvents: [],
    recentEvents: [],
    combatEncounterCountdown: rng.nextInt(5, 11),
    bossEncounterCountdown: rng.nextInt(3, 7),
    pending: null,
    pendingCombat: null,
    practiceActionsLeft: 3,
    lifeLog,
    phase: 'playing',
    tab: 'home',
  };

  if (opts.legacy) {
    const legacyLines = applyLegacyToCharacter(state, opts.legacy);
    state.lifeLog.push(...legacyLines);
    recomputeCapBonuses(state.character);
  }

  if (opts.ancestry) {
    state.lifeLog.push(...applyAncestry(state, opts.ancestry));
  }

  const themeId = ensureLifeTheme(state, opts.lifeTheme);
  scheduleLegacyScripts(state);
  state.lifeLog.push(themeHintLine(state));
  if (themeId && opts.lifeTheme && opts.lifeTheme !== 'fate') {
    state.lifeLog.push('你親筆定下題眼，往後翻頁多繞此念。');
  }

  alignClanSurnames(state);

  ensureStarterNpcs(state);
  if (!memories.length) state.lifeLog.push(
    '鎮裡有幾張熟面孔：陸硯生執教、沈暮晴坐堂、岳長風把武館——因緣或自他們而起。',
  );

  // Baseline unlocks (e.g. starter arts) — silent so first action tips stay clean.
  syncAchievements(state);

  ensureCombatPreset(state.character);
  syncForgedRegistry(state);
  return state;
}

export function syncRngFromState(state: LifeGameState): void {
  initRng(state.seed);
  const rng = getRng();
  (rng as unknown as { state: bigint }).state = BigInt(state.rngState);
}

export function snapshotRng(state: LifeGameState): void {
  state.rngState = getRngState();
}

export function advanceYear(state: LifeGameState): void {
  if (!state.character.alive || state.phase !== 'playing') return;
  state.character.stats.yearsLived += 1;
  state.year += 1;
}

/** 同一事件約略 120 個月內不再重複抽出（2027-01-01 玩家定，由 50 加長） */
export const EVENT_REPEAT_COOLDOWN_MONTHS = 120;

export function markEventComplete(state: LifeGameState, eventId: string): void {
  if (!state.completedEvents.includes(eventId)) {
    state.completedEvents.push(eventId);
  }
  state.character.flags[`done_${eventId}`] = true;
  // Pack v1 completion flag（forbidden_flags: completed_event_XXX）
  if (eventId.startsWith('event_')) {
    state.character.flags[`completed_${eventId}`] = true;
  }
  const at = state.character.stats.monthsLived ?? 0;
  const recent = state.recentEvents ?? [];
  recent.push({ id: eventId, at });
  state.recentEvents = recent.filter((e) => at - e.at < EVENT_REPEAT_COOLDOWN_MONTHS + 4);
  state.character.stats.eventsSeen += 1;
}

export function isEventOnRepeatCooldown(state: LifeGameState, eventId: string): boolean {
  const at = state.character.stats.monthsLived ?? 0;
  return (state.recentEvents ?? []).some(
    (e) => e.id === eventId && at - e.at < EVENT_REPEAT_COOLDOWN_MONTHS,
  );
}

export function ensureNpc(
  state: LifeGameState,
  id: string,
  name: string,
  role: LifeGameState['npcs'][string]['role'],
): void {
  if (!state.npcs[id]) {
    state.npcs[id] = {
      id,
      name,
      gender: getRng().chance(0.5) ? 'male' : 'female',
      role,
      affinity: 0,
      memories: [],
      alive: true,
    };
  }
}

/** Migrate older saves missing monthly fields */
/**
 * 階梯 v2（EA0.48）：修為 7 境→15 境、門派 4 職→8 職（記名…掌門）。
 * 舊存檔按同名位置對返；新角色開局已標記，唔會重複轉換。
 */
function migrateLadderV2(c: LifeGameState['character']): void {
  if (c.flags.ladder_v2) return;
  const oldTier = Math.max(0, Math.min(LEGACY_TIER_MAP.length - 1, Math.floor(c.cultivation.tier)));
  c.cultivation.tier = LEGACY_TIER_MAP[oldTier]!;
  const cap = CULTIVATION_TIERS[c.cultivation.tier]!.cap;
  if (Number.isFinite(cap)) c.cultivation.xp = Math.min(c.cultivation.xp, cap);
  // 舊 0 外門／1 內門／2 真傳／3 執事 → 新 1／2／3／4
  if (c.sectId) c.sectStanding = Math.min(4, Math.max(0, Math.floor(c.sectStanding ?? 0)) + 1);
  c.flags.ladder_v2 = true;
}

export function migrateLifeState(raw: LifeGameState): LifeGameState {
  // 打造品要喺計裝備加成之前登記（2026-11-28 鍛造台）
  if (raw.character?.forgedGear) convertCloakSpecials(raw);
  syncForgedRegistry(raw);
  // 兵器淬鍊（2026-12-22）：已打過嘅演武首領補發淬鐵
  if (raw.character?.flags) backfillSparIron(raw);
  if (raw.moments?.some(moment => moment.kind === 'rank')) {
    raw.moments = raw.moments.filter(moment => moment.kind !== 'rank');
  }
  const c = raw.character;
  if (c.qi === undefined) c.qi = 80;
  if (c.maxQi === undefined) c.maxQi = 120;
  // 體力（耐力）已併入內力（2026-10-14）：舊存檔欄位清走
  delete (c as unknown as { stamina?: number }).stamina;
  delete (c as unknown as { maxStamina?: number }).maxStamina;
  // 已刪功能（恩怨簿復仇、打聽傳聞擇路）殘留旗標：清走，免得舊存檔突然彈戰鬥／事件
  for (const k of [
    'pending_revenge_foe',
    'pending_blood_foe',
    'grudge_book_json',
    'aftermath_blood_foe',
    'rumor_boost',
    'travel_offer_json',
    'travel_offer_consumed',
    '_travel_apply',
  ]) {
    delete c.flags[k];
  }
  if (raw.pending && isLegacyEventPaused(raw.pending.eventId)) raw.pending=null;
  if (raw.pending?.eventId === 'play_travel_offer') raw.pending = null;
  if (c.actionPoints === undefined) {
    // 舊存檔嘅「疲勞」（高＝攰）已改做「行動力」（高＝仲有力），方向倒轉承接
    const legacyFatigue = (c as unknown as { fatigue?: number }).fatigue;
    c.actionPoints = legacyFatigue === undefined ? 100 : Math.max(0, Math.min(100, 100 - legacyFatigue));
  }
  if (!c.birthplace) c.birthplace = '千燈鎮';
  if (!c.location) c.location = c.birthplace;
  if (!c.conditions) c.conditions = [];
  migrateInjuries(c);
  if (!c.gear) c.gear = ['old-sword', 'plain-robe'];
  if (!c.equipment) c.equipment = { weapon: 'old-sword', armor: 'plain-robe', accessory: null };
  if (c.skills) convertCharacterArts(c);
  const supportArts = supportMartialSlots(c);
  c.equippedArts = martialSlots(c);
  c.supportArts = supportArts;
  ensureCombatPreset(c);
  if (!c.skillRanks) c.skillRanks = {};
  if (!c.skillProgress) c.skillProgress = {};
  if (!c.skillAdvanceNeed) c.skillAdvanceNeed = {};
  for (const id of c.skills ?? []) {
    if (c.skillRanks[id] === undefined) c.skillRanks[id] = 0;
    if (c.skillProgress[id] === undefined) c.skillProgress[id] = 0;
  }
  if (c.sectStanding === undefined) c.sectStanding = c.sectId ? 0 : 0;
  if (c.childrenCount === undefined) c.childrenCount = c.family?.childrenNames?.length ?? 0;
  if (c.childrenMax === undefined) c.childrenMax = Math.max(1, Math.min(5, c.childrenCount || 3));
  if (c.monthsSinceLastBirth === undefined) c.monthsSinceLastBirth = 99;
  if (!c.family) c.family = {};
  if (!c.family.childrenNames) c.family.childrenNames = [];
  if (!c.nature) c.nature = defaultNature();
  for (const k of ['xia', 'xie', 'kuang', 'e'] as const) {
    if (typeof c.nature[k] !== 'number') c.nature[k] = defaultNature()[k];
  }
  alignClanSurnames(raw);
  if (c.flags.baseMaxHp === undefined) c.flags.baseMaxHp = c.maxHealth;
  if (c.flags.baseMaxQi === undefined) c.flags.baseMaxQi = c.maxQi;
  if (c.sectId && !c.flags.joined_sect) c.flags.joined_sect = true;
  if (c.stats.monthsLived === undefined) c.stats.monthsLived = 0;
  if (!c.cultivation) c.cultivation = { xp: 0, tier: 0 };
  if (typeof c.cultivation.xp !== 'number' || !Number.isFinite(c.cultivation.xp)) c.cultivation.xp = 0;
  if (typeof c.cultivation.tier !== 'number' || !Number.isFinite(c.cultivation.tier)) c.cultivation.tier = 0;
  if (c.cultivation.reserve !== undefined && !(Number.isFinite(c.cultivation.reserve) && c.cultivation.reserve >= 0)) {
    c.cultivation.reserve = 0;
  }
  migrateLadderV2(c);
  // 基礎氣血收束（2026-12-27 玩家定：超出者直接降到呢個境界嘅頂）
  c.flags.baseMaxHp = Math.min(Number(c.flags.baseMaxHp), baseHpCap(c));
  c.flags.baseMaxQi = Math.min(Number(c.flags.baseMaxQi), baseQiCap(c));
  c.flags.economy_baseline_tier ??= c.cultivation.tier;
  if (raw.month === undefined) raw.month = 1;
  if (!raw.world) raw.world = makeWorldState();
  if (!raw.story) raw.story = makeStoryState();
  if (raw.specialEventCountdown === undefined) raw.specialEventCountdown = 12;
  if (!raw.tab) raw.tab = 'home';
  if (raw.pendingCombat === undefined) raw.pendingCombat = null;
  if (raw.practiceActionsLeft === undefined) raw.practiceActionsLeft = 3;
  if (!Array.isArray(raw.recentEvents)) raw.recentEvents = [];
  if (raw.combatEncounterCountdown === undefined) {
    raw.combatEncounterCountdown = 8;
  }
  if (raw.bossEncounterCountdown === undefined) {
    raw.bossEncounterCountdown = 5;
  }
  if (!raw.sects) raw.sects = {};
  for (const def of SECT_DEFS) {
    if (!raw.sects[def.id]) {
      raw.sects[def.id] = { id: def.id, name: def.name };
    } else {
      raw.sects[def.id].name = def.name;
    }
  }
  recomputeCapBonuses(raw.character);
  ensureStarterNpcs(raw);
  ensureLifeTheme(raw);
  scheduleLegacyScripts(raw);
  syncAchievements(raw);
  return raw;
}
