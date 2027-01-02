/**
 * 玩家節奏模擬（2026-11-27）：按現實時間逐日推進，估「玩幾耐去到邊度」。
 * 全部用遊戲真實核心：修為／突破、每月事件及自動交手、演武台 SparDuel＋SparRounds、
 * 演武熟練、日常三項、成長引導、帳戶結算、江湖秘笈抽卡、書頁換卷／升階、學武學及裝備。
 *
 * 三種玩家（每日上線分鐘、每日幾節）：輕度 20／1、一般 60／3、重度 180／4。
 * 假設：
 *   - 上線期間演武台一直自動打；輸咗呢節就停手，下一節再試（每次亂數不同，同真遊戲一致）。
 *   - 事件：上線時間約四成用嚟處理事件，每件約 35 秒，受疲勞度（每 6 秒回 1，事件扣 5）限制。
 *   - 演武每次出招約 1.6 秒、敵人還擊約 1 秒、換敵約 2 秒（估算，唔係逐幀量度）。
 *   - 日常揀演武、行走江湖、收取所得三項；每日修煉 3 次苦練外功；收成每節一次。
 *   - 抽卡只抽江湖秘笈（免費玉石）；夠 600 抽十連，唔夠 60 就單抽。冇計付費、華山、多人、門派會武、奇遇。
 *   - 生死戰一律推辭；事件揀第一個非逃避選項。
 * 用法：DAYS=60 npx vite-node scripts/balance/pacingSim.mts
 */
import { SIGNATURES } from '../../data/redesign/signatureParams';
import { initRng } from '../../core/random';
import { choreoForArt } from '../../src/fx/art/recipes';
import { SPAR_CLIPS } from '../../src/spar/rig';
import { createNewLife } from '../../core/life/gameState';
import { startMonth, applyChoice, resolvePendingEvent, lookupEvent } from '../../core/life/eventEngine';
import { runAutoCombat } from '../../core/life/autoCombat';
import { resolveCombatDisposition } from '../../core/life/combat';
import { tickCultivation, canAttemptBreakthrough, attemptCultivationBreakthrough } from '../../core/life/cultivation';
import { tickActionPoints } from '../../core/life/actionPoints';
import { performPracticeAction } from '../../core/life/actions';
import { accrueIdleSilver, harvestIdleSilver } from '../../core/life/idleHarvest';
import { SPAR_CAMPAIGN_END, SparDuel, sparHeroStats, sparRand, sparStageFoes, sparSavedStage, sparStageClearXp, sparStageRewardFor } from '../../core/life/sparDuel';
import { awardSparStageForgeTable, forgeBlockReason, forgeCost, forgeItem, forgeTableCount, syncForgedRegistry, mergeForgeTables, reforgeCost, reforgeGear, resolveReforge, meltForgedGear, isForgedEquipped } from '../../core/life/forge';
import { challengeWorldBoss, claimWorldBossReward, simulateWorldBossFight, worldBossWeek } from '../../core/life/worldBoss';
import { awardSparBossIron, refineWeapon } from '../../core/life/weaponRefine';
import { accrueCourt, courtAction, quote } from '../../core/life/trainingCourt';
import { creditWeekPacks, type WeekPack } from '../../core/life/weekPacks';
import { GRADE_POWER } from '../../data/redesign/gateParams';
import { artBreaks, breakArt, canStockBreak } from '../../core/life/artBreak';
import { ART_ROSTER } from '../../data/redesign/artRoster';
import { rankPowerMult } from '../../core/life/martialRanks';
import { startGateTry } from '../../core/life/sparGate';
import { canRebirth, rebirth } from '../../core/life/rebirth';
import { recomputeCapBonuses, equipGear, combatPowerScore } from '../../core/life/equipment';
import { GEAR_SLOTS, getGearDef, type GearSlot } from '../../data/equipment/catalog';
import { FORGE_RARITIES, type ForgeHeat } from '../../data/redesign/forgeParams';
import { settleSparTraining } from '../../core/life/sparTraining';
import { addCultivationXp } from '../../core/life/cultivation';
import { addJadePending } from '../../core/life/jadePending';
import { ONLINE_ATTACK_WIN_JADE, ONLINE_DEFEND_WIN_JADE, ONLINE_DAILY_WIN_LIMIT } from '../../data/redesign/martialEconomyParams';
import { applySeasonPoints, ensureSeason, seasonDelta, seasonTierIndex } from '../../core/online/season';
import { claimSeasonRewards } from '../../core/life/seasonRewards';
import type { OnlinePlayer } from '../../interfaces/online';
import { emptyAncestry } from '../../core/life/ancestry';
import { settleLifeIntoAccount } from '../../core/life/accountSettle';
import { selectDailyTask, claimDailyTask, claimGrowthGuide, GROWTH_GUIDES } from '../../core/life/accountEconomy';
import { bannerState, setWish, PREMIUM_POOL, pull, exchangePages, upgradeManual, manualUpgradeCost } from '../../core/life/gacha';
import { studyWithPages } from '../../core/life/pagePractice';
import { collectionVolumes, ownedVolumes } from '../../core/life/volumes';
import { martialSlots, setMartialSlot, supportMartialSlots, INTERNAL_ART_SLOT, QINGGONG_ART_SLOT } from '../../core/life/martialLoadout';
import { combatRating } from '../../core/life/combatRating';
import { getSkillDef } from '../../data/skills/catalog';
import { awardSparJade } from '../../core/life/sparGate';
import type { LifeGameState } from '../../interfaces/lifeEngine';
import { SPAR_STAGE_TIME_LIMIT_SEC } from '../../data/redesign/cultivationPacing';
import { currentCultivationTier } from '../../core/life/cultivation';
import type { AncestryMeta } from '../../interfaces/ancestry';

const WEEK_PACKS: WeekPack[] = [{ 精力: 100, 良品鍛造台: 1 }, { 武學殘卷: 150, 淬鐵: 3 }, { 精力: 150, 機關核心: 2 }, { 武學殘卷: 250, 天工圖譜: 1 }, { 淬鐵: 5, 珍品鍛造台: 1 }, { 機關核心: 3, 天工圖譜: 2, 精力: 250 }, { 武學殘卷: 600, 淬鐵: 8, 絕品鍛造台: 1 }];
const DAYS = Number(process.env.DAYS ?? 60);
// SIG=0 關閉合勢（對照用）
if (process.env.SIG === '0') for (const d of Object.values(SIGNATURES)) d.need = 1e9;
const PROFILES = [
  { id: 'light', name: '輕度', minutes: 20, sessions: 1 },
  { id: 'normal', name: '一般', minutes: 60, sessions: 3 },
  { id: 'heavy', name: '重度', minutes: 180, sessions: 4 },
] as const;
const SEED = Number(process.env.SEED ?? 42);
const START = Date.UTC(2026, 10, 1, 1); // 香港早上九時
const EVENT_SEC = 35;

let simNow = START;
const realNow = Date.now;
Date.now = () => simNow;

function settle(meta: AncestryMeta, s: LifeGameState) { settleLifeIntoAccount(meta, s); }

/**
 * 演武一場：回傳勝負、擊倒人數、用時（秒）。
 * 2026-12-24 平衡檢視：用時改用真實動作長度（同 sparCampaignTiming 一致），舊版每招估 1.6 秒，
 * 令模擬快過真實玩家三至五倍（瑜 58 日 168 關、秋波 59 日 46 關）。
 */
/** 真遊戲每次重打亂數都唔同；舊版同一關永遠同一結果，會誇大卡關 */
let attempt = 0;
function sparFight(s: LifeGameState, stage: number) {
  const duel = new SparDuel(sparHeroStats(s), stage, sparRand((s.seed + Math.imul(attempt++, 7919)) >>> 0, stage));
  const rounds = duel.rounds;
  let sec = 1, kills = 0, champion = false;
  const next = () => { kills++; sec += SPAR_CLIPS['enemy-death']!.dur + .9; return duel.advance().stageCleared; };
  for (let tick = 0; tick < 6000; tick++) {
    if (sec > SPAR_STAGE_TIME_LIMIT_SEC) return { won: false, kills, sec };
    if (duel.foe?.boss && !champion) { champion = true; sec += 1.2; }
    if (rounds.phase === 'hero') {
      if (duel.skipStunnedHero()) { sec += .65; continue; }
      const move = rounds.beginMove(s.character);
      if (!move || !rounds.commitHeroMove()) return { won: false, kills, sec };
      sec += (choreoForArt(move.artId)?.dur ?? SPAR_CLIPS.attack!.dur) + .35;
      const hit = duel.heroStrike(move.power, move.move, move.artId);
      if (hit.killed && next()) return { won: true, kills, sec };
    } else {
      if (duel.skipStunnedFoe()) { rounds.commitFoeMove(); sec += .65; if (duel.foeHp <= 0 && next()) return { won: true, kills, sec }; continue; }
      sec += .18 + .55 / (duel.foe?.attackTempo ?? 1);
      rounds.commitFoeMove();
      const hit = duel.foeStrike();
      if (hit.heroDown) return { won: false, kills, sec: sec + 1.6 };
      if (hit.foeKilled && next()) return { won: true, kills, sec };
    }
  }
  return { won: false, kills, sec };
}

const FORGE_ON = process.env.FORGE !== '0';
const WB_ON = process.env.WB !== '0';
/** 多人（第 104–106 項）：MP=1 開。每日 MP_FIGHTS 場對戰、勝率 MP_WIN；對戰玉石按伺服器每日上限；賽季每 30 日換季 */
const MP_ON = process.env.MP === '1';
const MP_FIGHTS = Number(process.env.MP_FIGHTS ?? 5);
const MP_WIN = Number(process.env.MP_WIN ?? 0.6);
/** 鍛造策略：每台都打；揀戰力最弱嘅部位；錢多先加火；打完比較，較好就換上，換落嘅打造品熔掉 */
function forgeAll(s: LifeGameState, st: { forges: number; forgeSilver: number }) {
  if (!FORGE_ON) return;
  const c = s.character;
  const piece = (slot: GearSlot) => {
    const id = c.equipment[slot];
    return id ? combatPowerScore({ ...c, equipment: { weapon: null, armor: null, accessory: null, [slot]: id } }) : 0;
  };
  for (const rarity of [...FORGE_RARITIES].reverse()) {
    while (forgeTableCount(s, rarity) > 0) {
      const slot = [...GEAR_SLOTS].sort((a, b) => piece(a) - piece(b))[0]!;
      const kind = getGearDef(c.equipment.weapon ?? '')?.weaponKind ?? 'sword';
      const heat: ForgeHeat = c.money >= forgeCost(s, rarity, 'fierce') * 4 ? 'fierce' : c.money >= forgeCost(s, rarity, 'strong') * 3 ? 'strong' : 'gentle';
      const req = { tableRarity: rarity, slot, weaponKind: kind, heat };
      if (forgeBlockReason(s, req)) return;
      const r = forgeItem(s, req);
      if (!r.ok || !r.item) return;
      st.forges++; st.forgeSilver += r.record!.cost;
      const before = piece(slot);
      const after = combatPowerScore({ ...c, equipment: { weapon: null, armor: null, accessory: null, [slot]: r.item.id } });
      const old = c.equipment[slot];
      if (after > before) {
        equipGear(s, r.item.id);
        if (old && old.startsWith('forged:') && !isForgedEquipped(s, old)) meltForgedGear(s, old);
      } else meltForgedGear(s, r.item.id);
    }
  }
}

/** 手上有絕品或以上嘅台而未夠銀兩：先儲錢，唔投入礦山（SAVE=0 關） */
function forgeSavings(s: LifeGameState): number {
  if (process.env.SAVE === '0') return 0;
  const best = (['divine', 'mythic', 'epic'] as const).find((r) => forgeTableCount(s, r) > 0);
  return best ? forgeCost(s, best, 'gentle') : 0;
}

/** 玩家預期操作：銀兩打唔晒先合台；書頁剩返就研習主修 */
function mergeTables(s: LifeGameState) {
  for (const r of FORGE_RARITIES) while (forgeTableCount(s, r) >= 3 && mergeForgeTables(s, r));
}
function studyPages(meta: AncestryMeta, s: LifeGameState) {
  for (const id of [...martialSlots(s.character), ...Object.values(supportMartialSlots(s.character))].filter(Boolean) as string[]) {
    const main = martialSlots(s.character)[0];
    const reserve = main && Object.values(meta.manuals ?? {}).some((m) => m.stars < 3) ? 300 : 0;
    while ((meta.pages ?? 0) >= reserve + 50 && studyWithPages(meta, s, id));
  }
}

/** 揀武學：招式威力 × 冊數 × 熟練 × 升階，高階特色另計少少（同玩家睇戰力換裝相近） */
function artWorth(s: LifeGameState, id: string): number {
  const c = s.character, move = getSkillDef(id)?.move;
  const grade = GRADE_POWER[ART_ROSTER[id]?.grade ?? 'silver'];
  return Math.max(0.9, (move?.power ?? 0) * (move?.multiHit ?? 1)) * grade * (0.4 + 0.1 * (ownedVolumes(c, id).length - 1)) * rankPowerMult(c.skillRanks?.[id] ?? 0) * (1 + 0.1 * (c.manualStars?.[id] ?? 0));
}

function learnAndEquip(meta: AncestryMeta, s: LifeGameState) {
  const c = s.character;
  for (const id of Object.keys(meta.manuals ?? {})) {
    if (c.skills.includes(id) || !getSkillDef(id)) continue;
    const vols = collectionVolumes(meta, id);
    if (vols.length) c.volumes = { ...c.volumes, [id]: vols };
    c.skills.push(id);
    c.skillRanks = { ...(c.skillRanks ?? {}), [id]: c.skillRanks?.[id] ?? 0 };
    c.skillProgress = { ...(c.skillProgress ?? {}), [id]: c.skillProgress?.[id] ?? 0 };
  }
  settle(meta, s);
  const externals = c.skills.filter((id) => getSkillDef(id)?.kind === 'external')
    .sort((a, b) => artWorth(s, b) - artWorth(s, a));
  const want = externals.slice(0, 5);
  const now = martialSlots(c);
  want.forEach((id, i) => { if (now[i] !== id) setMartialSlot(s, i, id); });
  const support = supportMartialSlots(c);
  const firstOf = (kind: string) => c.skills.find((id) => getSkillDef(id)?.kind === kind);
  if (!support.internal && firstOf('internal')) setMartialSlot(s, INTERNAL_ART_SLOT, firstOf('internal')!);
  if (!support.qinggong && firstOf('qinggong')) setMartialSlot(s, QINGGONG_ART_SLOT, firstOf('qinggong')!);
}

function spendJadeAndPages(meta: AncestryMeta, s: LifeGameState, stats: { pulls: number }) {
  for (;;) {
    const jade = (meta.jade?.free ?? 0);
    const n = jade >= 600 ? 10 : jade >= 60 ? 1 : 0;
    if (!n) break;
    // POOL=zhenben：第 POOL_DAY 日後改抽珍本池，心願集齊再換下一門
    const pool = process.env.POOL === 'zhenben' && simNow - START > Number(process.env.POOL_DAY ?? 7) * 86400000 ? 'zhenben' : 'jianghu';
    if (pool === 'zhenben') {
      const b = bannerState(meta, pool);
if (!b.wish || (collectionVolumes(meta, b.wish).length >= 7 && !canStockBreak(meta, b.wish))) {
        // 三派輪住揀：先鑽後玉，未齊冊嘅外功
        const next = PREMIUM_POOL.filter((id) => getSkillDef(id)?.kind === 'external' && (collectionVolumes(meta, id).length < 7 || canStockBreak(meta, id)))
          .sort((x, y) => GRADE_POWER[ART_ROSTER[y]!.grade] - GRADE_POWER[ART_ROSTER[x]!.grade] || collectionVolumes(meta, y).length - collectionVolumes(meta, x).length)[0];
        if (next) setWish(meta, pool, next);
      }
    }
    if (!pull(meta, pool, n)) break;
    stats.pulls += n;
    for (const id of PREMIUM_POOL) while (breakArt(meta, id));
  }
  learnAndEquip(meta, s);
  // 書頁：先為主外功補缺卷，冇缺就升階
  const main = martialSlots(s.character)[0];
  for (let guard = 0; guard < 60 && main; guard++) {
    const missing = Array.from({ length: 7 }, (_, i) => i + 1).find((v) => !collectionVolumes(meta, main).includes(v));
    if (missing && (meta.pages ?? 0) >= 200 && exchangePages(meta, main, missing)) continue;
    if (missing) break;
    // 主修齊冊後，七門已裝備武學逐門升階；第 4、5 階銀兩夠先升
    const next = [...martialSlots(s.character), ...Object.values(supportMartialSlots(s.character))].filter((id): id is string => Boolean(id && meta.manuals?.[id]))
      .map((id) => ({ id, cost: manualUpgradeCost(meta, id) ?? Infinity })).sort((a, b) => a.cost - b.cost)[0];
    if (next && (meta.pages ?? 0) >= next.cost && upgradeManual(meta, next.id, s.character)) continue;
    break;
  }
  learnAndEquip(meta, s);
}

function runEvent(s: LifeGameState, stats: { events: number; wins: number; seen: Set<string> }) {
  s.pending = null;
  startMonth(s);
  if (s.pending) {
    const ev = resolvePendingEvent(s) ?? lookupEvent(s.pending.eventId);
    if (!ev) { s.pending = null; return; }
    // 境界交易事件：模擬玩家唔買（銀兩留俾鍛造）；其他照舊揀第一個非逃避選項
    const trade = (ev.tags ?? []).includes('realm_trade');
    const ch = (trade ? ev.choices.find((c) => c.id === 'pass') : undefined) ?? ev.choices.find((c) => !/flee|逃/.test(c.id)) ?? ev.choices[0]!;
    try { applyChoice(s, ev, ch.id); } catch { s.pending = null; }
    stats.events++;
    stats.seen.add(ev.id.replace(/_\d+$/, ''));
  }
  if (s.pendingCombat) {
    const before = s.character.stats.combatsWon;
    runAutoCombat(s);
    if (s.pendingCombat?.phase === 'resolve') resolveCombatDisposition(s, 'release');
    if (s.pendingCombat) s.pendingCombat = null;
    if (s.character.stats.combatsWon > before) stats.wins++;
  }
}

const out: Record<string, unknown[]> = {};
const levelLog: Record<string, Record<string, number>> = {};
for (const prof of PROFILES.filter((p) => !process.env.PROFILE || p.id === process.env.PROFILE)) {
  simNow = START;
  initRng(SEED);
  const s = createNewLife({ seed: SEED, skipCoach: true });
  s.pending = null;
  Object.assign(s.character.flags, { newbie_done: true, coach_done: true, newbie_trial_won: true });
  const meta = emptyAncestry();
  const stats = { pulls: 0, events: 0, wins: 0, sparSec: 0, wallDays: 0, seen: new Set<string>(), lastFightSec: 0, forges: 0, forgeSilver: 0, mpJade: 0, seasonJade: 0, seasonTables: 0 };
  const mp = { season: { key: 'S0', points: 0, best: 0 }, jadeEarnedTotal: 0 } as unknown as OnlinePlayer;
  const rows: unknown[] = [];
  let bestStage = 0, lastUp = 1;
  const stall: string[] = [];
  let reforgeSilver = 0, losses = 0, court = { silver: 0, xp: 0, pages: 0 };
  const lives: number[] = [];
  const onlineSec = prof.minutes * 60 / prof.sessions;
  const gapSec = (86400 - prof.minutes * 60) / prof.sessions;
  settle(meta, s);
  const levels: Record<string, number> = {};
  const markLevel = () => { const t = currentCultivationTier(s); const k = `${t.level}.${t.stage ?? 0}`; if (!(k in levels)) levels[k] = (simNow - START) / 3600000; };
  markLevel();
  for (let day = 1; day <= DAYS && s.character.alive && s.phase === 'playing'; day++) {
    let hitWall = false;
    for (let sess = 0; sess < prof.sessions; sess++) {
      // 離線
      simNow += gapSec * 1000;
      tickCultivation(s, Math.min(gapSec, 48 * 3600));
      tickActionPoints(s, gapSec);
      accrueIdleSilver(s, Math.min(gapSec, 48 * 3600));
      // 上線：日常按香港凌晨四時換日，每節開始揀、完結領
      for (const id of ['spar', 'months', 'harvest'] as const) selectDailyTask(meta, id);
      harvestIdleSilver(s);
      while (canAttemptBreakthrough(s)) { attemptCultivationBreakthrough(s); markLevel(); }
      settle(meta, s);
      for (const g of GROWTH_GUIDES) claimGrowthGuide(meta, s, g.id);
      if (WB_ON) { claimWorldBossReward(s, simNow); if (sess === 0) for (let t = 0; t < 3; t++) challengeWorldBoss(s, simNow); }
      if (MP_ON && sess === 0) {
        // 對戰：攻方勝每日最多 ONLINE_DAILY_WIN_LIMIT 場派玉石；守方勝另計（每日約一場）
        const wins = Math.round(MP_FIGHTS * MP_WIN), losses = MP_FIGHTS - wins;
        const jade = Math.min(ONLINE_DAILY_WIN_LIMIT, wins) * ONLINE_ATTACK_WIN_JADE + (day % 2 ? ONLINE_DEFEND_WIN_JADE : 0);
        addJadePending(s, jade); stats.mpJade += jade;
        // 賽季：同段對手；每 30 日換季
        const seasonKey = `S${Math.floor((day - 1) / 30)}`;
        const before = mp.jadeEarnedTotal ?? 0;
        if (mp.season!.key !== seasonKey) {
          // 借 ensureSeason 嘅換季邏輯：用一個屬於下一季嘅時間戳唔方便，直接改 key 再結算
          const real = mp.season!; mp.season = { ...real, key: 'old' };
          const fakeNow = Date.UTC(2026, (day / 30) | 0, 15);
          ensureSeason(mp, fakeNow);
          mp.season!.key = seasonKey;
          const gained = (mp.jadeEarnedTotal ?? 0) - before;
          if (gained) { addJadePending(s, gained); stats.seasonJade += gained; }
          const lines = claimSeasonRewards(s, (mp.seasonRewards ?? []).map((r) => ({ ...r, key: `${seasonKey}-${r.key}` })));
          stats.seasonTables += lines.filter((l) => l.includes('鍛造台')).length;
          mp.seasonRewards = [];
        }
        const t = seasonTierIndex(mp.season!.points);
        for (let k = 0; k < wins; k++) applySeasonPoints(mp, seasonDelta(t, t, true));
        for (let k = 0; k < losses; k++) applySeasonPoints(mp, seasonDelta(t, t, false));
      }
      // 礦山（EA0.161 起）：每節用盡精力，順手升級；COURT=0 關
      if (process.env.COURT !== '0') {
        const m0 = s.character.money;
        s.pending = null; s.pendingCombat = null;
        accrueCourt(s, simNow, true);
        let t = simNow;
        for (let k = 0; k < 2000; k++) {
          const v = s.court?.vein;
          courtAction(s, { type: 'tap', veinId: v?.id }, t);
          t += 250;
          if (s.court && !s.court.energy && t >= s.court.fury) break;
        }
        for (const site of [0, 1, 2] as const) for (const slot of [5, 0, 1, 15, 16, 19]) if (quote(s.court!, site, slot, 1, Math.max(0, s.character.money - forgeSavings(s)) * 0.3).ok) courtAction(s, { type: 'buy', site, slot, batch: 1 }, t);
        court.silver += s.character.money - m0;
      }
      // PAY=每月買入玉石（等值翡翠），第 1、31 日入帳
      if (sess === 0 && day % 30 === 1 && Number(process.env.PAY ?? 0)) meta.jade!.free += Number(process.env.PAY);
      // 七日之約：第 1–7 日玉石同物資；WEEK=0 關
      if (process.env.WEEK !== '0' && sess === 0 && day <= 7) {
        addJadePending(s, [300, 400, 500, 600, 700, 900, 1200][day - 1]!);
        creditWeekPacks(s, 'sim', [day], WEEK_PACKS, simNow); settle(meta, s);
      }
      spendJadeAndPages(meta, s, stats);
      studyPages(meta, s);
      forgeAll(s, stats);
      mergeTables(s);
      // 有餘錢先重鍊身上戰力最低嗰件；REFORGE=0 關
      if (process.env.REFORGE !== '0') for (let g = 0; g < 20; g++) {
        const worn = GEAR_SLOTS.map((sl) => s.character.equipment[sl]).filter((id): id is string => Boolean(id?.startsWith('forged:')) && reforgeCost(s, id!) <= s.character.money * 0.5);
        const id = worn.sort((a, b) => reforgeCost(s, a) - reforgeCost(s, b))[0];
        if (!id) break;
        const before = combatRating(s), m0 = s.character.money;
        if (!reforgeGear(s, id)) break;
        reforgeSilver += m0 - s.character.money;
        const old = structuredClone(s.character.forgedGear);
        resolveReforge(s, true);
        if (combatRating(s) < before) { s.character.forgedGear = old!; syncForgedRegistry(s); recomputeCapBonuses(s.character); }
      }
      // REFINE=1：有淬鐵就淬鍊手上兵器（預設唔計，保持同舊報告可比）
      if (process.env.REFINE === '1') for (let g = 0; g < 30 && s.character.equipment.weapon && refineWeapon(s, s.character.equipment.weapon).ok; g++);
      forgeAll(s, stats);
      if (sess === 0) for (let i = 0; i < 3; i++) performPracticeAction(s, 'train_martial');
      // 事件：上線時間四成，受疲勞限制
      const eventBudget = Math.floor(onlineSec * 0.4 / EVENT_SEC);
      for (let i = 0; i < eventBudget && s.character.alive; i++) {
        if ((s.character.actionPoints ?? 0) < 5) { tickActionPoints(s, EVENT_SEC); continue; }
        s.character.actionPoints -= 5;
        runEvent(s, stats);
        tickActionPoints(s, EVENT_SEC);
      }
      // 演武：整節上線時間都喺度打
      let budget = onlineSec;
      while (budget > 0 && s.character.alive) {
        const stage = sparSavedStage(s);
        // 關卡首領：今日次數用完就等聽日（只計打到首領先扣，模擬當每次都打到）
        if (!startGateTry(s, stage, simNow)) { hitWall = true; break; }
        if (stage > SPAR_CAMPAIGN_END) break; // 終關後唔再推
        const r = sparFight(s, stage);
        budget -= r.sec; stats.sparSec += r.sec; stats.lastFightSec = Math.round(r.sec);
        const used = martialSlots(s.character).filter(Boolean) as string[];
        for (let k = 0; k < r.kills; k++) settleSparTraining(s, used);
        // 真遊戲輸咗會自動重打到離線為止；RETRY=0 先用舊假設（每節只試一次）
        if (r.won && process.env.GATELOG && stage % 20 === 0) { const c = s.character, cur = currentCultivationTier(s); console.error('GATE', stage, day, cur.level, cur.stage ?? 0, GEAR_SLOTS.map((sl) => FORGE_RARITIES.indexOf(getGearDef(c.equipment[sl] ?? '')?.rarity ?? 'common')).reduce((a, b) => a + b, 0), (martialSlots(c).filter(Boolean) as string[]).map((id) => `${ART_ROSTER[id]?.grade[0]}${ownedVolumes(c, id).length}`).join(',')); }
        if (!r.won) { hitWall = true; if (process.env.RETRY === '0') break; losses++; continue; }
        const c = s.character;
        c.money += sparStageRewardFor(s, stage).silver;
        addCultivationXp(s, sparStageClearXp(s, stage));
        awardSparJade(s, stage);
        c.flags.spar_stage = stage + 1;
        awardSparStageForgeTable(s, stage);
        awardSparBossIron(s, stage);
      }
      tickCultivation(s, onlineSec);
      while (canAttemptBreakthrough(s)) { attemptCultivationBreakthrough(s); markLevel(); }
      settle(meta, s);
      simNow += onlineSec * 1000;
      for (const id of ['spar', 'months', 'harvest'] as const) claimDailyTask(meta, id);
      settle(meta, s);
    }
    spendJadeAndPages(meta, s, stats);
    // REBIRTH=1：打完 260 關即轉世，天賦平均分
    if (process.env.REBIRTH === '1' && canRebirth(s)) {
      const born = lives.at(-1) ?? 0;
      rebirth(s, { genGu: 1, wuXing: 1, fuYuan: 1, meiLi: 1, danShi: 1 });
      syncForgedRegistry(s); recomputeCapBonuses(s.character); settle(meta, s); learnAndEquip(meta, s);
      lives.push(day); console.error(prof.id, `第 ${lives.length} 世用咗 ${day - born} 日`);
    }
    if (hitWall) stats.wallDays++;
    const cleared = sparSavedStage(s) - 1;
    if (cleared > bestStage) { if (day - lastUp >= 3) stall.push(`${bestStage + 1}關卡${day - lastUp}日`); bestStage = cleared; lastUp = day; }
    if (process.env.DUMP_PATH && (process.env.DUMP_DAY ?? '').split(',').includes(String(day))) (await import('node:fs')).writeFileSync(`${process.env.DUMP_PATH}-${prof.id}-${day}.json`, JSON.stringify(s));
    const c = s.character, ext = martialSlots(c).filter(Boolean) as string[];
    if ([1, 2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 120, 180].includes(day) || day === DAYS) rows.push({
      day, tier: c.cultivation.tier, spar: sparSavedStage(s) - 1, rating: combatRating(s),
      martial: c.martial, hp: c.maxHealth, attrs: Object.values(c.attributes).join('/'), months: c.stats.monthsLived, events: stats.events, wins: stats.wins,
      pulls: stats.pulls, arts: c.skills.length, mainVols: ext[0] ? ownedVolumes(c, ext[0]).length : 0,
      equipped: ext.length, pages: meta.pages ?? 0, silver: c.money, wallDays: stats.wallDays, forges: stats.forges, forgeSilver: stats.forgeSilver, mpJade: stats.mpJade, seasonJade: stats.seasonJade, seasonTables: stats.seasonTables, seasonTier: seasonTierIndex(mp.season?.points ?? 0), wb: Math.round(simulateWorldBossFight(s, worldBossWeek(simNow).index, day).ratio * 1000) / 1000, tables: FORGE_RARITIES.map((r) => forgeTableCount(s, r)).join('/'), gear: GEAR_SLOTS.map((sl) => getGearDef(c.equipment[sl] ?? '')?.rarity?.[0] ?? '-').join(''),
      losses, breaks: PREMIUM_POOL.reduce((n, id) => n + artBreaks(meta, id), 0), reforgeSilver, stall: stall.join('、'), jade: meta.jade?.free, arts7: Object.keys(meta.manuals ?? {}).filter((id) => collectionVolumes(meta, id).length === 7).length, courtSilver: Math.round(court.silver), sparMinPerDay: Math.round(stats.sparSec / 60 / day), distinct: stats.seen.size, lastFightSec: stats.lastFightSec,
    });
  }
  out[prof.name] = rows;
  levelLog[prof.name] = levels;
}
Date.now = realNow;
console.log(JSON.stringify({ rows: out, levels: levelLog }));
