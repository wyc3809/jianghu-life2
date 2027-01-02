/** 外功同內功輕功特色嘅戰力估值：只用嚟顯示戰力，唔影響勝負。 */
import type { ArtPassives, LifeCharacter } from '@interfaces/lifeEngine';
import { sumEvasionBonus, sumInternalPassives, type CombatMoveDef } from '@data/skills/catalog';
import { ART_RATING as K } from '@data/redesign/testParams';
import { autoBattleRotation } from './volumes';
import { artPassives } from './artPassives';
import { schoolSignature } from './signature';
import { equippedMartialArts } from './martialLoadout';
import { sparRoundMoves } from './sparRounds';

/** 一招特色值幾多倍：攻（打多幾多）同守（頂多幾多） */
export function moveTraitValue(m: CombatMoveDef | undefined, arts: ArtPassives = {}): { offense: number; defense: number } {
  const passive = (arts.lowHpAttack ?? 0) * K.lowHp + (arts.opener ?? 0) * K.opener + (arts.qiPower ?? 0) * K.qiPower
    + (arts.critBonus ?? 0) * K.crit + (arts.counter ?? 0) * K.counter;
  if (!m) return { offense: 1 + passive, defense: 1 };
  const hits = Math.max(1, m.multiHit ?? 1);
  const bleed = (m.bleedChance ?? 0) * (m.bleedRatio ?? 0) * (1 + (m.detonate ?? 0) * K.detonate);
  const offense = (1 + passive + (m.pierce ?? 0) * K.pierce + (m.lowHpPower ?? 0) * K.lowHp + (m.executePower ?? 0) * K.execute
    + (m.openerPower ?? 0) * K.opener + (m.bleedBonus ?? 0) * K.bleedBonus + (m.wardPower ?? 0) * K.wardPower + (m.critBonus ?? 0) * K.crit
    + (m.ramp ?? 0) * (hits - 1) / 2) * (1 + (m.sunder ?? 0) * K.sunder) * (hits + (m.chase ?? 0) * K.chaseShare) + bleed * K.bleed;
  const defense = 1 + (m.weaken ?? 0) * K.weaken + (m.applyBlind ?? 0) * K.blind + (m.stunChance ?? 0) * K.stun
    + (m.ward ?? 0) * K.ward + (m.healRatio ?? 0) * K.heal + (m.lifesteal ?? 0) * K.lifesteal;
  return { offense, defense };
}

/** 每門外功一回合嘅出力（攻 × 守），按輪替次序。 */
export function artTurnValues(c: LifeCharacter, arts: ArtPassives = {}): { artId?: string; value: number }[] {
  return Array.from({ length: Math.max(1, autoBattleRotation(c).length) }, (_, t) => {
    const moves = sparRoundMoves(c, t);
    return { artId: moves[0]?.artId, value: moves.reduce((n, m) => { const v = moveTraitValue(m.move, arts); return n + m.power * v.offense * v.defense; }, 0) };
  });
}

/** 每門外功佔成套戰力幾多成；武學頁顯示「呢門值幾多戰力」。 */
export function artPowerShare(c: LifeCharacter, artId: string): number {
  const turns = artTurnValues(c, artPassives(c)), total = turns.reduce((n, t) => n + t.value, 0);
  return total > 0 ? turns.filter((t) => t.artId === artId).reduce((n, t) => n + t.value, 0) / total : 0;
}

/**
 * 成套武學嘅戰力倍率：外功每回合攻 × 守，再乘內功輕功嘅守勢特色；開方收細。
 * 攻守相乘，所以羅漢拳、金剛不壞掌呢類守勢武學一樣計足。
 */
export function loadoutArtValue(c: LifeCharacter, arts: ArtPassives = {}): number {
  const turns = artTurnValues(c, arts), power = turns.reduce((n, t) => n + t.value, 0) / turns.length * (1 + (schoolSignature(c)?.share ?? 0));
  const ids = equippedMartialArts(c), own = sumInternalPassives(ids, c.skillRanks ?? {}, c.manualStars);
  const body = (1 + (own.defense ?? 0) / 100) * (1 + (own.reflect ?? 0) * K.reflect) / (1 - Math.min(0.35, sumEvasionBonus(ids, c.skillRanks ?? {}, c.manualStars)))
    * (1 + (arts.startWard ?? 0) * K.startWard + (arts.hpRegen ?? 0) * K.hpRegen + (arts.rally ?? 0) * K.rally
      + (arts.phantom ?? 0) * K.phantom + (arts.controlResist ?? 0) * K.controlResist);
  return (power * body / K.reference) ** K.exponent;
}
