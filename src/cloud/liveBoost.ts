/**
 * 野外掛機修為加成（2026-11-30 第 107 項）：同遊頁開住、伺服器確認身處野外頻道嗰陣，
 * 在線修為 ×WILD_XP_MUL。每次同遊心跳成功（約 5 秒）就續期；過咗期（離開、斷線、轉安全頻道）即停。
 * 離線修為唔加（同「離線回安全頻道」一致）。
 */
import { WILD_XP_MUL } from '@data/redesign/liveRoomParams';

let wildUntil = 0;

/** 同遊心跳確認身處野外：續期到 until（毫秒時間戳） */
export function markWildPresence(until: number): void {
  wildUntil = Math.max(wildUntil, until);
}

/** 離開野外或者離開同遊：即刻停止加成 */
export function clearWildPresence(): void {
  wildUntil = 0;
}

/** 而家修為倍數（1 或 WILD_XP_MUL） */
export function wildXpMultiplier(now = Date.now()): number {
  return now < wildUntil ? WILD_XP_MUL : 1;
}
