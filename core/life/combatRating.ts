import type { LifeGameState } from '@interfaces/lifeEngine';
import { sparHeroStats } from './sparDuel';
import { loadoutArtValue } from './artRating';
import { COMBAT_RATING_TIERS, COMBAT_RATING_WEIGHTS } from '@data/redesign/testParams';

/** 綜合實戰能力：攻擊及暴擊、外功威力同特色、氣血與減傷、內力、吸血與擊倒回血；唔計威望或排名。 */
export function combatRating(state: LifeGameState): number {
  return combatRatingBreakdown(state).total;
}

export function combatRatingBreakdown(state: LifeGameState) {
  const s = sparHeroStats(state);
  const art = loadoutArtValue(state.character, s.arts);
  const offense = art * s.atk * (1 + s.critRate * (s.critMul - 1)) * COMBAT_RATING_WEIGHTS.attack;
  const survival = s.maxHp / (COMBAT_RATING_WEIGHTS.hpDivisor * (1 - s.guard));
  const recovery = s.maxHp * (s.lifesteal * COMBAT_RATING_WEIGHTS.lifesteal + s.killHeal);
  const qi = state.character.maxQi / COMBAT_RATING_WEIGHTS.qiDivisor;
  return { offense, survival, recovery, qi, total: Math.max(0, Math.round(offense + survival + recovery + qi)) };
}

/** 戰力階級用獨立門檻；生涯威望同江湖排名唔會令戰力虛高。 */
export function combatRatingTier(rating: number): string {
  let label: string = COMBAT_RATING_TIERS[0].label;
  for (const tier of COMBAT_RATING_TIERS) {
    if (rating < tier.min) break;
    label = tier.label;
  }
  return label;
}
