/**
 * 世界首領（2026-11-28；數值見 data/redesign/worldBossParams.ts）。
 *
 * - 每週（香港時間週一凌晨四時換週）同一隻首領，全體玩家相同；強度按玩家境界縮放。
 * - 每日挑戰三次。每次用演武核心（SparDuel＋SparRounds）打九十秒，計傷害。
 * - 每週按最高一次傷害（佔首領氣血比例）分五段，下週一次過派高品鍛造台（唔計每日跌落上限）。
 * - 全服共鬥由伺服器用同一函數計傷害（core/online/worldBoss.ts），結果亦記入本週最高。
 * 亂數由種子衍生；同一存檔、同一週、同一次數結果一致。
 */
import { sparGatePower } from './sparGate';
import { newCourt } from './trainingCourt';
import type { CombatReplay, LifeGameState } from '@interfaces/lifeEngine';
import { FOE_REGIONS, type FoeEntry } from '@data/foes/roster';
import { worldBossSkinForId, type WorldBossSkin } from '@data/foes/worldBossSkins';
import type { FoeTraitId } from '@data/foes/traits';
import type { GearRarity } from '@data/equipment/catalog';
import {
  WORLD_BOSS_ATK_MUL,
  WORLD_BOSS_DAILY_TRIES,
  WORLD_BOSS_FIGHT_SEC,
  WORLD_BOSS_FOE_MOVE_SEC,
  WORLD_BOSS_HERO_MOVE_SEC,
  WORLD_BOSS_HP_MUL,
  WORLD_BOSS_LATE,
  WORLD_BOSS_REPLAY_MOVES,
  WORLD_BOSS_SHARED_BONUS,
  WORLD_BOSS_STAGE_BASE,
  WORLD_BOSS_STAGE_PER_TIER,
  WORLD_BOSS_TIERS,
} from '@data/redesign/worldBossParams';
import { FORGE_RARITY_NAME } from '@data/redesign/forgeParams';
import { SparDuel, foeOf, sparHeroStats, sparRand, sparStageFoes, type SparFoe } from './sparDuel';
import { economyDay } from './accountEconomy';

const DAY_MS = 86400_000;
/** 1970-01-05 係週一；香港凌晨四時換日同 economyDay 一致 */
const MONDAY_EPOCH_DAY = 4;

export interface WorldBossWeek {
  /** 自 1970 年第一個週一起計嘅週數 */
  index: number;
  /** 本週開始（香港週一凌晨四時）UTC 毫秒 */
  startMs: number;
  endMs: number;
}

/** 而家屬於邊一週 */
export function worldBossWeek(now = Date.now()): WorldBossWeek {
  const day = Math.floor(Date.parse(`${economyDay(now)}T00:00:00Z`) / DAY_MS);
  const index = Math.floor((day - MONDAY_EPOCH_DAY) / 7);
  const startDay = index * 7 + MONDAY_EPOCH_DAY;
  // economyDay 以 UTC+4 小時換日 → 香港凌晨四時＝UTC 前一日 20:00
  const startMs = startDay * DAY_MS - 4 * 3600_000;
  return { index, startMs, endMs: startMs + 7 * DAY_MS };
}

export interface WorldBossDef {
  entry: FoeEntry;
  skin?: WorldBossSkin;
  trait: FoeTraitId;
  place: string;
  bg: string;
}

/** 本週首領：各區首領輪流（全體玩家相同） */
export function worldBossFor(weekIndex: number): WorldBossDef {
  const region = FOE_REGIONS[((weekIndex % FOE_REGIONS.length) + FOE_REGIONS.length) % FOE_REGIONS.length]!;
  return { entry: region.boss, skin: worldBossSkinForId(region.boss.id), trait: region.trait, place: region.place, bg: region.bg };
}

/** 玩家面對嘅首領（按境界縮放） */
export function worldBossFoe(state: LifeGameState, weekIndex: number): SparFoe {
  const def = worldBossFor(weekIndex);
  const tier = state.character.cultivation?.tier ?? 0;
  const stage = WORLD_BOSS_STAGE_BASE + WORLD_BOSS_STAGE_PER_TIER * tier;
  // 對應關數啱好係關主時，唔好連關主倍率一齊計入
  const top = sparStageFoes(stage).at(-1)!, gate = sparGatePower(stage);
  const ref = { maxHp: top.maxHp / gate.hp, atk: top.atk / gate.atk };
  return foeOf(def.entry, def.trait, Math.round(ref.maxHp * WORLD_BOSS_HP_MUL * WORLD_BOSS_LATE.perTier ** Math.max(0, tier - WORLD_BOSS_LATE.fromTier)), Math.round(ref.atk * WORLD_BOSS_ATK_MUL));
}

export interface WorldBossFightResult {
  damage: number;
  /** 傷害佔首領氣血比例 */
  ratio: number;
  bossHp: number;
  sec: number;
  /** 主角倒下提早收場 */
  heroDown: boolean;
  hits: number;
  crits: number;
  /** 演出用：每一擊嘅傷害（最多 40 個） */
  strikes: number[];
  /** 主角氣血上限（重播血條用） */
  heroMaxHp: number;
  /** 對打重播戰報（頭 WORLD_BOSS_REPLAY_MOVES 招；只供演出，唔影響結果） */
  log: WorldBossLogEntry[];
}

/** 重播戰報一招：s＝出手方（p 主角／f 首領）、d＝傷害、c＝暴擊、hp／fhp＝招後雙方氣血 */
export interface WorldBossLogEntry {
  s: 'p' | 'f';
  d: number;
  c?: 1;
  hp: number;
  fhp: number;
  /** 主角招名、外功同卷數 */
  m?: string;
  art?: string;
  vol?: number;
}

/** 九十秒挑戰（唔改存檔；seed 決定結果） */
export function simulateWorldBossFight(state: LifeGameState, weekIndex: number, seed: number): WorldBossFightResult {
  const boss = worldBossFoe(state, weekIndex);
  const duel = new SparDuel({ ...sparHeroStats(state), signature: null }, 1, sparRand(seed, weekIndex + 1), [boss]);
  const rounds = duel.rounds;
  let sec = 0, damage = 0, hits = 0, crits = 0, heroDown = false;
  const strikes: number[] = [];
  const log: WorldBossLogEntry[] = [];
  const record = (e: WorldBossLogEntry) => { if (log.length < WORLD_BOSS_REPLAY_MOVES) log.push(e); };
  for (let guard = 0; guard < 5000 && sec < WORLD_BOSS_FIGHT_SEC && duel.foeHp > 0; guard++) {
    if (rounds.phase === 'hero') {
      const move = rounds.beginMove(state.character);
      if (!move || !rounds.commitHeroMove()) break;
      sec += WORLD_BOSS_HERO_MOVE_SEC;
      const hit = duel.heroStrike(move.power, move.move, move.artId);
      damage += hit.dmg; hits++; if (hit.crit) crits++;
      if (strikes.length < 40) strikes.push(hit.dmg);
      record({ s: 'p', d: hit.dmg, ...(hit.crit ? { c: 1 as const } : {}), hp: duel.heroHp, fhp: duel.foeHp, m: move.moveName, art: move.artId, vol: move.volume });
    } else {
      sec += WORLD_BOSS_FOE_MOVE_SEC;
      const before = duel.heroHp;
      const hit = duel.foeStrike();
      record({ s: 'f', d: hit.heroDown ? before : hit.dmg, hp: hit.heroDown ? 0 : duel.heroHp, fhp: duel.foeHp });
      if (hit.heroDown) { heroDown = true; break; }
      rounds.commitFoeMove();
    }
  }
  return { damage, ratio: damage / boss.maxHp, bossHp: boss.maxHp, sec: Math.min(sec, WORLD_BOSS_FIGHT_SEC), heroDown, hits, crits, strikes, heroMaxHp: sparHeroStats(state).maxHp, log };
}

/**
 * 把戰報轉成自動交手重播（InkAutoBattle 播放）。只用已結算數字，唔重新計。
 * 戰報只得頭幾十招：未完就以「ended」收場，結果卡另外揭曉全場傷害。
 */
export function worldBossReplay(
  fight: Pick<WorldBossFightResult, 'bossHp' | 'heroMaxHp' | 'heroDown' | 'log'>,
  weekIndex: number,
  heroName: string,
): CombatReplay {
  const def = worldBossFor(weekIndex);
  const log = fight.log ?? [];
  const rounds: CombatReplay['rounds'] = [];
  let round = 1;
  let prev: WorldBossLogEntry['s'] | null = null;
  for (const e of log) {
    if (e.s === 'p' && prev === 'f') round++;
    prev = e.s;
    let bucket = rounds.at(-1);
    if (!bucket || bucket.round !== round) { bucket = { round, hits: [] }; rounds.push(bucket); }
    bucket.hits.push({
      side: e.s === 'p' ? 'player' : 'foe',
      moveName: e.s === 'p' ? e.m ?? '出招' : '出手',
      ...(e.s === 'p' && e.art ? { skillId: e.art } : {}),
      ...(e.s === 'p' && e.vol ? { vol: e.vol } : {}),
      ...(e.c ? { crit: true } : {}),
      damage: Math.max(0, e.d),
      playerHp: Math.max(0, e.hp),
      foeHp: Math.max(0, e.fhp),
    });
  }
  // 七卷格：戰報出現過嘅外功同卷數（按出場次序）
  const arts: { id: string; vols: number[] }[] = [];
  for (const e of log) {
    if (e.s !== 'p' || !e.art) continue;
    let a = arts.find((x) => x.id === e.art);
    if (!a) { a = { id: e.art, vols: [] }; arts.push(a); }
    if (e.vol && !a.vols.includes(e.vol)) a.vols.push(e.vol);
  }
  for (const a of arts) a.vols.sort((x, y) => x - y);
  const heroMax = Math.max(1, fight.heroMaxHp ?? 1);
  const lastHit = log.at(-1);
  const look = def.skin ?? def.entry;
  return {
    title: `世界首領 · ${look.name}`,
    playerName: heroName,
    foeName: look.name,
    foeTitle: look.title,
    playerMaxHp: heroMax,
    foeMaxHp: fight.bossHp,
    startPlayerHp: heroMax,
    startFoeHp: fight.bossHp,
    foeBoss: true,
    foeTier: 'boss',
    foeTrait: def.trait,
    ...(arts.length ? { arts, artId: arts[0]!.id, vols: arts[0]!.vols } : {}),
    rounds,
    outcome: fight.heroDown && lastHit?.hp === 0 ? 'lost' : 'ended',
  };
}

/** 傷害段（-1＝未入段） */
export function worldBossTierIndex(ratio: number): number {
  let idx = -1;
  WORLD_BOSS_TIERS.forEach((t, i) => { if (ratio >= t.minRatio) idx = i; });
  return idx;
}

interface WorldBossRecord {
  week: number;
  best: number;
  day: string;
  tries: number;
  /** 全服討伐成功而且有出手（伺服器回報） */
  sharedWin?: boolean;
  /** 全服模式：論功按全服排名（2026-12-24），rankTier＝最近一次伺服器回報嘅預計段 */
  shared?: boolean;
  rankTier?: number;
}

function readRecord(state: LifeGameState): WorldBossRecord | null {
  try {
    const raw = state.character.flags.world_boss;
    return typeof raw === 'string' ? (JSON.parse(raw) as WorldBossRecord) : null;
  } catch {
    return null;
  }
}

function writeRecord(state: LifeGameState, rec: WorldBossRecord): void {
  state.character.flags.world_boss = JSON.stringify(rec);
}

export interface WorldBossStatus {
  week: WorldBossWeek;
  boss: WorldBossDef;
  triesLeft: number;
  bestRatio: number;
  tierIndex: number;
}

/** 介面用：本週狀態 */
export function worldBossStatus(state: LifeGameState, now = Date.now()): WorldBossStatus {
  const week = worldBossWeek(now);
  const rec = readRecord(state);
  const thisWeek = rec?.week === week.index ? rec : null;
  const today = economyDay(now);
  const used = thisWeek && thisWeek.day === today ? thisWeek.tries : 0;
  const best = thisWeek?.best ?? 0;
  return { week, boss: worldBossFor(week.index), triesLeft: Math.max(0, WORLD_BOSS_DAILY_TRIES - used), bestRatio: best, tierIndex: worldBossTierIndex(best) };
}

/** 高段額外物資 */
export function worldBossExtras(t: { iron?: number; plans?: number }): string[] {
  return [...(t.iron ? [`淬鐵×${t.iron}`] : []), ...(t.plans ? [`天工圖譜×${t.plans}`] : [])];
}

/** 本週獎勵預覽文字 */
export function worldBossRewardText(tierIndex: number): string {
  const t = WORLD_BOSS_TIERS[tierIndex];
  return t ? [...t.tables.map((r) => `${FORGE_RARITY_NAME[r]}鍛造台`), ...worldBossExtras(t)].join('、') : '未入段';
}

export interface WorldBossClaim {
  tables: GearRarity[];
  lines: string[];
}

/**
 * 上週獎勵：換週後第一次叫就派（唔計每日跌落上限），之後清走紀錄。
 * 介面打開首領頁同挑戰前都會叫。
 */
export function claimWorldBossReward(
  state: LifeGameState,
  now = Date.now(),
  sharedBonus?: GearRarity,
  server?: { tier?: number; sharedWin?: boolean },
): WorldBossClaim | null {
  const rec = readRecord(state);
  const week = worldBossWeek(now);
  if (!rec || rec.week >= week.index) return null;
  // 全服模式：用伺服器換週定案嘅排名段；攞唔到就用最後一次預計段
  const idx = server?.tier ?? (rec.shared ? rec.rankTier ?? -1 : worldBossTierIndex(rec.best));
  const won = server?.sharedWin ?? rec.sharedWin;
  const tables = [...(WORLD_BOSS_TIERS[idx]?.tables ?? []), ...(won && sharedBonus ? [sharedBonus] : [])];
  delete state.character.flags.world_boss;
  if (!tables.length) return { tables, lines: [] };
  const c = state.character;
  c.forgeTables ??= {};
  for (const r of tables) c.forgeTables[r] = Math.max(0, Math.floor(c.forgeTables[r] ?? 0)) + 1;
  const top = WORLD_BOSS_TIERS[idx];
  if (top?.iron) c.quenchIron = Math.max(0, Math.floor(c.quenchIron ?? 0)) + top.iron;
  if (top?.plans) (state.court ??= newCourt(now)).plans += top.plans;
  const tierName = top?.name ?? '';
  return { tables, lines: [`上週世界首領${tierName ? `「${tierName}」` : ''}論功：獲得${[...tables.map((r) => `${FORGE_RARITY_NAME[r]}鍛造台`), ...worldBossExtras(top ?? {})].join('、')}。`] };
}

export type WorldBossFailReason = 'no_tries' | 'not_playing';

/**
 * 單機挑戰一次：扣次數、計傷害、記本週最高。
 * shared：全服模式下由伺服器計好嘅結果（照記本週最高同次數）。
 */
export function challengeWorldBoss(
  state: LifeGameState,
  now = Date.now(),
  shared?: { ratio: number; sharedWin?: boolean; rankTier?: number },
): { ok: true; result: WorldBossFightResult | null; ratio: number; newBest: boolean } | { ok: false; reason: WorldBossFailReason } {
  if (state.phase !== 'playing' || !state.character.alive) return { ok: false, reason: 'not_playing' };
  // 上週未領嘅先派，免新一週紀錄蓋過
  claimWorldBossReward(state, now, WORLD_BOSS_SHARED_BONUS);
  const status = worldBossStatus(state, now);
  if (status.triesLeft <= 0) return { ok: false, reason: 'no_tries' };
  const week = status.week.index;
  const today = economyDay(now);
  const prev = readRecord(state);
  const rec: WorldBossRecord = prev?.week === week ? { ...prev } : { week, best: 0, day: today, tries: 0 };
  if (rec.day !== today) { rec.day = today; rec.tries = 0; }
  const attempt = Number(state.character.flags.world_boss_attempts ?? 0);
  state.character.flags.world_boss_attempts = attempt + 1;
  let result: WorldBossFightResult | null = null;
  let ratio: number;
  if (shared) {
    ratio = shared.ratio;
    rec.shared = true;
    if (shared.rankTier !== undefined) rec.rankTier = shared.rankTier;
    if (shared.sharedWin) rec.sharedWin = true;
  } else {
    result = simulateWorldBossFight(state, week, (state.seed ^ Math.imul(attempt + 1, 0x2545f491)) >>> 0);
    ratio = result.ratio;
  }
  rec.tries += 1;
  const newBest = ratio > rec.best;
  if (newBest) rec.best = ratio;
  writeRecord(state, rec);
  return { ok: true, result, ratio, newBest };
}

/** 全服總覽回報：記低預計排名段（伺服器冇回應時換週用） */
export function noteWorldBossRank(state: LifeGameState, rankTier: number, now = Date.now()): boolean {
  const rec = readRecord(state);
  if (!rec || rec.week !== worldBossWeek(now).index || (rec.shared && rec.rankTier === rankTier)) return false;
  rec.shared = true;
  rec.rankTier = rankTier;
  writeRecord(state, rec);
  return true;
}

/** 全服討伐成功而自己本週有出手（伺服器總覽回報）：記低，下週論功多一台 */
export function markWorldBossSharedWin(state: LifeGameState, now = Date.now()): boolean {
  const rec = readRecord(state);
  if (!rec || rec.week !== worldBossWeek(now).index || rec.sharedWin) return false;
  rec.sharedWin = true;
  writeRecord(state, rec);
  return true;
}
