/** 合勢：按身上同派門數計級別（演武台用）。純函數。 */
import type { LifeCharacter } from '@interfaces/lifeEngine';
import { SIGNATURE_FULL, SIGNATURE_MIN, SIGNATURE_SHARE, SIGNATURES, type SignatureDef } from '@data/redesign/signatureParams';
import { schoolTally, type SchoolId } from './schools';

export interface SchoolSignature {
  school: SchoolId;
  def: SignatureDef;
  /** 計入嘅門數（封頂六） */
  count: number;
  /** 追加傷害抽成 */
  share: number;
  /** 回血、護體佔氣血上限 */
  heal: number;
  ward: number;
}

/** 某派去到 count 門嘅合勢；未夠四門＝null */
export function signatureAt(school: SchoolId, count: number): SchoolSignature | null {
  const n = Math.min(SIGNATURE_FULL, Math.floor(count));
  if (n < SIGNATURE_MIN) return null;
  const def = SIGNATURES[school], scale = SIGNATURE_SHARE[n]! / SIGNATURE_SHARE[SIGNATURE_FULL]!;
  return { school, def, count: n, share: SIGNATURE_SHARE[n]! * def.power, heal: def.heal * scale, ward: def.ward * scale };
}

/** 身上最多嗰派同門數（武學＋一件同派裝備） */
export function topSchool(c: LifeCharacter): { school: SchoolId; count: number } | null {
  const best = schoolTally(c).map((t) => ({ school: t.school.id, count: t.arts.length + (t.gear ? 1 : 0) })).sort((a, b) => b.count - a.count)[0];
  return best && best.count > 0 ? best : null;
}

/** 而家生效緊嘅合勢 */
export function schoolSignature(c: LifeCharacter): SchoolSignature | null {
  const top = topSchool(c);
  return top ? signatureAt(top.school, top.count) : null;
}
