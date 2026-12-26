import type { LifeGameState } from '@interfaces/lifeEngine';
import type { PracticeActionId } from './actions';
import { PRACTICE_SILVER_BASE, PRACTICE_SILVER_STEP } from '@data/redesign/practiceParams';

export const PRACTICE_DAILY_LIMITS = {
  training: 3, arts: 3, sect: 3, leisure: 3, services: 3, donation: 1,
} as const;

export type PracticeQuota = keyof typeof PRACTICE_DAILY_LIMITS;
const DAY_MS = 24 * 3600_000;
// 香港時間凌晨四時，即 UTC 前一日二十時。
const RESET_OFFSET_MS = 4 * 3600_000;

const QUOTA_NAMES: Record<PracticeQuota, string> = {
  training: '習武', arts: '雅藝', sect: '門務', leisure: '閒暇', services: '鎮上服務', donation: '捐獻',
};

/** 各類活動計各自次數；離開門派同換裝屬管理操作。 */
export function practiceQuotaFor(action: PracticeActionId): PracticeQuota | undefined {
  switch (action) {
    case 'train_martial':
    case 'train_internal':
    case 'train_qinggong':
    case 'temper_body':
      return 'training';
    case 'study_art':
      return 'arts';
    case 'sect_donate':
      return 'donation';
    case 'sect_leave':
    case 'sect_trial':
    case 'equip_best':
      return undefined;
    case 'drink_wine':
    case 'seek_child':
    case 'designate_heir':
    case 'seek_master':
      return 'leisure';
    case 'heal':
    case 'heal_full':
    case 'forge':
    case 'forge_fine':
      return 'services';
    default:
      return 'sect';
  }
}

/** 付銀兩、唔限次數嘅類別（2026-12-26） */
export const PAID_PRACTICE: ReadonlySet<PracticeQuota> = new Set<PracticeQuota>(['training', 'arts', 'leisure']);
export const isPaidPractice = (q: PracticeQuota | undefined): boolean => Boolean(q && PAID_PRACTICE.has(q));

/** 今日已撳幾多次（換日歸零） */
export function practiceUsedToday(state: LifeGameState, quota: PracticeQuota, now = Date.now()): number {
  const flags = state.character.flags;
  const day = Number(flags[`practice_${quota}_day`] ?? -1);
  return day >= quotaDay(now) ? Number(flags[`practice_${quota}_used`] ?? 0) : 0;
}

/** 今次要幾多兩：基本價 × 境界倍數 × 1.15^今日已撳 */
export function practiceSilverCost(state: LifeGameState, quota: PracticeQuota, now = Date.now()): number {
  const tierMul = Math.max(1, (state.character.cultivation?.tier ?? 0) + 1);
  return Math.round(PRACTICE_SILVER_BASE * tierMul * PRACTICE_SILVER_STEP ** practiceUsedToday(state, quota, now));
}

function quotaDay(now: number): number {
  return Math.floor((now + RESET_OFFSET_MS) / DAY_MS);
}

/** 今日餘額；舊檔冇日戳時由新一日全額開始。時間倒轉唔會補次數。 */
export function practiceRemaining(state: LifeGameState, quota: PracticeQuota, now = Date.now()): number {
  if (PAID_PRACTICE.has(quota)) return Infinity;
  const flags = state.character.flags;
  const day = Number(flags[`practice_${quota}_day`] ?? -1);
  const used = day >= quotaDay(now) ? Number(flags[`practice_${quota}_used`] ?? 0) : 0;
  return Math.max(0, PRACTICE_DAILY_LIMITS[quota] - used);
}

/** 在資格確認後扣一次，並回傳結算提示。 */
export function spendPractice(state: LifeGameState, quota: PracticeQuota, now: number): string {
  const flags = state.character.flags;
  if (PAID_PRACTICE.has(quota)) {
    const cost = practiceSilverCost(state, quota, now);
    const used = practiceUsedToday(state, quota, now);
    state.character.money -= cost;
    flags[`practice_${quota}_day`] = quotaDay(now);
    flags[`practice_${quota}_used`] = used + 1;
    return `銀兩－${cost}`;
  }
  const remaining = practiceRemaining(state, quota, now) - 1;
  const key = `practice_${quota}_day`;
  flags[key] = Math.max(Number(flags[key] ?? -1), quotaDay(now));
  flags[`practice_${quota}_used`] = PRACTICE_DAILY_LIMITS[quota] - remaining;
  return `今日${QUOTA_NAMES[quota]}尚餘 ${remaining} 次。`;
}

/** 由同一個日限產生按鈕及結算提示。 */
export function practiceQuotaBlock(state: LifeGameState, quota: PracticeQuota, now = Date.now()): string | null {
  if (PAID_PRACTICE.has(quota)) {
    const cost = practiceSilverCost(state, quota, now);
    return state.character.money >= cost ? null : `此項需銀${cost}兩，尚欠${cost - state.character.money}兩。`;
  }
  return practiceRemaining(state, quota, now) > 0
    ? null : `今日${QUOTA_NAMES[quota]}次數已盡，明日再來。`;
}
