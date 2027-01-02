/**
 * 鍛造台（2026-11-28，設計見 design/gdd/forge-system.md；數值見 data/redesign/forgeParams.ts）。
 *
 * - 跌落：奇遇首次、大突破、演武每 10 關首領、贏強敵（只凡良珍）；每日上限。
 * - 打造：揀台、部位、火候，付銀兩；結果一次過計好寫入存檔，介面之後先逐敲播放。
 * - 熔煉：只限打造品，退回部分銀兩。
 * 亂數一律用 createRng（由存檔種子＋計數衍生），唔污染全域 RNG、唔用 Math.random()。
 */
import type { ForgeSessionRecord, LifeGameState } from '@interfaces/lifeEngine';
import {
  FORGED_GEAR_PREFIX,
  WEAPON_KIND_LABEL,
  getGearDef,
  registerForgedGear,
  unregisterForgedGear,
  type GearCombatBonus,
  type GearDef,
  type GearRarity,
  type GearSlot,
  type GearSpecialEffect,
  type WeaponKind,
} from '@data/equipment/catalog';
import { getForgedGearDesign } from '@data/equipment/forgedDesigns';
import {
  FORGE_BAG_LIMIT,
  FORGE_COST_BASE,
  FORGE_COST_RARITY_MULT,
  FORGE_COST_TIER_COEF,
  FORGE_DROP_COMBAT_CHANCE,
  FORGE_DROP_COMBAT_MAX_RARITY,
  FORGE_DROP_DAILY_CAP,
  FORGE_DROP_EVENT_CHANCE,
  FORGE_DROP_SPAR_EVERY,
  FORGE_FEET_DEFENSE_SCALE,
  FORGE_HEAT,
  FORGE_MELT_REFUND,
  FORGE_RARITIES,
  FORGE_RARITY_BANDS,
  FORGE_RARITY_NAME,
  FORGE_ROLL_MAX,
  FORGE_ROLL_MIN,
  FORGE_SLOT_PLAN,
  FORGE_SPAR_STAGE_TIER,
  FORGE_SPECIAL_RANGES,
  FORGE_STAT_AFFIX_SCALE,
  FORGE_STAT_RANGES,
  FORGE_STRIKES,
  FORGE_UPGRADE_CHANCE,
  FORGE_UPGRADE_MAX,
  type ForgeHeat,
  type ForgeStatKey,
} from '@data/redesign/forgeParams';
import { withGearPower } from '@data/redesign/gearPower';
import { REFORGE_COST } from '@data/redesign/gateParams';
import { FORGE_MERGE_COUNT } from '@data/redesign/growthCaps';
import { createRng, type SeededRng } from '../random';
import { economyDay } from './accountEconomy';
import { recomputeCapBonuses } from './equipment';

export type ForgeDropSource = 'event' | 'breakthrough' | 'spar' | 'combat';

// ───────────────────────── 存量 ─────────────────────────

/** 某稀有度鍛造台剩幾多 */
export function forgeTableCount(state: LifeGameState, rarity: GearRarity): number {
  return Math.max(0, Math.floor(state.character.forgeTables?.[rarity] ?? 0));
}

/** 全部鍛造台總數 */
export function forgeTableTotal(state: LifeGameState): number {
  return FORGE_RARITIES.reduce((n, r) => n + forgeTableCount(state, r), 0);
}

/** 打造品（行囊）件數 */
export function forgedGearCount(state: LifeGameState): number {
  return state.character.forgedGear?.length ?? 0;
}

/** 讀檔、轉角色時登記打造品，令 getGearDef 查得到 */
export function syncForgedRegistry(state: LifeGameState): void {
  registerForgedGear(state.character.forgedGear as unknown as GearDef[] | undefined, true);
}

function rarityIndex(r: GearRarity): number {
  return Math.max(0, FORGE_RARITIES.indexOf(r));
}

/** 衍生亂數：存檔種子 × 用途 × 計數（唔郁全域 RNG） */
function forgeRng(state: LifeGameState, salt: number, counter: number): SeededRng {
  return createRng((state.seed ^ Math.imul(salt, 0x9e3779b1) ^ Math.imul(counter + 1, 0x85ebca6b)) >>> 0);
}

function hashText(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

// ───────────────────────── 跌落 ─────────────────────────

/** 按權重抽稀有度 */
function pickRarity(rng: SeededRng, weights: readonly number[]): GearRarity {
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng.nextFloat() * total;
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i]!;
    if (roll < 0) return FORGE_RARITIES[i]!;
  }
  return FORGE_RARITIES[0]!;
}

/** 某境界段嘅稀有度權重 */
export function forgeRarityWeights(tier: number): readonly number[] {
  return (FORGE_RARITY_BANDS.find((b) => tier <= b.maxTier) ?? FORGE_RARITY_BANDS[FORGE_RARITY_BANDS.length - 1]!).weights;
}

/** 今日仲可以拎幾多台（香港凌晨四時換日） */
export function forgeDropsLeftToday(state: LifeGameState, now = Date.now()): number {
  const f = state.character.flags;
  const day = economyDay(now);
  const used = f.forge_drop_day === day ? Number(f.forge_drop_count ?? 0) : 0;
  return Math.max(0, FORGE_DROP_DAILY_CAP - used);
}

/** 直接加一台（已決定稀有度）；超出每日上限回傳 null */
export function grantForgeTable(state: LifeGameState, rarity: GearRarity, now = Date.now()): string | null {
  if (forgeDropsLeftToday(state, now) <= 0) return null;
  const c = state.character;
  const day = economyDay(now);
  if (c.flags.forge_drop_day !== day) { c.flags.forge_drop_day = day; c.flags.forge_drop_count = 0; }
  c.flags.forge_drop_count = Number(c.flags.forge_drop_count ?? 0) + 1;
  c.forgeTables ??= {};
  c.forgeTables[rarity] = forgeTableCount(state, rarity) + 1;
  return `獲得${FORGE_RARITY_NAME[rarity]}鍛造台。`;
}

/** 按來源抽稀有度再發放；冇中或者到上限回傳 null */
export function rollForgeDrop(
  state: LifeGameState,
  source: ForgeDropSource,
  opts: { key?: string; stage?: number; now?: number } = {},
): string | null {
  const c = state.character;
  const counter = Number(c.flags.forge_roll_count ?? 0);
  c.flags.forge_roll_count = counter + 1;
  const rng = forgeRng(state, hashText(`${source}:${opts.key ?? ''}`), counter);
  if (source === 'event' && rng.nextFloat() >= FORGE_DROP_EVENT_CHANCE) return null;
  if (source === 'combat' && rng.nextFloat() >= FORGE_DROP_COMBAT_CHANCE) return null;
  let tier = c.cultivation?.tier ?? 0;
  if (source === 'spar') tier = (FORGE_SPAR_STAGE_TIER.find((b) => (opts.stage ?? 0) <= b.maxStage) ?? FORGE_SPAR_STAGE_TIER[0]!).tier;
  let rarity = pickRarity(rng, forgeRarityWeights(tier));
  if (source === 'combat' && rarityIndex(rarity) > rarityIndex(FORGE_DROP_COMBAT_MAX_RARITY)) rarity = FORGE_DROP_COMBAT_MAX_RARITY;
  return grantForgeTable(state, rarity, opts.now);
}

/** 奇遇事件：special／secret／首領事件先計 */
export function isForgeEventSource(event: { id: string; tags?: string[] }): boolean {
  return (event.tags ?? []).includes('special') || event.id.startsWith('secret_') || event.id.startsWith('boss_');
}

/** 事件結算後：奇遇首次先擲 */
export function rollEventForgeDrop(state: LifeGameState, event: { id: string; tags?: string[] }, now?: number): string | null {
  if (!isForgeEventSource(event)) return null;
  const key = `forge_ev_${event.id}`;
  if (state.character.flags[key]) return null;
  state.character.flags[key] = true;
  return rollForgeDrop(state, 'event', { key: event.id, now });
}

/** 演武首領：每 10 關首次擊破必跌（store 同模擬共用） */
export function awardSparStageForgeTable(state: LifeGameState, clearedStage: number, now?: number): string | null {
  const c = state.character;
  if (clearedStage % FORGE_DROP_SPAR_EVERY !== 0) return null;
  if (Number(c.flags.spar_forge_stage ?? 0) >= clearedStage) return null;
  c.flags.spar_forge_stage = clearedStage;
  return rollForgeDrop(state, 'spar', { key: String(clearedStage), stage: clearedStage, now });
}

// ───────────────────────── 打造 ─────────────────────────

/** 打造成本（銀兩） */
export function forgeCost(state: LifeGameState, rarity: GearRarity, heat: ForgeHeat): number {
  const tier = state.character.cultivation?.tier ?? 0;
  return Math.round(FORGE_COST_BASE * FORGE_COST_RARITY_MULT[rarity] * (1 + FORGE_COST_TIER_COEF * tier) * FORGE_HEAT[heat].costMult);
}

interface LineSpec {
  key: ForgeStatKey;
  /** 範圍內位置 0..1 */
  t: number;
  /** 擲出倍率 */
  m: number;
  /** 數值比例（部位主數值縮放、附加數值類） */
  scale: number;
  kind: 'main' | 'sub' | 'affix';
}

const PCT_KEYS: readonly ForgeStatKey[] = ['hitBonus', 'evasion', 'reflect', 'pierce', 'lifesteal', 'bleedChance', 'critRate', 'combo'];
const STAT_LABEL: Record<ForgeStatKey, string> = {
  attack: '攻擊', defense: '防禦', maxHpBonus: '氣血', maxQiBonus: '內力', martialBonus: '武學',
  hitBonus: '命中', evasion: '閃避', reflect: '反震', pierce: '破甲', lifesteal: '吸血', bleedChance: '流血', critRate: '暴擊', combo: '連擊',
};

function lineValue(spec: LineSpec, rarity: GearRarity): number {
  const [lo, hi] = FORGE_STAT_RANGES[spec.key][rarityIndex(rarity)]!;
  const raw = (lo + (hi - lo) * spec.t) * spec.m * spec.scale;
  if (PCT_KEYS.includes(spec.key)) return Math.max(0.01, Math.round(raw * 100) / 100);
  return Math.max(1, Math.round(raw));
}

function statText(key: ForgeStatKey, value: number): string {
  const amount = PCT_KEYS.includes(key) ? `${Math.round(Math.abs(value) * 100)}%` : Math.abs(value);
  return `${STAT_LABEL[key]}${value < 0 ? '－' : '＋'}${amount}`;
}

function lineText(spec: LineSpec, rarity: GearRarity): string {
  return statText(spec.key, lineValue(spec, rarity));
}

/** 完成鍛造及獲得裝備共用字眼，每項實際屬性獨立一行。 */
export function forgeEquipmentLines(def: GearDef): string[] {
  const values: Partial<Record<ForgeStatKey, number>> = { ...def, ...def.combat };
  const lines: string[] = [];
  for (const key of Object.keys(STAT_LABEL) as ForgeStatKey[]) {
    const value = values[key];
    if (value) lines.push(statText(key, value));
  }
  if (def.special) lines.push(describeSpecial(def.special));
  return lines;
}

/** 底材名（部位或兵器種類） */
const BASE_NAMES: Record<string, readonly string[]> = {
  sword: ['青鋒劍', '長劍', '寒鐵劍', '松紋劍'],
  blade: ['雁翎刀', '環首刀', '斬馬刀', '柳葉刀'],
  spear: ['長槍', '蛇矛', '梨花槍', '鐵脊槍'],
  staff: ['齊眉棍', '鐵杖', '盤龍棍', '烏木杖'],
  whip: ['軟鞭', '九節鞭', '蛇皮鞭', '鋼骨鞭'],
  bow: ['短弓', '鐵胎弓', '連珠弩', '雕翎弓'],
  hidden: ['飛蝗石', '柳葉鏢', '袖箭', '梅花針'],
  armor: ['軟甲', '鎖子甲', '皮甲', '護心鏡'],
  cloak: ['披風', '斗篷', '大氅', '鶴氅'],
  accessory: ['玉佩', '令牌', '香囊', '腕珠'],
  head: ['斗笠', '頭巾', '髮冠', '抹額'],
  feet: ['快靴', '布履', '雲靴', '戰靴'],
};
/** 詞號：按最強附加效果揀 */
const PREFIX_BY_KEY: Record<ForgeStatKey, readonly string[]> = {
  attack: ['裂石', '奔雷'], defense: ['磐石', '鐵壁'], maxHpBonus: ['長生', '龜息'], maxQiBonus: ['凝神', '抱元'],
  martialBonus: ['悟道', '通玄'], hitBonus: ['穿楊', '追星'], evasion: ['流雲', '踏雪'], reflect: ['鎮嶽', '金剛'],
  pierce: ['斷金', '破軍'], lifesteal: ['飲血', '噬魂'], bleedChance: ['血棘', '赤痕'], critRate: ['驚鴻', '奪命'], combo: ['疾風', '連環'],
};

export interface ForgeRequest {
  tableRarity: GearRarity;
  slot: GearSlot;
  weaponKind?: WeaponKind;
  heat: ForgeHeat;
}

export type ForgeFailReason = 'no_table' | 'no_money' | 'bag_full' | 'not_playing' | 'bad_request';

export interface ForgeOutcome {
  ok: boolean;
  reason?: ForgeFailReason;
  item?: GearDef;
  record?: ForgeSessionRecord;
}

/** 開打前檢查（介面灰掣用） */
export function forgeBlockReason(state: LifeGameState, req: ForgeRequest): ForgeFailReason | null {
  if (state.phase !== 'playing' || !state.character.alive) return 'not_playing';
  if (!FORGE_SLOT_PLAN[req.slot] || !FORGE_HEAT[req.heat]) return 'bad_request';
  if (req.slot === 'weapon' && req.weaponKind && !WEAPON_KIND_LABEL[req.weaponKind]) return 'bad_request';
  if (forgeTableCount(state, req.tableRarity) <= 0) return 'no_table';
  if (forgedGearCount(state) >= FORGE_BAG_LIMIT) return 'bag_full';
  if (state.character.money < forgeCost(state, req.tableRarity, req.heat)) return 'no_money';
  return null;
}

/** 將逐條數值寫入裝備（打造、重鍊共用） */
function applySpecs(def: GearDef, specs: readonly LineSpec[], rarity: GearRarity): void {
  const combat: GearCombatBonus = {};
  for (const s of specs) {
    const v = lineValue(s, rarity);
    if (PCT_KEYS.includes(s.key)) (combat as Record<string, number>)[s.key] = ((combat as Record<string, number>)[s.key] ?? 0) + v;
    else (def as unknown as Record<string, number>)[s.key] = ((def as unknown as Record<string, number>)[s.key] ?? 0) + v;
  }
  def.powered = true;
  if (Object.keys(combat).length) def.combat = combat;
}

/** EA0.179.0 之前打造嘅裝備：攻擊同氣血按品階補到新數值，每件只做一次。 */
export function convertGearPower(state: LifeGameState): void {
  const c = state.character;
  const up = <T>(g: T): T => ((g as unknown as GearDef).powered ? g : withGearPower(g as unknown as GearDef) as unknown as T);
  if (c.forgedGear) c.forgedGear = c.forgedGear.map(up);
  if (c.forgeReroll) c.forgeReroll = up(c.forgeReroll);
}

/** 披風絕技：閃避後反擊（2026-12-27，取代同護甲重複嘅護心） */
export const CLOAK_COUNTER = { kind: 'dodge_counter', name: '回風反擊', description: '閃過來招，順勢還以一擊' } as const;

/** 舊披風嘅護心轉為回風反擊；效果高低照舊件比例換算。 */
export function convertCloakSpecials(state: LifeGameState): void {
  const [rl, rh] = FORGE_SPECIAL_RANGES.revivePower, [cl, ch] = FORGE_SPECIAL_RANGES.counterPower;
  for (const g of (state.character.forgedGear ?? []) as unknown as GearDef[]) {
    if (g.slot !== 'cloak' || g.special?.kind !== 'revive') continue;
    const t = Math.max(0, ((g.special.power ?? rl) - rl) / (rh - rl));
    g.special = { ...CLOAK_COUNTER, power: Math.round((cl + (ch - cl) * t) * 100) / 100 };
  }
}

/** 三張同品鍛造台合成一張高一品：唔收銀兩、唔計每日跌落；神品唔可以合成。 */
export function canMergeForgeTables(state: LifeGameState, rarity: GearRarity): boolean {
  const i = rarityIndex(rarity);
  return state.phase === 'playing' && i < rarityIndex('mythic') && forgeTableCount(state, rarity) >= FORGE_MERGE_COUNT;
}
export function mergeForgeTables(state: LifeGameState, rarity: GearRarity): GearRarity | null {
  if (!canMergeForgeTables(state, rarity)) return null;
  const next = FORGE_RARITIES[rarityIndex(rarity) + 1]!;
  const t = (state.character.forgeTables ??= {});
  t[rarity] = forgeTableCount(state, rarity) - FORGE_MERGE_COUNT;
  t[next] = forgeTableCount(state, next) + 1;
  return next;
}

function pickSpecial(rng: SeededRng, slot: GearSlot, rarity: GearRarity): GearSpecialEffect {
  const lerp = (r: readonly [number, number] | readonly number[]) => Math.round((r[0]! + (r[1]! - r[0]!) * rng.nextFloat()) * 100) / 100;
  const boost = (rarityIndex(rarity) - 3) * 0.02;
  if (slot === 'cloak') return { ...CLOAK_COUNTER, power: lerp(FORGE_SPECIAL_RANGES.counterPower) + boost };
  if (slot === 'armor') {
    return { kind: 'revive', name: '百煉護心', description: '氣血將盡時護住心脈，保命一次（一場戰鬥限一次）', power: lerp(FORGE_SPECIAL_RANGES.revivePower) + boost };
  }
  if (slot === 'weapon' && rng.nextFloat() < 0.4) {
    return { kind: 'stun_proc', name: '千錘震岳', description: '百鍊之勢，偶令敵方氣機一窒、錯失一回合', chance: lerp(FORGE_SPECIAL_RANGES.stunChance) + boost };
  }
  return { kind: 'burst', name: '爐火迸星', description: '爐火淬出的鋒芒，偶有追加一擊', chance: lerp(FORGE_SPECIAL_RANGES.burstChance) + boost, power: lerp(FORGE_SPECIAL_RANGES.burstPower) };
}

function describeSpecial(s: GearSpecialEffect): string {
  const pct = (n?: number) => `${Math.round((n ?? 0) * 100)}%`;
  if (s.kind === 'dodge_counter') return `絕技·${s.name}：${s.description}，傷害為攻擊${pct(s.power)}`;
  if (s.kind === 'revive') return `絕技·${s.name}：${s.description}，回復${pct(s.power)}氣血`;
  return `絕技·${s.name}（${pct(s.chance)}機率）：${s.description}`;
}

/**
 * 打造：檢查、扣台扣銀、一次過計好逐敲結果同成品，寫入存檔。
 * 介面收到 record 之後先播動畫；中途退出重開，forgeLast 仍然係同一結果。
 */
export function forgeItem(state: LifeGameState, req: ForgeRequest): ForgeOutcome {
  const blocked = forgeBlockReason(state, req);
  if (blocked) return { ok: false, reason: blocked };
  const c = state.character;
  const plan = FORGE_SLOT_PLAN[req.slot];
  const cost = forgeCost(state, req.tableRarity, req.heat);
  const counter = Number(c.flags.forge_count ?? 0);
  const rng = forgeRng(state, 0x464f5247, counter);
  const upgradeChance = FORGE_UPGRADE_CHANCE + FORGE_HEAT[req.heat].upgradeBonus;
  const kind: WeaponKind | undefined = req.slot === 'weapon' ? (req.weaponKind ?? 'sword') : undefined;

  // 逐敲：先擲升級，再揭開一條
  let rarity = req.tableRarity;
  let upgrades = 0;
  const specs: LineSpec[] = [];
  const strikes: ForgeSessionRecord['strikes'] = [];
  const usedAffixes = new Set<ForgeStatKey>();
  const subKey = plan.sub[rng.nextInt(0, plan.sub.length - 1)]!;
  for (let i = 0; i < FORGE_STRIKES[rarity]; i++) {
    let upgraded = false;
    if (upgrades < FORGE_UPGRADE_MAX && rarity !== 'divine' && rng.nextFloat() < upgradeChance) {
      rarity = FORGE_RARITIES[rarityIndex(rarity) + 1]!;
      upgrades++;
      upgraded = true;
    }
    const t = rng.nextFloat();
    const m = FORGE_ROLL_MIN + (FORGE_ROLL_MAX - FORGE_ROLL_MIN) * rng.nextFloat();
    if (i === 0) specs.push({ key: plan.main, t, m, scale: plan.mainScale ?? 1, kind: 'main' });
    else if (i === 1) specs.push({ key: subKey, t, m, scale: req.slot === 'feet' && subKey === 'defense' ? FORGE_FEET_DEFENSE_SCALE : 1, kind: 'sub' });
    else {
      const pool = plan.affixes.filter((k) => !usedAffixes.has(k) && k !== plan.main && k !== subKey);
      if (pool.length) {
        const key = pool[rng.nextInt(0, pool.length - 1)]!;
        usedAffixes.add(key);
        const isStat = !PCT_KEYS.includes(key);
        specs.push({ key, t, m, scale: isStat ? FORGE_STAT_AFFIX_SCALE : 1, kind: 'affix' });
      }
    }
    strikes.push({ rarity, upgraded, lines: specs.map((s) => lineText(s, rarity)) });
  }

  // 成品
  const def: GearDef = {
    id: `${FORGED_GEAR_PREFIX}${(state.seed >>> 0).toString(36)}-${counter}`,
    name: '',
    slot: req.slot,
    rarity,
    ...(kind ? { weaponKind: kind } : {}),
    description: `${FORGE_HEAT[req.heat].name}所鑄，出自${FORGE_RARITY_NAME[req.tableRarity]}鍛造台。`,
  };
  applySpecs(def, specs, rarity);
  let special: string | undefined;
  if (rarityIndex(rarity) >= rarityIndex('epic')) {
    def.special = pickSpecial(rng, req.slot, rarity);
    special = describeSpecial(def.special);
  }
  // 通用打造名按最強附加效果出詞號，高品新部位改用造型專名。
  const affixSpecs = specs.filter((s) => s.kind === 'affix');
  const strongest = [...affixSpecs].sort((a, b) => b.t * b.m - a.t * a.m)[0] ?? specs[0]!;
  const prefixes = PREFIX_BY_KEY[strongest.key];
  const baseNames = BASE_NAMES[kind ?? req.slot]!;
  def.name = `${prefixes[rng.nextInt(0, prefixes.length - 1)]}・${baseNames[rng.nextInt(0, baseNames.length - 1)]}`;
  def.name = getForgedGearDesign(def)?.name ?? def.name;

  // 寫入存檔
  c.money -= cost;
  c.forgeTables ??= {};
  c.forgeTables[req.tableRarity] = forgeTableCount(state, req.tableRarity) - 1;
  c.flags.forge_count = counter + 1;
  const stored = { ...def, forgeCost: cost, forgeTable: req.tableRarity } as unknown as GearDef;
  c.forgedGear = [...(c.forgedGear ?? []), stored as unknown as NonNullable<typeof c.forgedGear>[number]];
  if (!c.gear.includes(def.id)) c.gear.push(def.id);
  registerForgedGear([stored]);
  const record: ForgeSessionRecord = {
    itemId: def.id, tableRarity: req.tableRarity, finalRarity: rarity, heat: req.heat, cost, strikes, special, seen: false,
  };
  c.forgeLast = record;
  return { ok: true, item: stored, record };
}

function forgedRecord(state: LifeGameState, id: string) {
  return state.character.forgedGear?.find((g) => g.id === id);
}

/** 重鍊一次幾多銀兩：同一件越鍊越貴 */
export function reforgeCost(state: LifeGameState, id: string): number {
  const g = forgedRecord(state, id);
  if (!g) return 0;
  const times = Math.min(REFORGE_COST.cap, Number(g.reforged ?? 0) || 0);
  return Math.round(forgeCost(state, g.rarity as GearRarity, 'gentle') * REFORGE_COST.base * (1 + REFORGE_COST.step * times));
}

/** 未決定取捨嘅重鍊結果 */
export function pendingReforge(state: LifeGameState): GearDef | null {
  const r = state.character.forgeReroll;
  return r && forgedRecord(state, r.id) ? (r as unknown as GearDef) : null;
}

/**
 * 重鍊：付銀兩，品階、部位、名不變，全部數值同詞條重新擲一次。
 * 新結果先存喺 forgeReroll，玩家揀留新定留舊（resolveReforge）先生效；未揀之前唔可以再鍊。
 */
export function reforgeGear(state: LifeGameState, id: string): GearDef | null {
  const c = state.character, old = forgedRecord(state, id), cost = reforgeCost(state, id);
  if (!old || state.phase !== 'playing' || !c.alive || pendingReforge(state) || c.money < cost) return null;
  const slot = old.slot as GearSlot, rarity = old.rarity as GearRarity, plan = FORGE_SLOT_PLAN[slot];
  const counter = Number(c.flags.reforge_count ?? 0);
  const rng = forgeRng(state, 0x52464f52, counter);
  const subKey = plan.sub[rng.nextInt(0, plan.sub.length - 1)]!;
  const specs: LineSpec[] = [], used = new Set<ForgeStatKey>();
  for (let i = 0; i < FORGE_STRIKES[rarity]; i++) {
    const t = rng.nextFloat(), m = FORGE_ROLL_MIN + (FORGE_ROLL_MAX - FORGE_ROLL_MIN) * rng.nextFloat();
    if (i === 0) specs.push({ key: plan.main, t, m, scale: plan.mainScale ?? 1, kind: 'main' });
    else if (i === 1) specs.push({ key: subKey, t, m, scale: slot === 'feet' && subKey === 'defense' ? FORGE_FEET_DEFENSE_SCALE : 1, kind: 'sub' });
    else {
      const pool = plan.affixes.filter((k) => !used.has(k) && k !== plan.main && k !== subKey);
      if (!pool.length) continue;
      const key = pool[rng.nextInt(0, pool.length - 1)]!;
      used.add(key);
      specs.push({ key, t, m, scale: PCT_KEYS.includes(key) ? 1 : FORGE_STAT_AFFIX_SCALE, kind: 'affix' });
    }
  }
  const def: GearDef = {
    id: old.id, name: old.name, slot, rarity, description: String(old.description ?? ''),
    ...(old.weaponKind ? { weaponKind: old.weaponKind as WeaponKind } : {}),
  };
  applySpecs(def, specs, rarity);
  if (rarityIndex(rarity) >= rarityIndex('epic')) def.special = pickSpecial(rng, slot, rarity);
  c.money -= cost;
  c.flags.reforge_count = counter + 1;
  old.reforged = (Number(old.reforged ?? 0) || 0) + 1;
  c.forgeReroll = { ...def, forgeCost: old.forgeCost, forgeTable: old.forgeTable, reforged: old.reforged } as unknown as NonNullable<typeof c.forgeReroll>;
  return def;
}

/** 重鍊取捨：takeNew＝換上新詞，否則保留原樣。 */
export function resolveReforge(state: LifeGameState, takeNew: boolean): boolean {
  const c = state.character, pending = pendingReforge(state);
  if (!pending) return false;
  // 登記表要用純資料，唔可以留住 immer 草稿
  const next = JSON.parse(JSON.stringify(pending)) as GearDef;
  if (takeNew) {
    c.forgedGear = c.forgedGear!.map((g) => (g.id === next.id ? (next as unknown as typeof g) : g));
    registerForgedGear([next]);
    recomputeCapBonuses(c);
  }
  c.forgeReroll = null;
  return true;
}

/** 介面播完（或跳過）之後標記已睇 */
export function markForgeSeen(state: LifeGameState): void {
  if (state.character.forgeLast) state.character.forgeLast.seen = true;
}

/** 呢件打造品有冇被任何配搭裝備緊 */
export function isForgedEquipped(state: LifeGameState, id: string): boolean {
  const c = state.character;
  return Object.values(c.equipment ?? {}).includes(id) || Object.values(c.combatLoadout?.equipment ?? {}).includes(id);
}

/** 熔煉退回幾多銀兩（非打造品回傳 0） */
export function meltRefund(state: LifeGameState, id: string): number {
  const rec = state.character.forgedGear?.find((g) => g.id === id) as { forgeCost?: number } | undefined;
  return rec ? Math.floor((rec.forgeCost ?? 0) * FORGE_MELT_REFUND) : 0;
}

/** 熔煉打造品：要先除低；退回所付銀兩一部分 */
export function meltForgedGear(state: LifeGameState, id: string): { ok: boolean; refund: number; reason?: 'not_forged' | 'equipped' } {
  const c = state.character;
  if (!id.startsWith(FORGED_GEAR_PREFIX) || !c.forgedGear?.some((g) => g.id === id)) return { ok: false, refund: 0, reason: 'not_forged' };
  if (isForgedEquipped(state, id)) return { ok: false, refund: 0, reason: 'equipped' };
  const refund = meltRefund(state, id);
  c.money += refund;
  c.forgedGear = c.forgedGear.filter((g) => g.id !== id);
  c.gear = c.gear.filter((g) => g !== id);
  unregisterForgedGear(id);
  if (state.pendingGearCompare?.gearId === id) state.pendingGearCompare = null;
  recomputeCapBonuses(c);
  return { ok: true, refund };
}

/** 打造品定義（介面用；未登記都可以由存檔讀） */
export function forgedGearDef(state: LifeGameState, id: string): GearDef | undefined {
  return getGearDef(id) ?? (state.character.forgedGear?.find((g) => g.id === id) as unknown as GearDef | undefined);
}
