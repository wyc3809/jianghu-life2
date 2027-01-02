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
export const WARD_CAP_RATIO = 0.4;
/** 乘勝：對手氣血低過呢個比例 */
export const EXECUTE_HP_RATIO = 0.3;
/** 先聲、搶先：對手氣血高過呢個比例 */
export const OPENER_HP_RATIO = 0.7;
/** 流血可以疊幾多層；每層＝自己攻擊 × 招式 bleedRatio × 招式威力倍率 */
export const BLEED_STACK_CAP = 6;
/** 破綻維持幾多回合 */
export const SUNDER_TURNS = 2;
/** 精準：暴擊率總上限；回合制交手暴擊倍率 */
export const ART_CRIT_CAP = 0.8;
export const ART_CRIT_MUL = 1.85;
/** 演武台反震至少＝自己攻擊 × 反震率 × 呢個數（敵人攻擊遠低於佢自己氣血，按受傷反彈等於冇） */
export const SPAR_REFLECT_ATK = 6;
/** 翻身：自身氣血低過呢個比例 */
export const RALLY_HP_RATIO = 0.3;

/** 內功輕功場上特色總和上限 */
export const ART_PASSIVE_CAPS = {
  attackPct: 0.8, lifesteal: 0.2, lowHpAttack: 2, hpRegen: 0.15, startWard: 0.8, controlResist: 0.9,
  rally: 0.8, opener: 2, dodgeQi: 0.25, counter: 3, phantom: 6, qiPower: 0.6, critBonus: 0.5,
} as const;
