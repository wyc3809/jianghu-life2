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

export const HUASHAN_GROUP_SIZE = 8;
const ROUND_NAME: Record<1 | 2 | 3, string> = { 1: '八強戰', 2: '四絕戰', 3: '決賽' };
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

export interface OnlineHuashan {
  season: string;
  entrants: string[];
  last?: { season: string; groups: OnlineHuashanGroup[]; place: Record<string, OnlineHuashanPlace> };
}

/** 前端論劍頁用：本週報名狀態＋自己上一屆籤表 */
export interface OnlineHuashanView {
  /** 自己嘅帳戶編號（籤表認自己用） */
  me: string;
  season: string;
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
  const slots: string[] = Array(8).fill('');
  order.forEach((id, i) => { slots[SLOT_ORDER[i]!] = id; });
  const contestants: Record<string, ContestantBuild> = {};
  for (const id of ids) contestants[id] = builds[id]!;
  const matches: HuashanBracketMatch[] = [];
  const lost: Record<string, 1 | 2 | 3> = {};
  const wins: Record<string, (1 | 2 | 3)[]> = Object.fromEntries(ids.map((id) => [id, []]));
  let entrants = slots;
  for (const round of [1, 2, 3] as const) {
    const next: string[] = [];
    for (let i = 0; i < entrants.length; i += 2) {
      const aId = entrants[i]!, bId = entrants[i + 1]!;
      const id = round === 3 ? 'r3f' : `r${round}m${i / 2}`;
      const m: HuashanBracketMatch = { id, round, aId, bId, resolved: true };
      if (aId && bId) {
        const r = simulateContestDuel({ title: `華山論劍·${ROUND_NAME[round]}`, a: contestants[aId]!, b: contestants[bId]!, seed: huashanMatchSeed(season, index, id), aIsPlayer: false });
        m.winnerId = r.winnerId;
        lost[r.loserId] = round;
        wins[r.winnerId]!.push(round);
      } else if (aId || bId) {
        m.winnerId = aId || bId;
      }
      matches.push(m);
      next.push(m.winnerId ?? '');
    }
    entrants = next;
  }
  const place: Record<string, OnlineHuashanPlace> = {};
  for (const id of ids) place[id] = { group: index, placement: placementFor(lost[id] ?? null, ids.length), wins: wins[id]! };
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
      const final = r.group.matches.find((m) => m.round === 3);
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
  world.huashan = { season, entrants: [], last: { season: hs.season, groups, place } };
  return true;
}

/** 報名本週論劍（重複報名只會更新出戰資料） */
export function joinHuashan(world: OnlineWorld, user: string): void {
  const me = world.players[user];
  if (!me) throw new Error('未有江湖身份。');
  if (me.character.martial < HUASHAN_MIN_MARTIAL) throw new Error(`武學需達 ${HUASHAN_MIN_MARTIAL} 以上。`);
  const hs = world.huashan!;
  if (!hs.entrants.includes(user)) hs.entrants.push(user);
}

export function huashanView(world: OnlineWorld, user: string): OnlineHuashanView {
  const hs = world.huashan ?? { season: '', entrants: [] };
  const mine = hs.last?.place[user];
  return structuredClone({
    me: user,
    season: hs.season,
    joined: hs.entrants.includes(user),
    entrants: hs.entrants.length,
    ...(hs.last && mine ? { last: { season: hs.last.season, place: mine, group: mine.group >= 0 ? hs.last.groups[mine.group]! : { name: '', contestants: {}, matches: [] } } } : {}),
  });
}
