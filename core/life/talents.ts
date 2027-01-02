/** 天賦點（轉世、祖祠）換成戰鬥數值；數值見 data/redesign/rebirthParams.ts。 */
import type { LifeCharacter, TalentKey } from '@interfaces/lifeEngine';
import { TALENT_MAX_POINTS, TALENT_PER_POINT } from '@data/redesign/rebirthParams';

type Flagged = Pick<LifeCharacter, 'flags'>;
const count = (v: unknown) => Math.max(0, Math.floor(Number(v ?? 0) || 0));

/** 某項轉世天賦已放幾多點 */
export function rebirthTalent(c: Flagged, key: TalentKey): number {
  return count(c.flags[`rebirth_talent_${key}`]);
}

/** 某項天賦而家加幾多（轉世＋祖祠，計到上限為止） */
export function talentValue(c: Flagged, key: TalentKey): number {
  return Math.min(TALENT_MAX_POINTS, rebirthTalent(c, key) + count(c.flags[`ancestry_talent_${key}`])) * TALENT_PER_POINT[key];
}

/** 直接入戰鬥公式嘅三項；氣血、內力喺開局同轉世時已加入基礎上限 */
export function talentBonus(c: Flagged): { attack: number; defense: number; critRate: number } {
  return { attack: talentValue(c, 'fuYuan'), defense: talentValue(c, 'meiLi'), critRate: talentValue(c, 'danShi') };
}

/** 顯示用：N 點天賦寫成「＋20」或「＋1.5%」 */
export function talentText(key: TalentKey, points: number): string {
  const v = points * TALENT_PER_POINT[key];
  return key === 'danShi' ? `＋${Number((v * 100).toFixed(1))}%` : `＋${v}`;
}
