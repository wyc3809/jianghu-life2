/** 轉世：純函數，數值見 data/redesign/rebirthParams.ts。 */
import type { LifeCharacter, LifeGameState, WuxiaAttribute } from '@interfaces/lifeEngine';
import { wuxiaAttributeKeys } from '@interfaces/lifeEngine';
import { GEAR_SLOTS, getGearDef } from '@data/equipment/catalog';
import { createRng } from '@core/random';
import {
  REBIRTH_CULTIVATION_STEP, REBIRTH_FOE_ATK_STEP, REBIRTH_FOE_HP_STEP, REBIRTH_REWARD_STEP, REBIRTH_SCALE_CAP,
  REBIRTH_START_ATTR_CAP, REBIRTH_TALENT_POINTS, REBIRTH_TALENT_STEP,
} from '@data/redesign/rebirthParams';

export type TalentPlan = Partial<Record<WuxiaAttribute, number>>;
/** 演武主線總關數（同 sparDuel 嘅 SPAR_CAMPAIGN_END 一致，測試核對；呢度唔 import 免循環） */
export const REBIRTH_STAGE = 260;

/** 已轉世幾多次 */
export function rebirthCount(c: Pick<LifeCharacter, 'flags'>): number {
  return Math.max(0, Math.floor(Number(c.flags.rebirths ?? 0) || 0));
}
const scaled = (c: Pick<LifeCharacter, 'flags'>, step: number) => 1 + step * Math.min(REBIRTH_SCALE_CAP, rebirthCount(c));
export const rebirthFoeMult = (c: Pick<LifeCharacter, 'flags'>) => ({ hp: scaled(c, REBIRTH_FOE_HP_STEP), atk: scaled(c, REBIRTH_FOE_ATK_STEP) });
export const rebirthRewardMult = (c: Pick<LifeCharacter, 'flags'>) => scaled(c, REBIRTH_REWARD_STEP);
export const rebirthCultivationMult = (c: Pick<LifeCharacter, 'flags'>) => scaled(c, REBIRTH_CULTIVATION_STEP);

/** 歷世到過最高嘅關（下一關）：解鎖、稱號、劇情用，轉世唔會收返 */
export function bestSparStage(c: Pick<LifeCharacter, 'flags'>): number {
  return Math.max(1, Number(c.flags.spar_stage ?? 1) || 1, Number(c.flags.spar_best_stage ?? 1) || 1);
}

/** 某項已放幾多天賦點 */
export function rebirthTalent(c: Pick<LifeCharacter, 'flags'>, key: WuxiaAttribute): number {
  return Math.max(0, Math.floor(Number(c.flags[`rebirth_talent_${key}`] ?? 0) || 0));
}

export function canRebirth(state: LifeGameState): boolean {
  const c = state.character;
  return state.phase === 'playing' && c.alive && !state.pendingCombat && !state.pending
    && Number(c.flags.spar_stage ?? 1) > REBIRTH_STAGE;
}

function validPlan(plan: TalentPlan): boolean {
  const values = Object.entries(plan);
  return values.every(([k, v]) => wuxiaAttributeKeys.includes(k as WuxiaAttribute) && Number.isInteger(v) && v! >= 0)
    && values.reduce((n, [, v]) => n + v!, 0) === REBIRTH_TALENT_POINTS;
}

/** 轉世：就地重置今世進度；唔符合條件或天賦點未分配好就唔郁，回傳 false。 */
export function rebirth(state: LifeGameState, plan: TalentPlan): boolean {
  if (!canRebirth(state) || !validPlan(plan)) return false;
  const c = state.character, f = c.flags, n = rebirthCount(c) + 1;
  f.spar_best_stage = bestSparStage(c);
  f.rebirths = n;
  // 演武台、任務用嘅「邊一世」鍵
  f.legacy_generation = Math.max(1, Number(f.legacy_generation ?? 1) || 1) + 1;
  for (const [k, v] of Object.entries(plan)) if (v) f[`rebirth_talent_${k}`] = rebirthTalent(c, k as WuxiaAttribute) + v;

  // 屬性：由存檔種子同世數決定，再加歷世天賦
  const rng = createRng((state.seed ^ Math.imul(n, 0x9e3779b1)) >>> 0);
  for (const k of wuxiaAttributeKeys) {
    c.attributes[k] = Math.min(REBIRTH_START_ATTR_CAP, rng.nextInt(30, 60) + rebirthTalent(c, k) * REBIRTH_TALENT_STEP);
    delete f[`attr_part_${k}`];
  }
  c.cultivation = { xp: 0, tier: 0 };
  c.martial = 8;
  c.conditions = [];
  c.injuries = [];
  c.actionPoints = 100;
  c.money = 100;

  // 裝備：只留劇情紀念品，其餘由頭來過
  const keepsakes = c.gear.filter(id => getGearDef(id)?.keepsake);
  c.gear = [...new Set(['old-sword', 'plain-robe', ...keepsakes])];
  for (const slot of GEAR_SLOTS) c.equipment[slot] = null;
  c.equipment.weapon = 'old-sword';
  c.equipment.armor = 'plain-robe';
  delete c.combatLoadout;
  c.forgedGear = [];
  c.forgeTables = {};
  c.forgeLast = null;
  c.forgeReroll = null;
  c.quenchIron = 0;
  c.weaponRefine = {};
  state.pendingGearCompare = null;

  // 演武台由第一關起；每十關嘅玉石、鍛造台、淬鐵可以再攞
  for (const k of ['spar_progress_stage', 'spar_progress_idx', 'spar_progress_foe_hp']) delete f[k];
  Object.assign(f, { spar_stage: 1, spar_jade_stage: 0, spar_forge_stage: 0, spar_iron_stage: 0, idle_silver: 0 });
  // 劇情等候嘅關數唔好跟住由頭等
  for (const k of ['qd_next_stage', 'ym_next_stage']) if (f[k] !== undefined) f[k] = 1;

  f.baseMaxHp = 180 + Math.floor(c.attributes.genGu * 2.2);
  f.baseMaxQi = 140 + Math.floor(c.attributes.wuXing * 2);
  return true;
}
