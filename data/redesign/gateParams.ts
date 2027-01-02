/** 關卡首領同品階威力（2027-01-01 玩家定案；查證 production/balance/too-easy-ea0167.md） */
import type { Grade } from './grades';

/** 演武台每幾多關一個關卡首領 */
export const SPAR_GATE_EVERY = 20;
/** 歷來第一次打贏每個關卡首領加發玉石（連原本過關 30，合共 90；玩家 2027-01-02 定） */
export const SPAR_GATE_FIRST_JADE = 60;
/** 關卡首領每日可以挑戰幾多次（普通首領唔限） */
export const SPAR_GATE_DAILY_TRIES = 5;
/**
 * 十三個關卡首領（第 20、40……260 關）相對原本章末首領嘅氣血倍率；攻擊只加當中一部分。
 * 由 scripts/balance/gateSolve.mts 校準：免費一般玩家喺 SPAR_GATE_TARGET_DAYS 嗰日，每次挑戰約一成半至兩成勝率。
 */
export const SPAR_GATE_HP = [2.6, 2.2, 3, 2.4, 2.5, 2.9, 2.4, 1.97, 2.4, 1.9, 2, 2.6, 2.6] as const;
export const SPAR_GATE_ATK_SHARE = 0.3;
/** 目標過關日（一般玩家每日 60 分鐘、唔課金） */
export const SPAR_GATE_TARGET_DAYS = [1, 4, 8, 14, 20, 25, 30, 35, 40, 45, 50, 55, 60] as const;

/** 品階威力：連埋招式本身差距，齊冊合計銀 1、金 1.5、玉 2.4、鑽 4（玩家 2027-01-02 定） */
export const GRADE_POWER: Record<Grade, number> = { silver: 1, gold: 1.45, jade: 2.2, diamond: 3.4 };
/** 玩家之間（論劍、同遊、會武）只計品階差距幾多成，免得碾壓 */
export const GRADE_POWER_PVP_SHARE = 0.5;

/** 裝備重鍊：銀兩＝該品階打造價 × base ×（1＋每件已重鍊次數 × step） */
export const REFORGE_COST = { base: 2.5, step: 0.5, cap: 20 } as const;

/** 各關卡建議（境界.段、五門主修合共冊數、裝備品階 0 凡–5 神）：取自模擬中免費一般玩家過關嗰刻 */
export const SPAR_GATE_ADVICE: readonly { tier: number; stage: number; volumes: number; gear: number }[] = [
  { tier: 3, stage: 0, volumes: 8, gear: 0 },
  { tier: 6, stage: 0, volumes: 18, gear: 1 },
  { tier: 9, stage: 0, volumes: 27, gear: 3 },
  { tier: 10, stage: 2, volumes: 28, gear: 4 },
  { tier: 11, stage: 3, volumes: 28, gear: 4 },
  { tier: 12, stage: 1, volumes: 29, gear: 4 },
  { tier: 12, stage: 2, volumes: 29, gear: 4 },
  { tier: 12, stage: 3, volumes: 29, gear: 4 },
  { tier: 13, stage: 1, volumes: 30, gear: 4 },
  { tier: 13, stage: 3, volumes: 31, gear: 4 },
  { tier: 14, stage: 0, volumes: 33, gear: 4 },
  { tier: 14, stage: 0, volumes: 33, gear: 4 },
  { tier: 14, stage: 0, volumes: 33, gear: 4 },
];

/** 武學突破（玉、鑽外功齊冊後）：每重要幾多重複冊、每重威力加幾成 */
export const ART_BREAK_COSTS = [1, 1, 2, 2, 3] as const;
export const ART_BREAK_BONUS = 0.06;

/**
 * 真人對戰每招傷害比例：整門七冊一回合連出，以前一兩回合就完，先出手嗰個贏，武學特色派唔上場。
 * 調低到一場平均約四回合（scripts/balance/artDuel.mts 量度）。
 */
export const DUEL_DAMAGE_SHARE = 0.18;
/** 真人對戰護體同回春比例（同傷害一齊收細，唔會變成打唔死） */
export const DUEL_SUSTAIN_SHARE = 0.4;
/** 真人對戰流血加成：場次短，傷口未疊夠就完 */
export const DUEL_BLEED_MUL = 2;
