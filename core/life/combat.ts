import { artGradePower } from './artGradePower';
import { internalQiRegen } from './martialTurn';
import { rollForgeDrop } from './forge';
import { appearanceOf } from '@interfaces/appearance';
import { BOSS_CONTROL_RESISTANCE, MEDITATE_QI_RATIO, EVENT_FOE_HP_MULT, EVENT_FOE_CHAIN, EVENT_FOE_ATK_MULT, EVENT_FOE_BASELINE, EVENT_FOE_DIFFICULTY, EVENT_FOE_PLAYER_FLOOR, EVENT_FOE_FIGHT, EVENT_FOE_HIT_PER_TIER, EVENT_FOE_SHARE_BY_TIER, EVENT_FOE_FOLLOW_POWERS } from '@data/redesign/martialEconomyParams';
import { equippedMartialArts } from './martialLoadout';
import {
  BASIC_STRIKE,
  GUARD_STANCE,
  CHARGE_STANCE,
  FLEE_MOVE,
  REST_QI_MOVE,
  REST_HEAL_MOVE,
  DESPERATE_BURN_MOVE,
  DESPERATE_SURRENDER_MOVE,
  getSkillDef,
  listExternalMovesForSkills,
  sumInternalPassives,
  sumEvasionBonus,
  type CombatMoveDef,
  isRecoverySupportMove,
  effectiveMoveCooldown,
} from '@data/skills/catalog';
import { EVASION_CAP } from '@data/redesign/growthCaps';
import { hasVolumes, volumeMove, volumeOfMoveId, volumeSetMult } from '@data/skills/volumes';
import { autoBattleRotation, ownedVolumes } from './volumes';
import { addCondition } from './monthly';
import { applyCombatInjuries } from './injuries';
import { armAttackFactor, legEvasionPenalty } from './injuryMath';
import { rankPowerMult } from './martialRanks';
import { BASE_DEFENSE, BASE_EVASION, BASE_FLEE, BASE_HIT_BONUS } from '@data/redesign/baseStats';
import { talentBonus } from './talents';
import { gearPvpCut, grantGear, ensureGear, gearTotals, sumGearCombatBonuses, equippedDefs } from './equipment';
import { applyGearSpecialOnHit, tryGearRevive } from './gearSpecialEffects';
import { titleBonusTotals } from './titles';
import { applyLearnMartialArt, tryAdvanceSkill } from './flavor';
import { syncAchievements } from './achievements';
import { applyNatureDelta } from './nature';
import type { NatureAttr } from '@interfaces/lifeEngine';
import { syncRngFromState, snapshotRng } from './gameState';
import { pushChronicle } from './chronicle';
import { gainSectContribution, promoteSect, SECT_TRIAL_EVENT } from './sectStanding';
import { SECT_CONTRIB } from '@data/redesign/sectParams';
import { sectArtMult } from './sectArtBonus';
import { getRng } from '@core/random';
import type { CombatFoeCue, LifeGameState, CombatFighterState, PendingCombat as PendingCombatState } from '@interfaces/lifeEngine';
import {
  clamp,
  appliedFoeCue,
  foeCueState,
  tickStatus,
  tickRegen,
  turnQiRegen,
  resolveStrike,
  consumeStun,
  applyRecoveryEffects,
} from './combatCore';
import { schoolBonusTotal } from './schools';
import { SCHOOLS } from '@data/redesign/schools';
import { MANUAL_STAR_BONUS } from '@data/redesign/testParams';
import { chooseFoeMove, inferFoeAiStyle } from './foeAi';
import {
  resolveFoeIdentity,
  traitAttackMult,
  traitOnFoeDealt,
  traitOnFoeHit,
  type FoeTraitState,
} from './foeTraits';
import { FOE_TRAITS } from '@data/foes/traits';
import { combatOpeningLines, dispositionBlurb } from './combatPresentation';
import {
  MOVE_STANCE_LABEL,
  resolveMoveStance,
  stanceClashLine,
  stanceDamageMult,
} from './moveStance';
import { gainWeaponMastery, weaponSynergyBoost } from './weaponMastery';
import { applyCombatOutcomeRank } from './jianghuRank';
import { gainPrestigeForCombatWin } from './jianghuPrestige';
import { artPassives } from './artPassives';
import { dominantSchool, foeSchool } from './schoolCounter';
import { lookForFoeName } from '@data/foes/roster';
import { checkCombo, pushComboHistory } from './comboSystem';
import { enforceMartialCap, grantActiveCultivation, rewriteMartialGainText } from './cultivation';
import { TEST_ACTIVE_CULTIVATION_SECONDS } from '@data/redesign/testParams';
import {
  applySnakeVenom,
  getInternalMode,
  modeAttackMult,
  modeDamageTakenMult,
  modeDefenseMult,
  modeEvasionBonus,
  modeLifestealBonus,
  resolveInternalModeOptions,
  tickInternalMode,
  type InternalModeDef,
} from './internalMode';

export type CombatFoeDisposition = 'kill' | 'release' | 'stun' | 'cripple';

export type CombatFighter = CombatFighterState;
export type PendingCombat = PendingCombatState;


/** pvp＝對手係玩家：裝備品階放大部分減半 */
export function buildPlayerFighter(state: LifeGameState, pvp = false): CombatFighter {
  const c = state.character;
  ensureGear(c);
  const gear = gearTotals(c);
  const gearCombat = sumGearCombatBonuses(c);
  const gearSpecials = equippedDefs(c)
    .map((d) => d.special)
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const passive = sumInternalPassives(equippedMartialArts(c), c.skillRanks ?? {}, c.manualStars);
  const titleBonus = titleBonusTotals(state);
  const talent = talentBonus(c);
  const evasion = sumEvasionBonus(equippedMartialArts(c), c.skillRanks ?? {}, c.manualStars) + BASE_EVASION;
  // 每場滿氣血／滿內力；舊檔未鏡像內功上限時才補一次。
  const cut = pvp ? gearPvpCut(c) : { attack: 0, hp: 0 };
  const maxHp = Math.max(1, c.maxHealth - cut.hp + (c.flags.caps_include_internal ? 0 : passive.maxHp ?? 0));
  // 流派協同（主修＋裝備；只用喺回合制交手，唔影響演武台）
  const sb = schoolBonusTotal(c);
  const arts = artPassives(c);
  const schoolSpecials = sb.stunChance > 0
    ? [{ kind: 'stun_proc' as const, name: SCHOOLS.find(school => school.id === 'jingang')!.name, description: '流派：定身', chance: sb.stunChance }]
    : [];
  return {
    name: c.name,
    appearance: appearanceOf(c),
    hp: maxHp,
    maxHp,
    qi: c.maxQi + (c.flags.caps_include_internal ? 0 : passive.maxQi ?? 0),
    maxQi: c.maxQi + (c.flags.caps_include_internal ? 0 : passive.maxQi ?? 0),
    // 手臂傷：出手按比例扣
    attack: Math.round(
      (12 + talent.attack + Math.floor(c.martial / 4) + gear.attack - cut.attack + gear.martialBonus + (passive.attack ?? 0) + titleBonus.attack) *
        armAttackFactor(c) *
        (1 + sb.attackPct + (arts.attackPct ?? 0)),
    ),
    defense: Math.round(
      (BASE_DEFENSE + talent.defense + gear.defense + (passive.defense ?? 0) + titleBonus.defense) *
        (1 + sb.defensePct),
    ),
    hitBonus:
      BASE_HIT_BONUS + talent.critRate + (passive.hitBonus ?? 0) + gearCombat.hitBonus + titleBonus.hitBonus + sb.hitBonus,
    // 腿腳傷：閃避扣減
    evasion: Math.max(
      0,
      Math.min(EVASION_CAP, evasion + gearCombat.evasion + titleBonus.evasion + sb.evasion) - legEvasionPenalty(c),
    ),
    // 每回合自然回內另由tickRegen處理；此處只填裝備內功回內。
    qiRegen: internalQiRegen(c).flat,
    qiRegenPercent: internalQiRegen(c).percent,
    blind: 0,
    isPlayer: true,
    stun: 0,
    bleedDamage: 0,
    bleedTurns: 0,
    defenseMod: 0,
    reflect: Math.min(0.4, (passive.reflect ?? 0) + gearCombat.reflect + sb.reflect),
    chargeBonus: 0,
    gearPierce: gearCombat.pierce + sb.pierce,
    gearLifesteal: gearCombat.lifesteal + sb.lifesteal,
    gearBleedChance: gearCombat.bleedChance + sb.bleedChance,
    gearSpecials: [...gearSpecials, ...schoolSpecials],
    school: dominantSchool(c),
    arts,
    controlResistance: arts.controlResist,
    ward: maxHp * (arts.startWard ?? 0),
    phantomLeft: arts.phantom ?? 0,
    martial: c.martial,
  };
}

export function buildFoe(
  name: string,
  power: 'weak' | 'normal' | 'strong' | 'boss' = 'normal',
  scale?: { martial: number; maxHp: number; attack: number; tier?: number },
): CombatFighter {
  /**
   * 普通保持短戰鬥；強敵／首領另有候選倍率及連段，與境界同步成長。
   */
  const martial = Math.max(0, scale?.martial ?? 12);
  const playerHp = Math.max(80, scale?.maxHp ?? 100);
  const playerAtk = Math.max(12, scale?.attack ?? 14);
  // 武學 0→0、100→1（線性，成長較緩）
  const t = Math.min(1, martial / 110);

  const ratio =
    power === 'weak' ? 0.45 : power === 'strong' ? 0.68 : power === 'boss' ? 0.85 : 0.55;
  const baseHp = power === 'weak' ? 52 : power === 'strong' ? 78 : power === 'boss' ? 96 : 64;
  const baseAtk = power === 'weak' ? 8 : power === 'strong' ? 12 : power === 'boss' ? 14 : 10;
  const baseDef = power === 'weak' ? 4 : power === 'strong' ? 6 : power === 'boss' ? 8 : 5;

  const maxHp = Math.round((baseHp * (1 + 0.4 * t) + playerHp * ratio * (0.5 + 0.15 * t)) * EVENT_FOE_HP_MULT[power]);
  const chain = EVENT_FOE_CHAIN[power];
  const actionHits = Math.min(chain.cap,chain.start+Math.floor(Math.max(0,scale?.tier??0)/chain.tierStep));
  const maxQi = Math.round((power === 'boss' ? 72 : 58) * (1 + 0.35 * t));
  const attack = Math.round((baseAtk * (1 + 0.4 * t) + playerAtk * ratio * (0.38 + 0.15 * t)) * EVENT_FOE_ATK_MULT[power]);
  const defense = Math.round(baseDef * (1 + 0.35 * t) + martial * 0.025);
  return {
    name,
    hp: maxHp,
    maxHp,
    qi: maxQi,
    maxQi,
    attack,
    defense,
    hitBonus: power === 'boss' ? 0.06 : power === 'strong' ? 0.04 : 0.025,
    evasion: power === 'boss' ? 0.05 : power === 'strong' ? 0.02 : 0,
    actionHits,
    qiRegen: power === 'boss' ? 6 : power === 'strong' ? 4 : 3,
    blind: 0,
    isPlayer: false,
    stun: 0,
    bleedDamage: 0,
    bleedTurns: 0,
    defenseMod: 0,
    reflect: power === 'boss' ? 0.02 : 0,
    chargeBonus: 0,
    martial: Math.round(martial * ratio),
  };
}

/** 事件對手縮放基準：按境界查表 × 難度，唔睇玩家當刻數值（審計 B3） */
export function eventFoeScale(
  tier: number,
  power: keyof typeof EVENT_FOE_DIFFICULTY = 'normal',
  difficulty?: number,
): { martial: number; maxHp: number; attack: number; tier: number } {
  const t = Math.max(0, Math.min(EVENT_FOE_BASELINE.length - 1, Math.floor(tier || 0)));
  const b = EVENT_FOE_BASELINE[t]!;
  const balance = EVENT_FOE_DIFFICULTY[power];
  const multiplier = difficulty ?? balance.base + Math.max(0, t - 2) * balance.perTier;
  return { martial: b.martial, maxHp: b.maxHp * multiplier, attack: b.attack * multiplier, tier: t };
}

/**
 * 強敵／首領：境界基準同「玩家實力 × EVENT_FOE_PLAYER_FLOOR」取較高（逐項），再乘同一難度倍率。
 * @param you 玩家當刻嘅氣血上限、攻擊、武學
 */
export function eventFoeScaleFor(
  tier: number,
  power: keyof typeof EVENT_FOE_DIFFICULTY,
  you: { maxHp: number; attack: number; martial: number },
): { martial: number; maxHp: number; attack: number; tier: number } {
  const base = eventFoeScale(tier, power);
  if (!EVENT_FOE_FOLLOW_POWERS.includes(power)) return base;
  const t = base.tier;
  const b = EVENT_FOE_BASELINE[t]!;
  const mult = base.maxHp / b.maxHp;
  const k = EVENT_FOE_PLAYER_FLOOR;
  return {
    tier: t,
    martial: Math.max(base.martial, Math.round(you.martial * k)),
    maxHp: Math.max(base.maxHp, you.maxHp * k * mult),
    attack: Math.max(base.attack, you.attack * k * mult),
  };
}

/** 玩家一回合預計傷害：輪替外功平均（卷數、熟練、升階、同門、連擊都計），未計暴擊同特色 */
export function playerRoundDamage(state: LifeGameState, player: CombatFighter, foeDefense: number): number {
  const c = state.character;
  const rotation = autoBattleRotation(c);
  const mitigation = 1 - foeDefense / (foeDefense + 100);
  const hit = clamp(0.62 + player.hitBonus, 0.12, 0.95);
  if (!rotation.length) return player.attack * mitigation * hit;
  const total = rotation.reduce((sum, id) => {
    const mult = rankPowerMult(c.skillRanks[id] ?? 0) * sectArtMult(c, id) * artGradePower(id, false, c.artBreaks) * (1 + MANUAL_STAR_BONUS * (c.manualStars?.[id] ?? 0));
    const owned = ownedVolumes(c, id);
    return sum + mult * volumeSetMult(owned) * owned.reduce((n, vol) => { const m = volumeMove(id, vol)!; return n + m.power * (m.multiHit ?? 1); }, 0);
  }, 0);
  return player.attack * mitigation * hit * total / rotation.length;
}

/** 強敵／首領下限：氣血捱得住連招，攻擊足以構成威脅（EVENT_FOE_FIGHT） */
export function toughenFoe(state: LifeGameState, player: CombatFighter, foe: CombatFighter, power: 'strong' | 'boss'): void {
  const { rounds, share: baseShare } = EVENT_FOE_FIGHT[power];
  const T = EVENT_FOE_SHARE_BY_TIER;
  const share = baseShare * Math.min(T.cap, T.base + T.perTier * Math.max(0, state.character.cultivation?.tier ?? 0));
  const hp = Math.round(playerRoundDamage(state, player, foe.defense) * rounds);
  if (hp <= foe.maxHp) return;
  foe.hitBonus += EVENT_FOE_HIT_PER_TIER[power] * Math.max(0, state.character.cultivation?.tier ?? 0);
  foe.hp = foe.maxHp = hp;
  // 敵人每回合：動作數 × 平均招式威力約 1.25 × 命中約七成 × 玩家防禦減傷
  const perAttack = Math.max(1, foe.actionHits ?? 1) * 1.25 * 0.7 * (1 - player.defense / (player.defense + 100));
  foe.attack = Math.max(foe.attack, Math.round(player.maxHp * share / rounds / perAttack));
}

export function startCombat(
  state: LifeGameState,
  opts: {
    source: PendingCombat['source'];
    title: string;
    foeName: string;
    foePower?: 'weak' | 'normal' | 'strong' | 'boss';
    rewardOnWin?: PendingCombat['rewardOnWin'];
    rewardOnLose?: PendingCombat['rewardOnLose'];
    eventId?: string;
    /** 已取消（2026-11-29 玩家決定戰敗唔會死）：保留參數兼容舊呼叫，唔再生效 */
    lifeOrDeath?: boolean;
  },
): string[] {
  syncRngFromState(state);
  const foePower = opts.foePower ?? 'normal';
  const style = inferFoeAiStyle(opts.foeName, foePower);
  const player = buildPlayerFighter(state);
  const foe = buildFoe(opts.foeName, foePower, eventFoeScaleFor(state.character.cultivation.tier, foePower, { maxHp: player.maxHp, attack: player.attack, martial: state.character.martial }));
  if (foePower === 'strong' || foePower === 'boss') toughenFoe(state, player, foe, foePower);
  if (foePower === 'boss') foe.controlResistance = BOSS_CONTROL_RESISTANCE;
  const combat: PendingCombat = {
    id: `cbt_${state.year}_${state.month}_${state.character.stats.combats}`,
    source: opts.source,
    title: opts.title,
    turn: 1,
    phase: 'player',
    player,
    foe,
    log: [],
    usedExternalSkillIds: [],
    moveCooldowns: {},
    rewardOnWin: opts.rewardOnWin,
    rewardOnLose: opts.rewardOnLose,
    eventId: opts.eventId,
    foePower,
    bossPhase2: false,
  };
  // 敵人圖鑑身份：精英／首領帶特性（data/foes/traits.ts）
  const identity = resolveFoeIdentity(opts.foeName, foePower);
  combat.foeTier = identity.tier;
  if (identity.trait) {
    combat.foeTrait = identity.trait;
    combat.foeTraitStrikes = 0;
  }
  combat.foe.school = foeSchool(identity.entry?.look ?? lookForFoeName(opts.foeName), identity.trait);
  if (identity.entry) combat.foeTitle = identity.entry.title;
  combat.log = combatOpeningLines(combat, style);
  if (combat.foeTrait) {
    const def = FOE_TRAITS[combat.foeTrait];
    combat.log.push(
      `${combat.foe.name}身負「${def.name}」${combat.foeTier === 'elite' ? '（精英，功力稍遜）' : ''}——${def.blurb}。`,
    );
  }
  combat.player.hp = clamp(combat.player.hp, 1, combat.player.maxHp);
  combat.player.qi = clamp(combat.player.qi, 0, combat.player.maxQi);
  state.pendingCombat = combat;
  state.pending = null;
  snapshotRng(state);
  return combat.log;
}

export function getPlayerMoves(state: LifeGameState): CombatMoveDef[] {
  const stars = state.character.manualStars ?? {};
  return listExternalMovesForSkills(equippedMartialArts(state.character)).filter(m=>{
    const volume=volumeOfMoveId(m.id);
    return !volume || ownedVolumes(state.character,volume.skillId).includes(volume.vol);
  }).map((m) => {
    const sid = state.character.skills.find((id) => getSkillDef(id)?.move?.id === m.id);
    return sid ? withManualStars(m, stars[sid]) : m;
  });
}

export function getMoveCooldownRemaining(combat: PendingCombat, moveId: string): number {
  return combat.moveCooldowns?.[moveId] ?? 0;
}

function setMoveCooldown(combat: PendingCombat, move: CombatMoveDef): void {
  const cd = effectiveMoveCooldown(move);
  if (cd <= 0) return;
  if (!combat.moveCooldowns) combat.moveCooldowns = {};
  combat.moveCooldowns[move.id] = cd;
  if (!combat.cooldownSkipTick) combat.cooldownSkipTick = [];
  if (!combat.cooldownSkipTick.includes(move.id)) combat.cooldownSkipTick.push(move.id);
}

function tickMoveCooldowns(combat: PendingCombat): void {
  if (!combat.moveCooldowns) return;
  const skip = new Set(combat.cooldownSkipTick ?? []);
  combat.cooldownSkipTick = [];
  for (const id of Object.keys(combat.moveCooldowns)) {
    if (skip.has(id)) continue;
    const left = Math.max(0, (combat.moveCooldowns[id] ?? 0) - 1);
    if (left <= 0) delete combat.moveCooldowns[id];
    else combat.moveCooldowns[id] = left;
  }
}

function syncPlayerVitalsToCharacter(state: LifeGameState, combat: PendingCombat): void {
  const c = state.character;
  const hpRatio = combat.player.hp / Math.max(1, combat.player.maxHp);
  c.health = clamp(Math.round(c.maxHealth * Math.min(1, hpRatio)), 0, c.maxHealth);
  c.qi = clamp(Math.round(combat.player.qi), 0, c.maxQi);
}

function findMove(state: LifeGameState, moveId: string): CombatMoveDef | null {
  if (moveId === BASIC_STRIKE.id) return BASIC_STRIKE;
  if (moveId === GUARD_STANCE.id) return GUARD_STANCE;
  if (moveId === CHARGE_STANCE.id) return CHARGE_STANCE;
  if (moveId === FLEE_MOVE.id) return FLEE_MOVE;
  if (moveId === REST_QI_MOVE.id) return REST_QI_MOVE;
  if (moveId === REST_HEAL_MOVE.id) return REST_HEAL_MOVE;
  if (moveId === DESPERATE_BURN_MOVE.id) return DESPERATE_BURN_MOVE;
  if (moveId === DESPERATE_SURRENDER_MOVE.id) return DESPERATE_SURRENDER_MOVE;
  for (const id of equippedMartialArts(state.character)) {
    const def = getSkillDef(id);
    if (def?.move?.id === moveId && (!hasVolumes(id) || ownedVolumes(state.character,id).includes(1))) return withManualStars(def.move, state.character.manualStars?.[id]);
  }
  // 外功七卷：卷二至卷七（要已得呢卷）
  const v = volumeOfMoveId(moveId);
  if (v && equippedMartialArts(state.character).includes(v.skillId) && ownedVolumes(state.character, v.skillId).includes(v.vol)) {
    const m = volumeMove(v.skillId, v.vol);
    if (m) return withManualStars(m, state.character.manualStars?.[v.skillId]);
  }
  return null;
}

/** 秘笈升階：每階招式威力＋MANUAL_STAR_BONUS（design/agreed-design-2026-10.md §3.2） */
function withManualStars(move: CombatMoveDef, stars: number | undefined): CombatMoveDef {
  if (!stars) return move;
  return { ...move, power: move.power * (1 + MANUAL_STAR_BONUS * stars) };
}

function skillIdForMove(state: LifeGameState, moveId: string): string | null {
  for (const id of equippedMartialArts(state.character)) {
    const def = getSkillDef(id);
    if (def?.kind === 'external' && def.move?.id === moveId) return id;
  }
  const v = volumeOfMoveId(moveId);
  return v && equippedMartialArts(state.character).includes(v.skillId) ? v.skillId : null;
}

/** 持對應兵器時：威力／命中隨專精加深；錯兵略滯 */
function weaponMatchBoost(
  state: LifeGameState,
  skillId: string | null,
): { power: number; hit: number; label?: string } {
  return weaponSynergyBoost(state, skillId);
}

function enemyChooseMove(
  combat: PendingCombat,
  rng: ReturnType<typeof getRng>,
  bossEnraged = false,
): CombatMoveDef {
  const style = inferFoeAiStyle(combat.foe.name, combat.foePower ?? 'normal');
  return chooseFoeMove({...combat.foe,qi:Math.min(combat.foe.maxQi,combat.foe.qi+turnQiRegen(combat.foe))}, rng, style, bossEnraged);
}

function needsFoeDisposition(combat: PendingCombat): boolean {
  // 主線〈試刀〉係切磋，唔可以殺／廢對手
  return combat.source !== 'spar' && combat.eventId !== 'qd_duel' && combat.eventId !== 'ym_duel' && combat.eventId !== 'sect_trial';
}

function enterVictoryResolve(state: LifeGameState): string[] {
  const combat = state.pendingCombat;
  if (!combat) return [];
  combat.phase = 'resolve';
  const line = `你戰勝了${combat.foe.name}，對方已無還手之力。`;
  combat.log.push(line);
  return [line];
}

const DISPOSITION_NATURE: Record<
  CombatFoeDisposition,
  Partial<Record<NatureAttr, number>>
> = {
  kill: { e: 4, xia: -2 },
  release: { xia: 4, e: -2, kuang: -1 },
  stun: { xia: 2, e: -1, kuang: -1 },
  cripple: { e: 3, kuang: 1, xia: -1 },
};

const DISPOSITION_REP: Record<CombatFoeDisposition, number> = {
  kill: -3,
  release: 4,
  stun: 1,
  cripple: -1,
};

const DISPOSITION_NARRATE: Record<CombatFoeDisposition, string> = {
  kill: '你補上最後一擊。血線落地的一瞬，你知這筆債已結，心性卻也添了幾分戾氣。',
  release: '你收刃轉身，任對方踉蹣離去。江湖恩怨，未必都要以命相抵——這份寬恕，亦會留在身上。',
  stun: '你點其穴道，待其甦醒時人已走遠。留一線生機，也留一線牽掛。',
  cripple: '你廢去他一身武功根基，任他苟活於世——從此再難稱雄江湖。',
};

/** 戰勝後處置落敗者（殺／放／暈），再結算戰利與獎勵 */
export function resolveCombatDisposition(
  state: LifeGameState,
  disposition: CombatFoeDisposition,
): string[] {
  const combat = state.pendingCombat;
  if (!combat || combat.phase !== 'resolve') return ['此刻無須定奪。'];

  syncRngFromState(state);
  const c = state.character;
  const lines: string[] = [
    dispositionBlurb(disposition, combat.foe.name),
    DISPOSITION_NARRATE[disposition],
  ];
  // 擊暈不取命：計數俾「點穴手」成就／「手軟」稱號（舊旗標名保留，舊存檔照計）
  if (disposition === 'stun') c.flags.aftermath_stun_soft = Number(c.flags.aftermath_stun_soft ?? 0) + 1;

  // 俠心過重仍選殺：額外損俠
  if (disposition === 'kill' && (c.nature?.xia ?? 0) >= 35) {
    lines.push(...applyNatureDelta(c, { xia: -2 }));
    lines.push('殺死求饒之人，有損你的俠名。');
  }
  // 惡念過重仍放人：額外抑惡
  if (disposition === 'release' && (c.nature?.e ?? 0) >= 30) {
    lines.push(...applyNatureDelta(c, { e: -2 }));
    lines.push('你按捺殺意，強留三分餘地。');
  }

  const natureLines = applyNatureDelta(c, DISPOSITION_NATURE[disposition]);
  if (natureLines.length) {
    lines.push(...natureLines);
  }
  const rep = DISPOSITION_REP[disposition];
  if (rep !== 0) {
    c.reputation += rep;
    lines.push(`名望${rep > 0 ? '＋' : ''}${rep}`);
  }

  // 恩怨簿／復仇排期已按玩家要求刪除（2026-10-09）：處置完就了結，唔再記仇
  lines.push(...finishCombatWin(state, disposition));
  snapshotRng(state);
  return lines;
}

/** 擊殺敵人所得修為（依對手強度） */
export function killCultivationGain(foePower: PendingCombat['foePower'] | undefined): number {
  switch (foePower) {
    case 'weak':
      return 1;
    case 'strong':
      return 3;
    case 'boss':
      return 5;
    case 'normal':
    default:
      return 2;
  }
}

function finishCombatWin(state: LifeGameState, dispositionLabel?: CombatFoeDisposition): string[] {
  const combat = state.pendingCombat;
  if (!combat) return [];
  const c = state.character;
  const martialBefore = c.martial;
  const lines: string[] = [];
  const rng = getRng();

  const hpRatio = combat.player.hp / Math.max(1, combat.player.maxHp);
  c.health = clamp(Math.round(c.maxHealth * Math.min(1, hpRatio)), 0, c.maxHealth);
  // 戰後不回滿內力：沿用交手結束時剩餘內力
  c.qi = clamp(Math.round(combat.player.qi), 0, c.maxQi);
  c.actionPoints = clamp(c.actionPoints - 8, 0, 100);
  c.stats.combats += 1;
  c.stats.combatsWon += 1;
  if (combat.foePower === 'boss') c.flags.boss_wins = Number(c.flags.boss_wins ?? 0) + 1;
  if (combat.eventId === 'newbie_trial') c.flags.newbie_trial_won = true;
  if (combat.eventId === 'qd_duel') c.flags.qd_duel_won = true;
  if (combat.eventId === 'ym_duel') c.flags.ym_duel_won = true;
  // 勝仗修為＝掛機速率 × 秒數（審計 B2）
  const winXp = grantActiveCultivation(state, TEST_ACTIVE_CULTIVATION_SECONDS.combatWin[combat.foePower ?? 'normal']);
  if (winXp > 0) lines.push(`修為＋${winXp.toLocaleString('zh-Hant')}`);
  if (combat.usedDesperateBurn) {
    addCondition(state, 'internal');
    lines.push('絕地反擊燃盡真氣，戰後留下內傷。');
  }
  lines.push(
    ...applyCombatInjuries(
      state,
      { won: true, hpRatio, foePower: combat.foePower, source: combat.source, foeName: combat.foe.name },
      rng,
    ),
  );

  if (!dispositionLabel) {
    lines.push(`你戰勝了${combat.foe.name}！`);
  }

  const r = { ...(combat.rewardOnWin ?? {}) };
  // 擊暈：戰利略薄；殺死：略加銀錢；放走：銀錢略減但可能有後續報恩
  if (dispositionLabel === 'stun') {
    if (r.money) r.money = Math.max(1, Math.floor(r.money * 0.55));
    // 新手試煉嘅獎勵一定要到手（新手流程第 2 步靠佢換裝）
    if (r.gearId && combat.eventId !== 'newbie_trial' && rng.chance(0.45)) {
      lines.push('對方昏倒時行囊散落不全，兵器未能穩穩入手。');
      delete r.gearId;
    }
    if (r.skillId && rng.chance(0.35)) {
      lines.push('倉促點穴離去，未及細看對方攜帶的殘譜。');
      delete r.skillId;
      delete r.skillName;
    }
  } else if (dispositionLabel === 'kill') {
    if (r.money) r.money = Math.floor(r.money * 1.15) + 3;
    // 殺敵得修為：疊加於原有武學獎勵之上
    const xiuwei = killCultivationGain(combat.foePower);
    r.martial = (r.martial ?? 0) + xiuwei;
  } else if (dispositionLabel === 'release') {
    if (r.money) r.money = Math.max(0, Math.floor(r.money * 0.7));
  }

  if (r.money) {
    c.money += r.money;
    lines.push(`銀兩＋${r.money}`);
  }
  if (r.reputation) {
    c.reputation += r.reputation;
    lines.push(`名望＋${r.reputation}`);
  }
  if (r.martial) {
    c.martial += r.martial;
    if (dispositionLabel === 'kill') {
      const xiuwei = killCultivationGain(combat.foePower);
      const base = r.martial - xiuwei;
      if (base > 0) lines.push(`武學＋${base}`);
      // 呢份加落武學（舊旗標名 xiuwei 保留），真修為喺下面按掛機速率另計
      lines.push(`武學＋${xiuwei}（殺敵所得）`);
      c.flags.kills = (Number(c.flags.kills ?? 0) || 0) + 1;
      c.flags.xiuwei_from_kills = (Number(c.flags.xiuwei_from_kills ?? 0) || 0) + xiuwei;
    } else {
      lines.push(`武學＋${r.martial}`);
    }
  }
  if (r.skillId && !c.skills.includes(r.skillId)) {
    const learned = applyLearnMartialArt(state, r.skillId, r.skillName);
    lines.push(learned.story);
    if (learned.delta) lines.push(learned.delta);
    lines.push(...learned.achievements);
  }
  if (r.gearId) {
    const gearName = grantGear(state, r.gearId, { newOnly: true });
    if (gearName) lines.push(`戰利品：「${gearName}」`);
  }
  if (combat.source === 'spar' && c.sectId) {
    const stand = gainSectContribution(state, SECT_CONTRIB.sparWin);
    if (stand) lines.push(stand);
  }
  // 晉升考核得勝先升級（2026-12-24）
  if (combat.eventId === SECT_TRIAL_EVENT) lines.push(...promoteSect(state));
  for (const sid of combat.usedExternalSkillIds) {
    const adv = tryAdvanceSkill(state, sid, 'combat');
    if (adv) lines.push(adv);
  }

  lines.push(...syncAchievements(state));
  lines.push(...applyCombatOutcomeRank(state, true, combat.foePower));
  lines.push(...gainPrestigeForCombatWin(state, combat.foePower));
  // 贏強敵或首領：小機會跌凡良珍鍛造台（2026-11-28）
  if (combat.source !== 'spar' && (combat.foePower === 'strong' || combat.foePower === 'boss')) {
    const forgeLine = rollForgeDrop(state, 'combat', { key: combat.title });
    if (forgeLine) lines.push(forgeLine);
  }

  const chronicleExtra =
    dispositionLabel === 'kill'
      ? '——殺之'
      : dispositionLabel === 'release'
        ? '——放走'
        : dispositionLabel === 'stun'
          ? '——擊暈'
          : '';

  combat.phase = 'ended';
  combat.log.push(...lines);
  const title = combat.title;
  state.pendingCombat = null;
  const capped = enforceMartialCap(state, martialBefore);
  if (capped.overflow > 0) {
    const fixed = rewriteMartialGainText(lines, capped);
    lines.splice(0, lines.length, ...fixed);
    combat.log.splice(combat.log.length - lines.length, lines.length, ...fixed);
  }
  pushChronicle(state, [`「${title}」${chronicleExtra}`, ...lines]);
  return lines;
}

function finishCombat(state: LifeGameState, won: boolean): string[] {
  const combat = state.pendingCombat;
  if (!combat) return [];

  if (won) {
    return finishCombatWin(state);
  }

  const c = state.character;
  const lines: string[] = [];
  const rng = getRng();

  const hpRatio = combat.player.hp / Math.max(1, combat.player.maxHp);
  c.health = clamp(Math.round(c.maxHealth * Math.min(1, hpRatio)), 0, c.maxHealth);
  // 戰敗同樣不回滿內力
  c.qi = clamp(Math.round(combat.player.qi), 0, c.maxQi);
  c.actionPoints = clamp(c.actionPoints - 14, 0, 100);
  c.stats.combats += 1;
  if (combat.usedDesperateBurn) {
    addCondition(state, 'internal');
    lines.push('絕地反擊燃盡真氣，戰後留下內傷。');
  }

  lines.push(`你敗於${combat.foe.name}。`);
  lines.push(
    ...applyCombatInjuries(
      state,
      { won: false, hpRatio, foePower: combat.foePower, source: combat.source, foeName: combat.foe.name },
      rng,
    ),
  );
  const r = combat.rewardOnLose ?? {};
  if (r.money) {
    c.money = Math.max(0, c.money + r.money);
    lines.push(r.money < 0 ? `銀兩${r.money}` : `銀兩＋${r.money}`);
  }
  if (r.reputation) {
    c.reputation += r.reputation;
    lines.push(`名望${r.reputation > 0 ? '＋' : ''}${r.reputation}`);
  }
  {
    // 戰敗一律撤退受傷，唔會死（2026-11-29 玩家決定取消生死戰；舊存檔標記亦唔再致死）
    c.health = Math.max(1, c.health);
    lines.push(
      c.health <= 1 ? '你力竭倒地，咬牙撤出戰圈——留得青山在。' : '你見勢不妙，撤出戰圈，回去養傷再戰。',
    );
  }

  lines.push(...applyCombatOutcomeRank(state, false, combat.foePower));

  combat.phase = 'ended';
  combat.log.push(...lines);
  state.pendingCombat = null;
  pushChronicle(state, [`「${combat.title}」`, ...lines]);
  return lines;
}

/** 按角色實際裝備嘅內功武學，解析出戰鬥中可運轉嘅內功選項（顯示真實功法名） */
export function getPlayerInternalModeOptions(state: LifeGameState): InternalModeDef[] {
  return resolveInternalModeOptions(equippedMartialArts(state.character));
}

/** 切換內功運轉模式：唔消耗行動，可喺自己回合開始前任意切換（傳 null 即卸除） */
export function setCombatInternalMode(state: LifeGameState, modeId: string | null): string[] {
  const combat = state.pendingCombat;
  if (!combat || combat.phase !== 'player') return ['此刻無法運轉內功。'];
  if (modeId === combat.player.internalMode) return [];
  const mode = getInternalMode(modeId);
  if (modeId && !mode) return ['未知內功心法。'];
  if (modeId && !getPlayerInternalModeOptions(state).some(option => option.id === modeId)) return ['請先裝備對應的內功武學。'];
  combat.player.internalMode = modeId;
  combat.player.venomStacks = 0;
  const displayName = mode
    ? (resolveInternalModeOptions(equippedMartialArts(state.character)).find((m) => m.id === modeId)?.name ?? mode.name)
    : null;
  const line = mode ? `你運起「${displayName}」心法。` : '你卸下內功運轉，恢復尋常。';
  combat.log.push(line);
  return [line];
}

/**
 * 玩家回合：選招 → 與敵同期對勢（虛實架）→ 結算你我傷害
 */
/** 自動戰鬥串招用：同一回合連出幾招，只有最後一招之後敵人先還手 */
export interface TurnChainOpts {
  /** 唔係本回合第一招：唔再結算回合開頭嘅狀態（流血、內功模式等） */
  chained?: boolean;
  /** 唔係本回合最後一招：出完招唔輪到敵人 */
  skipEnemy?: boolean;
  /** 自動戰鬥：七卷每回合各出一次，唔計招式冷卻 */
  ignoreCooldown?: boolean;
  /** 共用整門排程提供零後續耗內與30%調息，不受外部輸入控制。 */
  moveOverride?: CombatMoveDef;
  /** 真實我方行動落點，於敵方狀態及還擊前記錄。 */
  onBleedTick?: (side: 'player' | 'foe') => void;
  onPlayerResolved?: (hp: { playerHp: number; foeHp: number; skipped: boolean; foeCue?: CombatFoeCue }) => void;
}

function foeTraitStateOf(combat: PendingCombatState): FoeTraitState {
  return { trait: combat.foeTrait, tier: combat.foeTier ?? 'minion', strikes: combat.foeTraitStrikes ?? 0 };
}

/** 玩家打中敵人之後：鐵布衫卸力（退返部分傷害）、金剛反震（玩家扣血，唔會震死） */
function applyFoeHitTraits(combat: PendingCombatState, foeHpBefore: number): string[] {
  const dealt = Math.max(0, foeHpBefore - combat.foe.hp);
  if (!combat.foeTrait || dealt <= 0) return [];
  const t = traitOnFoeHit(foeTraitStateOf(combat), dealt);
  const out: string[] = [];
  for (const fx of t.fx) {
    if (fx.kind === 'guard') {
      combat.foe.hp = Math.min(combat.foe.maxHp, combat.foe.hp + fx.value);
      out.push(`${combat.foe.name}運起鐵布衫，卸去 ${fx.value} 點。`);
      combat.lastTraitFx!.push(fx);
    } else if (fx.kind === 'thorns') {
      const reflect = Math.min(fx.value, Math.max(0, combat.player.hp - 1));
      if (reflect > 0) {
        combat.player.hp -= reflect;
        out.push(`${combat.foe.name}金剛反震，你被震傷 ${reflect} 點。`);
        combat.lastTraitFx!.push({ kind: 'thorns', value: reflect });
      }
    }
  }
  return out;
}

export function playerCombatTurn(state: LifeGameState, moveId: string, chain: TurnChainOpts = {}): string[] {
  if (!state.pendingCombat || state.pendingCombat.phase !== 'player') {
    return ['此刻並無交手。'];
  }
  const beforeCue = chain.onPlayerResolved
    ? foeCueState(state.pendingCombat.foe) : undefined;
  syncRngFromState(state);
  const rng = getRng();
  const combat = state.pendingCombat;
  const lines: string[] = [];
  combat.lastTraitFx = [];

  if (!chain.chained) {
    const beforeTick = combat.player.hp;
    lines.push(...tickStatus(combat.player));
    if (combat.player.hp < beforeTick) chain.onBleedTick?.('player');
    const modeLines = tickInternalMode(combat.player, rng);
    lines.push(...modeLines);
    combat.log.push(...modeLines);
  }
  if (combat.player.hp <= 0) {
    const reviveLines = tryGearRevive(combat.player);
    if (reviveLines.length) {
      lines.push(...reviveLines);
      combat.log.push(...reviveLines);
    } else {
      const end = finishCombat(state, false);
      snapshotRng(state);
      return [...lines, ...end];
    }
  }

  // 敵我同時出招，再比虛／實／架
  const bossEnragedPreview =
    combat.foePower === 'boss' && combat.foe.maxHp > 0 && combat.foe.hp / combat.foe.maxHp <= 0.45;
  const enemyMove = enemyChooseMove(combat, rng, Boolean(combat.bossPhase2 || bossEnragedPreview));
  combat.lastFoeMoveName = enemyMove.name;
  const playerMovePreview = { ...(chain.moveOverride ?? findMove(state, moveId) ?? BASIC_STRIKE) };
  if (playerMovePreview.id === REST_QI_MOVE.id) playerMovePreview.qiSelf = combat.player.maxQi * MEDITATE_QI_RATIO;
  const playerStance = resolveMoveStance(playerMovePreview);
  const foeStance = resolveMoveStance(enemyMove);
  const playerStanceMult = stanceDamageMult(playerStance, foeStance);
  const foeStanceMult = stanceDamageMult(foeStance, playerStance);
  combat.lastPlayerStance = playerStance;
  combat.lastFoeStance = foeStance;

  const reveal = `對勢：你「${MOVE_STANCE_LABEL[playerStance]}」對 ${combat.foe.name}「${MOVE_STANCE_LABEL[foeStance]}」（敵出「${enemyMove.name}」）。`;
  lines.push(reveal);
  combat.log.push(reveal);

  const playerSkipped = !chain.chained && combat.player.stun > 0;
  if (playerSkipped) {
    consumeStun(combat.player);
    tickRegen(combat.player);
    lines.push('你穴道未暢，這一招使不出來。');
    combat.log.push(lines[lines.length - 1]!);
  } else {
    if (!chain.chained) tickRegen(combat.player);
    const move = playerMovePreview;
    const cdLeft = chain.ignoreCooldown ? 0 : getMoveCooldownRemaining(combat, move.id);
    if (cdLeft > 0) {
      const cdLine = `「${move.name}」尚在調息，還需 ${cdLeft} 回合。`;
      lines.push(cdLine);
      combat.log.push(cdLine);
    } else if (move.id === DESPERATE_SURRENDER_MOVE.id) {
      if (combat.player.hp / Math.max(1, combat.player.maxHp) >= 0.2) {
        lines.push('氣血未至垂危，此刻棄劍認輸尚早。');
        combat.log.push(lines[lines.length - 1]!);
      } else {
        syncPlayerVitalsToCharacter(state, combat);
        state.character.health = Math.max(1, state.character.health);
        state.character.reputation = Math.max(0, state.character.reputation - 5);
        const giveUpLines = ['你棄劍認輸，僥倖保住性命。', '名望－5'];
        lines.push(...giveUpLines);
        combat.log.push(...giveUpLines);
        combat.phase = 'ended';
        state.pendingCombat = null;
        pushChronicle(state, [`「${combat.title}」——棄劍認輸`, ...giveUpLines]);
        snapshotRng(state);
        return lines;
      }
    } else if (move.id === DESPERATE_BURN_MOVE.id) {
      if (combat.player.hp / Math.max(1, combat.player.maxHp) >= 0.2) {
        lines.push('氣血未至垂危，燃燒真氣未免太過。');
        combat.log.push(lines[lines.length - 1]!);
      } else {
        combat.player.qi = 0;
        combat.usedDesperateBurn = true;
        const burnLine = '你燃盡真氣，拚死一擊！';
        lines.push(burnLine);
        combat.log.push(burnLine);
        const foeHpBeforeBurn = combat.foe.hp;
        const burnLines = resolveStrike(combat.player, combat.foe, BASIC_STRIKE, rng, 2.5, 0, playerStanceMult);
        burnLines.push(...applyFoeHitTraits(combat, foeHpBeforeBurn));
        lines.push(...burnLines);
        combat.log.push(...burnLines);
      }
    } else if (move.id === FLEE_MOVE.id) {
      const chance = clamp(BASE_FLEE + combat.player.evasion, 0.15, 0.82);
      if (rng.chance(chance)) {
        syncPlayerVitalsToCharacter(state, combat);
        state.character.health = Math.max(1, state.character.health);
        state.character.reputation = Math.max(0, state.character.reputation - 2);
        state.character.actionPoints = clamp(state.character.actionPoints - 6, 0, 100);
        const fleeLines = [`你足尖一點，借身法抽身離場（逃離成功）。`, '名望－2'];
        lines.push(...fleeLines);
        combat.log.push(...fleeLines);
        combat.phase = 'ended';
        state.pendingCombat = null;
        pushChronicle(state, [`「${combat.title}」——抽身`, ...fleeLines]);
        snapshotRng(state);
        return lines;
      }
      lines.push('你欲抽身，卻被對方截住去路！');
      combat.log.push(lines[lines.length - 1]!);
      // fall through to enemy turn without attacking
    } else if (move.id === GUARD_STANCE.id) {
      combat.player.defenseMod += 6;
      const guardLine = '你收招守中（架），架勢更穩。';
      lines.push(guardLine);
      const recoverLines = applyRecoveryEffects(combat.player, move, 1, true);
      lines.push(...recoverLines);
      combat.log.push(guardLine, ...recoverLines);
      setMoveCooldown(combat, move);
    } else if (isRecoverySupportMove(move)) {
      if (combat.player.qi < move.qiCost) {
        lines.push('內息不足，無法調息。');
        combat.log.push(lines[lines.length - 1]!);
      } else {
        combat.player.qi -= move.qiCost;
        const recoverLines = applyRecoveryEffects(combat.player, move, 1, true);
        lines.push(...recoverLines);
        combat.log.push(...recoverLines);
        setMoveCooldown(combat, move);
      }
    } else if (move.id === CHARGE_STANCE.id) {
      if (combat.player.qi < move.qiCost) {
        lines.push('內息不足，無法蓄勢，只好改為普通攻擊。');
        const clash = stanceClashLine(combat.player.name, 'shi', foeStance);
        if (clash) {
          lines.push(clash);
          combat.log.push(clash);
        }
        const strikeLines = resolveStrike(
          combat.player,
          combat.foe,
          BASIC_STRIKE,
          rng,
          1,
          0,
          stanceDamageMult('shi', foeStance),
        );
        lines.push(...strikeLines);
        combat.log.push(...strikeLines);
      } else {
        combat.player.qi -= move.qiCost;
        combat.player.chargeBonus = Math.max(combat.player.chargeBonus, 0.55);
        lines.push('你運勁至腕，蓄力待發（虛）。');
        combat.log.push(lines[lines.length - 1]!);
      }
    } else {
      const sid = skillIdForMove(state, move.id);
      if (sid && !combat.usedExternalSkillIds.includes(sid)) {
        combat.usedExternalSkillIds.push(sid);
      }
      const rank = sid ? (state.character.skillRanks?.[sid] ?? 0) : 0;
      const wpn = weaponMatchBoost(state, sid);
      if (wpn.label) {
        lines.push(wpn.label);
        combat.log.push(wpn.label);
      }
      const clash = stanceClashLine(combat.player.name, playerStance, foeStance);
      if (clash) {
        lines.push(clash);
        combat.log.push(clash);
      }
      const masteryLine = gainWeaponMastery(state, sid, 1);
      if (masteryLine) {
        lines.push(masteryLine);
        combat.log.push(masteryLine);
      }

      // 連招偵測：出招後先計入歷史，再核對最近幾招是否合乎套路
      combat.moveHistory = pushComboHistory(combat.moveHistory ?? [], move.id);
      const historyMoves = combat.moveHistory
        .map((id) => findMove(state, id))
        .filter((m): m is CombatMoveDef => Boolean(m));
      const combo = checkCombo(historyMoves);

      const modeLifesteal = modeLifestealBonus(combat.player.internalMode);
      const powerMult = (sid ? rankPowerMult(rank) * sectArtMult(state.character, sid) * artGradePower(sid, false, state.character.artBreaks) : 1) * wpn.power * modeAttackMult(combat.player.internalMode);
      let comboStanceMult = playerStanceMult;
      let effectiveMove = move;
      let savedFoeEvasion: number | null = null;
      if (combo) {
        const eff = combo.pattern.effect;
        comboStanceMult *= eff.damageMult ?? 1;
        if (eff.critChance && rng.chance(eff.critChance)) comboStanceMult *= 1.5;
        if (eff.ignoreEvasion) {
          savedFoeEvasion = combat.foe.evasion;
          combat.foe.evasion = 0;
        }
        if (eff.reflectBonus) {
          combat.player.reflect = Math.min(0.5, combat.player.reflect + eff.reflectBonus);
        }
        lines.push(combo.pattern.announce);
        combat.log.push(combo.pattern.announce);
        combat.moveHistory = []; // 觸發後清空，防止無限疊加
      }
      if ((combo && (combo.pattern.effect.pierceBonus || combo.pattern.effect.stunChance || combo.pattern.effect.bleedDamage)) || modeLifesteal > 0) {
        const eff = combo?.pattern.effect;
        effectiveMove = {
          ...move,
          pierce: Math.min(0.85, (move.pierce ?? 0) + (eff?.pierceBonus ?? 0)),
          stunChance: Math.max(move.stunChance ?? 0, eff?.stunChance ?? 0),
          bleedChance: eff?.bleedDamage ? Math.max(move.bleedChance ?? 0, 0.6) : move.bleedChance,
          bleedDamage: eff?.bleedDamage ? Math.max(move.bleedDamage ?? 0, eff.bleedDamage) : move.bleedDamage,
          bleedTurns: eff?.bleedTurns ? Math.max(move.bleedTurns ?? 0, eff.bleedTurns) : move.bleedTurns,
          lifesteal: Math.min(0.6, (move.lifesteal ?? 0) + modeLifesteal),
        };
      }

      const foeHpBeforeStrike = combat.foe.hp;
      const strikeLines = resolveStrike(
        combat.player,
        combat.foe,
        effectiveMove,
        rng,
        powerMult,
        wpn.hit,
        comboStanceMult,
      );
      strikeLines.push(...applyFoeHitTraits(combat, foeHpBeforeStrike));
      if (savedFoeEvasion !== null) combat.foe.evasion = savedFoeEvasion;
      if (combo) {
        const eff = combo.pattern.effect;
        if (eff.healSelf) {
          combat.player.hp = clamp(combat.player.hp + eff.healSelf, 0, combat.player.maxHp);
          strikeLines.push(`連招餘韻：你回復 ${eff.healSelf} 點氣血。`);
        }
        if (eff.qiSelf) {
          combat.player.qi = clamp(combat.player.qi + eff.qiSelf, 0, combat.player.maxQi);
          strikeLines.push(`連招餘韻：你回復 ${eff.qiSelf} 點內力。`);
        }
      }
      strikeLines.push(...applySnakeVenom(combat.player, combat.foe));
      if(combat.foe.hp < foeHpBeforeStrike) strikeLines.push(...applyGearSpecialOnHit(combat.player, combat.foe, rng));
      lines.push(...strikeLines);
      combat.log.push(...strikeLines);
      if (!chain.ignoreCooldown) setMoveCooldown(combat, move);
    }
  }

  chain.onPlayerResolved?.({
    playerHp: combat.player.hp,
    foeHp: combat.foe.hp,
    skipped: playerSkipped,
    foeCue: !playerSkipped && combat.foe.hp > 0 ? appliedFoeCue(beforeCue, combat.foe) : undefined,
  });
  if (
    combat.foe.hp > 0 &&
    !combat.foeSurrendered &&
    needsFoeDisposition(combat) &&
    combat.foe.hp / Math.max(1, combat.foe.maxHp) < 0.15 &&
    rng.chance(0.4)
  ) {
    combat.foeSurrendered = true;
    combat.phase = 'resolve';
    const surrenderLine = `${combat.foe.name}見大勢已去，跪地求饒！`;
    lines.push(surrenderLine);
    combat.log.push(surrenderLine);
    snapshotRng(state);
    return lines;
  }

  if (combat.foe.hp <= 0) {
    if (needsFoeDisposition(combat)) {
      const resolveLines = enterVictoryResolve(state);
      snapshotRng(state);
      return [...lines, ...resolveLines];
    }
    const end = finishCombat(state, true);
    snapshotRng(state);
    return [...lines, ...end];
  }

  if (!chain.skipEnemy && !playerSkipped) combat.player.stunProtected = false;

  if (chain.skipEnemy) {
    snapshotRng(state);
    return lines;
  }

  combat.phase = 'enemy';
  const beforeTick = combat.foe.hp;
  const foeStatus = tickStatus(combat.foe);
  if (combat.foe.hp < beforeTick) chain.onBleedTick?.('foe');
  lines.push(...foeStatus);
  combat.log.push(...foeStatus);
  if (combat.foe.hp <= 0) {
    if (needsFoeDisposition(combat)) {
      const resolveLines = enterVictoryResolve(state);
      snapshotRng(state);
      return [...lines, ...resolveLines];
    }
    const end = finishCombat(state, true);
    snapshotRng(state);
    return [...lines, ...end];
  }

  const foeSkipped = combat.foe.stun > 0;
  if (foeSkipped) {
    consumeStun(combat.foe);
    tickRegen(combat.foe);
    const skip = `${combat.foe.name}動作遲滯，錯過機會。`;
    lines.push(skip);
    combat.log.push(skip);
  } else {
    tickRegen(combat.foe);
    const bossEnraged =
      combat.foePower === 'boss' && combat.foe.maxHp > 0 && combat.foe.hp / combat.foe.maxHp <= 0.45;
    if (bossEnraged && !combat.bossPhase2) {
      combat.bossPhase2 = true;
      const heal = Math.round(combat.foe.maxHp * 0.12);
      combat.foe.hp = clamp(combat.foe.hp + heal, 0, combat.foe.maxHp);
      combat.foe.defenseMod += 4;
      combat.foe.qi = clamp(combat.foe.qi + 20, 0, combat.foe.maxQi);
      const roar = `${combat.foe.name}氣息陡變，強行續命，招式更加狠辣！`;
      lines.push(roar);
      combat.log.push(roar);
    }
    if (enemyMove.id === 'enemy_parry') {
      combat.foe.defenseMod += 4;
    }
    const foeClash = stanceClashLine(combat.foe.name, foeStance, playerStance);
    if (foeClash) {
      lines.push(foeClash);
      combat.log.push(foeClash);
    }
    const modeDefenseFactor = modeDamageTakenMult(combat.player.internalMode) / modeDefenseMult(combat.player.internalMode);
    const savedPlayerEvasion = combat.player.evasion;
    combat.player.evasion = Math.min(0.85, combat.player.evasion + modeEvasionBonus(combat.player.internalMode));
    // 敵人特性：蓄力重擊／狂怒加倍；打中後噬血回血、分影多打一擊
    const traitState = foeTraitStateOf(combat);
    const atk = isRecoverySupportMove(enemyMove) ? {mult:1,fx:[]} : traitAttackMult(traitState, combat.foe.hp / Math.max(1, combat.foe.maxHp));
    const playerHpBeforeFoe = combat.player.hp;
    const enemyLines = resolveStrike(
      combat.foe,
      combat.player,
      enemyMove,
      rng,
      atk.mult,
      0,
      foeStanceMult * modeDefenseFactor,
    );
    if (atk.fx.some((f) => f.kind === 'charge')) enemyLines.unshift(`${combat.foe.name}蓄滿全力，一記重擊！`);
    if (atk.fx.some((f) => f.kind === 'enrage')) enemyLines.unshift(`${combat.foe.name}狂性大發，出手更狠！`);
    combat.lastTraitFx!.push(...atk.fx);
    const dealt = Math.max(0, playerHpBeforeFoe - combat.player.hp);
    const after = traitOnFoeDealt(traitState, dealt, () => rng.nextFloat());
    if (after.heal > 0) {
      const heal = Math.min(after.heal, combat.foe.maxHp - combat.foe.hp);
      combat.foe.hp += heal;
      enemyLines.push(`${combat.foe.name}噬血回氣，氣血＋${heal}。`);
      combat.lastTraitFx!.push({ kind: 'drain', value: heal });
    }
    if (after.followUp > 0 && combat.player.hp > 0) {
      const before2 = combat.player.hp;
      enemyLines.push(`${combat.foe.name}身形一分，殘影再出一擊！`);
      enemyLines.push(
        ...resolveStrike(combat.foe, combat.player, {...enemyMove,qiCost:0}, rng, after.followUp, 0, foeStanceMult * modeDefenseFactor),
      );
      combat.lastTraitFx!.push({ kind: 'combo', value: Math.max(0, before2 - combat.player.hp) });
    }
    combat.foeTraitStrikes = traitState.strikes;
    combat.player.evasion = savedPlayerEvasion;
    combat.log.push(...enemyLines);
    lines.push(...enemyLines);
  }

  if (combat.player.hp <= 0) {
    const reviveLines = tryGearRevive(combat.player);
    if (reviveLines.length) {
      lines.push(...reviveLines);
      combat.log.push(...reviveLines);
    } else {
      const end = finishCombat(state, false);
      snapshotRng(state);
      return [...lines, ...end];
    }
  }

  if (!foeSkipped) combat.foe.stunProtected = false;
  combat.turn += 1;
  tickMoveCooldowns(combat);
  combat.phase = 'player';
  snapshotRng(state);
  return lines;
}

export function isFleeChoice(choiceId: string, text: string): boolean {
  const s = `${choiceId} ${text}`;
  return /avoid|flee|leave|delay|watch|run|逃|避|離開|離去|觀望|改日|抽身|退去|不戰|繞道|自顧/.test(s);
}

