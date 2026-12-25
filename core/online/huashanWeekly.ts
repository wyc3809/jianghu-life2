/**
 * 華山論劍·全服真人週賽（2026-12-25 玩家要求：純真人配對）。
 *
 * - 本週內報名（已入籍江湖嘅真人），換週時伺服器一次過抽籤。
 * - 按戰力排序分組，每組最多八人；人數唔夠就輪空直接晉級，籤表入面冇假人。
 * - 對打由伺服器用報名者嘅對戰配搭模擬（simulateContestDuel），種子由屆別同場次推算，前端可重播同一結果。
 * - 每組決賽結果上江湖快報；被抽中嘅人冇得失（唔扣分、唔派獎），獎勵由參賽者自己領。
 * - 只保留最近一屆結果，避免共用世界資料無限變大。
 */
import type { ContestantBuild, HuashanBracketMatch, LifeCharacter, LifeGameState } from '@interfaces/lifeEngine';
import type { OnlineWorld } from '@interfaces/online';
import { combatRating } from '../life/combatRating';
import { simulateContestDuel } from '../life/duelSim';
import { getHuashanSeasonKey, snapshotContestantFromLife, HUASHAN_MIN_MARTIAL } from '../life/huashan';
import { createRng } from '../random';
import { pushNews } from './news';
import { SIJUE_KEYS, SIJUE_LABEL, SIJUE_TURN_MS, type SijueKey } from '@data/redesign/sijueParams';

export const HUASHAN_GROUP_SIZE = 8;
const ROUND_NAME: Record<1 | 2 | 3, string> = { 1: '八強戰', 2: '四絕戰', 3: '決賽' };
/** 季軍戰場次編號（round 3，排喺決賽之前） */
export const HUASHAN_BRONZE_ID = 'r3t';
const GROUP_NAMES = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
/** 籤位：先填每場嘅 a 方，四人以上就唔會有空對空 */
const SLOT_ORDER = [0, 2, 4, 6, 1, 3, 5, 7];

export interface OnlineHuashanGroup {
  name: string;
  contestants: Record<string, ContestantBuild>;
  /** aId／bId 空字串＝輪空 */
  matches: HuashanBracketMatch[];
}

export interface OnlineHuashanPlace {
  group: number;
  /** 0＝人數不足未開 */
  placement: number;
  /** 真正打贏嘅輪次（輪空唔計） */
  wins: (1 | 2 | 3)[];
}

/** 華山四絕揀稱號：甲組頭四名按名次輪流揀，唔可以撞 */
export interface OnlineSijue {
  /** 揀選屬於邊屆（同 last.season） */
  season: string;
  /** 按名次排好嘅帳戶（最多四個） */
  order: string[];
  names: Record<string, string>;
  openAt: number;
  picks: Record<string, { key: SijueKey; at: number }>;
}

export interface SijueRow {
  id: string;
  name: string;
  placement: number;
  start: number;
  end: number;
  key?: SijueKey;
  /** 時限過咗冇揀，自動派 */
  auto?: boolean;
}

export interface OnlineHuashan {
  season: string;
  entrants: string[];
  sijue?: OnlineSijue;
  last?: { season: string; groups: OnlineHuashanGroup[]; place: Record<string, OnlineHuashanPlace> };
}

/** 前端論劍頁用：本週報名狀態＋自己上一屆籤表 */
export interface OnlineHuashanView {
  /** 自己嘅帳戶編號（籤表認自己用） */
  me: string;
  season: string;
  /** 本週華山四絕（上屆甲組頭四名） */
  sijue?: { season: string; rows: SijueRow[]; now: number };
  joined: boolean;
  entrants: number;
  last?: { season: string; group: OnlineHuashanGroup; place: OnlineHuashanPlace };
}

export function huashanGroupLabel(i: number): string {
  return `${GROUP_NAMES[i] ?? String(i + 1)}組`;
}

/** 場次種子：屆別＋組＋場次，伺服器同前端計出同一個數 */
export function huashanMatchSeed(season: string, group: number, matchId: string): number {
  let h = 2166136261;
  for (const ch of `${season}:${group}:${matchId}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h || 1;
}

/** 線上人物 → 論劍出戰資料（用對戰配搭） */
export function onlineContestant(id: string, character: LifeCharacter): ContestantBuild {
  const build = snapshotContestantFromLife({ character } as LifeGameState);
  build.id = id;
  build.isPlayer = false;
  return build;
}

function power(character: LifeCharacter): number {
  try { return combatRating({ character } as LifeGameState); } catch { return character.martial; }
}

/** 按戰力排好嘅名單分成均勻嘅組（每組最多八人） */
export function splitGroups<T>(sorted: T[], size = HUASHAN_GROUP_SIZE): T[][] {
  if (!sorted.length) return [];
  const k = Math.ceil(sorted.length / size);
  const base = Math.floor(sorted.length / k), extra = sorted.length % k;
  const out: T[][] = [];
  let at = 0;
  for (let i = 0; i < k; i += 1) {
    const n = base + (i < extra ? 1 : 0);
    out.push(sorted.slice(at, at + n));
    at += n;
  }
  return out;
}

/** 輸咗嗰輪決定名次；人少嘅組唔會排到超過組內人數 */
function placementFor(lostRound: 1 | 2 | 3 | null, groupSize: number): number {
  if (lostRound === null) return 1;
  const p = lostRound === 3 ? 2 : lostRound === 2 ? 4 : 8;
  return Math.min(p, groupSize);
}

/** 一組八強單淘汰：抽籤、輪空、逐場模擬 */
export function runHuashanGroup(season: string, index: number, ids: string[], builds: Record<string, ContestantBuild>): { group: OnlineHuashanGroup; place: Record<string, OnlineHuashanPlace> } {
  const rng = createRng(huashanMatchSeed(season, index, 'draw'));
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = rng.nextInt(0, i);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const bronzePlace: Record<string, number> = {};
  const slots: string[] = Array(8).fill('');
  order.forEach((id, i) => { slots[SLOT_ORDER[i]!] = id; });
  const contestants: Record<string, ContestantBuild> = {};
  for (const id of ids) contestants[id] = builds[id]!;
  const matches: HuashanBracketMatch[] = [];
  const lost: Record<string, 1 | 2 | 3> = {};
  const wins: Record<string, (1 | 2 | 3)[]> = Object.fromEntries(ids.map((id) => [id, []]));
  const fight = (id: string, round: 1 | 2 | 3, aId: string, bId: string, title: string): HuashanBracketMatch => {
    const m: HuashanBracketMatch = { id, round, aId, bId, resolved: true };
    if (aId && bId) {
      const r = simulateContestDuel({ title: `華山論劍·${title}`, a: contestants[aId]!, b: contestants[bId]!, seed: huashanMatchSeed(season, index, id), aIsPlayer: false });
      m.winnerId = r.winnerId;
    } else if (aId || bId) {
      m.winnerId = aId || bId;
    }
    return m;
  };
  const semiLosers: string[] = [];
  let entrants = slots;
  for (const round of [1, 2, 3] as const) {
    const next: string[] = [];
    if (round === 3) {
      // 季軍戰（玩家定：第三位都要打）：兩個四絕戰敗者再比，勝者第三、負者第四；唔計玉石
      const bronze = fight(HUASHAN_BRONZE_ID, 3, semiLosers[0] ?? '', semiLosers[1] ?? '', '季軍戰');
      matches.push(bronze);
      for (const id of [bronze.aId, bronze.bId]) if (id) bronzePlace[id] = id === bronze.winnerId ? 3 : 4;
    }
    for (let i = 0; i < entrants.length; i += 2) {
      const aId = entrants[i]!, bId = entrants[i + 1]!;
      const id = round === 3 ? 'r3f' : `r${round}m${i / 2}`;
      const m = fight(id, round, aId, bId, ROUND_NAME[round]);
      if (aId && bId) {
        const loser = m.winnerId === aId ? bId : aId;
        lost[loser] = round;
        wins[m.winnerId!]!.push(round);
        if (round === 2) semiLosers[i / 2] = loser;
      }
      matches.push(m);
      next.push(m.winnerId ?? '');
    }
    entrants = next;
  }
  const place: Record<string, OnlineHuashanPlace> = {};
  for (const id of ids) {
    const p = bronzePlace[id] ?? placementFor(lost[id] ?? null, ids.length);
    place[id] = { group: index, placement: Math.min(p, ids.length), wins: wins[id]! };
  }
  return { group: { name: huashanGroupLabel(index), contestants, matches }, place };
}

/** 換週抽籤：有變動先回傳 true（要保存） */
export function settleHuashan(world: OnlineWorld, now: number): boolean {
  const season = getHuashanSeasonKey(new Date(now));
  const hs = world.huashan;
  if (!hs) { world.huashan = { season, entrants: [] }; return true; }
  if (hs.season === season) return false;
  const ids = hs.entrants.filter((id) => world.players[id]);
  const builds: Record<string, ContestantBuild> = {};
  const powers: Record<string, number> = {};
  for (const id of ids) {
    const c = world.players[id]!.character;
    builds[id] = onlineContestant(id, c);
    powers[id] = power(c);
  }
  const sorted = [...ids].sort((a, b) => powers[b]! - powers[a]! || a.localeCompare(b));
  const groups: OnlineHuashanGroup[] = [];
  const place: Record<string, OnlineHuashanPlace> = {};
  if (sorted.length === 1) {
    place[sorted[0]!] = { group: -1, placement: 0, wins: [] };
  } else {
    splitGroups(sorted).forEach((ids, i) => {
      const r = runHuashanGroup(hs.season, i, ids, builds);
      groups.push(r.group);
      Object.assign(place, r.place);
      const final = r.group.matches.find((m) => m.id === 'r3f');
      const champ = final?.winnerId;
      if (champ) {
        const name = r.group.contestants[champ]!.name;
        const loser = final.aId && final.bId ? (final.aId === champ ? final.bId : final.aId) : '';
        const multi = sorted.length > HUASHAN_GROUP_SIZE ? r.group.name : '';
        pushNews(world, now, 'huashan', loser
          ? `華山論劍${multi}決賽，${name}勝${r.group.contestants[loser]!.name}，奪得魁首。`
          : `${name}於華山論劍${multi}奪得魁首。`, [champ, ...(loser ? [loser] : [])]);
      }
    });
  }
  const first = groups[0];
  const order = first
    ? Object.keys(first.contestants).filter((id) => place[id]!.placement <= 4).sort((a, b) => place[a]!.placement - place[b]!.placement)
    : [];
  world.huashan = {
    season,
    entrants: [],
    last: { season: hs.season, groups, place },
    ...(order.length ? { sijue: { season: hs.season, order, names: Object.fromEntries(order.map((id) => [id, first!.contestants[id]!.name])), openAt: now, picks: {} } } : {}),
  };
  return true;
}

/** 輪流次序：每人一個時限；揀咗就即刻輪下一位。全部輪完後，冇揀嘅人按名次派剩低嘅稱號。 */
export function sijueRows(s: OnlineSijue, place: Record<string, OnlineHuashanPlace>, now: number): SijueRow[] {
  let start = s.openAt;
  const rows: SijueRow[] = [];
  for (const id of s.order) {
    const end = start + SIJUE_TURN_MS;
    const p = s.picks[id];
    rows.push({ id, name: s.names[id] ?? '？', placement: place[id]?.placement ?? 0, start, end, ...(p ? { key: p.key } : {}) });
    start = p && p.at < end ? Math.max(start, p.at) : end;
  }
  const over = rows.every((r) => r.key) || now >= (rows.at(-1)?.end ?? 0);
  if (over) {
    const taken = new Set(rows.map((r) => r.key).filter(Boolean));
    const free = SIJUE_KEYS.filter((k) => !taken.has(k));
    for (const r of rows) if (!r.key) { r.key = free.shift(); r.auto = true; }
  }
  return rows;
}

/** 本週四絕持有人：帳戶 → 稱號字 */
export function sijueHolders(world: OnlineWorld, now: number): Record<string, string> {
  const hs = world.huashan;
  if (!hs?.sijue || !hs.last) return {};
  return Object.fromEntries(sijueRows(hs.sijue, hs.last.place, now).filter((r) => r.key).map((r) => [r.id, SIJUE_LABEL[r.key!]]));
}

/** 四絕揀稱號：要輪到自己（或者自己時限已過但全部未輪完），稱號未被人揀 */
export function pickSijue(world: OnlineWorld, user: string, key: SijueKey, now: number): void {
  const hs = world.huashan;
  const s = hs?.sijue;
  if (!s || !hs.last) throw new Error('本週未有華山四絕。');
  const rows = sijueRows(s, hs.last.place, now);
  const row = rows.find((r) => r.id === user);
  if (!row) throw new Error('只有上屆甲組頭四名可以擇定稱號。');
  if (s.picks[user]) throw new Error('你已擇定稱號，不可更改。');
  if (row.auto) throw new Error('擇號時限已過，稱號已按名次派定。');
  if (now < row.start) throw new Error('未輪到你擇號，請待名次在前者先行擇定。');
  if (Object.values(s.picks).some((p) => p.key === key)) throw new Error('此稱號已有人擇定。');
  s.picks[user] = { key, at: now };
  pushNews(world, now, 'huashan', `${row.name}登華山四絕，自號「${SIJUE_LABEL[key]}」。`, [user]);
}

/** 報名本週論劍（重複報名只會更新出戰資料） */
export function joinHuashan(world: OnlineWorld, user: string): void {
  const me = world.players[user];
  if (!me) throw new Error('未有江湖身份。');
  if (me.character.martial < HUASHAN_MIN_MARTIAL) throw new Error(`武學需達 ${HUASHAN_MIN_MARTIAL} 以上。`);
  const hs = world.huashan!;
  if (!hs.entrants.includes(user)) hs.entrants.push(user);
}

export function huashanView(world: OnlineWorld, user: string, now = Date.now()): OnlineHuashanView {
  const hs = world.huashan ?? { season: '', entrants: [] };
  const mine = hs.last?.place[user];
  return structuredClone({
    me: user,
    season: hs.season,
    joined: hs.entrants.includes(user),
    entrants: hs.entrants.length,
    ...(hs.sijue && hs.last ? { sijue: { season: hs.sijue.season, rows: sijueRows(hs.sijue, hs.last.place, now), now } } : {}),
    ...(hs.last && mine ? { last: { season: hs.last.season, place: mine, group: mine.group >= 0 ? hs.last.groups[mine.group]! : { name: '', contestants: {}, matches: [] } } } : {}),
  });
}
