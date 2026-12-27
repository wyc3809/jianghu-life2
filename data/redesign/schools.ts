/**
 * 流派（design/agreed-design-2026-10.md §3；2026-12-27 玩家定由六派收成三派：攻、守、身法互相剋制）。
 * 招式／內功／身法各主修一門；主修武學帶嘅特性自然歸入流派，可跨門派。
 * 同一流派：2 門＝小成、3 門＝大成；穿戴中嘅裝備如屬同一流派，當多 1 門。
 * 冇放入主修嘅武學照用，只係唔計流派。
 *
 * ⚠ 歸派規則同加成數值係**測試參數**（md：流派分類、加成、平衡數值未定），玩家睇圖後可改。
 *   加成只用喺回合制交手（其他戰鬥），**唔影響演武台**。
 */
import type { SkillDef } from '@data/skills/catalog';
import { canonicalSkillId } from '@data/skills/catalog';
import type { GearDef } from '@data/equipment/catalog';
import type { RosterSchool } from './artRoster';
import { MARTIAL_PRIMARY_SCHOOL } from './martialSchools';

export type SchoolId = RosterSchool;

export interface SchoolBonus {
  /** 出血機率（加落裝備出血） */
  bleedChance?: number;
  lifesteal?: number;
  hitBonus?: number;
  /** 攻擊倍率加成（0.1＝＋10%） */
  attackPct?: number;
  pierce?: number;
  /** 每擊暈眩機率 */
  stunChance?: number;
  /** 防禦倍率加成 */
  defensePct?: number;
  reflect?: number;
  evasion?: number;
}

export interface SchoolDef {
  id: SchoolId;
  name: string;
  /** 畫面用嘅易明打法定位，唔代表每門武學都有全部效果。 */
  focus: string;
  /** 一句講清楚呢派點打 */
  blurb: string;
  /** 小成（2 門） */
  minor: SchoolBonus;
  /** 大成（3 門） */
  major: SchoolBonus;
}

export const SCHOOLS: SchoolDef[] = [
  {
    id: 'xueren',
    name: '修羅血戰道',
    focus: '出血・汲血・破甲',
    blurb: '傷敵續命，攻勢不息',
    minor: { bleedChance: 0.08, lifesteal: 0.04, pierce: 0.05 },
    major: { bleedChance: 0.16, lifesteal: 0.08, pierce: 0.1 },
  },
  {
    id: 'jingang',
    name: '不動金剛',
    focus: '護體・反震・定身',
    blurb: '守身如嶽，借勢還勁',
    minor: { defensePct: 0.15, reflect: 0.05, stunChance: 0.04 },
    major: { defensePct: 0.3, reflect: 0.1, stunChance: 0.08 },
  },
  {
    id: 'qingling',
    name: '逍遙遊',
    focus: '連擊・閃避・先手',
    blurb: '身隨意轉，避實擊虛',
    minor: { evasion: 0.05, hitBonus: 0.04, attackPct: 0.03 },
    major: { evasion: 0.1, hitBonus: 0.08, attackPct: 0.06 },
  },
];

/** 明確主流派；舊名經 getSkillDef 解回真正武學後亦用同一分類。 */
export function primarySchoolOfSkill(def: SkillDef | undefined): SchoolId | undefined {
  return def ? MARTIAL_PRIMARY_SCHOOL[canonicalSkillId(def.id)] : undefined;
}

/** 武學歸派：三派之後每門只屬一派 */
export function schoolsOfSkill(def: SkillDef | undefined): SchoolId[] {
  const primary = primarySchoolOfSkill(def);
  return primary ? [primary] : [];
}

/** 裝備流派（最多一派）：按裝備特效 */
export function schoolOfGear(def: GearDef | undefined): SchoolId | null {
  if (!def) return null;
  const cb = def.combat ?? {};
  if (def.special?.kind === 'stun_proc') return 'jingang';
  if ((cb.bleedChance ?? 0) > 0 || (cb.lifesteal ?? 0) > 0) return 'xueren';
  if ((cb.pierce ?? 0) > 0) return 'xueren';
  if ((cb.reflect ?? 0) > 0) return 'jingang';
  if ((cb.evasion ?? 0) > 0) return 'qingling';
  if ((cb.hitBonus ?? 0) > 0) return 'qingling';
  return null;
}
