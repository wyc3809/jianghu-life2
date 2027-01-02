import { lifestealHeal } from './lifesteal';
import type { SeededRng } from '@core/random';
import {
  BASIC_STRIKE,
  GUARD_STANCE,
  CHARGE_STANCE,
  FLEE_MOVE,
  type CombatMoveDef,
  isRecoverySupportMove,
} from '@data/skills/catalog';
import type { CombatFighterState, CombatFoeCue } from '@interfaces/lifeEngine';
import { NATURAL_QI_REGEN_RATIO } from '@data/redesign/martialEconomyParams';

import { schoolDamageMult, schoolEdge } from './schoolCounter';
import { ART_CRIT_CAP, ART_CRIT_MUL, BLEED_STACK_CAP, EXECUTE_HP_RATIO, OPENER_HP_RATIO, RALLY_HP_RATIO, SUNDER_TURNS, WARD_CAP_RATIO } from '@data/redesign/schoolCounterParams';

export type CombatFighter = CombatFighterState;

/** 出招方流派：招式自帶；敵人普通招用敵人本派；主角普通攻擊唔計流派 */
export function strikeSchool(attacker: CombatFighter, move: CombatMoveDef) {
  return move.school ?? (attacker.isPlayer ? undefined : attacker.school);
}

/** 每擊前結算嘅特色倍率：越戰越勇、乘勝、先聲、見血、震嶽、疊勢。演武台同所有交手共用。 */
export function artStrikeMult(
  move: Pick<CombatMoveDef, 'lowHpPower' | 'executePower' | 'openerPower' | 'bleedBonus' | 'wardPower' | 'ramp'>,
  arts: CombatFighter['arts'],
  s: { selfHp: number; foeHp: number; bleeding: boolean; warded: boolean; hitIndex: number; selfQi?: number; sunder?: number },
): number {
  let bonus = ((move.lowHpPower ?? 0) + (arts?.lowHpAttack ?? 0)) * (1 - clamp(s.selfHp, 0, 1));
  if (s.foeHp >= OPENER_HP_RATIO) bonus += (move.openerPower ?? 0) + (arts?.opener ?? 0);
  if (s.foeHp <= EXECUTE_HP_RATIO) bonus += move.executePower ?? 0;
  if (s.bleeding) bonus += move.bleedBonus ?? 0;
  if (s.warded) bonus += move.wardPower ?? 0;
  if ((s.selfQi ?? 1) >= 0.5) bonus += arts?.qiPower ?? 0;
  return (1 + bonus) * (1 + (s.sunder ?? 0)) * (1 + (move.ramp ?? 0) * s.hitIndex);
}

/** 加護體，封頂 WARD_CAP_RATIO（開場護體可以更高，唔會被扣返） */
export function gainWard(ward: number, maxHp: number, ratio: number): number {
  return Math.max(ward, Math.min(maxHp * WARD_CAP_RATIO, ward + maxHp * ratio));
}

/** 翻身：每場一次，跌穿三成即回復 */
export function tryRally(f: CombatFighter): string[] {
  if (f.rallied || !f.arts?.rally || f.hp <= 0 || f.hp / Math.max(1, f.maxHp) > RALLY_HP_RATIO) return [];
  f.rallied = true;
  const heal = Math.round(f.maxHp * f.arts.rally);
  f.hp = clamp(f.hp + heal, 0, f.maxHp);
  return [`${f.name}血氣翻湧，一口氣又提了上來，氣血回復 ${heal}。`];
}

/** 閃過一招：借勢回內、下一擊加重 */
function onDodge(f: CombatFighter): void {
  if (f.arts?.dodgeQi) f.qi = clamp(f.qi + f.maxQi * f.arts.dodgeQi, 0, f.maxQi);
  if (f.arts?.counter) f.chargeBonus = Math.max(f.chargeBonus, f.arts.counter);
}

/** 披風「回風反擊」：閃過之後還一擊（受防禦），對手每次行動最多一次 */
function gearCounter(self: CombatFighter, foe: CombatFighter): string[] {
  const s = self.gearSpecials?.find(g => g.kind === 'dodge_counter');
  if (!s || self.usedGearCounter || self.hp <= 0 || foe.hp <= 0) return [];
  self.usedGearCounter = true;
  const def = effectiveDefense(foe);
  const dmg = Math.max(1, Math.round(self.attack * (s.power ?? 1) * (1 - def / (def + 100))));
  foe.hp = clamp(foe.hp - dmg, 0, foe.maxHp);
  return [`${self.name}「${s.name}」發動，順勢還了一擊。${foe.name}氣血 −${dmg}。`];
}

type FoeCueState = Pick<CombatFighter, 'stun' | 'defenseMod' | 'bleedTurns' | 'bleedDamage'>;
export function foeCueState({ stun, defenseMod, bleedTurns, bleedDamage }: CombatFighter): FoeCueState {
  return { stun, defenseMod, bleedTurns, bleedDamage };
}

export function appliedFoeCue(before: FoeCueState | undefined, after: FoeCueState): CombatFoeCue | undefined {
  if (!before) return undefined;
  if (after.defenseMod < before.defenseMod) return 'break';
  if (after.stun > before.stun) return 'stagger';
  if (after.bleedDamage > 0 && (after.bleedTurns > before.bleedTurns || after.bleedDamage > before.bleedDamage)) {
    return 'bleed';
  }
  return undefined;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function effectiveDefense(f: CombatFighter): number {
  return Math.max(0, f.defense + f.defenseMod);
}

export function tickStatus(f: CombatFighter): string[] {
  const lines: string[] = [];
  f.usedGearCounter = false;
  if (f.bleedTurns > 0 && f.bleedDamage > 0) {
    f.hp = clamp(f.hp - f.bleedDamage, 0, f.maxHp);
    f.bleedTurns -= 1;
    lines.push(`${f.name}血流不止，失去 ${f.bleedDamage} 點氣血。`);
    if (f.bleedTurns <= 0) f.bleedDamage = 0;
  }
  if (f.defenseMod < 0) {
    f.defenseMod = Math.min(0, f.defenseMod + 1);
  }
  if (f.sunderTurns && --f.sunderTurns <= 0) f.sunder = 0;
  return lines;
}

export function tickRegen(f: CombatFighter): void {
  f.qi = clamp(f.qi + turnQiRegen(f), 0, f.maxQi);
  if (f.arts?.hpRegen && f.hp > 0) f.hp = clamp(f.hp + Math.round(f.maxHp * f.arts.hpRegen), 0, f.maxHp);
}

/** 保留小數累積，低內力上限亦不會因取整而失去自然回內。 */
export function turnQiRegen(f: CombatFighter): number {
  return f.qiRegen + f.maxQi * (NATURAL_QI_REGEN_RATIO + (f.qiRegenPercent ?? 0));
}

/** 每段真正命中獨立判控；解暈保護覆蓋整次正常行動。 */
export function applyControl(defender: CombatFighter, chance: number, rng: SeededRng): boolean {
  if (defender.stunProtected || chance <= 0) return false;
  const effective = Math.min(.55, chance) * (1 - clamp(defender.controlResistance ?? 0, 0, 1));
  if (!rng.chance(effective)) return false;
  defender.stun = 1;
  return true;
}

/** 跳過一次行動後啟動解暈保護；正常行動完成先清除。 */
export function consumeStun(f: CombatFighter): boolean {
  if (f.stun <= 0) return false;
  f.stun = 0; f.stunProtected = true;
  return true;
}

export function resolveOneHit(
  attacker: CombatFighter,
  defender: CombatFighter,
  move: CombatMoveDef,
  rng: SeededRng,
  hitIndex: number,
  totalHits: number,
  powerMult = 1,
  extraHit = 0,
): string[] {
  const lines: string[] = [];
  const hitChance = clamp(
    0.62 +
      attacker.hitBonus +
      (move.hitBonus ?? 0) +
      extraHit -
      (defender.evasion ?? 0) -
      attacker.blind -
      hitIndex * 0.04,
    0.12,
    0.95,
  );
  const phantom = (defender.phantomLeft ?? 0) > 0;
  if (phantom) defender.phantomLeft! -= 1;
  if (phantom || !rng.chance(hitChance)) {
    onDodge(defender);
    const qing =
      defender.isPlayer && (defender.evasion ?? 0) >= 0.05 ? '，借輕功錯開半寸' : '';
    lines.push(
      totalHits > 1
        ? `${attacker.name}一式「${move.name}」第${hitIndex + 1}擊——偏了。${defender.name}閃過${qing}。`
        : `${attacker.name}一式「${move.name}」——偏了。${defender.name}閃過${qing}。`,
    );
    lines.push(...gearCounter(defender, attacker));
    return lines;
  }

  const pierce = clamp((move.pierce ?? 0) + (attacker.gearPierce ?? 0), 0, 0.85);
  const def = effectiveDefense(defender) * (1 - pierce);
  // 護體軟上限：防禦越高減傷比例越大，但永遠減唔盡（趨近但唔到 100%）
  const defenseMitigation = def / (def + 100);
  // 等級壓制：攻擊方武學明顯高於防守方時額外增傷，每差 10 點 +3%，最高 +30%
  const martialDiff = Math.max(0, (attacker.martial ?? 0) - (defender.martial ?? 0));
  const levelBonus = Math.min(0.3, Math.floor(martialDiff / 10) * 0.03);
  // 亂數波動：傷害 × (0.9 ~ 1.1)，取代舊有嘅加減幾點浮動
  const jitter = 0.9 + rng.nextFloat() * 0.2;
  const special = artStrikeMult(move, attacker.arts, {
    selfHp: attacker.hp / Math.max(1, attacker.maxHp), foeHp: defender.hp / Math.max(1, defender.maxHp),
    bleeding: defender.bleedTurns > 0, warded: (attacker.ward ?? 0) > 0, hitIndex,
    selfQi: attacker.qi / Math.max(1, attacker.maxQi), sunder: defender.sunder,
  }) * schoolDamageMult(strikeSchool(attacker, move), defender.school) * (1 - (attacker.weakened ?? 0));
  const keen = Math.min(ART_CRIT_CAP, (move.critBonus ?? 0) + (attacker.arts?.critBonus ?? 0));
  const vital = keen > 0 && rng.chance(keen);
  const raw = attacker.attack * move.power * powerMult * (1 + levelBonus) * jitter * special * (vital ? ART_CRIT_MUL : 1);
  const mitigated = Math.max(3, Math.round(raw * (1 - defenseMitigation)));
  const absorbed = Math.min(defender.ward ?? 0, mitigated);
  if (absorbed > 0) {
    defender.ward = defender.ward! - absorbed;
    lines.push(`${defender.name}護體氣勁擋下 ${Math.round(absorbed)}。`);
  }
  defender.hp = clamp(defender.hp - Math.round(mitigated - absorbed), 0, defender.maxHp);
  const hitLabel = vital ? '正中要害' : mitigated >= 22 ? '重創' : '命中';
  lines.push(
    totalHits > 1
      ? `${attacker.name}一式「${move.name}」第${hitIndex + 1}擊——${hitLabel}。${defender.name}氣血 −${mitigated}。`
      : `${attacker.name}一式「${move.name}」——${hitLabel}。${defender.name}氣血 −${mitigated}。`,
  );

  const stealRate = (move.lifesteal ?? 0) + (attacker.gearLifesteal ?? 0) + (attacker.arts?.lifesteal ?? 0);
  if (stealRate > 0) {
    // 吸血按自己攻擊換算（2026-12-24），同演武台一致
    const steal = lifestealHeal(attacker.maxHp, stealRate, mitigated, attacker.attack);
    attacker.hp = clamp(attacker.hp + steal, 0, attacker.maxHp);
    lines.push(`${attacker.name}借力回氣，回復 ${steal} 點氣血。`);
  }

  if (defender.reflect > 0 && mitigated > 0) {
    const back = Math.max(1, Math.round(mitigated * defender.reflect));
    attacker.hp = clamp(attacker.hp - back, 0, attacker.maxHp);
    lines.push(`${defender.name}硬功反震，${attacker.name}受到 ${back} 點反震。`);
  }

  lines.push(...tryRally(defender));
  return lines;
}

export function applyRecoveryEffects(
  fighter: CombatFighter,
  move: CombatMoveDef,
  powerMult = 1,
  /** 純調息招：不要求命中 */
  force = false,
): string[] {
  const lines: string[] = [];
  const scale = 0.9 + powerMult * 0.1;

  if (move.qiSelf) {
    const gain = Math.round(move.qiSelf * scale);
    fighter.qi = clamp(fighter.qi + gain, 0, fighter.maxQi);
    lines.push(`${fighter.name}運功調息，內力回復 ${gain}。`);
  }
  if (move.healSelf && (force || (move.power ?? 0) <= 0)) {
    const heal = Math.round(move.healSelf * scale);
    fighter.hp = clamp(fighter.hp + heal, 0, fighter.maxHp);
    lines.push(`${fighter.name}順勢止血，氣血回復 ${heal}。`);
  }
  return lines;
}

export function applyOnHitEffects(
  attacker: CombatFighter,
  defender: CombatFighter,
  move: CombatMoveDef,
  rng: SeededRng,
  anyHit: boolean,
  powerMult = 1,
  includeControl = true,
): string[] {
  const lines: string[] = [];
  if (!anyHit) return lines;

  if ((move.healSelf || move.healRatio) && (move.power ?? 0) > 0) {
    const heal = Math.round(Math.max((move.healSelf ?? 0) * (0.9 + powerMult * 0.1), attacker.maxHp * (move.healRatio ?? 0)));
    attacker.hp = clamp(attacker.hp + heal, 0, attacker.maxHp);
    lines.push(`${attacker.name}順勢調息，氣血回復 ${heal}。`);
  }
  if (move.qiSelf && (move.power ?? 0) > 0) {
    const gain = Math.round(move.qiSelf * (0.9 + powerMult * 0.1));
    attacker.qi = clamp(attacker.qi + gain, 0, attacker.maxQi);
    lines.push(`${attacker.name}借勢回息，內力回復 ${gain}。`);
  }
  if (move.ward) {
    attacker.ward = gainWard(attacker.ward ?? 0, attacker.maxHp, move.ward);
  }
  if (move.weaken) {
    defender.weakened = Math.max(defender.weakened ?? 0, move.weaken);
    lines.push(`${defender.name}勁力被卸，出手發軟。`);
  }
  // 引爆喺新傷口之前：先結算對手身上未流盡嘅血
  if (move.detonate && defender.bleedTurns > 0 && defender.bleedDamage > 0 && defender.hp > 0) {
    const burst = Math.max(1, Math.round(defender.bleedDamage * defender.bleedTurns * move.detonate));
    defender.hp = clamp(defender.hp - burst, 0, defender.maxHp);
    defender.bleedDamage = 0; defender.bleedTurns = 0;
    lines.push(`血蓮綻開，${defender.name}舊傷盡裂，氣血 −${burst}。`);
  }
  if (move.applyBlind) {
    defender.blind = Math.max(defender.blind, move.applyBlind);
    lines.push(`${defender.name}眼前一花，招式顯得滯澀。`);
  }
  if (move.qiDrain) {
    const drain = Math.round(move.qiDrain * powerMult);
    defender.qi = clamp(defender.qi - drain, 0, defender.maxQi);
    lines.push(`${defender.name}內息被擾，散去 ${drain}。`);
  }
  if (move.defenseBreak) {
    const brk = Math.round(move.defenseBreak * (0.85 + powerMult * 0.15));
    defender.defenseMod -= brk;
    lines.push(`${defender.name}架勢散亂，防禦暫降。`);
  }
  if (move.sunder) {
    defender.sunder = Math.max(defender.sunder ?? 0, move.sunder);
    defender.sunderTurns = SUNDER_TURNS;
    lines.push(`${defender.name}露出破綻。`);
  }
  if (move.bleedChance && rng.chance(move.bleedChance)) {
    // 傷口逐層加深：每層按自己攻擊同招式威力計，照受對手防禦減免
    const layer = attacker.attack * (move.bleedRatio ?? 0) * powerMult * (100 / (100 + effectiveDefense(defender)));
    const stacked = Math.min(layer * BLEED_STACK_CAP, (defender.bleedTurns > 0 ? defender.bleedDamage : 0) + layer);
    const dmg = Math.round(Math.max((move.bleedDamage ?? 5) * powerMult, stacked));
    const turns = move.bleedTurns ?? 2;
    defender.bleedDamage = Math.max(defender.bleedDamage, dmg);
    defender.bleedTurns = Math.max(defender.bleedTurns, turns);
    lines.push(`${defender.name}被劃出血線，一時難止。`);
  } else if ((attacker.gearBleedChance ?? 0) > 0 && rng.chance(attacker.gearBleedChance!)) {
    const dmg = Math.round(5 * powerMult);
    defender.bleedDamage = Math.max(defender.bleedDamage, dmg);
    defender.bleedTurns = Math.max(defender.bleedTurns, 2);
    lines.push(`${defender.name}兵刃帶血，傷口難合。`);
  }
  if (includeControl && move.stunChance && applyControl(defender, move.stunChance, rng)) {
    lines.push(`${defender.name}穴道一滯，動作遲了半拍！`);
  }
  return lines;
}

/** 共用攻擊結算（互動戰／論劍自動戰皆走此路徑；rng 由呼叫端注入） */
export function resolveStrike(
  attacker: CombatFighter,
  defender: CombatFighter,
  move: CombatMoveDef,
  rng: SeededRng,
  powerMult = 1,
  extraHit = 0,
  /** 虛實架相克倍率：克 1.25／被克 0.75／平常 1 */
  stanceMult = 1,
): string[] {
  const lines: string[] = [];
  if (move.id === GUARD_STANCE.id || move.id === CHARGE_STANCE.id || move.id === FLEE_MOVE.id) {
    return lines;
  }
  if (isRecoverySupportMove(move)) {
    if (attacker.qi < move.qiCost) {
      lines.push(`${attacker.name}內息不足，無法使出「${move.name}」。`);
      return lines;
    }
    attacker.qi -= move.qiCost;
    lines.push(...applyRecoveryEffects(attacker, move, powerMult, true));
    return lines;
  }
  if (attacker.qi < move.qiCost) {
    lines.push(`${attacker.name}內息不足，無法使出「${move.name}」，改為普通攻擊。`);
    return resolveStrike(attacker, defender, BASIC_STRIKE, rng, 1, extraHit, stanceMult);
  }
  attacker.qi -= move.qiCost;


  let charge = 1;
  if (attacker.chargeBonus > 0) {
    charge = 1 + attacker.chargeBonus;
    attacker.chargeBonus = 0;
    lines.push(`${attacker.name}蓄勢已久，這一擊沉猛異常！`);
  }

  const hits = Math.max(1, move.multiHit ?? 1);
  const mult = powerMult * charge * stanceMult;
  let anyHit = false;
  const edge = schoolEdge(strikeSchool(attacker, move), defender.school);
  if (edge) lines.push(edge === 'win' ? `${attacker.name}路數正剋對手，勁力倍添。` : `${attacker.name}路數受制，勁力難展。`);
  let chased = false;
  for (let i = 0; i < hits; i++) {
    const before = defender.hp + (defender.ward ?? 0);
    lines.push(...resolveOneHit(attacker, defender, move, rng, Math.min(i, hits - 1), hits, mult, extraHit));
    const landed = defender.hp + (defender.ward ?? 0) < before || Boolean(defender.rallied && defender.hp > before);
    if (landed) anyHit = true;
    if (landed && move.stunChance && applyControl(defender, move.stunChance, rng)) lines.push(`${defender.name}穴道受制，動作一滯。`);
    if (defender.hp <= 0 || attacker.hp <= 0) break;
    // 追擊：最後一段之後再追一擊
    if (i === hits - 1 && !chased && move.chase && rng.chance(move.chase)) { chased = true; i -= 1; lines.push(`${attacker.name}餘勢未盡，再追一擊！`); }
  }
  lines.push(...applyOnHitEffects(attacker, defender, move, rng, anyHit, mult, false));
  attacker.blind = Math.max(0, attacker.blind * 0.35);
  if (attacker.weakened) attacker.weakened = attacker.weakened < .02 ? 0 : attacker.weakened * 0.35;
  return lines;
}
