import { artGrade } from '@data/redesign/grades';
import { GRADE_POWER, GRADE_POWER_PVP_SHARE } from '@data/redesign/gateParams';

/** 武學品階威力倍率；pvp＝玩家對玩家，差距折半 */
export function artGradePower(skillId: string | null | undefined, pvp = false): number {
  if (!skillId) return 1;
  const p = GRADE_POWER[artGrade(skillId)];
  return pvp ? 1 + (p - 1) * GRADE_POWER_PVP_SHARE : p;
}
