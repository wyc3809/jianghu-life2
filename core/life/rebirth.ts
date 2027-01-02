/** 轉世：純函數，數值見 data/redesign/rebirthParams.ts。 */
import type { LifeCharacter, LifeGameState, TalentKey } from '@interfaces/lifeEngine';
import { talentKeys } from '@interfaces/lifeEngine';
import { START_MAX_HP, START_MAX_QI } from '@data/redesign/baseStats';
import { rebirthTalent, talentValue } from './talents';
import { GEAR_SLOTS, getGearDef } from '@data/equipment/catalog';
import {
  REBIRTH_CULTIVATION_STEP, REBIRTH_FOE_ATK_STEP, REBIRTH_FOE_HP_STEP, REBIRTH_REWARD_STEP, REBIRTH_SCALE_CAP,
  REBIRTH_TALENT_POINTS, TALENT_MAX_POINTS,
} from '@data/redesign/rebirthParams';

export type TalentPlan = Partial<Record<TalentKey, number>>;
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

/** 今次轉世要分配幾多點：全部項目就到頂時只計剩返嘅位 */
export function rebirthPointsToSpend(c: Pick<LifeCharacter, 'flags'>): number {
  const room = talentKeys.reduce((n, k) => n + Math.max(0, TALENT_MAX_POINTS - rebirthTalent(c, k)), 0);
  return Math.min(REBIRTH_TALENT_POINTS, room);
}

export function canRebirth(state: LifeGameState): boolean {
  const c = state.character;
  return state.phase === 'playing' && c.alive && !state.pendingCombat && !state.pending
    && Number(c.flags.spar_stage ?? 1) > REBIRTH_STAGE;
}

function validPlan(c: LifeCharacter, plan: TalentPlan): boolean {
  const values = Object.entries(plan);
  return values.every(([k, v]) => talentKeys.includes(k as TalentKey) && Number.isInteger(v) && v! >= 0
    && (!v || rebirthTalent(c, k as TalentKey) + v <= TALENT_MAX_POINTS))
    && values.reduce((n, [, v]) => n + v!, 0) === rebirthPointsToSpend(c);
}

/** 轉世：就地重置今世進度；唔符合條件或天賦點未分配好就唔郁，回傳 false。 */
export function rebirth(state: LifeGameState, plan: TalentPlan): boolean {
  if (!canRebirth(state) || !validPlan(state.character, plan)) return false;
  const c = state.character, f = c.flags, n = rebirthCount(c) + 1;
  f.spar_best_stage = bestSparStage(c);
  f.rebirths = n;
  // 演武台、任務用嘅「邊一世」鍵
  f.legacy_generation = Math.max(1, Number(f.legacy_generation ?? 1) || 1) + 1;
  for (const [k, v] of Object.entries(plan)) if (v) f[`rebirth_talent_${k}`] = rebirthTalent(c, k as TalentKey) + v;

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

  f.baseMaxHp = START_MAX_HP + talentValue(c, 'genGu');
  f.baseMaxQi = START_MAX_QI + talentValue(c, 'wuXing');
  return true;
}
