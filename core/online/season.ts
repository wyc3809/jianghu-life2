/**
 * 多人賽季段位同仇敵（第 104 項第二期；規則見 design/gdd/multiplayer-season.md §3.4–3.5）。
 * 純函數：伺服器喺戰鬥結算時呼叫（core/online/rules.ts），唔信客戶端。
 * 每月一季（香港凌晨四時換日，同 economyDay）；換季降兩段落到該段最低分，
 * 上季最高段嘅玉石即時計入 jadeEarnedTotal（帳戶高水位收據領取），鍛造台記入 seasonRewards 由前端領。
 */
import type { OnlinePlayer, OnlineWorld } from '@interfaces/online';
import { economyDay } from '@core/life/accountEconomy';
import {
  REVENGE_WINDOW_MS, SEASON_BOARD_SIZE, SEASON_DROP_TIERS, SEASON_LOSS, SEASON_REVENGE_MUL, SEASON_TIERS, SEASON_WIN,
} from '@data/redesign/seasonParams';

/** 賽季鍵：'YYYY-MM'（香港凌晨四時換日） */
export function seasonKey(now: number): string {
  return economyDay(now).slice(0, 7);
}

/** 分數 → 段（0–5） */
export function seasonTierIndex(points: number): number {
  let idx = 0;
  SEASON_TIERS.forEach((t, i) => { if (points >= t.min) idx = i; });
  return idx;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 贏輸分（贏為正、輸為負）；revenge 只影響贏分 */
export function seasonDelta(myTier: number, theirTier: number, won: boolean, revenge = false): number {
  if (won) {
    const base = clamp(SEASON_WIN.base + SEASON_WIN.step * (theirTier - myTier), SEASON_WIN.min, SEASON_WIN.max);
    return Math.round(base * (revenge ? SEASON_REVENGE_MUL : 1));
  }
  const loss = clamp(SEASON_LOSS.base + SEASON_LOSS.step * (myTier - theirTier), SEASON_LOSS.min, SEASON_LOSS.max);
  return -(myTier === 0 ? Math.min(loss, SEASON_LOSS.firstTierMax) : loss);
}

/**
 * 確保玩家喺目前賽季：未有紀錄就開新；換季就結算上季（玉石即入、鍛造台待領）再降段。
 * 回傳 true＝有改動。
 */
export function ensureSeason(p: OnlinePlayer, now: number): boolean {
  const key = seasonKey(now);
  if (!p.season) { p.season = { key, points: 0, best: 0 }; return true; }
  if (p.season.key === key) return false;
  const endTier = seasonTierIndex(p.season.points);
  const best = Math.max(p.season.best, endTier);
  const reward = SEASON_TIERS[best]!;
  p.jadeEarnedTotal = (p.jadeEarnedTotal ?? 0) + reward.jade;
  p.seasonRewards = [...(p.seasonRewards ?? []), { key: p.season.key, tier: best, jade: reward.jade, table: reward.table }].slice(-6);
  const dropTo = Math.max(0, endTier - SEASON_DROP_TIERS);
  p.season = { key, points: SEASON_TIERS[dropTo]!.min, best: dropTo };
  return true;
}

/** 加減分（唔低過 0），更新本季最高段；回傳實際變動 */
export function applySeasonPoints(p: OnlinePlayer, delta: number): number {
  const s = p.season!;
  const next = Math.max(0, s.points + delta);
  const real = next - s.points;
  s.points = next;
  s.best = Math.max(s.best, seasonTierIndex(next));
  return real;
}

/** 守方輸咗：攻方入仇敵名單（同一人再贏刷新 24 小時、可再復仇） */
export function addEnemy(defender: OnlinePlayer, attacker: OnlinePlayer, at: number): void {
  const list = (defender.enemies ?? []).filter((e) => e.id !== attacker.id && e.until > at);
  list.push({ id: attacker.id, name: attacker.character.name, until: at + REVENGE_WINDOW_MS, used: false });
  defender.enemies = list.slice(-20);
}

/** 可復仇嘅仇敵（未用、未過期） */
export function liveEnemy(p: OnlinePlayer, id: string, now: number) {
  return (p.enemies ?? []).find((e) => e.id === id && !e.used && e.until > now) ?? null;
}

/**
 * 本季排行：只計本季有分嘅人，分數高先；同分按名次（rank 細先）。
 * myRank＝自己喺全部本季玩家入面嘅名次（冇分＝null）。
 */
export function seasonBoard(world: OnlineWorld, user: string, now: number) {
  const key = seasonKey(now);
  const ranked = Object.values(world.players)
    .filter((p) => p.season?.key === key && p.season.points > 0)
    .sort((a, b) => b.season!.points - a.season!.points || a.rank - b.rank);
  const mine = ranked.findIndex((p) => p.id === user);
  return {
    key,
    top: ranked.slice(0, SEASON_BOARD_SIZE).map((p) => ({ id: p.id, name: p.character.name, points: p.season!.points })),
    myRank: mine >= 0 ? mine + 1 : null,
  };
}
