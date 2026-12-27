/** 三派相剋同武學特色上限（玩家定 2026-12-27：剋中傷害多 15%、被剋少 15%，所有戰鬥生效）。 */
import type { RosterSchool } from './artRoster';

export const SCHOOL_COUNTER_BONUS = 0.15;
/** 邊派剋邊派：血戰剋金剛、金剛剋逍遙、逍遙剋血戰 */
export const SCHOOL_BEATS: Readonly<Record<RosterSchool, RosterSchool>> = {
  xueren: 'jingang', jingang: 'qingling', qingling: 'xueren',
};
/** 一句講明點解剋到 */
export const SCHOOL_COUNTER_REASON: Readonly<Record<RosterSchool, string>> = {
  xueren: '流血穿防，硬功難擋',
  jingang: '以靜制動，反震快招',
  qingling: '閃開來刀，便無血可汲',
};

/** 護體最多疊到氣血上限幾成 */
export const WARD_CAP_RATIO = 0.15;
/** 乘勝：對手氣血低過呢個比例 */
export const EXECUTE_HP_RATIO = 0.3;
/** 翻身：自身氣血低過呢個比例 */
export const RALLY_HP_RATIO = 0.3;

/** 內功輕功場上特色總和上限 */
export const ART_PASSIVE_CAPS = {
  attackPct: 0.3, lifesteal: 0.12, lowHpAttack: 0.6, hpRegen: 0.04, startWard: 0.3, controlResist: 0.6,
  rally: 0.4, opener: 1, dodgeQi: 0.1, counter: 0.6, phantom: 3,
} as const;
