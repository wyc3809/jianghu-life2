/** 演武台關卡首領：每 20 關一個，每日限次；普通關唔受影響。 */
import type { LifeGameState } from '@interfaces/lifeEngine';
import { SPAR_GATE_DAILY_TRIES, SPAR_GATE_ATK_SHARE, SPAR_GATE_EVERY, SPAR_GATE_HP } from '@data/redesign/gateParams';
import { economyDay } from './accountEconomy';

/** 主線最後一關（同 sparDuel 嘅 SPAR_CAMPAIGN_END 一致，測試核對；唔 import 免循環） */
export const SPAR_GATE_LAST = 260;

export function isSparGate(stage: number): boolean {
  return stage >= SPAR_GATE_EVERY && stage <= SPAR_GATE_LAST && stage % SPAR_GATE_EVERY === 0;
}

/** 關卡首領額外倍率；非關卡＝1 */
export function sparGatePower(stage: number): { hp: number; atk: number } {
  if (!isSparGate(stage)) return { hp: 1, atk: 1 };
  const hp = SPAR_GATE_HP[stage / SPAR_GATE_EVERY - 1] ?? 1;
  return { hp, atk: 1 + (hp - 1) * SPAR_GATE_ATK_SHARE };
}

/** 今日仲可以挑戰幾多次關卡首領 */
export function gateTriesLeft(state: LifeGameState, now: number): number {
  const f = state.character.flags;
  return f.spar_gate_day === economyDay(now) ? Math.max(0, SPAR_GATE_DAILY_TRIES - Number(f.spar_gate_used ?? 0)) : SPAR_GATE_DAILY_TRIES;
}

/** 記低今關最接近過關嗰次（首領剩幾多成）；回傳之前最好成績，未打過＝null */
export function recordGateLoss(state: LifeGameState, stage: number, hpLeft: number): number | null {
  const f = state.character.flags;
  const before = f.spar_gate_low_stage === stage ? Number(f.spar_gate_low) : null;
  const left = Math.min(1, Math.max(0, hpLeft));
  f.spar_gate_low_stage = stage;
  f.spar_gate_low = before === null ? left : Math.min(before, left);
  return before;
}

/** 開始挑戰：關卡首領扣一次；用完就回傳 false，唔改存檔 */
export function startGateTry(state: LifeGameState, stage: number, now: number): boolean {
  if (!isSparGate(stage)) return true;
  const left = gateTriesLeft(state, now);
  if (left <= 0) return false;
  const f = state.character.flags;
  f.spar_gate_day = economyDay(now);
  f.spar_gate_used = SPAR_GATE_DAILY_TRIES - left + 1;
  return true;
}
