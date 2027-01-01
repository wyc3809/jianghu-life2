import { artGrade } from '@data/redesign/grades';
import { ART_BREAK_BONUS, GRADE_POWER, GRADE_POWER_PVP_SHARE } from '@data/redesign/gateParams';

/** 武學品階同突破威力倍率；pvp＝玩家對玩家，差距折半 */
export function artGradePower(skillId: string | null | undefined, pvp = false, breaks: Readonly<Record<string, number>> = {}): number {
  if (!skillId) return 1;
  const p = GRADE_POWER[artGrade(skillId)] * (1 + ART_BREAK_BONUS * (breaks[skillId] ?? 0));
  return pvp ? 1 + (p - 1) * GRADE_POWER_PVP_SHARE : p;
}
