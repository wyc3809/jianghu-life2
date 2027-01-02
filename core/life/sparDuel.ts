import { talentBonus } from './talents';
import { isSparGate, sparGatePower } from './sparGate';
import { sparGateFactor, sparStrikeFactor, type SparTraining } from "./sparPhases";
import { rebirthCount, rebirthFoeMult, rebirthRewardMult } from './rebirth';
import { EVASION_CAP } from '@data/redesign/growthCaps';
import { artPassives } from './artPassives';
import { schoolSignature, type SchoolSignature } from './signature';
import type { SignatureDef } from '@data/redesign/signatureParams';
import { dominantSchool, foeSchool, schoolDamageMult, schoolEdge, type SchoolEdge } from './schoolCounter';
import type { SchoolId } from '@data/redesign/schools';
import { EXECUTE_HP_RATIO, RALLY_HP_RATIO, ART_CRIT_CAP, OPENER_HP_RATIO, SPAR_REFLECT_ATK } from '@data/redesign/schoolCounterParams';
import type { ArtPassives } from '@interfaces/lifeEngine';
import { weaponCombat } from './weaponStats';
import { lifestealHeal } from './lifesteal';
import { COMBO_POWER } from '@data/redesign/weaponParams';
import { QD_GUARDS, SNOW_APE, SNOW_APE_READY, SNOW_APE_STAGE } from '@data/foes/qiandengSpar';
import { SparRounds } from './sparRounds';
import { sumInternalPassives, sumEvasionBonus, type CombatMoveDef } from '@data/skills/catalog';
import type { CombatFighterState, CombatFoeCue } from '@interfaces/lifeEngine';
import { appliedFoeCue, artStrikeMult, foeCueState, applyOnHitEffects, applyControl, consumeStun, gainWard, tickStatus } from './combatCore';
import { BOSS_CONTROL_RESISTANCE, SPAR_FOE_DEFENSE } from '@data/redesign/martialEconomyParams';
import { equippedMartialArts } from './martialLoadout';
import {
  SPAR_BOSS_ATK_MUL,
  SPAR_BOSS_HP_MUL,
  SPAR_GATE,
  SPAR_FOE_ATK_GROWTH,
  SPAR_FOE_ATK_PRESSURE,
  SPAR_FOE_HP_GROWTH,
  SPAR_FOE_HP_LATE_START,
  SPAR_KILL_HEAL,
  SPAR_OPENING_ATK_FACTORS,
  SPAR_OPENING_HP_FACTORS,
} from '@data/redesign/testParams';
import { createRng } from '../random';
import { SPAR_STAGE_TIME_LIMIT_SEC } from '@data/redesign/cultivationPacing';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { equippedDefs, gearTotals, sumGearCombatBonuses } from './equipment';
import { activeCultivationGain } from './cultivation';
import { SPAR_COMBO_CAP, SPAR_CRIT, TEST_ACTIVE_CULTIVATION_SECONDS } from '@data/redesign/testParams';
import { getSkillDef } from '@data/skills/catalog';
import { FOE_BY_NAME, FOE_REGIONS, FOE_SPRITE_IDS, lookForFoeName, type FoeEntry, type FoeLook, type FoeRegion } from '@data/foes/roster';
import type { FoeTier, FoeTraitId } from '@data/foes/traits';
import { SPAR_CAMPAIGN_REGIONS, type SparCampaignRegion } from '@data/foes/sparCampaign';
import { SPAR_BOSS_WEAKNESSES, type SparWeakness } from '@data/foes/sparWeaknesses';
import { sparWeaknessDamageMult, sparWeaknessIsOpen } from './sparWeakness';
import {
  newTraitState,
  traitAttackMult,
  traitEnraged,
  traitNextIsCharged,
  traitOnFoeDealt,
  traitOnFoeHit,
  type FoeTraitState,
  type TraitFx,
} from './foeTraits';

/**
 * 演武台對打（純邏輯、唔碰模擬 RNG）：
 * 每關＝幾個小兵＋精英（第 3 關起）＋一個長血條首領；首領／精英有特性（data/foes/traits.ts）；主角按已學卷次完整連招後，敵人還擊一次；主角有暴擊同吸血。
 * - 主角數值跟角色實力：武學、修為境界、氣血上限、兵器攻擊（越練越強，數字越跳越大）
 * - 演武氣血同角色同步：敗退最低保留1點，休整同一關重試、回滿血再戰，唔會死亡
 * - 關卡越後敵人越強；基礎曲線分段增長，章末再加首領強度
 * - 過關（打低首領）回滿血；有回血武學每打低一個小兵／精英回少少
 *
 * RNG：預設用獨立 seeded RNG（sparRand），唔推進 getRng()，免得改咗人生事件嘅隨機序列；同一存檔同一關結果可重現。
 */

export interface SparHeroStats {
  training?: SparTraining;
  maxHp: number;
  atk: number;
  /** 0..1 */
  critRate: number;
  critMul: number;
  /** 每擊吸血比例（傷害 ×）；冇吸血武學／裝備就係 0 */
  lifesteal: number;
  /** 每打低一個小兵／精英回血比例（maxHp ×）；冇回血武學就係 0 */
  killHeal: number;
  /** 減傷比例 0..0.6 */
  guard: number;
  evasion?: number;
  reflect?: number;
  gearLifesteal?: number;
  gearBleedChance?: number;
  /** 轉世次數令演武敵人加強嘅倍率 */
  rebirthFoe?: { hp: number; atk: number };
  /** 披風回風反擊：閃過之後還一擊（攻擊倍率） */
  gearCounter?: number;
  /** 攻擊入面兵器嗰部分（已乘境界倍率）：每擊按兵器種類浮動 */
  weaponAtk?: number;
  /** 兵器攻擊每擊浮動（±） */
  weaponSpread?: number;
  /** 每擊多出半招嘅機率（輕兵器高） */
  comboChance?: number;
  /** 本派（三派相剋） */
  school?: SchoolId;
  /** 內功輕功場上特色 */
  arts?: ArtPassives;
  /** 合勢（同派四門起） */
  signature?: SchoolSignature | null;
}

/** 修為境界每升一境，演武數值 ×1.32（對應 15 境曲線，頂境約 ×48） */
export const SPAR_TIER_SCALE = 1.32;
/** 裝備攻擊入演武攻擊嘅倍數（再乘境界倍率） */
export const SPAR_WEAPON_ATK_MUL = 3;
export { SPAR_BOSS_ATK_MUL, SPAR_BOSS_HP_MUL, SPAR_FOE_ATK_GROWTH, SPAR_FOE_HP_GROWTH, SPAR_KILL_HEAL };
/** 有回血武學先有：過關回血比例 */

/** 戰力頁用：每項數值由邊度嚟（未乘境界倍率嘅分項＋倍率） */
export interface SparHeroBreakdown {
  stats: SparHeroStats;
  tier: number;
  /** 境界倍率 */
  scale: number;
  hp: { fromHealth: number; fromMartial: number };
  atk: { base: number; fromMartial: number; fromWeapon: number };
  crit: { base: number; fromTalent: number; fromWeapon: number; fromGear: number; cap: number };
  lifesteal: { fromSkills: number; fromGear: number; cap: number; skillNames: string[] };
  /** 回血武學（有先會擊倒回血） */
  heal: { skillNames: string[]; onKill: number };
  guard: { fromArmor: number; cap: number };
  /** 武學（含裝備武學加成） */
  martial: number;
  gearAttack: number;
  gearDefense: number;
}

const CRIT_BASE = SPAR_CRIT.base;
const CRIT_CAP = SPAR_CRIT.cap;
const LIFESTEAL_CAP = 0.25;
/** 減傷上限（2026-12-24：由 0.6 改 0.75，配合新公式唔再咁易頂到） */
const GUARD_CAP = 0.75;
/** 減傷＝防禦 ÷ (防禦 ＋ 呢個數)：防禦 14 約 19%，46 約 43%，80 約 57% */
export const GUARD_DEFENSE_K = 60;

export function sparHeroBreakdown(state: LifeGameState): SparHeroBreakdown {
  const c = state.character;
  const gear = gearTotals(c);
  const talent = talentBonus(c);
  const tier = Math.max(0, Math.floor(c.cultivation?.tier ?? 0));
  // 分段境界每段當四分一境（2026-11-28 節奏檢視），段與段之間都有成長
  const scale = SPAR_TIER_SCALE ** (tier + (c.cultivation?.stage ?? 0) / 4);
  const martial = Math.max(0, c.martial + gear.martialBonus);
  const hp = { fromHealth: c.maxHealth, fromMartial: 0 };
  const passive = sumInternalPassives(equippedMartialArts(c), c.skillRanks, c.manualStars);
  const gearFx = sumGearCombatBonuses(c);
  const atk = { base: 24 + talent.attack + (passive.attack ?? 0), fromMartial: martial * 1.6, fromWeapon: gear.attack * SPAR_WEAPON_ATK_MUL };
  const weapon = weaponCombat(c);
  const crit = {
    base: CRIT_BASE,
    fromTalent: talent.critRate,
    fromWeapon: weapon.critRate,
    fromGear: gearFx.critRate,
    cap: CRIT_CAP,
  };
  // 無回血技唔會自動回血：吸血只計已學武學招式＋裝備詞條；過關回血要有回血招式
  const stealSkills: string[] = [];
  const healSkills: string[] = [];
  let fromSkills = 0;
  for (const id of equippedMartialArts(c)) {
    const mv = getSkillDef(id)?.move;
    if (!mv) continue;
    if ((mv.lifesteal ?? 0) > 0) {
      fromSkills += mv.lifesteal!;
      stealSkills.push(mv.name);
    }
    if ((mv.healSelf ?? 0) > 0 || (mv.healRatio ?? 0) > 0) healSkills.push(mv.name);
  }
  const lifesteal = {
    fromSkills,
    fromGear: sumGearCombatBonuses(c).lifesteal,
    cap: LIFESTEAL_CAP,
    skillNames: stealSkills,
  };
  const heal = { skillNames: healSkills, onKill: healSkills.length ? SPAR_KILL_HEAL : 0 };
  const def = Math.max(0, gear.defense + talent.defense);
  const guard = { fromArmor: 1 - (1 - def / (def + GUARD_DEFENSE_K)) * (100 / (100 + (passive.defense ?? 0))), cap: GUARD_CAP };
  const arts = artPassives(c);
  const stats: SparHeroStats = {
    training: { attack: gear.attack, defense: def, tier },
    school: dominantSchool(c),
    arts,
    signature: schoolSignature(c),
    maxHp: Math.max(1, Math.round(c.maxHealth + (c.flags.caps_include_internal ? 0 : passive.maxHp ?? 0))),
    atk: Math.round((atk.base + atk.fromMartial + atk.fromWeapon) * scale * (1 + (arts.attackPct ?? 0))),
    critRate: Math.min(CRIT_CAP, crit.base + crit.fromTalent + crit.fromWeapon + crit.fromGear),
    critMul: 1.85 + weapon.critDamage,
    lifesteal: Math.min(LIFESTEAL_CAP, lifesteal.fromSkills + lifesteal.fromGear + (arts.lifesteal ?? 0)),
    killHeal: heal.onKill,
    guard: Math.min(GUARD_CAP, guard.fromArmor),
    evasion: Math.min(EVASION_CAP, sumEvasionBonus(equippedMartialArts(c),c.skillRanks,c.manualStars) + gearFx.evasion),
    reflect: Math.min(.4, (passive.reflect ?? 0) + gearFx.reflect),
    gearLifesteal: gearFx.lifesteal + (arts.lifesteal ?? 0),
    weaponAtk: Math.round(atk.fromWeapon * scale),
    weaponSpread: weapon.spread,
    comboChance: Math.min(SPAR_COMBO_CAP, weapon.combo + gearFx.combo),
    gearBleedChance: gearFx.bleedChance,
    ...(rebirthCount(c) ? { rebirthFoe: rebirthFoeMult(c) } : {}),
    gearCounter: equippedDefs(c).find(d => d.special?.kind === 'dodge_counter')?.special?.power,
  };
  return { stats, tier, scale, hp, atk, crit, lifesteal, heal, guard, martial, gearAttack: gear.attack, gearDefense: gear.defense };
}

export function sparHeroStats(state: LifeGameState): SparHeroStats {
  return sparHeroBreakdown(state).stats;
}

export interface SparFoe {
  name: string;
  boss: boolean;
  maxHp: number;
  atk: number;
  /** 剪影款式：對應 src/spar/rig.ts ENEMY_POOL 嘅索引 */
  look: number;
  /** 命中幀跟同一節拍；傷害同招數另由對打結算。 */
  attackTempo: number;
  /** 圖鑑 id（data/foes/roster.ts） */
  id: string;
  /** 名號（名牌細字） */
  title: string;
  /** 小兵／精英／首領 */
  tier: FoeTier;
  /** 特性（小兵冇；精英＝首領特性弱化版） */
  trait?: FoeTraitId;
  /** 點綴色 'r,g,b' */
  accent: string;
  weakness?: SparWeakness;
  /** 流派（三派相剋） */
  school?: SchoolId;
}

/**
 * 剪影款式索引（同 ENEMY_POOL 次序一致）：
 * 0 墨影、1 黑衣刀客、2 女刺客、3 胖頭陀、4 鐵面影魁、5 雙鉤客、6 赤髮
 */
export const SPAR_LOOK = { shadow: 0, daoke: 1, nvcike: 2, toutuo: 3, tiemian: 4, gouke: 5, chifa: 6 } as const;

export interface SparTheme {
  /** 主題名（HUD 顯示） */
  name: string;
  /** 小兵按次序輪住出：[款式, 名] */
  minions: ReadonlyArray<readonly [number, string]>;
  /** 精英按次序輪住出：[款式, 名] */
  elites: ReadonlyArray<readonly [number, string]>;
  boss: readonly [number, string];
  /** 本區首領特性（精英弱化版） */
  trait: FoeTraitId;
}

/**
 * 演武場景：每 SPAR_SCENE_SPAN 關換一章，打完六個起步地區之後入新章。
 * 一個場景一個敵人主題（data/foes/roster.ts 敵人圖鑑）：小兵 → 精英 → 首領，出場有規律。
 * bg 對應 src/spar/rig.ts 嘅 SPAR_BACKGROUNDS key。
 */
export interface SparScene {
  /** 場景 key（＝背景 key） */
  bg: string;
  /** 地名（換場題字、HUD） */
  place: string;
  theme: SparTheme;
  region: FoeRegion | SparCampaignRegion;
}

/** 基本剪影款數（SPAR_LOOK）；專屬剪影排喺後面（src/spar/rig.ts ENEMY_POOL） */
export const SPAR_BASE_LOOKS = 7;

/** 敵人 → 敵池索引：有專屬 AI 剪影就用專屬，否則用基本款 */
const lookIdx = (f: FoeEntry): number => {
  const i = FOE_SPRITE_IDS.indexOf(f.id);
  return i >= 0 ? SPAR_BASE_LOOKS + i : SPAR_LOOK[f.look];
};

/** 敵人名 → 敵池索引（自動戰鬥 2D 後備用；同演武台同一套） */
export function sparLookForName(name: string): number {
  const hit = FOE_BY_NAME.get(name);
  return hit ? lookIdx(hit.entry) : SPAR_LOOK[lookForFoeName(name)];
}

export const SPAR_SCENES: readonly SparScene[] = [...FOE_REGIONS, ...SPAR_CAMPAIGN_REGIONS].map((region) => ({
  bg: region.bg,
  place: region.place,
  region,
  theme: {
    name: region.theme,
    minions: region.minions.map((f) => [lookIdx(f), f.name] as const),
    elites: region.elites.map((f) => [lookIdx(f), f.name] as const),
    boss: [lookIdx(region.boss), region.boss.name] as const,
    trait: region.trait,
  },
}));

/** 每個場景（主題）連續幾多關 */
export const SPAR_SCENE_SPAN = 10;
export const SPAR_CAMPAIGN_END = SPAR_SCENES.length * SPAR_SCENE_SPAN;

/** 精英血量、攻擊倍率（相對小兵） */
export const SPAR_ELITE_HP_MUL = 2.4;
export const SPAR_ELITE_ATK_MUL = 1.35;

/** 每區由單一前鋒開始，再加入第二款、精英同混編。尾段先用第三款援軍。 */
const SPAR_MINION_WAVES = [
  [0], [0, 0, 1], [0, 1, 0], [1, 0, 1], [0, 1, 1, 0],
  [1, 0, 0, 1], [0, 1, 0, 1, 1], [1, 0, 1, 1, 0],
  [1, 0, 2, 0, 2, 1], [0, 2, 1, 2, 1, 2],
] as const;

const SPAR_ATTACK_TEMPO: Record<FoeLook, number> = {
  daoke: 1, shadow: 1.15, nvcike: 1.28, gouke: .91, toutuo: .79, tiemian: .87, chifa: .76,
};

/** 第五關雪猿（圖到前唔開；ready 可注入方便測試） */
export function qdSnowApeScene(scene: SparScene, ready = SNOW_APE_READY): SparScene {
  if (!ready) return scene;
  const boss: FoeEntry = { ...scene.region.boss, id: SNOW_APE.id, name: SNOW_APE.name, title: SNOW_APE.title, look: SNOW_APE.look, blurb: SNOW_APE.blurb };
  // 巨拳蓄力：首領特性改蓄力重擊（同參考圖「一拳不夠」）
  const region = { ...scene.region, boss, place: SNOW_APE.place, trait: 'charge' as const };
  return { ...scene, bg: SNOW_APE.bg, place: SNOW_APE.place, region, theme: { ...scene.theme, boss: [lookIdx(boss), boss.name] } };
}

const firstChapterRaw: SparScene[] = QD_GUARDS.map(([name, look], index) => {
  const stage = index + 1;
  const scene = SPAR_SCENES[Math.floor(index / SPAR_SCENE_SPAN)]!;
  const base = scene.region.boss;
  const boss: FoeEntry = stage === 10 || stage === 20 ? base : stage === 30 ? FOE_REGIONS[3]!.boss
    : { ...base, id: stage === 40 ? 'hanqi' : 'qd_guard_' + stage, name, look,
        title: stage === 40 ? '雁門故人' : name, blurb: stage === 40 ? '替故人來試斷水刀。' : name };
  const place = stage === 40 ? '周家武館' : stage >= 31 ? '千燈渡口' : stage >= 28 ? '雨夜客棧' : scene.place;
  const theme = ['小鎮風波','山道追蹤','雨夜疑雲','故人未死'][Math.floor(index / 10)]!;
  const localNames = (entries: FoeEntry[], names:string[]) => entries.map((f,i) =>
    names[i] ? {...f,name:names[i]!} : f);
  const minions = stage >= 31 ? localNames(scene.region.minions, ['北地探子','渡口伏兵','隨行刀手']) : scene.region.minions;
  const elites = stage >= 31 ? localNames(scene.region.elites, ['追刀校尉','雙刃親兵']) : scene.region.elites;
  const region = {...scene.region, place, theme, boss, minions, elites};
  return { ...scene, place, region, theme:{ ...scene.theme, name:theme, boss:[lookIdx(boss),boss.name],
    minions:minions.map(f=>[lookIdx(f),f.name] as const), elites:elites.map(f=>[lookIdx(f),f.name] as const) } };
});

const firstChapter: SparScene[] = firstChapterRaw.map((scene, i) => (i + 1 === SNOW_APE_STAGE ? qdSnowApeScene(scene) : scene));

export function sparSceneFor(stage: number): SparScene {
  const s = Math.max(1, Math.floor(stage));
  const chapter = Math.floor((s - 1) / SPAR_SCENE_SPAN);
  // 完成主線仍可於照世峰繼續演武，舊存檔關數照讀。
  return firstChapter[s - 1] ?? SPAR_SCENES[Math.min(chapter, SPAR_SCENES.length - 1)]!;
}

export function sparThemeFor(stage: number): SparTheme {
  return sparSceneFor(stage).theme;
}

export function sparMinionCount(stage: number): number {
  return Math.min(6, 3 + Math.floor((Math.max(1, stage) - 1) / 5));
}

/** 每關精英數：場景第 1–2 關冇、第 3–6 關一個、第 7 關起兩個 */
export function sparEliteCount(stage: number): number {
  const p = (Math.max(1, Math.floor(stage)) - 1) % SPAR_SCENE_SPAN;
  return p < 2 ? 0 : p < 6 ? 1 : 2;
}

/** 由圖鑑條目建敵人（世界首領亦用） */
export function foeOf(f: FoeEntry, trait: FoeTraitId, maxHp: number, atk: number): SparFoe {
  return {
    name: f.name,
    boss: f.tier === 'boss',
    maxHp,
    atk,
    look: lookIdx(f),
    attackTempo: SPAR_ATTACK_TEMPO[f.look],
    id: f.id,
    title: f.title,
    tier: f.tier,
    trait: f.tier === 'minion' ? undefined : trait,
    accent: f.accent,
    school: foeSchool(f.look, f.tier === 'minion' ? undefined : trait),
  };
}

/**
 * 關數、氣血成長步數、攻擊成長步數，分段之間連續插值。
 * 2026-12-27 重新校準（玩家反映首領次次直過）：舊曲線第 40 關後幾乎唔變強，一般玩家約第 10 日就打穿 260 關。
 * 目標：一般玩家（每日 60 分鐘）約 60 日打到最後一章，同修為節奏一致；校準見 production/balance/spar-ea0151.md。
 */
const SPAR_GROWTH_ANCHORS = [
  // 第 40 關後隨高品裝備加強（EA0.179.0，production/balance/gear-gap-ea0179.md）
  [1, 0, 0], [SPAR_FOE_HP_LATE_START, 9, 9], [30, 22.6, 24], [40, 32.4, 31], [60, 43.6, 51.5], [80, 49, 71], [100, 51.9, 80], [140, 54.1, 87], [180, 56.3, 96], [220, 57.9, 103], [SPAR_CAMPAIGN_END, 60.6, 113],
] as const;

function sparGrowth(stage: number): { hp: number; attack: number } {
  const next = SPAR_GROWTH_ANCHORS.findIndex(([end]) => end >= stage);
  if (next === 0) return { hp: 0, attack: 0 };
  const i = next < 0 ? SPAR_GROWTH_ANCHORS.length - 1 : next;
  const [start, fromHp, fromAttack] = SPAR_GROWTH_ANCHORS[i - 1]!;
  const [end, toHp, toAttack] = SPAR_GROWTH_ANCHORS[i]!;
  // 主線以外延用最後一段斜率，限制異常關數嘅數值範圍。
  const p = Math.min(5, (stage - start) / (end - start));
  return { hp: fromHp + (toHp - fromHp) * p, attack: fromAttack + (toAttack - fromAttack) * p };
}

/** 依主線分段成長，保留首十關起步難度。 */
export function sparFoeHpFactor(stage: number): number {
  return SPAR_FOE_HP_GROWTH ** sparGrowth(Math.max(1, Math.floor(stage))).hp;
}

/** 第 stage 關嘅敵人隊列：小兵 → 精英 → 首領（最後一個）；數值 deterministic */
export function sparStageFoes(stage: number, legacyTrialWon = false): SparFoe[] {
  const s = Math.max(1, Math.floor(stage));
  // 血量跟主角攻擊、攻擊跟主角氣血，兩條曲線分開（data/redesign/testParams.ts）
  const minionHp = Math.round(140 * sparFoeHpFactor(s) * (SPAR_OPENING_HP_FACTORS[s - 1] ?? 1));
  const pressure = 1 + Math.min(SPAR_FOE_ATK_PRESSURE.cap,
    Math.max(0, s - SPAR_OPENING_ATK_FACTORS.length) * SPAR_FOE_ATK_PRESSURE.perStage);
  const minionAtk = Math.round(16 * SPAR_FOE_ATK_GROWTH ** sparGrowth(s).attack * (SPAR_OPENING_ATK_FACTORS[s - 1] ?? 1) * pressure);
  const region = sparSceneFor(s).region;
  const phase = (s - 1) % SPAR_SCENE_SPAN;
  const campaign = 'warden' in region ? region : undefined;
  const formation = SPAR_MINION_WAVES[phase]!;
  const foes: SparFoe[] = [];
  const n = sparMinionCount(s);
  for (let i = 0; i < n; i++) {
    const reinforcement = campaign && phase === 4 && i === n - 1;
    const slot = reinforcement ? 2 : formation[i % formation.length]!;
    foes.push(foeOf(region.minions[slot % region.minions.length]!, region.trait, minionHp, minionAtk));
  }
  const ne = sparEliteCount(s);
  const eliteLead = ne > 1 ? phase % 2 : Number(phase >= 4);
  for (let i = 0; i < ne; i++) {
    const slot = (i + eliteLead) % region.elites.length;
    foes.push(
      foeOf(
        region.elites[slot]!,
        campaign && slot === 1 ? campaign.rivalTrait : region.trait,
        Math.round(minionHp * SPAR_ELITE_HP_MUL),
        Math.round(minionAtk * SPAR_ELITE_ATK_MUL),
      ),
    );
  }
  const chapterEnd = phase === SPAR_SCENE_SPAN - 1;
  const boss = s === 40 && legacyTrialWon
    ? { ...region.boss, id:'qd_rearguard', name:'雁門斷後使', title:'雁門斷後使', blurb:'守在渡口的最後一人。' }
    : campaign && !chapterEnd ? campaign.warden : region.boss;
  const bossTrait = campaign && phase === 4 ? campaign.rivalTrait : region.trait;
  const milestone = s % 50 === 0 || s === SPAR_CAMPAIGN_END;
  const reinforced = chapterEnd && s > 10;
  const gateHp = reinforced ? (milestone ? SPAR_GATE.milestoneHp : SPAR_GATE.hp) : 1;
  const gateAttack = reinforced ? (milestone ? SPAR_GATE.milestoneAtk : SPAR_GATE.atk) : 1;
  const gate = sparGatePower(s);
  const guardian = foeOf(
    boss,
    bossTrait,
    Math.round(minionHp * SPAR_BOSS_HP_MUL * gateHp * sparGateFactor(s) * gate.hp),
    Math.round(minionAtk * SPAR_BOSS_ATK_MUL * gateAttack * gate.atk),
  );
  const weakness = s === 40 && legacyTrialWon ? {kind:'multiHit' as const, clue:'他擋得住頭一下，收臂卻總慢半拍。'} : SPAR_BOSS_WEAKNESSES[s];
  foes.push(weakness ? { ...guardian, weakness } : guardian);
  return foes;
}

/** 武學特色觸發：先聲、乘勝、見血、反擊、追擊、引爆 */
export type ArtProc = 'opener' | 'execute' | 'bleedBonus' | 'counter' | 'chase' | 'detonate';

export interface SparHeroHit {
  dmg: number;
  crit: boolean;
  heal: number;
  killed: boolean;
  /** 打低嘅係首領（＝過關） */
  bossKilled: boolean;
  foeCue?: CombatFoeCue;
  /** 敵人特性觸發（鐵布衫卸力、金剛反震） */
  fx: TraitFx[];
  /** 反震：主角扣幾多血 */
  reflect: number;
  /** 輕兵器連擊：今招多出咗半招 */
  combo?: boolean;
  /** 三派相剋：剋中／被剋 */
  school?: SchoolEdge;
  /** 今招觸發嘅武學特色（畫面彈字用） */
  procs?: ArtProc[];
  /** 合勢打出（傷害已扣，唔計入 dmg） */
  signature?: { school: SchoolId; dmg: number; heal: number };
}

export interface SparFoeHit {
  foeKilled?: boolean;
  /** 閃過之後反擊幾多 */
  counter?: number;
  foeCue?: CombatFoeCue;
  dmg: number;
  heroDown: boolean;
  /** 敵人特性觸發（蓄力、狂怒、噬血、連擊） */
  fx: TraitFx[];
  /** 噬血：敵人回幾多血 */
  foeHeal: number;
  bleed?: number;
}

export interface SparDuelSnapshot {
  stage: number;
  /** 本關主題名 */
  theme: string;
  /** 本關場景（背景 key＋地名） */
  sceneBg: string;
  place: string;
  heroHp: number;
  heroMaxHp: number;
  foe: SparFoe | null;
  foeHp: number;
  /** 首領之前仲剩幾多個小兵／精英（唔計當前） */
  minionsLeft: number;
  /** 當前敵人：下一擊係蓄力重擊（預告） */
  foeCharging: boolean;
  /** 當前敵人：狂怒中 */
  foeEnraged: boolean;
  /** 合勢儲勢進度；未夠四門＝null */
  signature: { def: SignatureDef; cur: number; need: number } | null;
}

export type SparRand = () => number;

/** 演武專用 seeded RNG：同一角色（seed）同一關開打，暴擊、浮動、特性結果一樣；唔掂人生事件 RNG */
export function sparRand(seed: number, stage: number): SparRand {
  const rng = createRng(((seed >>> 0) ^ Math.imul(Math.max(1, Math.floor(stage)), 0x9e3779b1)) >>> 0);
  return () => rng.nextFloat();
}

function statusFighter(): CombatFighterState {
  return {name:'',hp:1,maxHp:1,qi:0,maxQi:0,attack:0,defense:0,hitBonus:0,evasion:0,qiRegen:0,blind:0,isPlayer:false,stun:0,bleedDamage:0,bleedTurns:0,defenseMod:0,reflect:0,chargeBonus:0};
}

/** 一場演武嘅狀態機；engine 每次劍鋒到肉叫 heroStrike()、敵人出手叫 foeStrike() */
export class SparDuel {
  readonly rounds = new SparRounds();
  stage: number;
  hero: SparHeroStats;
  heroHp: number;
  private queue: SparFoe[];
  private idx = 0;

  /** 手動開戰：跟返之前嘅血量，唔補滿（2026-12-20 玩家要求改返）。 */
  startBossChallenge(foe: SparFoe): boolean {
    if (!foe.boss || this.foe !== foe || this.foeHp <= 0) return false;
    return true;
  }
  foeHp: number;
  private traits: FoeTraitState;
  private counterReady = false;
  private heroEffects = statusFighter();
  private foeEffects = statusFighter();
  private heroStatusRound = 0;
  /** 護體、必閃、反擊、翻身：每關重置 */
  /** 合勢：儲咗幾多、上次打出之後嘅傷害；換關歸零 */
  private sig = { gauge: 0, pool: 0 };
  get signature(): { def: SignatureDef; cur: number; need: number } | null {
    const s = this.hero.signature;
    return s ? { def: s.def, cur: Math.min(s.def.need, this.sig.gauge), need: s.def.need } : null;
  }
  private art = { ward: 0, phantom: 0, counter: 0, rallied: false };
  private resetArt() { this.sig = { gauge: 0, pool: 0 }; this.art = { ward: this.hero.maxHp * (this.hero.arts?.startWard ?? 0), phantom: this.hero.arts?.phantom ?? 0, counter: 0, rallied: false }; }
  private fxRng = createRng(0);
  readonly usedArtIds = new Set<string>();

  /** foes：自訂敵人隊列（世界首領用）；冇就按關數出 */
  private readonly campaign: boolean;
  constructor(hero: SparHeroStats, stage = 1, private rand: SparRand = sparRand(0, stage), foes?: SparFoe[], private legacyTrialWon = false) {
    this.campaign = !foes?.length;
    this.hero = hero;
    this.resetArt();
    this.fxRng.chance = p => this.rand() < p;
    this.fxRng.nextFloat = () => this.rand();
    this.stage = Math.max(1, Math.floor(stage));
    this.heroHp = hero.maxHp;
    this.queue = foes?.length ? foes : this.stageFoes();
    this.foeHp = this.queue[0]!.maxHp;
    this.traits = this.traitsFor(this.queue[0]);
  }

  /** 今關敵人；轉世之後逐世加強 */
  private stageFoes(): SparFoe[] {
    const foes = sparStageFoes(this.stage, this.legacyTrialWon), k = this.hero.rebirthFoe;
    return !k ? foes : foes.map(f => ({ ...f, maxHp: Math.round(f.maxHp * k.hp), atk: Math.round(f.atk * k.atk) }));
  }

  private traitsFor(foe: SparFoe | undefined): FoeTraitState {
    this.counterReady = false;
    return newTraitState(foe?.trait, foe?.tier ?? 'minion');
  }

  get foe(): SparFoe | null {
    return this.queue[this.idx] ?? null;
  }

  /** 受控跳過整次行動；動畫及加速不可逐卷消耗控制。 */
  skipStunnedHero(): boolean {
    if (!consumeStun(this.heroEffects)) return false;
    this.rounds.skipHeroAction(); return true;
  }
  /** 敵人保護留至真正完成正常行動。 */
  skipStunnedFoe(): boolean {
    if(this.foeEffects.stun<=0)return false;
    this.tickFoeStatus();
    return consumeStun(this.foeEffects);
  }

  private tickFoeStatus(): number {
    const foe = this.foe;
    if (!foe) return 0;
    const previousHp = this.foeHp;
    const weakness = foe.weakness;
    const bleeding = this.foeEffects.bleedTurns > 0 && this.foeEffects.bleedDamage > 0;
    const bonus = bleeding && weakness?.kind === 'bleed'
      && sparWeaknessIsOpen(weakness, previousHp / foe.maxHp, this.foeCharging)
      ? Math.round(Math.min(foe.maxHp * .035, this.hero.atk * .85) * (this.campaign && this.stage >= 41 ? 1.2 : 1))
      : 0;
    this.foeEffects.hp = Math.max(0, previousHp - bonus);
    this.foeEffects.maxHp = foe.maxHp;
    tickStatus(this.foeEffects);
    this.foeHp = this.foeEffects.hp;
    return previousHp - this.foeHp;
  }

  /** 當前敵人下一擊係咪蓄力重擊 */
  get foeCharging(): boolean {
    return traitNextIsCharged(this.traits);
  }

  /** 當前敵人係咪狂怒中 */
  get foeEnraged(): boolean {
    const foe = this.foe;
    return !!foe && traitEnraged(this.traits, this.foeHp / Math.max(1, foe.maxHp));
  }

  /** 角色實力變咗（升境、換兵器）：按比例保留現有血量 */
  setHero(hero: SparHeroStats, health?: number) {
    const ratio = this.hero.maxHp > 0 ? this.heroHp / this.hero.maxHp : 1;
    this.hero = hero;
    this.heroHp = Math.min(hero.maxHp, Math.max(1, Math.round(health ?? hero.maxHp * ratio)));
  }

  snapshot(): SparDuelSnapshot {
    const foe = this.foe;
    const bossIdx = this.queue.length - 1;
    return {
      signature: this.signature,
      stage: this.stage,
      theme: sparThemeFor(this.stage).name,
      sceneBg: sparSceneFor(this.stage).bg,
      place: sparSceneFor(this.stage).place,
      heroHp: this.heroHp,
      heroMaxHp: this.hero.maxHp,
      foe,
      foeHp: this.foeHp,
      minionsLeft: Math.max(0, bossIdx - this.idx - (foe && !foe.boss ? 1 : 0)),
      foeCharging: this.foeCharging,
      foeEnraged: this.foeEnraged,
    };
  }

  /** 主角一招：實際招式威力、±10%浮動、暴擊與吸血；命中一次結算一次。 */
  heroStrike(power = 1, move?: CombatMoveDef, artId?: string): SparHeroHit {
    const foe = this.foe;
    if (!foe || this.foeHp <= 0) return { dmg:0,crit:false,heal:0,killed:false,bossKilled:false,fx:[],reflect:0 };
    const before = move ? foeCueState(this.foeEffects) : undefined;
    if (artId) this.usedArtIds.add(artId);
    if (this.heroStatusRound !== this.rounds.round) {
      this.heroEffects.hp=this.heroHp;this.heroEffects.maxHp=this.hero.maxHp;
      tickStatus(this.heroEffects); this.heroHp=Math.max(1,this.heroEffects.hp);this.heroStatusRound=this.rounds.round;
      // 自癒：每回合回復氣血上限比例
      if(this.hero.arts?.hpRegen)this.heroHp=Math.min(this.hero.maxHp,this.heroHp+Math.round(this.hero.maxHp*this.hero.arts.hpRegen));
    }
    const weakness = foe.weakness;
    let total=0,heal=0,reflect=0,crit=false;const fx:TraitFx[]=[];
    let combo=false,chased=false;
    const procs:ArtProc[]=[];
    if(move?.openerPower||this.hero.arts?.opener)if(this.foeHp>=foe.maxHp*OPENER_HP_RATIO)procs.push('opener');
    if(move?.executePower&&this.foeHp/foe.maxHp<=EXECUTE_HP_RATIO)procs.push('execute');
    if(move?.bleedBonus&&this.foeEffects.bleedTurns>0)procs.push('bleedBonus');
    if(this.art.counter>0)procs.push('counter');
    const edge=schoolEdge(move?.school,foe.school),schoolMult=schoolDamageMult(move?.school,foe.school)*(1-(this.heroEffects.weakened??0));
    this.heroEffects.weakened=0;
    const hits=Math.max(1,move?.multiHit??1);
    for(let hit=0;hit<hits+(chased?1:0)+(combo?1:0)&&this.foeHp>0;hit++) {
      const extra=hit>=hits+(chased?1:0);
      const special=artStrikeMult(move??{},this.hero.arts,{selfHp:this.heroHp/Math.max(1,this.hero.maxHp),foeHp:this.foeHp/Math.max(1,foe.maxHp),
        bleeding:this.foeEffects.bleedTurns>0,warded:this.art.ward>0,hitIndex:Math.min(hit,hits-1),sunder:this.foeEffects.sunder})*schoolMult*(1+this.art.counter);
      this.art.counter=0;
      const critical=this.rand()<Math.max(this.hero.critRate,Math.min(ART_CRIT_CAP,this.hero.critRate+(move?.critBonus??0)+(this.hero.arts?.critBonus??0)));crit ||= critical;
      const roll=this.rand(),spread=.9+roll*.2;
      // 兵器部分按種類浮動（同一擲，唔多耗隨機數）
      const w=this.hero.weaponSpread??0,weaponAtk=Math.min(this.hero.atk,this.hero.weaponAtk??0);
      const atkHit=w>0?this.hero.atk-weaponAtk+weaponAtk*(1-w+2*w*roll):this.hero.atk;
      const hitPower=extra?COMBO_POWER:1;
      const defense=move ? Math.max(0,SPAR_FOE_DEFENSE[foe.tier]+this.foeEffects.defenseMod)*(1-(move.pierce??0)) : 0;
      const exposed = weakness && sparWeaknessIsOpen(weakness, this.foeHp / foe.maxHp, this.foeCharging);
      const match = move && exposed ? sparWeaknessDamageMult(weakness, move, artId) : 1;
      const opening = this.counterReady ? 1.35 : match;
      const training = this.campaign ? sparStrikeFactor(this.stage, this.hero.training, this.usedArtIds.size,
        match > 1, !!exposed && this.foeEffects.defenseMod < 0) : 1;
      this.counterReady = false;
      const raw=Math.max(1,Math.round(atkHit*Math.max(0,power)*hitPower*spread*(critical?this.hero.critMul:1)*100/(100+defense)*opening*special*training));
      const t=traitOnFoeHit(this.traits,raw);
      // 反震以敵人自身攻擊為上限（2026-11-28 平衡檢視 B1）：主角攻擊跟境界放大、氣血冇，
      // 照受擊傷害反彈會令第 41 關起嘅反震首領變成打唔過嘅死局。
      if(t.reflect>0){const cap=Math.max(1,Math.round(foe.atk*t.reflect/Math.max(1,raw)));if(t.reflect>cap){t.reflect=cap;for(const f of t.fx)if(f.kind==='thorns')f.value=cap;}}
      fx.push(...t.fx);
      const damage=Math.min(this.foeHp,t.dmg);total+=damage;this.foeHp=Math.max(0,this.foeHp-damage);
      const rate=move ? Math.min(.25,(move.lifesteal??0)+(this.hero.gearLifesteal??0)) : this.hero.lifesteal;
      // 吸血按自己攻擊換算（唔再按對住敵人血量放大嘅傷害實數回血）
      const gained=Math.min(this.hero.maxHp-this.heroHp,lifestealHeal(this.hero.maxHp,rate,damage,this.hero.atk));heal+=gained;this.heroHp+=gained;
      const back=Math.min(t.reflect,Math.max(0,this.heroHp-1));reflect+=back;this.heroHp-=back;
      this.foeEffects.hp=this.foeHp;this.foeEffects.maxHp=foe.maxHp;this.foeEffects.controlResistance=foe.boss?BOSS_CONTROL_RESISTANCE:0;
      if(move?.stunChance&&!extra)applyControl(this.foeEffects,move.stunChance,this.fxRng);
      // 追擊：武學特色，收招後再追一擊
      if(hit===hits-1&&!chased&&move?.chase&&this.foeHp>0&&this.rand()<move.chase){chased=true;procs.push('chase');}
      // 連擊：最後一下打完先擲，輕兵器多出半招
      if(hit===hits-1&&!combo&&(this.hero.comboChance??0)>0&&this.foeHp>0&&this.rand()<this.hero.comboChance!)combo=true;
    }
    if(move) {
      this.heroEffects.hp=this.heroHp;this.heroEffects.maxHp=this.hero.maxHp;this.heroEffects.attack=this.hero.atk;this.heroEffects.ward=this.art.ward;
      this.foeEffects.hp=this.foeHp;this.foeEffects.maxHp=foe.maxHp;
      this.heroEffects.gearBleedChance = weakness?.kind === 'bleed' ? this.hero.gearBleedChance : undefined;
      const before=this.heroEffects.hp;
      const scale=move.power>0?power/move.power:1;
      applyOnHitEffects(this.heroEffects,this.foeEffects,move,this.fxRng,total>0,scale,false);
      this.art.ward=this.heroEffects.ward??0;
      // 引爆餘血
      if(this.foeEffects.hp<this.foeHp){procs.push('detonate');total+=this.foeHp-this.foeEffects.hp;this.foeHp=Math.max(0,this.foeEffects.hp);}
      heal+=Math.max(0,this.heroEffects.hp-before);this.heroHp=Math.max(1,Math.min(this.hero.maxHp,this.heroEffects.hp));
    }
    const signature=this.releaseSignature(total);
    if(this.rounds.phase==='foe')this.heroEffects.stunProtected=false;
    const killed=this.foeHp<=0;
    const foeCue = !killed && total > 0 ? appliedFoeCue(before, this.foeEffects) : undefined;
    return {dmg:total,crit,heal,killed,bossKilled:killed&&foe.boss,fx,reflect,...(combo?{combo}:{}),...(edge?{school:edge}:{}),...(procs.length?{procs}:{}),...(signature?{signature}:{}),...(foeCue ? { foeCue } : {})};
  }

  /** 每回合收招儲勢；滿咗即場打出。唔擲骰，勝負隨機次序不變。 */
  private releaseSignature(dealt: number): SparHeroHit['signature'] {
    const s = this.hero.signature;
    if (!s) return undefined;
    this.sig.pool += dealt;
    if (this.rounds.phase !== 'foe') return undefined;
    if (s.school !== 'jingang') this.sig.gauge += 1;
    if (s.school === 'xueren' && this.foeEffects.bleedTurns > 0) this.sig.gauge += 1;
    if (this.sig.gauge < s.def.need || this.foeHp <= 0) return undefined;
    const dmg = Math.min(this.foeHp, Math.max(1, Math.round(this.sig.pool * s.share)));
    this.foeHp -= dmg;
    this.foeEffects.hp = this.foeHp;
    const heal = Math.min(this.hero.maxHp - this.heroHp, Math.round(this.hero.maxHp * s.heal));
    this.heroHp += heal;
    if (s.ward) this.art.ward = gainWard(this.art.ward, this.hero.maxHp, s.ward);
    this.sig = { gauge: 0, pool: 0 };
    return { school: s.school, dmg, heal };
  }

  /** 敵人一擊：主角減傷後扣血；蓄力／狂怒加倍、噬血回血、分影多打一擊 */
  foeStrike(): SparFoeHit {
    const foe = this.foe;
    if (!foe || this.foeHp <= 0 || this.heroHp <= 0) return { dmg: 0, heroDown: false, fx: [], foeHeal: 0 };
    const bleed = this.tickFoeStatus();
    const status = bleed > 0 ? { foeCue: 'bleed' as const, bleed } : { bleed };
    if(this.foeHp<=0)return {dmg:0,heroDown:false,fx:[],foeHeal:0,foeKilled:true,...status};
    if(consumeStun(this.foeEffects))return {dmg:0,heroDown:false,fx:[],foeHeal:0,...status};
    this.foeEffects.stunProtected=false;
    this.counterReady = foe.weakness?.kind === 'weapon' && !!foe.weakness.counter;
    const evade=(this.hero.evasion??0)+this.foeEffects.blind;
    this.foeEffects.blind*=.35;
    const phantom=this.art.phantom>0;if(phantom)this.art.phantom-=1;
    if(phantom||(evade>0 && this.rand()<Math.min(.85,evade))){this.art.counter=Math.max(this.art.counter,this.hero.arts?.counter??0);
      if(this.hero.signature?.school==='qingling')this.sig.gauge+=1;
      const back=this.hero.gearCounter?Math.max(1,Math.round(this.hero.atk*this.hero.gearCounter*100/(100+Math.max(0,SPAR_FOE_DEFENSE[foe.tier]+this.foeEffects.defenseMod)))):0;
      this.foeHp=Math.max(0,this.foeHp-back);
      return {dmg:0,heroDown:false,fx:[],foeHeal:0,...status,...(back?{counter:back,foeKilled:this.foeHp<=0}:{})};}
    const atk = traitAttackMult(this.traits, this.foeHp / Math.max(1, foe.maxHp));
    const spread = 0.85 + this.rand() * 0.3;
    let dmg = Math.max(1, Math.round(foe.atk * atk.mult * spread * (1 - this.hero.guard) * schoolDamageMult(foe.school, this.hero.school) * (1 - (this.foeEffects.weakened ?? 0))));
    this.foeEffects.weakened = 0;
    const fx = [...atk.fx];
    const after = traitOnFoeDealt(this.traits, dmg, this.rand);
    fx.push(...after.fx);
    if (after.followUp > 0) {
      const extra = Math.max(1, Math.round(foe.atk * after.followUp * (1 - this.hero.guard)));
      dmg += extra;
      fx.push({ kind: 'combo', value: extra });
    }
    if (this.hero.signature?.school === 'jingang') this.sig.gauge += 1;
    // 護體先擋，餘下先扣氣血
    const absorbed = Math.round(Math.min(this.art.ward, dmg));
    this.art.ward = Math.max(0, this.art.ward - absorbed);
    const heroDown = this.heroHp - (dmg - absorbed) <= 0;
    this.heroHp = Math.max(1, this.heroHp - (dmg - absorbed));
    if (!heroDown && !this.art.rallied && this.hero.arts?.rally && this.heroHp / this.hero.maxHp <= RALLY_HP_RATIO) {
      this.art.rallied = true;
      this.heroHp = Math.min(this.hero.maxHp, this.heroHp + Math.round(this.hero.maxHp * this.hero.arts.rally));
    }
    const reflected=Math.round(Math.max(dmg,this.hero.atk*SPAR_REFLECT_ATK)*(this.hero.reflect??0));
    this.foeHp=Math.max(0,this.foeHp-reflected);
    const foeHeal = Math.min(after.heal, foe.maxHp - this.foeHp);
    this.foeHp += foeHeal;
    return { dmg, heroDown, fx, foeHeal, foeKilled:this.foeHp<=0, ...status };
  }

  /** 今關已打咗幾多秒（現實時間，由演武畫面餵入；過關或敗退歸零） */
  stageElapsed = 0;

  /**
   * 推進今關計時；超過 SPAR_STAGE_TIME_LIMIT_SEC 回傳 true＝超時當輸（2026-11-28 節奏檢視 P4，
   * 免後段一關打幾個鐘）。畫面收到 true 就播敗退，之後照舊 retreat() 同關重來。
   */
  addStageTime(sec: number): boolean {
    if (!(sec > 0)) return false;
    this.stageElapsed += sec;
    return this.stageElapsed > SPAR_STAGE_TIME_LIMIT_SEC;
  }

  /** 當前敵人倒下後：換下一個；首領倒下就入下一關（回少少血） */
  advance(): { stageCleared: boolean } {
    if (this.foeHp > 0) return { stageCleared: false };
    this.rounds.nextOpponent();
    this.foeEffects=statusFighter();this.heroStatusRound=0;this.usedArtIds.clear();
    const wasBoss = this.foe?.boss ?? false;
    if (wasBoss) {
      // 入新一關一律滿血（玩家 2026-10-14）
      this.stage += 1;
      this.stageElapsed = 0;
      this.queue = this.stageFoes();
      this.idx = 0;
      this.heroHp = this.hero.maxHp;
      this.resetArt();
    } else {
      this.idx += 1;
      this.heroHp = Math.min(this.hero.maxHp, this.heroHp + Math.round(this.hero.maxHp * this.hero.killHeal));
    }
    this.foeHp = this.foe?.maxHp ?? 0;
    this.traits = this.traitsFor(this.foe ?? undefined);
    return { stageCleared: wasBoss };
  }

  /**
   * 當前敵人已經 0 血但未換人（例如倒地動畫未播完演武台就重新載入）→ 即刻結算換人。
   * 回傳 null＝敵人仲生，唔使處理。
   */
  ensureLiveFoe(): { stageCleared: boolean; clearedStage: number } | null {
    if (this.foeHp > 0 || !this.foe) return null;
    const clearedStage = this.stage;
    const { stageCleared } = this.advance();
    return { stageCleared, clearedStage };
  }

  /** 今關進度（第幾個敵人、敵人剩血），存檔用：離開遊戲再返嚟接住打，唔重置血量（2026-12-20 玩家要求）。 */
  progress(): SparProgress {
    return { stage: this.stage, idx: this.idx, foeHp: this.foeHp };
  }

  /** 還原同一關嘅進度；關數唔同或者資料唔合理就唔郁。 */
  restoreProgress(p: SparProgress | null): boolean {
    if (!p || p.stage !== this.stage) return false;
    const idx = Math.floor(p.idx);
    if (!Number.isFinite(idx) || idx < 0 || idx >= this.queue.length) return false;
    const foe = this.queue[idx]!;
    const foeHp = Math.round(p.foeHp);
    if (!Number.isFinite(foeHp) || foeHp <= 0) return false;
    this.idx = idx;
    // 關卡首領唔接住上次殘血，免得中途離開當分期打
    this.foeHp = foe.boss && isSparGate(this.stage) ? foe.maxHp : Math.min(foe.maxHp, foeHp);
    this.traits = this.traitsFor(foe);
    return true;
  }

  /** 演武敗退：同一關由第一個敵人重新開始，回滿血，唔派過關獎勵。 */
  retreat() {
    this.stageElapsed = 0;
    this.rounds.reset();
    this.foeEffects=statusFighter();this.heroEffects=statusFighter();this.heroStatusRound=0;this.usedArtIds.clear();
    this.queue = this.stageFoes();
    this.idx = 0;
    this.foeHp = this.queue[0]!.maxHp;
    this.heroHp = this.hero.maxHp;
    this.resetArt();
    this.traits = this.traitsFor(this.queue[0]);
  }
}

/** 過關獎勵（首領倒下）：銀兩＋修為，隨關數緩升 */
export function sparStageReward(stage: number): { silver: number; xp: number } {
  const s = Math.max(1, Math.floor(stage));
  return { silver: 2 + Math.floor(s / 3), xp: 10 + s * 4 };
}

/** 過關實際修為：固定 10＋4×關數，再加掛機速率 × sparStageClear 秒（審計 B2）；介面預告同入帳共用 */
/** 連轉世加成嘅過關獎勵；介面同結算共用 */
export function sparStageRewardFor(state: LifeGameState, stage: number): { silver: number; xp: number } {
  const r = sparStageReward(stage), k = rebirthRewardMult(state.character);
  return { silver: Math.round(r.silver * k), xp: Math.round(r.xp * k) };
}
export function sparStageClearXp(state: LifeGameState, stage: number): number {
  return sparStageRewardFor(state, stage).xp + activeCultivationGain(state, TEST_ACTIVE_CULTIVATION_SECONDS.sparStageClear);
}

/** 存檔用：演武台去到第幾關 */
/** 演武今關進度 */
export interface SparProgress { stage: number; idx: number; foeHp: number }

/** 讀存檔入面嘅今關進度（同 spar_stage 同一關先算） */
export function sparSavedProgress(state: LifeGameState): SparProgress | null {
  const f = state.character.flags;
  const stage = Number(f.spar_progress_stage), idx = Number(f.spar_progress_idx), foeHp = Number(f.spar_progress_foe_hp);
  if (![stage, idx, foeHp].every(Number.isFinite) || stage !== sparSavedStage(state)) return null;
  return { stage, idx, foeHp };
}

export function sparSavedStage(state: LifeGameState): number {
  const v = Number(state.character.flags.spar_stage ?? 1);
  return Number.isFinite(v) && v >= 1 ? Math.floor(v) : 1;
}

/**
 * 演武數字簡寫：過千用 k、過百萬用 m（例：950、1.2k、12.4k、123k、1.5m）。
 * 血條同彈出傷害數字共用，避免長數字遮住畫面。
 */
export function formatSparNumber(n: number): string {
  const v = Math.max(0, Math.round(n));
  const short = (x: number, unit: string) => {
    const d = x < 10 ? 1 : 0;
    return `${x.toFixed(d).replace(/\.0$/, '')}${unit}`;
  };
  if (v >= 1e9) return short(v / 1e9, 'b');
  if (v >= 1e6) return short(v / 1e6, 'm');
  if (v >= 1e3) return short(v / 1e3, 'k');
  return String(v);
}
