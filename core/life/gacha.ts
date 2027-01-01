/**
 * 玉石・抽卡・心願保底・重複秘笈（design/agreed-design-2026-10.md §3.1、§3.2）。
 *
 * 兩個卡池：
 *   - 江湖秘笈（jianghu）：免費／付費玉石都用得（先扣免費），只出一般江湖武學或書頁。
 *   - 珍本奇功（zhenben）：先扣舊付費額度再扣免費玉石（2026-12-24 停派測試額度後開放），可出19門珍本奇功、一般江湖武學或書頁。
 * 非保底抽取：20%武功、80%書頁；武功命中後沿用原有心願／珍本權重。
 * 免費玉石永遠抽唔到珍本奇功；書頁兌換亦只限免費池（唔可以繞過）。
 * 心願保底：每池揀一門心願，連續 GACHA_WISH_PITY 抽未出，下一抽必出；換代、換心願都保留進度。
 *
 * 全部係改 AncestryMeta（帳戶層、跨世）嘅純函數；抽卡用自己嘅種子 RNG，唔郁人生模擬 RNG。
 */
import type { AncestryMeta } from '@interfaces/ancestry';
import { getSkillDef } from '@data/skills/catalog';
import { VOLUME_COUNT, hasVolumes } from '@data/skills/volumes';
import { addCollectionVolume, ALL_VOLUMES, collectionVolumes } from './volumes';
import { economyDay } from './accountEconomy';
import { createRng } from '@core/random';
import { activeSchoolGachaPool, schoolGachaPools, schoolPoolForArt } from './schoolGachaPools';
import { ART_ROSTER, type RosterGrade } from '@data/redesign/artRoster';
import { MANUAL_STAR_PAGE_COSTS, MANUAL_STAR_SILVER_COSTS, PAGES_TO_IRON } from '@data/redesign/martialEconomyParams';
import {
  GACHA_COST_PER_PULL,
  GACHA_ART_RATE,
  GACHA_PAGES_PER_PULL,
  GACHA_RARE_RATE,
  GACHA_WISH_PITY,
  GACHA_WISH_RATE,
  PAGES_PER_DUPLICATE,
  PAGES_PER_EXCHANGE,
  TEST_PAID_JADE_GRANT,
  TEST_PAID_JADE_GRANT_ENABLED,
  TEST_SILVER_SINKS,
} from '@data/redesign/testParams';

export type BannerId = 'jianghu' | 'zhenben';

export const BANNERS: Record<BannerId, { name: string; blurb: string; paidOnly: boolean; paidFirst?: boolean }> = {
  jianghu: { name: '江湖秘笈', blurb: '銀、金武學／書頁', paidOnly: false },
  zhenben: { name: '珍本奇功', blurb: '玉、鑽武學／書頁', paidOnly: false, paidFirst: true },
};

const ofGrades = (...grades: RosterGrade[]) => Object.keys(ART_ROSTER).filter((id) => grades.includes(ART_ROSTER[id]!.grade));
/** 江湖秘笈：銀、金（書頁兌換亦只限呢批） */
export const FREE_POOL: string[] = ofGrades('silver', 'gold');
/** 珍本奇功：玉、鑽 */
export const PREMIUM_POOL: string[] = ofGrades('jade', 'diamond');

/** 鑽品（卷軸演出用珍本款） */
export function isPremiumArt(id: string): boolean {
  return Boolean(getSkillDef(id)?.premium);
}

/** 傳入帳戶時只列本冊心願；冇帳戶嘅舊呼叫保留全池合法性查詢。 */
export function wishPool(banner: BannerId, meta?: AncestryMeta): string[] {
  if (meta) {
    return activeSchoolGachaPool(meta, banner).arts;
  }
  return banner === 'zhenben' ? PREMIUM_POOL : FREE_POOL;
}

function ensure(meta: AncestryMeta): Required<Pick<AncestryMeta, 'jade' | 'gacha' | 'manuals' | 'pages'>> {
  meta.jade ??= { free: 0, paidTest: 0 };
  meta.gacha ??= { pulls: 0, banners: {} };
  meta.manuals ??= {};
  meta.pages ??= 0;
  return meta as Required<Pick<AncestryMeta, 'jade' | 'gacha' | 'manuals' | 'pages'>>;
}

export function bannerState(meta: AncestryMeta, banner: BannerId): { wish?: string; sinceWish: number; total: number } {
  const g = ensure(meta).gacha;
  g.banners[banner] ??= { sinceWish: 0, total: 0 };
  return g.banners[banner]!;
}

/** 揀心願（要喺呢個池範圍入面）；保底進度保留 */
export function setWish(meta: AncestryMeta, banner: BannerId, artId: string): boolean {
  if (!wishPool(banner).includes(artId)) return false;
  if (!wishPool(banner, meta).includes(artId)) {
    const pool = schoolPoolForArt(banner, artId);
    if (!pool || !selectSchoolGachaPool(meta, banner, pool.id)) return false;
  }
  bannerState(meta, banner).wish = artId;
  return true;
}

/** 換流派／小冊只換出貨範圍；心願不在新冊就待重選，保底抽數照保留。 */
export function selectSchoolGachaPool(meta: AncestryMeta, banner: BannerId, poolId: string): boolean {
  const pool = schoolGachaPools(banner).find(pool => pool.id === poolId);
  if (!pool) return false;
  const m = ensure(meta);
  m.gacha.selection ??= {};
  m.gacha.selection[banner] = pool.id;
  const b = bannerState(meta, banner);
  if (b.wish && !pool.arts.includes(b.wish)) delete b.wish;
  return true;
}

/** 呢個池而家用得幾多玉石 */
export function spendableJade(meta: AncestryMeta, banner: BannerId): number {
  const j = ensure(meta).jade;
  return BANNERS[banner].paidOnly ? j.paidTest : j.free + j.paidTest;
}

export interface ArtPullResult {
  /** 舊演出資料冇kind仍視為武功；新結果會明示。 */
  kind?: 'art';
  id: string;
  /** 外功：抽中第幾卷（1–7）；內功／輕功冇 */
  vol?: number;
  isNew: boolean;
  isWish: boolean;
  isPremium: boolean;
  /** 重複結果已自動入帳的書頁，僅作展示。 */
  duplicatePages?: number;
  /** 重複冊已儲起作突破 */
  forBreak?: boolean;
}

export interface PagesPullResult {
  kind: 'pages';
  id: 'manual-pages';
  pages: number;
  vol?: never;
  isNew: false;
  isWish: false;
  isPremium: false;
}

export type PullResult = ArtPullResult | PagesPullResult;

/** 呢次抽取會點扣（江湖池先玉石、珍本池先翡翠）。只供顯示，扣法同 pull 一致。 */
export function pullCostSplit(meta: AncestryMeta, banner: BannerId, n: number): { jade: number; feicui: number } {
  const cost = GACHA_COST_PER_PULL * n;
  const free = meta.jade?.free ?? 0, paid = meta.jade?.paidTest ?? 0;
  if (BANNERS[banner].paidOnly) return { jade: 0, feicui: cost };
  if (free + paid < cost) return { jade: cost, feicui: 0 };
  const feicui = BANNERS[banner].paidFirst ? Math.min(paid, cost) : Math.max(0, cost - free);
  return { jade: cost - feicui, feicui };
}

/** 抽 n 次；玉石唔夠就一次都唔抽，返回 null */
export function pull(meta: AncestryMeta, banner: BannerId, n: number): PullResult[] | null {
  if (!Number.isSafeInteger(n) || n <= 0) return null;
  const m = ensure(meta);
  const cost = GACHA_COST_PER_PULL * n;
  if (spendableJade(meta, banner) < cost) return null;
  // 扣玉石：江湖池先扣免費；珍本池先扣舊付費額度
  if (BANNERS[banner].paidOnly) m.jade.paidTest -= cost;
  else if (BANNERS[banner].paidFirst) {
    const fromPaid = Math.min(m.jade.paidTest, cost);
    m.jade.paidTest -= fromPaid;
    m.jade.free -= cost - fromPaid;
  } else {
    const fromFree = Math.min(m.jade.free, cost);
    m.jade.free -= fromFree;
    m.jade.paidTest -= cost - fromFree;
  }
  const b = bannerState(meta, banner);
  const pool = activeSchoolGachaPool(meta, banner);
  m.gacha.selection ??= {};
  m.gacha.selection[banner] = pool.id;
  const out: PullResult[] = [];
  for (let i = 0; i < n; i++) {
    const rng = createRng(0x9e3779b1 ^ (m.gacha.pulls + 1) * 2654435761);
    // 派武功／書頁用獨立種子流；武功種類／七卷仍沿用原有抽取流。
    const rewardRng = createRng(0x85ebca6b ^ (m.gacha.pulls + 1) * 2654435761);
    m.gacha.pulls += 1;
    b.total += 1;
    let id: string;
    const wish = b.wish && wishPool(banner, meta).includes(b.wish) ? b.wish : undefined;
    const guaranteedWish = Boolean(wish) && b.sinceWish + 1 >= GACHA_WISH_PITY;
    if (!guaranteedWish && !rewardRng.chance(GACHA_ART_RATE)) {
      m.pages += GACHA_PAGES_PER_PULL;
      b.sinceWish += 1;
      out.push({ kind: 'pages', id: 'manual-pages', pages: GACHA_PAGES_PER_PULL, isNew: false, isWish: false, isPremium: false });
      continue;
    }
    if (wish && (guaranteedWish || rng.chance(GACHA_WISH_RATE))) {
      id = wish;
    } else if (rng.chance(GACHA_RARE_RATE[banner])) {
      id = rng.pick(pool.rare);
    } else {
      id = rng.pick(pool.common);
    }
    const isWish = Boolean(wish) && id === wish;
    // 提前抽中心願：保底歸零；未中：累積
    b.sinceWish = isWish ? 0 : b.sinceWish + 1;
    if (hasVolumes(id)) {
      // 外功逐卷出：隨機一卷；已有呢卷＝重複本
      // 心願命中必出未有嘅冊（2026-12-27）；齊冊先會重複
      const missing = isWish ? ALL_VOLUMES.filter(v => !collectionVolumes(meta, id).includes(v)) : [];
      const vol = missing.length ? rng.pick(missing) : rng.nextInt(1, VOLUME_COUNT);
      const pagesBefore = m.pages;
      const isNew = addCollectionVolume(meta, id, vol);
      const forBreak = !isNew && (meta.pages ?? 0) === pagesBefore;
      out.push({ kind: 'art', id, vol, isNew, isWish, isPremium: isPremiumArt(id), ...(forBreak ? { forBreak } : !isNew ? { duplicatePages: PAGES_PER_DUPLICATE } : {}) });
      continue;
    }
    const owned = m.manuals[id];
    if (owned) m.pages += PAGES_PER_DUPLICATE;
    else m.manuals[id] = { stars: 0, copies: 0 };
    out.push({ kind: 'art', id, isNew: !owned, isWish, isPremium: isPremiumArt(id), ...(owned ? { duplicatePages: PAGES_PER_DUPLICATE } : {}) });
  }
  return out;
}

/**
 * 藏本升階（最多 MANUAL_MAX_STARS）：扣書頁；第 4、5 階另扣今世銀兩。
 * @param character 今世角色（要銀兩嗰幾階必須提供）
 */
export function upgradeManual(meta: AncestryMeta, id: string, character?: { money: number }): boolean {
  const e = ensure(meta).manuals[id];
  const cost = manualUpgradeCost(meta, id);
  const silver = manualUpgradeSilver(meta, id);
  if (!e || cost === null || (meta.pages ?? 0) < cost) return false;
  if (silver > 0 && (!character || character.money < silver)) return false;
  meta.pages! -= cost;
  if (silver > 0) character!.money -= silver;
  e.stars += 1;
  return true;
}

/** 下一階銀兩成本（0＝唔使銀兩） */
export function manualUpgradeSilver(meta: AncestryMeta, id: string): number {
  const e = meta.manuals?.[id];
  return e ? MANUAL_STAR_SILVER_COSTS[e.stars] ?? 0 : 0;
}

/** 今日仲可以用書頁換幾多次淬鐵 */
export function pageIronLeft(meta: AncestryMeta, now: number): number {
  const used = meta.pageIron?.day === economyDay(now) ? meta.pageIron.count : 0;
  return Math.max(0, PAGES_TO_IRON.dailyLimit - used);
}

/** 書頁換淬鐵：扣帳戶書頁，入今世角色淬鐵；回傳換到幾多淬鐵（0＝書頁唔夠或今日用完） */
export function exchangePagesForIron(meta: AncestryMeta, character: { quenchIron?: number }, now: number): number {
  if (pageIronLeft(meta, now) <= 0 || (meta.pages ?? 0) < PAGES_TO_IRON.pages) return 0;
  const day = economyDay(now);
  const used = meta.pageIron?.day === day ? meta.pageIron.count : 0;
  ensure(meta).pages -= PAGES_TO_IRON.pages;
  character.quenchIron = Math.max(0, Math.floor(character.quenchIron ?? 0)) + PAGES_TO_IRON.iron;
  meta.pageIron = { day, count: used + 1 };
  return PAGES_TO_IRON.iron;
}

/** 下一階書頁成本；未收藏或已滿階不提供升階。 */
export function manualUpgradeCost(meta: AncestryMeta, id: string): number | null {
  const e = meta.manuals?.[id];
  return e ? MANUAL_STAR_PAGE_COSTS[e.stars] ?? null : null;
}

/** 重複本轉書頁 */
export function pulpManual(meta: AncestryMeta, id: string): boolean {
  const m = ensure(meta);
  const e = m.manuals[id];
  if (!e || e.copies < 1) return false;
  e.copies -= 1;
  m.pages += PAGES_PER_DUPLICATE;
  return true;
}

/** 書頁換一門免費池武學（換唔到珍本奇功） */
export function exchangePages(meta: AncestryMeta, id: string, volume?: number): boolean {
  const m = ensure(meta);
  if (!FREE_POOL.includes(id) || m.pages < PAGES_PER_EXCHANGE) return false;
  if (hasVolumes(id)) {
    if (!Number.isInteger(volume) || volume! < 1 || volume! > VOLUME_COUNT) return false;
    // 已有卷不扣頁、不轉重複；舊整本視作七卷全部已持有。
    const entry = m.manuals[id];
    if (entry && (!entry.vols || entry.vols.includes(volume!))) return false;
    m.pages -= PAGES_PER_EXCHANGE;
    addCollectionVolume(meta, id, volume!);
    return true;
  }
  if (m.manuals[id]) return false;
  m.pages -= PAGES_PER_EXCHANGE;
  m.manuals[id] = { stars: 0, copies: 0 };
  return true;
}

/** 今日已經領過測試額度（同每日任務一樣，香港時間凌晨四時換日） */
export function testPaidJadeClaimedToday(meta: AncestryMeta, now: number): boolean {
  return meta.jade?.testDay === economyDay(now);
}

/** 測試版：每日領一次付費玉石測試額度（唔係真錢，分開記帳）；今日領過就回傳 0 */
export function grantTestPaidJade(meta: AncestryMeta, now: number): number {
  // 2026-12-24 平衡檢視：玩家定即刻停派，已領照保留
  if (!TEST_PAID_JADE_GRANT_ENABLED || testPaidJadeClaimedToday(meta, now)) return 0;
  const jade = ensure(meta).jade;
  jade.paidTest += TEST_PAID_JADE_GRANT;
  jade.testDay = economyDay(now);
  return TEST_PAID_JADE_GRANT;
}

/** 今日仲可以用銀兩換幾多次書頁 */
export function silverPagesLeft(meta: AncestryMeta, now: number): number {
  const used = meta.silverPages?.day === economyDay(now) ? meta.silverPages.count : 0;
  return Math.max(0, TEST_SILVER_SINKS.pagesDailyLimit - used);
}

/**
 * 銀兩換書頁（審計 B4）：扣今世角色銀兩，入帳戶書頁；每日有上限。
 * 回傳換到幾多頁（0＝銀兩唔夠或今日用完）。
 */
export function exchangeSilverForPages(meta: AncestryMeta, character: { money: number }, now: number): number {
  if (silverPagesLeft(meta, now) <= 0 || character.money < TEST_SILVER_SINKS.pagesSilverCost) return 0;
  const day = economyDay(now);
  const used = meta.silverPages?.day === day ? meta.silverPages.count : 0;
  character.money -= TEST_SILVER_SINKS.pagesSilverCost;
  ensure(meta).pages += TEST_SILVER_SINKS.pagesPerExchange;
  meta.silverPages = { day, count: used + 1 };
  return TEST_SILVER_SINKS.pagesPerExchange;
}

/** 免費玉石入帳 */
export function addFreeJade(meta: AncestryMeta, amount: number): void {
  if (!(amount > 0)) return;
  ensure(meta).jade.free += Math.floor(amount);
}

/** 秘笈升階數（畀角色鏡像用） */
export function manualStarMap(meta: AncestryMeta): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, e] of Object.entries(meta.manuals ?? {})) if (e.stars > 0) out[id] = e.stars;
  return out;
}
