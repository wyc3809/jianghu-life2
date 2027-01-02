import type { WeaponKind } from '@data/equipment/catalog';
import { MARTIAL_CATALOG_RAW } from '@data/content/packs';
import PREMIUM_CATALOG_RAW from '@content/martial/premium.json';
import { ART_ROSTER, RETIRED_ARTS, isRetiredArt, type RosterSchool } from '@data/redesign/artRoster';
import { artTraits, moveTraits, WEAPON_KIND_WORD } from './artTraits';
import { rankName } from '@core/life/martialRanks';

export type SkillKind = 'external' | 'internal' | 'qinggong';

export type CombatMoveId = string;

/** 外功招式：欄位皆可在 content/martial/catalog.json 以文字修改 */
export interface CombatMoveDef {
  id: CombatMoveId;
  name: string;
  qiCost: number;
  power: number;
  /** 包剪揼屬性：虛／實／架；缺省由 resolveMoveStance 推斷 */
  stance?: 'xu' | 'shi' | 'jia';
  hitBonus?: number;
  /** 命中後或純調息招：回復自身氣血 */
  healSelf?: number;
  /** 回復自身內力（純調息或命中後） */
  qiSelf?: number;
  /** 再次使用前的回合冷卻（0 或缺省＝無） */
  cooldown?: number;
  applyBlind?: number;
  /** 無視防禦比例 0–1 */
  pierce?: number;
  /** 連擊次數（含第一擊） */
  multiHit?: number;
  /** 耗敵內息 */
  qiDrain?: number;
  bleedChance?: number;
  bleedDamage?: number;
  bleedTurns?: number;
  /** 暈眩機率：敵跳過下一行動 */
  stunChance?: number;
  /** 暫時削敵防 */
  defenseBreak?: number;
  /** 傷害吸血 0–1 */
  lifesteal?: number;
  /** 流血每回合傷害＝自己攻擊 × 呢個數（同 bleedDamage 取高者），後期流血先有份量 */
  bleedRatio?: number;
  /** 回復自身氣血上限嘅比例（命中後） */
  healRatio?: number;
  /** 命中後結護體氣勁：氣血上限嘅比例，可疊到 WARD_CAP_RATIO */
  ward?: number;
  /** 護體未破時威力加成 */
  wardPower?: number;
  /** 卸勁：對手下一次出手傷害減幾成 */
  weaken?: number;
  /** 自身氣血越低威力越高（見底時加足呢個數） */
  lowHpPower?: number;
  /** 對手氣血三成以下時威力加成 */
  executePower?: number;
  /** 對手氣血全滿時威力加成 */
  openerPower?: number;
  /** 對手流血時威力加成 */
  bleedBonus?: number;
  /** 連擊每多一段威力加成 */
  ramp?: number;
  /** 引爆對手餘下流血（餘血總量 × 呢個數） */
  detonate?: number;
  /** 破綻：命中後對手兩回合內受傷多幾成 */
  sunder?: number;
  /** 暴擊率額外加幾多 */
  critBonus?: number;
  /** 打完最後一段，有機率追加一擊 */
  chase?: number;
  /** 武學流派：三派相剋用（由名冊填，唔寫喺 JSON） */
  school?: RosterSchool;
  description: string;
}

export interface InternalPassive {
  attack?: number;
  defense?: number;
  maxHp?: number;
  maxQi?: number;
  hitBonus?: number;
  qiRegen?: number;
  /** 反彈所受傷害比例 0–1 */
  reflect?: number;
  /** 閃避：降低被命中機率 0–1 */
  evasionBonus?: number;
  /** 攻擊加幾成 */
  attackPct?: number;
  /** 所有招式吸血 */
  lifesteal?: number;
  /** 自身氣血越低出手越重 */
  lowHpAttack?: number;
  /** 每回合回復氣血上限比例 */
  hpRegen?: number;
  /** 開場護體（氣血上限比例） */
  startWard?: number;
  /** 被定身機會減幾成 */
  controlResist?: number;
  /** 每場一次：氣血首次跌到三成以下，回復氣血上限比例 */
  rally?: number;
  /** 對手氣血全滿時，出手加幾成 */
  opener?: number;
  /** 內力五成以上時出手加幾成 */
  qiPower?: number;
  /** 暴擊率額外加幾多 */
  critBonus?: number;
  /** 閃過一招回復內力上限比例 */
  dodgeQi?: number;
  /** 閃過一招後，下一擊加幾成 */
  counter?: number;
  /** 每場開頭必定閃開幾多擊 */
  phantom?: number;
}

export interface SkillDef {
  id: string;
  name: string;
  kind: SkillKind;
  flavor?: string;
  sectId?: string;
  unlockStanding?: number;
  encounterOnly?: boolean;
  /** 持對應兵器時招式加威／加準 */
  weaponKind?: WeaponKind;
  move?: CombatMoveDef;
  passive?: InternalPassive;
  /** 珍本奇功：只限付費抽卡或在線奇遇（content/martial/premium.json） */
  premium?: boolean;
}

interface RawSkill {
  id: string;
  name: string;
  kind: SkillKind;
  flavor?: string;
  sectId?: string;
  unlockStanding?: number;
  encounterOnly?: boolean;
  legacyAliasOf?: string;
  weaponKind?: WeaponKind;
  move?: CombatMoveDef;
  passive?: InternalPassive;
}

const LEGACY_SKILL_ALIASES: Record<string, { target: string; name?: string }> = {};

function buildCatalog(): Record<string, SkillDef> {
  const out: Record<string, SkillDef> = {};
  for (const raw of MARTIAL_CATALOG_RAW.skills as RawSkill[]) {
    if (isRetiredArt(raw.id)) {
      // 收起嘅武學：舊 id 直接解成保留武學（名亦用保留武學嘅名）
      LEGACY_SKILL_ALIASES[raw.id] = { target: RETIRED_ARTS[raw.id]! };
      continue;
    }
    if (raw.legacyAliasOf) {
      LEGACY_SKILL_ALIASES[raw.id] = isRetiredArt(raw.legacyAliasOf) ? { target: RETIRED_ARTS[raw.legacyAliasOf]! } : { target: raw.legacyAliasOf, name: raw.name };
      continue;
    }
    const def: SkillDef = {
      id: raw.id,
      name: raw.name,
      kind: raw.kind,
      flavor: raw.flavor,
      sectId: raw.sectId,
      unlockStanding: raw.unlockStanding,
      encounterOnly: raw.encounterOnly,
      weaponKind: raw.weaponKind,
      move: raw.move && { ...raw.move, school: ART_ROSTER[raw.id]?.school },
      passive: raw.passive,
    };
    out[raw.id] = def;
  }
  // 珍本奇功：免費途徑（門派、事件、免費玉石）攞唔到
  for (const raw of PREMIUM_CATALOG_RAW.skills as RawSkill[]) {
    if (isRetiredArt(raw.id)) {
      LEGACY_SKILL_ALIASES[raw.id] = { target: RETIRED_ARTS[raw.id]! };
      continue;
    }
    out[raw.id] = {
      id: raw.id,
      name: raw.name,
      kind: raw.kind,
      flavor: raw.flavor,
      weaponKind: raw.weaponKind,
      move: raw.move && { ...raw.move, school: ART_ROSTER[raw.id]?.school },
      passive: raw.passive,
      premium: true,
    };
  }
  return out;
}

export const BASIC_STRIKE: CombatMoveDef = {
  id: 'basic_strike',
  name: '普通攻擊',
  qiCost: 0,
  power: 1,
  stance: 'shi',
  description: '一記尋常拳腳／兵刃（實）。',
};

export const GUARD_STANCE: CombatMoveDef = {
  id: 'sys_guard',
  name: '守勢',
  qiCost: 0,
  power: 0,
  stance: 'jia',
  qiSelf: 12,
  description: '收招守中（架），暫增防禦；戰鬥中可藉此緩回些許內力。',
};

export const REST_QI_MOVE: CombatMoveDef = {
  id: 'sys_rest_qi',
  name: '運功',
  qiCost: 0,
  power: 0,
  stance: 'xu',
  qiSelf: 18,
  cooldown: 1,
  description: '盤膝運功（虛），緩緩回復內力。',
};

export const REST_HEAL_MOVE: CombatMoveDef = {
  id: 'sys_rest_heal',
  name: '止血',
  qiCost: 8,
  power: 0,
  stance: 'jia',
  healSelf: 16,
  cooldown: 3,
  description: '以內力壓住傷口（架），穩住氣血。',
};

export const CHARGE_STANCE: CombatMoveDef = {
  id: 'sys_charge',
  name: '蓄勢',
  qiCost: 12,
  power: 0,
  stance: 'xu',
  description: '凝勁一輪（虛），下一擊威能大增。',
};

export const FLEE_MOVE: CombatMoveDef = {
  id: 'sys_flee',
  name: '抽身',
  qiCost: 0,
  power: 0,
  stance: 'xu',
  description: '伺機脫戰（虛）；成敗看身法與氣運。',
};

/** 絕地反擊：燃燒真氣，下招 ×2.5 傷，戰後留內傷；只在氣血 < 20% 時可用 */
export const DESPERATE_BURN_MOVE: CombatMoveDef = {
  id: 'sys_desperate_burn',
  name: '燃燒真氣',
  qiCost: 0,
  power: 2.5,
  stance: 'shi',
  description: '氣血垂危，燃盡真氣拚死一擊（威能 ×2.5），事後必留內傷。',
};

/** 絕地反擊：棄劍認輸，保住性命但折損名望，等同即時脫戰 */
export const DESPERATE_SURRENDER_MOVE: CombatMoveDef = {
  id: 'sys_desperate_surrender',
  name: '棄劍認輸',
  qiCost: 0,
  power: 0,
  stance: 'xu',
  description: '氣血垂危，棄劍認輸——保住性命，名望受損。',
};

export const DESPERATE_MOVES: CombatMoveDef[] = [DESPERATE_BURN_MOVE, DESPERATE_SURRENDER_MOVE];

export const SYSTEM_MOVES: CombatMoveDef[] = [
  GUARD_STANCE,
  CHARGE_STANCE,
  FLEE_MOVE,
  REST_QI_MOVE,
  REST_HEAL_MOVE,
];

export function isCombatActionMove(moveId: string): boolean {
  return SYSTEM_MOVES.some((m) => m.id === moveId);
}

/**
 * 招式「份量分」：綜合威能、連擊、破防、控制（暈眩／迷目）、流血、耗敵內息、吸血
 * 等所有特效算出一個總分，分數愈高代表招式愈強，理應等愈耐先可再用。
 */
function moveWeightScore(m: CombatMoveDef): number {
  const hits = Math.max(1, m.multiHit ?? 1), n = (v: number | undefined) => v ?? 0;
  return (
    n(m.power) * hits * 10 +
    n(m.pierce) * 3 +
    n(m.defenseBreak) * 0.1 +
    n(m.sunder) * 10 +
    n(m.stunChance) * 50 +
    n(m.applyBlind) * 14 +
    n(m.weaken) * 14 +
    n(m.bleedChance) * n(m.bleedRatio) * 4 +
    n(m.lifesteal) * 5 +
    n(m.healRatio) * 300 +
    n(m.ward) * 300 +
    n(m.executePower) * 1.5 + n(m.lowHpPower) * 1.5 + n(m.openerPower) * 1.5 + n(m.bleedBonus) * 3 + n(m.wardPower) * 3 + n(m.detonate) * 5 + n(m.chase) * 5
  );
}

/**
 * 實際冷卻回合：普通攻擊同「行動」類（守／蓄／遁／運功／養神／止血）不入呢套邏輯，
 * 行動類仍照目錄 `cooldown` 手動設定（缺省即 0）。
 * 其餘外功攻擊招一律按 moveWeightScore 份量分，分做 1~5 回合 CD——份量愈重、CD愈長。
 */
export function effectiveMoveCooldown(m: CombatMoveDef): number {
  if (m.id === BASIC_STRIKE.id) return 0;
  if (isCombatActionMove(m.id)) return m.cooldown ?? 0;
  if ((m.power ?? 0) <= 0) return 0;
  const score = moveWeightScore(m);
  if (score < 15) return 1;
  if (score < 19) return 2;
  if (score < 23) return 3;
  if (score < 27) return 4;
  return 5;
}

export const SKILL_DEFS: Record<string, SkillDef> = buildCatalog();

export const SKILL_NAMES: Record<string, string> = Object.fromEntries(
  Object.values(SKILL_DEFS).map((s) => [s.id, s.name]),
);

export function skillLabel(id: string): string {
  const def = getSkillDef(id);
  if (def?.name && /[\u4e00-\u9fff]/.test(def.name)) return def.name;
  const named = SKILL_NAMES[id];
  if (named) return named;
  if (/[\u4e00-\u9fff]/.test(id)) return id;
  return '無名功法';
}

/** 舊技能名對應嘅正式武學ID；唔改角色／收藏入面原有嘅記錄。 */
export function canonicalSkillId(id: string): string {
  return LEGACY_SKILL_ALIASES[id]?.target ?? id;
}

export function getSkillDef(id: string): SkillDef | undefined {
  const alias = LEGACY_SKILL_ALIASES[id];
  const resolved = canonicalSkillId(id);
  const def = SKILL_DEFS[resolved];
  if (!def) return undefined;
  if (alias?.name) return { ...def, id, name: alias.name };
  if (isRetiredArt(id)) return def;
  if (resolved !== id) return { ...def, id };
  return def;
}

export function skillKindLabel(kind: SkillKind): string {
  if (kind === 'external') return '外功';
  if (kind === 'qinggong') return '輕功';
  return '內功';
}

export function formatSkillLine(id: string, rank: number): string {
  const def = getSkillDef(id);
  const name = skillLabel(id);
  const kind = def ? skillKindLabel(def.kind) : '武學';
  return `${name}（${kind}）· ${rankName(rank)}`;
}

export function formatSkillEffects(id: string): string {
  const def = getSkillDef(id);
  if (!def) return '';
  const bits: string[] = [];
  if (def.flavor) bits.push(def.flavor);
  const traits = artTraits(def);
  if (traits.length) bits.push(`特色：${traits.map((t) => t.name).join('、')}`);
  if (def.weaponKind) bits.push(`配${WEAPON_KIND_WORD[def.weaponKind]}加威`);
  return bits.join(' — ');
}

/** 戰鬥招式特效短語（不含 flavor） */
export function formatCombatMoveEffectBits(m: CombatMoveDef): string[] {
  const fx = moveTraits(m).map((t) => t.name);
  if (m.qiSelf) fx.push(`回內${Math.round(m.qiSelf)}`);
  const cd = effectiveMoveCooldown(m);
  if (cd > 0) fx.push(`冷卻${cd}回合`);
  return fx;
}

/** 招式戰場角色：用於篩選與短標，非裝備欄上限 */
export type CombatMoveRole = '普' | '破' | '連' | '控' | '耗' | '殺' | '巧' | '守' | '蓄' | '遁';

export const COMBAT_TECHNIQUE_ROLES: CombatMoveRole[] = ['破', '連', '控', '耗', '殺', '巧', '普'];

export function combatMoveRole(m: CombatMoveDef): CombatMoveRole {
  if (m.id === BASIC_STRIKE.id) return '普';
  if (m.id === GUARD_STANCE.id) return '守';
  if (m.id === CHARGE_STANCE.id) return '蓄';
  if (m.id === FLEE_MOVE.id) return '遁';
  if (
    (m.qiSelf ?? 0) > 0 ||
    ((m.healSelf ?? 0) > 0 && (m.power ?? 0) <= 0)
  ) {
    return '巧';
  }
  if ((m.stunChance ?? 0) > 0 || (m.applyBlind ?? 0) > 0) return '控';
  if ((m.bleedChance ?? 0) > 0 && (m.power ?? 0) < 1.45) return '控';
  if ((m.pierce ?? 0) > 0 || (m.defenseBreak ?? 0) > 0) return '破';
  if ((m.multiHit ?? 1) > 1) return '連';
  if ((m.qiDrain ?? 0) > 0) return '耗';
  if ((m.lifesteal ?? 0) > 0 || (m.healSelf ?? 0) > 0 || (m.hitBonus ?? 0) >= 0.08) return '巧';
  if ((m.power ?? 0) >= 1.45) return '殺';
  return '殺';
}

export function formatCombatMoveSummary(m: CombatMoveDef, effPower?: number): string {
  const bits: string[] = [];
  bits.push(m.qiCost > 0 ? `耗內力 ${m.qiCost}` : '無耗');
  if (m.power > 0) bits.push(`威能 ${(effPower ?? m.power).toFixed(2)} 倍`);
  const fx = formatCombatMoveEffectBits(m);
  if (fx.length) bits.push(fx.join('、'));
  return bits.join(' · ');
}

/** 戰鬥清單用短標：內力 · 威能 · 主特效（屬性只顯示喺印章） */
export function formatCombatMoveCompact(
  m: CombatMoveDef,
  effPower?: number,
  cooldownLeft?: number,
): string {
  const bits: string[] = [];
  if (cooldownLeft && cooldownLeft > 0) bits.push(`冷卻${cooldownLeft}回合`);
  bits.push(m.qiCost > 0 ? `內${m.qiCost}` : '無耗');
  if (m.power > 0) bits.push(`威×${(effPower ?? m.power).toFixed(1)}`);
  const fx = formatCombatMoveEffectBits(m);
  if (fx[0]) bits.push(fx[0]);
  return bits.join(' · ');
}

/** 純調息／養神類（不對敵出招） */
export function isRecoverySupportMove(m: CombatMoveDef): boolean {
  if (m.id === GUARD_STANCE.id || m.id === CHARGE_STANCE.id || m.id === FLEE_MOVE.id) return false;
  return (
    (m.power ?? 0) <= 0 &&
    ((m.healSelf ?? 0) > 0 || (m.qiSelf ?? 0) > 0)
  );
}

export function formatSkillDetail(id: string, rank: number): string {
  const effects = formatSkillEffects(id);
  const base = formatSkillLine(id, rank);
  return effects ? `${base} — ${effects}` : base;
}

export function listExternalMovesForSkills(skillIds: string[]): CombatMoveDef[] {
  const moves: CombatMoveDef[] = [BASIC_STRIKE, ...SYSTEM_MOVES];
  for (const id of skillIds) {
    const def = getSkillDef(id);
    if (def?.kind === 'external' && def.move) moves.push(def.move);
  }
  return moves;
}

/** 秘笈升階每階加成（同 data/redesign/testParams.ts MANUAL_STAR_BONUS 一致） */
const STAR_SCALE = 0.1;


export function sumInternalPassives(
  skillIds: string[],
  ranks: Record<string, number>,
  stars?: Record<string, number>,
): InternalPassive {
  const out: InternalPassive = {};
  for (const id of skillIds) {
    const def = getSkillDef(id);
    if (!def || def.kind !== 'internal' || !def.passive) continue;
    const rank = ranks[id] ?? 0;
    const scale = (1 + rank * 0.25) * (1 + STAR_SCALE * (stars?.[id] ?? 0));
    const p = def.passive;
    out.attack = (out.attack ?? 0) + Math.round((p.attack ?? 0) * scale);
    out.defense = (out.defense ?? 0) + Math.round((p.defense ?? 0) * scale);
    out.maxHp = (out.maxHp ?? 0) + Math.round((p.maxHp ?? 0) * scale);
    out.maxQi = (out.maxQi ?? 0) + Math.round((p.maxQi ?? 0) * scale);
    out.hitBonus = (out.hitBonus ?? 0) + (p.hitBonus ?? 0) * scale;
    out.qiRegen = (out.qiRegen ?? 0) + Math.round((p.qiRegen ?? 0) * scale);
    out.reflect = (out.reflect ?? 0) + (p.reflect ?? 0) * scale;
  }
  return out;
}

/** 輕功被動：閃避等（與內功分開累加） */
export function sumQinggongPassives(
  skillIds: string[],
  ranks: Record<string, number>,
  stars?: Record<string, number>,
): InternalPassive {
  const out: InternalPassive = {};
  for (const id of skillIds) {
    const def = getSkillDef(id);
    if (!def || def.kind !== 'qinggong' || !def.passive) continue;
    const rank = ranks[id] ?? 0;
    const scale = (1 + rank * 0.25) * (1 + STAR_SCALE * (stars?.[id] ?? 0));
    const p = def.passive;
    out.evasionBonus = (out.evasionBonus ?? 0) + (p.evasionBonus ?? 0) * scale;
    out.qiRegen = (out.qiRegen ?? 0) + Math.round((p.qiRegen ?? 0) * scale);
    out.hitBonus = (out.hitBonus ?? 0) + (p.hitBonus ?? 0) * scale;
  }
  return out;
}

export function sumEvasionBonus(
  skillIds: string[],
  ranks: Record<string, number>,
  stars?: Record<string, number>,
): number {
  const q = sumQinggongPassives(skillIds, ranks, stars);
  let ev = q.evasionBonus ?? 0;
  for (const id of skillIds) {
    const def = getSkillDef(id);
    if (!def || def.kind !== 'internal' || !def.passive?.evasionBonus) continue;
    const rank = ranks[id] ?? 0;
    const scale = (1 + rank * 0.25) * (1 + STAR_SCALE * (stars?.[id] ?? 0));
    ev += def.passive.evasionBonus * scale;
  }
  return Math.min(0.42, ev);
}
