/** 三派相剋：以出招武學嘅流派計進攻方，以整套武學最多嗰派計防守方。純函數。 */
import type { LifeCharacter } from '@interfaces/lifeEngine';
import { getSkillDef } from '@data/skills/catalog';
import { primarySchoolOfSkill, SCHOOLS, type SchoolId } from '@data/redesign/schools';
import { SCHOOL_BEATS, SCHOOL_COUNTER_BONUS } from '@data/redesign/schoolCounterParams';
import type { FoeTraitId } from '@data/foes/traits';
import type { FoeLook } from '@data/foes/roster';
import { equippedMartialArts } from './martialLoadout';

export type SchoolEdge = 'win' | 'lose';

export function schoolEdge(attacker: SchoolId | undefined, defender: SchoolId | undefined): SchoolEdge | undefined {
  if (!attacker || !defender) return undefined;
  if (SCHOOL_BEATS[attacker] === defender) return 'win';
  if (SCHOOL_BEATS[defender] === attacker) return 'lose';
  return undefined;
}

export function schoolDamageMult(attacker: SchoolId | undefined, defender: SchoolId | undefined): number {
  const edge = schoolEdge(attacker, defender);
  return edge === 'win' ? 1 + SCHOOL_COUNTER_BONUS : edge === 'lose' ? 1 - SCHOOL_COUNTER_BONUS : 1;
}

/** 角色嘅本派：已裝備武學最多嗰派；同數以先裝備嗰門為準 */
export function dominantSchool(c: LifeCharacter): SchoolId | undefined {
  const count = new Map<SchoolId, number>();
  for (const id of equippedMartialArts(c)) {
    const school = primarySchoolOfSkill(getSkillDef(id));
    if (school) count.set(school, (count.get(school) ?? 0) + 1);
  }
  let best: SchoolId | undefined;
  for (const [school, n] of count) if (!best || n > count.get(best)!) best = school;
  return best;
}

const TRAIT_SCHOOL: Record<FoeTraitId, SchoolId> = {
  charge: 'xueren', drain: 'xueren', enrage: 'xueren', guard: 'jingang', thorns: 'jingang', combo: 'qingling',
};
const LOOK_SCHOOL: Record<FoeLook, SchoolId> = {
  daoke: 'xueren', gouke: 'xueren', chifa: 'xueren', toutuo: 'jingang', tiemian: 'jingang', shadow: 'qingling', nvcike: 'qingling',
};

/** 敵人流派：有特性按特性，小兵按身形 */
export function foeSchool(look: FoeLook, trait?: FoeTraitId): SchoolId {
  return trait ? TRAIT_SCHOOL[trait] : LOOK_SCHOOL[look];
}

export const schoolName = (id: SchoolId): string => SCHOOLS.find((s) => s.id === id)!.name;
/** 戰鬥畫面用短名 */
export const SCHOOL_SHORT: Record<SchoolId, string> = { xueren: '血戰', jingang: '金剛', qingling: '逍遙' };
