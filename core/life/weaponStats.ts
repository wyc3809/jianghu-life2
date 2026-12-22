/**
 * 兵器純數值（淬鍊後攻擊、傷害區間、連擊、宜用暴擊）。
 * 只讀角色資料，唔改狀態；equipment.ts、sparDuel.ts、介面共用。
 */
import type { LifeCharacter } from '@interfaces/lifeEngine';
import { WEAPON_KIND_LABEL, getGearDef, type GearDef } from '@data/equipment/catalog';
import { getSkillDef } from '@data/skills/catalog';
import {
  REFINE_ATTACK_PER_STAR, REFINE_MAX_STARS, SIGNATURE_CRIT_DAMAGE, SIGNATURE_CRIT_RATE, WEAPON_KIND_TUNE,
  type WeaponKindTune,
} from '@data/redesign/weaponParams';
import { equippedMartialArts } from './martialLoadout';

const NO_TUNE: WeaponKindTune = { spread: 0, combo: 0, pace: 'mid' };

/** 兵器淬鍊星數（非兵器、未淬鍊＝0；超上限會截） */
export function refineStars(c: LifeCharacter, def: GearDef | undefined): number {
  if (!def || def.slot !== 'weapon') return 0;
  const raw = Math.floor(Number(c.weaponRefine?.[def.id] ?? 0) || 0);
  return Math.max(0, Math.min(REFINE_MAX_STARS[def.rarity], raw));
}

/** 淬鍊後兵器攻擊（未乘演武倍數同境界倍率） */
export function refinedAttack(c: LifeCharacter, def: GearDef | undefined): number {
  const base = def?.attack ?? 0;
  const stars = refineStars(c, def);
  return stars ? Math.round(base * (1 + REFINE_ATTACK_PER_STAR * stars)) : base;
}

/** 兵器種類嘅出手設定 */
export function weaponTune(def: GearDef | undefined): WeaponKindTune {
  return def?.slot === 'weapon' && def.weaponKind ? WEAPON_KIND_TUNE[def.weaponKind] : NO_TUNE;
}

/** 已配外功入面有冇同種兵器嘅招式（觸發宜用） */
export function signatureActive(c: LifeCharacter, def: GearDef | undefined): boolean {
  const kind = def?.slot === 'weapon' ? def.weaponKind : undefined;
  if (!kind) return false;
  return equippedMartialArts(c).some((id) => getSkillDef(id)?.weaponKind === kind);
}

/** 宜用加成（未觸發都會回傳數值，供介面顯示） */
export function signatureBonus(def: GearDef | undefined): { critRate: number; critDamage: number; label: string } | null {
  if (!def || def.slot !== 'weapon' || !def.weaponKind) return null;
  return {
    critRate: SIGNATURE_CRIT_RATE[def.rarity],
    critDamage: SIGNATURE_CRIT_DAMAGE[def.rarity],
    label: `${WEAPON_KIND_LABEL[def.weaponKind]}法`,
  };
}

/** 現裝兵器 */
export function equippedWeapon(c: LifeCharacter): GearDef | undefined {
  const id = c.equipment?.weapon;
  return id ? getGearDef(id) : undefined;
}

/** 現裝兵器戰鬥數：連擊率、區間、宜用暴擊（已觸發先計） */
export function weaponCombat(c: LifeCharacter): { spread: number; combo: number; critRate: number; critDamage: number } {
  const def = equippedWeapon(c);
  const tune = weaponTune(def);
  const sig = signatureActive(c, def) ? signatureBonus(def) : null;
  return { spread: tune.spread, combo: tune.combo, critRate: sig?.critRate ?? 0, critDamage: sig?.critDamage ?? 0 };
}
