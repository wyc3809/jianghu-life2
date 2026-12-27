/** 三派武學分組：由名冊（artRoster.ts）產生，次序＝銀、金、玉、鑽。 */
import type { SchoolId } from './schools';
import { ART_ROSTER } from './artRoster';

const of = (school: SchoolId) => Object.keys(ART_ROSTER).filter((id) => ART_ROSTER[id]!.school === school);

export const MARTIAL_SCHOOL_GROUPS: Record<SchoolId, readonly string[]> = {
  xueren: of('xueren'), jingang: of('jingang'), qingling: of('qingling'),
};

export const MARTIAL_PRIMARY_SCHOOL: Readonly<Record<string, SchoolId>> = Object.fromEntries(
  Object.entries(ART_ROSTER).map(([id, e]) => [id, e.school]),
);
