import { GEAR_POWER_PVP_SHARE, gearAttackPower, gearHpPower } from '@data/redesign/gearPower';
import { HP_CAP_BASE, HP_CAP_PER_REALM, HP_OVERFLOW_SILVER, QI_CAP_BASE, QI_CAP_PER_REALM } from '@data/redesign/growthCaps';
import { equippedMartialArts } from './martialLoadout';
import { sumInternalPassives } from '@data/skills/catalog';
import type { LifeCharacter, LifeGameState } from '@interfaces/lifeEngine';
import { GEAR_CATALOG, GEAR_SLOTS, blankEquipment, getGearDef, type GearCombatBonus, type GearDef, type GearSlot } from '@data/equipment/catalog';
import { torsoHpFactor } from './injuryMath';
import { pushMoment } from './moments';
import { NEWBIE_TRIAL } from '@data/redesign/newbie';
import { refinedAttack } from './weaponStats';

/** 沿用整裝披掛的品階排序，只讀已持有物品。 */
export function bestOwnedGear(c: LifeCharacter, slot: GearSlot): GearDef | undefined {
  const order = ['common','fine','rare','epic','mythic','divine'];
  return c.gear.map(getGearDef).filter((d): d is GearDef => Boolean(d && d.slot === slot))
    .sort((a,b)=>order.indexOf(b.rarity)-order.indexOf(a.rarity))[0];
}

export function emptyEquipment(): Record<GearSlot, string | null> {
  return { ...blankEquipment(), weapon: 'old-sword', armor: 'plain-robe' };
}

export function ensureGear(c: LifeCharacter): void {
  if (!c.gear) c.gear = ['old-sword', 'plain-robe'];
  if (!c.equipment) c.equipment = emptyEquipment();
}

export function grantGear(state: LifeGameState, gearId: string, options?: { newOnly?: boolean }): string | null {
  const def = getGearDef(gearId);
  if (!def) return null;
  const c = state.character;
  ensureGear(c);
  const isNew = !c.gear.includes(gearId);
  if (isNew) {
    c.gear.push(gearId);
    state.pendingGearCompare = { gearId };
    // 高光時刻（寶箱）：新裝備入手
    pushMoment(state, { kind: 'loot', gearId });
  }
  return options?.newOnly && !isNew ? null : def.name;
}

/** 文案用：id → 中文名；已是中文則原樣回傳 */
export function displayGearName(idOrName: string): string {
  const raw = idOrName.trim();
  if (!raw) return '舊兵刃';
  const def = getGearDef(raw);
  if (def) return def.name;
  // 舊存檔可能已是中文名
  if (!/^[a-z][a-z0-9_-]*$/i.test(raw)) return raw;
  return '舊兵刃';
}

/** 舊檔可能只記得首次換裝前嘅攻擊，或者仍然裝備緊試煉獎勵。 */
export function newbieEquipmentDone(c: LifeCharacter): boolean {
  const flags = c.flags;
  return Boolean(flags.newbie_trial_won && (
    flags.newbie_done || flags.newbie_equipped ||
    typeof flags.newbie_weapon_attack_before === 'number' ||
    c.equipment?.weapon === NEWBIE_TRIAL.rewardGearId
  ));
}

export function equipGear(state: LifeGameState, gearId: string): string {
  const def = getGearDef(gearId);
  if (!def) return '無此裝備。';
  const c = state.character;
  ensureGear(c);
  if (!c.gear.includes(gearId)) return '你尚未擁有此物。';
  const previous = c.equipment[def.slot];
  if (def.slot === 'weapon' && c.flags.newbie_trial_won) {
    const equippedReward = gearId === NEWBIE_TRIAL.rewardGearId;
    if (equippedReward && !newbieEquipmentDone(c)) {
      c.flags.newbie_weapon_attack_before = getGearDef(previous ?? '')?.attack ?? 0;
    }
    if (equippedReward || newbieEquipmentDone(c)) c.flags.newbie_equipped = true;
  }
  c.equipment[def.slot] = gearId;
  recomputeCapBonuses(c);
  return `已裝備「${def.name}」。`;
}

/** 解決「獲得新裝備」彈窗：換上或先收入行囊 */
export function resolveGearCompare(state: LifeGameState, action: 'equip' | 'keep'): string {
  const pending = state.pendingGearCompare;
  state.pendingGearCompare = null;
  if (!pending) return '';
  if (action === 'keep') return '你先將此物收入行囊，留待日後定奪。';
  return equipGear(state, pending.gearId);
}

export function equippedDefs(c: LifeCharacter): GearDef[] {
  ensureGear(c);
  return Object.values(c.equipment)
    .filter(Boolean)
    .map((id) => getGearDef(id!))
    .filter((d): d is GearDef => Boolean(d));
}

export function gearTotals(c: LifeCharacter): {
  attack: number;
  defense: number;
  maxHpBonus: number;
  maxQiBonus: number;
  martialBonus: number;
} {
  const defs = equippedDefs(c);
  return defs.reduce(
    (acc, d) => ({
      attack: acc.attack + (d.slot === 'weapon' ? refinedAttack(c, d) : (d.attack ?? 0)),
      defense: acc.defense + (d.defense ?? 0),
      maxHpBonus: acc.maxHpBonus + (d.maxHpBonus ?? 0),
      maxQiBonus: acc.maxQiBonus + (d.maxQiBonus ?? 0),
      martialBonus: acc.martialBonus + (d.martialBonus ?? 0),
    }),
    { attack: 0, defense: 0, maxHpBonus: 0, maxQiBonus: 0, martialBonus: 0 },
  );
}

/** 玩家之間交手要扣返幾多裝備攻擊、氣血；keep＝保留放大部分幾多成（0＝未放大嘅原數） */
export function gearPvpCut(c: LifeCharacter, keep = GEAR_POWER_PVP_SHARE): { attack: number; hp: number } {
  let attack = 0, hp = 0;
  for (const d of equippedDefs(c)) {
    if (!d.powered) continue;
    const atk = d.slot === 'weapon' ? refinedAttack(c, d) : (d.attack ?? 0);
    attack += atk * (1 - 1 / gearAttackPower(d.rarity)) * (1 - keep);
    hp += (d.maxHpBonus ?? 0) * (1 - 1 / gearHpPower(d.rarity)) * (1 - keep);
  }
  // 未重新計過上限嘅舊存檔，最多扣到基礎氣血
  const base = Number(c.flags.baseMaxHp ?? 0);
  return { attack: Math.round(attack), hp: Math.round(base ? Math.min(hp, Math.max(0, c.maxHealth - base)) : hp) };
}

export type AggregatedGearCombat = Required<{
  [K in keyof GearCombatBonus]: number;
}>;

function emptyCombatAgg(): AggregatedGearCombat {
  return {
    hitBonus: 0,
    evasion: 0,
    reflect: 0,
    pierce: 0,
    lifesteal: 0,
    bleedChance: 0,
    critRate: 0,
    combo: 0,
  };
}

function addCombat(
  acc: AggregatedGearCombat,
  bonus: GearCombatBonus | undefined,
  weaponOnly: boolean,
  isWeapon: boolean,
): void {
  if (!bonus) return;
  if (bonus.hitBonus) acc.hitBonus += bonus.hitBonus;
  if (bonus.evasion) acc.evasion += bonus.evasion;
  if (bonus.reflect) acc.reflect += bonus.reflect;
  // 頭飾暴擊、鞋具連擊：任何部位都計（2026-12-24 每部位一個主要作用）
  if (bonus.critRate) acc.critRate += bonus.critRate;
  if (bonus.combo) acc.combo += bonus.combo;
  if (!weaponOnly || isWeapon) {
    if (bonus.pierce) acc.pierce += bonus.pierce;
    if (bonus.lifesteal) acc.lifesteal += bonus.lifesteal;
    if (bonus.bleedChance) acc.bleedChance += bonus.bleedChance;
  }
}

/** 已裝備之戰鬥特效合計（破防／吸血／流血僅計兵刃槽） */
export function sumGearCombatBonuses(c: LifeCharacter): AggregatedGearCombat {
  ensureGear(c);
  const out = emptyCombatAgg();
  for (const slot of GEAR_SLOTS) {
    const id = c.equipment[slot];
    if (!id) continue;
    const def = getGearDef(id);
    if (!def?.combat) continue;
    addCombat(out, def.combat, true, slot === 'weapon');
  }
  return out;
}

/** 將裝備上限加成回寫到角色（與基礎上限分開記在 flags） */
export function recomputeCapBonuses(c: LifeCharacter): void {
  ensureGear(c);
  const baseHp = Number(c.flags.baseMaxHp ?? c.maxHealth);
  const baseQi = Number(c.flags.baseMaxQi ?? c.maxQi);
  c.flags.baseMaxHp = baseHp;
  c.flags.baseMaxQi = baseQi;
  const t = gearTotals(c);
  // 軀幹傷：上限按比例扣（design/gdd/injury-system.md §3.5）
  const passive = sumInternalPassives(equippedMartialArts(c),c.skillRanks ?? {},c.manualStars);
  c.maxHealth = Math.round((baseHp + t.maxHpBonus + (passive.maxHp ?? 0)) * torsoHpFactor(c));
  c.maxQi = baseQi + t.maxQiBonus + (passive.maxQi ?? 0);
  c.flags.caps_include_internal = true;
  if (c.health > c.maxHealth) c.health = c.maxHealth;
  if (c.qi > c.maxQi) c.qi = c.maxQi;
}

/** 呢個境界嘅基礎氣血頂（未計裝備、內功） */
export function baseHpCap(c: LifeCharacter): number {
  return HP_CAP_BASE + HP_CAP_PER_REALM * Math.max(0, Math.floor(c.cultivation?.tier ?? 0));
}

/** 加基礎氣血：到頂後多出嘅化作銀兩。回傳實際加幾多同化作幾多銀兩。 */
export function raiseBaseMaxHp(c: LifeCharacter, amount: number): { gained: number; silver: number } {
  ensureGear(c);
  const base = Number(c.flags.baseMaxHp ?? c.maxHealth);
  const gained = amount > 0 ? Math.max(0, Math.min(amount, baseHpCap(c) - base)) : amount;
  const silver = amount > 0 ? Math.round((amount - gained) * HP_OVERFLOW_SILVER) : 0;
  c.flags.baseMaxHp = base + gained;
  c.money += silver;
  recomputeCapBonuses(c);
  c.health = Math.min(c.maxHealth, c.health + gained);
  return { gained, silver };
}

/** 加氣血結算字句（只寫真正變動） */
export function hpGainLines(r: { gained: number; silver: number }): string[] {
  return [...(r.gained ? [`氣血上限${r.gained > 0 ? '＋' : ''}${r.gained}`] : []), ...(r.silver ? [`銀兩＋${r.silver}`] : [])];
}

/** 呢個境界嘅基礎內力頂（未計裝備、內功） */
export function baseQiCap(c: LifeCharacter): number {
  return QI_CAP_BASE + QI_CAP_PER_REALM * Math.max(0, Math.floor(c.cultivation?.tier ?? 0));
}

/** 加基礎內力：到頂後多出嘅化作銀兩。 */
export function raiseBaseMaxQi(c: LifeCharacter, amount: number): { gained: number; silver: number } {
  ensureGear(c);
  const base = Number(c.flags.baseMaxQi ?? c.maxQi);
  const gained = amount > 0 ? Math.max(0, Math.min(amount, baseQiCap(c) - base)) : amount;
  const silver = amount > 0 ? Math.round((amount - gained) * HP_OVERFLOW_SILVER) : 0;
  c.flags.baseMaxQi = base + gained;
  c.money += silver;
  recomputeCapBonuses(c);
  c.qi = Math.min(c.maxQi, c.qi + gained);
  return { gained, silver };
}

export function qiGainLines(r: { gained: number; silver: number }): string[] {
  return [...(r.gained ? [`內力上限${r.gained > 0 ? '＋' : ''}${r.gained}`] : []), ...(r.silver ? [`銀兩＋${r.silver}`] : [])];
}

export function listOwnedGear(): typeof GEAR_CATALOG {
  return GEAR_CATALOG;
}

/** 簡易戰力分：用於換裝前後對照 */
export function combatPowerScore(c: LifeCharacter): number {
  ensureGear(c);
  const t = gearTotals(c);
  const fx = sumGearCombatBonuses(c);
  return (
    t.attack * 2 +
    t.defense +
    t.martialBonus +
    Math.round(t.maxHpBonus / 10) +
    Math.round(t.maxQiBonus / 10) +
    Math.round(fx.hitBonus * 80) +
    Math.round(fx.evasion * 80) +
    Math.round(fx.pierce * 60) +
    Math.round(fx.reflect * 40) +
    Math.round(fx.lifesteal * 50)
  );
}

export interface EquipPreviewDelta {
  gearId: string;
  name: string;
  slot: GearSlot;
  alreadyEquipped: boolean;
  powerBefore: number;
  powerAfter: number;
  powerDelta: number;
  attackDelta: number;
  defenseDelta: number;
  summary: string;
}

/** 預覽將某件已擁有裝備換上後的戰力差（不寫入狀態） */
export function previewEquipDelta(c: LifeCharacter, gearId: string): EquipPreviewDelta | null {
  const def = getGearDef(gearId);
  if (!def) return null;
  ensureGear(c);
  const alreadyEquipped = c.equipment[def.slot] === gearId;
  const powerBefore = combatPowerScore(c);
  const attackBefore = gearTotals(c).attack;
  const defenseBefore = gearTotals(c).defense;

  const shadow: LifeCharacter = {
    ...c,
    equipment: { ...c.equipment, [def.slot]: gearId },
    flags: { ...c.flags },
  };
  const powerAfter = combatPowerScore(shadow);
  const attackAfter = gearTotals(shadow).attack;
  const defenseAfter = gearTotals(shadow).defense;
  const powerDelta = powerAfter - powerBefore;
  const attackDelta = attackAfter - attackBefore;
  const defenseDelta = defenseAfter - defenseBefore;
  const bits: string[] = [];
  if (attackDelta) bits.push(`攻擊${attackDelta > 0 ? '＋' : ''}${attackDelta}`);
  if (defenseDelta) bits.push(`防禦${defenseDelta > 0 ? '＋' : ''}${defenseDelta}`);
  bits.push(`戰意${powerDelta > 0 ? '＋' : ''}${powerDelta}`);
  return {
    gearId,
    name: def.name,
    slot: def.slot,
    alreadyEquipped,
    powerBefore,
    powerAfter,
    powerDelta,
    attackDelta,
    defenseDelta,
    summary: bits.join(' · '),
  };
}
