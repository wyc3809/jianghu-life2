/**
 * 演武主角同存檔氣血嘅同步（2026-12-20 修正「回一啖血」）。
 *
 * 演武每次出招都會將血量寫入存檔；角色數值（換裝、突破）一變，演武主角要重算。
 * 舊做法一律用存檔血量覆蓋，但存檔可能慢過演武台（演武台已經再扣咗血），會無端回血。
 * 新做法：存檔血量同上次演武同步嘅一樣＝冇外部改動，保留演武台自己嘅血量；
 * 外部（事件、丹藥、過月）改過先跟存檔。
 */
import type { LifeGameState } from '@interfaces/lifeEngine';
import { sparHeroStats, type SparDuel } from './sparDuel';

const SYNCED = new WeakMap<SparDuel, number>();

/** 記低今場演武最後寫入存檔嘅氣血 */
export function markSparSynced(duel: SparDuel, health: number | undefined): void {
  if (health !== undefined && Number.isFinite(health)) SYNCED.set(duel, health);
}

/** 按最新角色數值更新演武主角，按上面規則決定用邊個血量 */
export function sparSetHeroKeepingHp(duel: SparDuel, st: LifeGameState): void {
  const health = st.character.health;
  if (SYNCED.get(duel) === health) duel.setHero(sparHeroStats(st));
  else duel.setHero(sparHeroStats(st), health);
  SYNCED.set(duel, health);
}
