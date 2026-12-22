/**
 * 兵器淬鍊、拆解、淬鐵（2026-12-22 玩家決定）：
 * - 星級上限按稀有度；三星內必成，之後成功率遞減；八星起失敗掉一星，冇保護
 * - 材料：銀兩＋淬鐵；淬鐵由演武首領（每 10 關首次）同拆解兵器得
 * 隨機由存檔種子＋淬鍊次數衍生（同鍛造台一樣，唔污染全域 RNG；重讀存檔唔會重擲）。
 */
import type { LifeGameState } from '@interfaces/lifeEngine';
import { getGearDef, type GearDef } from '@data/equipment/catalog';
import { createRng } from '@core/random';
import {
  IRON_DISMANTLE, IRON_DISMANTLE_REFUND, IRON_SPAR_BOSS_BASE, IRON_SPAR_BOSS_PER, REFINE_DROP_FROM,
  REFINE_IRON_BASE, REFINE_MAX_STARS, REFINE_RARITY_MULT, REFINE_SILVER_BASE, REFINE_SILVER_EXP, REFINE_SUCCESS,
} from '@data/redesign/weaponParams';
import { FORGE_DROP_SPAR_EVERY } from '@data/redesign/forgeParams';
import { recomputeCapBonuses } from './equipment';
import { isForgedEquipped, meltForgedGear } from './forge';
import { refineStars } from './weaponStats';

export type RefineFailReason = 'not_weapon' | 'not_owned' | 'max' | 'silver' | 'iron';

export interface RefineCost { silver: number; iron: number; chance: number; dropOnFail: boolean }

/** 淬鐵存量 */
export function quenchIron(state: LifeGameState): number {
  return Math.max(0, Math.floor(state.character.quenchIron ?? 0));
}

function addIron(state: LifeGameState, n: number): void {
  const c = state.character;
  c.quenchIron = Math.max(0, Math.floor(c.quenchIron ?? 0)) + Math.max(0, Math.floor(n));
}

/** 下一星嘅成本同成功率（已滿星回傳 null） */
export function refineCost(def: GearDef, stars: number): RefineCost | null {
  if (def.slot !== 'weapon' || stars >= REFINE_MAX_STARS[def.rarity]) return null;
  return {
    silver: Math.round(REFINE_SILVER_BASE * REFINE_RARITY_MULT[def.rarity] * (stars + 1) ** REFINE_SILVER_EXP),
    iron: REFINE_IRON_BASE[def.rarity] + stars,
    chance: REFINE_SUCCESS[stars] ?? REFINE_SUCCESS[REFINE_SUCCESS.length - 1]!,
    dropOnFail: stars >= REFINE_DROP_FROM,
  };
}

/** 唔可以淬鍊嘅原因；可以就 null */
export function refineBlockReason(state: LifeGameState, id: string): RefineFailReason | null {
  const c = state.character;
  const def = getGearDef(id);
  if (!def || def.slot !== 'weapon') return 'not_weapon';
  if (!c.gear.includes(id)) return 'not_owned';
  const cost = refineCost(def, refineStars(c, def));
  if (!cost) return 'max';
  if (c.money < cost.silver) return 'silver';
  if (quenchIron(state) < cost.iron) return 'iron';
  return null;
}

export interface RefineResult {
  ok: boolean;
  reason?: RefineFailReason;
  success?: boolean;
  before?: number;
  after?: number;
  silver?: number;
  iron?: number;
}

/** 淬鍊一次 */
export function refineWeapon(state: LifeGameState, id: string): RefineResult {
  const reason = refineBlockReason(state, id);
  if (reason) return { ok: false, reason };
  const c = state.character;
  const def = getGearDef(id)!;
  const before = refineStars(c, def);
  const cost = refineCost(def, before)!;
  c.money -= cost.silver;
  c.quenchIron = quenchIron(state) - cost.iron;
  const spent = c.flags[`refine_iron_${id}`];
  c.flags[`refine_iron_${id}`] = Number(spent ?? 0) + cost.iron;
  const count = Math.max(0, Math.floor(Number(c.flags.refine_count ?? 0) || 0));
  c.flags.refine_count = count + 1;
  const rng = createRng((state.seed ^ Math.imul(0x5eed2c, 0x9e3779b1) ^ Math.imul(count + 1, 0x85ebca6b)) >>> 0);
  const success = cost.chance >= 1 || rng.nextFloat() < cost.chance;
  const after = success ? before + 1 : cost.dropOnFail ? before - 1 : before;
  c.weaponRefine = { ...(c.weaponRefine ?? {}), [id]: after };
  if (!after) delete c.weaponRefine[id];
  recomputeCapBonuses(c);
  return { ok: true, success, before, after, silver: cost.silver, iron: cost.iron };
}

export type DismantleFailReason = 'not_weapon' | 'not_owned' | 'equipped' | 'keepsake' | 'last';

/** 拆解得幾多淬鐵（基數＋已用淬鐵一半） */
export function dismantleIron(state: LifeGameState, def: GearDef): number {
  const spent = Number(state.character.flags[`refine_iron_${def.id}`] ?? 0) || 0;
  return IRON_DISMANTLE[def.rarity] + Math.floor(spent * IRON_DISMANTLE_REFUND);
}

export function dismantleBlockReason(state: LifeGameState, id: string): DismantleFailReason | null {
  const c = state.character;
  const def = getGearDef(id);
  if (!def || def.slot !== 'weapon') return 'not_weapon';
  if (!c.gear.includes(id)) return 'not_owned';
  if (def.keepsake) return 'keepsake';
  if (isForgedEquipped(state, id)) return 'equipped';
  if (c.gear.filter((g) => getGearDef(g)?.slot === 'weapon').length <= 1) return 'last';
  return null;
}

/** 拆解兵器：得淬鐵；打造品另照熔煉退銀兩 */
export function dismantleWeapon(state: LifeGameState, id: string): { ok: boolean; reason?: DismantleFailReason; iron: number; silver: number } {
  const reason = dismantleBlockReason(state, id);
  if (reason) return { ok: false, reason, iron: 0, silver: 0 };
  const c = state.character;
  const def = getGearDef(id)!;
  const iron = dismantleIron(state, def);
  let silver = 0;
  if (c.forgedGear?.some((g) => g.id === id)) silver = meltForgedGear(state, id).refund;
  else {
    c.gear = c.gear.filter((g) => g !== id);
    if (state.pendingGearCompare?.gearId === id) state.pendingGearCompare = null;
  }
  if (c.weaponRefine?.[id] !== undefined) {
    const next = { ...c.weaponRefine };
    delete next[id];
    c.weaponRefine = next;
  }
  delete c.flags[`refine_iron_${id}`];
  addIron(state, iron);
  return { ok: true, iron, silver };
}

/** 演武首領（每 10 關）首次擊破得幾多淬鐵 */
export function sparBossIron(stage: number): number {
  return stage % FORGE_DROP_SPAR_EVERY === 0 ? IRON_SPAR_BOSS_BASE + Math.floor(stage / IRON_SPAR_BOSS_PER) : 0;
}

/** 演武過關：首領關首次先派淬鐵 */
export function awardSparBossIron(state: LifeGameState, clearedStage: number): number {
  const c = state.character;
  const n = sparBossIron(clearedStage);
  if (!n || Number(c.flags.spar_iron_stage ?? 0) >= clearedStage) return 0;
  c.flags.spar_iron_stage = clearedStage;
  addIron(state, n);
  return n;
}

/** 舊存檔補發：已打過嘅演武首領照樣計淬鐵（只做一次） */
export function backfillSparIron(state: LifeGameState): number {
  const c = state.character;
  if (c.flags.spar_iron_stage !== undefined) return 0;
  const cleared = Math.max(0, Math.floor(Number(c.flags.spar_stage ?? 1)) - 1);
  let total = 0;
  let last = 0;
  for (let s = FORGE_DROP_SPAR_EVERY; s <= cleared; s += FORGE_DROP_SPAR_EVERY) { total += sparBossIron(s); last = s; }
  c.flags.spar_iron_stage = last;
  addIron(state, total);
  return total;
}
