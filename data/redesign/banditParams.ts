/**
 * 同遊頻道山賊（2026-12-16 玩家揀：每兩小時刷一次）。
 * 每個野外頻道各自刷一隻，同頻道玩家共用一條血，按傷害分銀兩同修為。
 * 全部係候選值；公式見 design/gdd/multiplayer-season.md §頻道山賊。
 */
export interface BanditDef {
  room: string;
  name: string;
  /** 總氣血（傷害單位；一擊約 100） */
  hp: number;
  /** 打倒後按傷害比例分嘅銀兩總額 */
  silver: number;
  /** 打倒後按傷害比例分嘅修為（以掛機秒數計，入帳時按自己掛機速率換算） */
  xpSec: number;
}

export const BANDITS: readonly BanditDef[] = [
  { room: 'road', name: '山道響馬', hp: 2400, silver: 60, xpSec: 600 },
  { room: 'inn', name: '客棧獨行盜', hp: 3600, silver: 150, xpSec: 900 },
  { room: 'fort', name: '黑風寨二當家', hp: 4800, silver: 300, xpSec: 1200 },
];

/** 每隻山賊存在嘅時段（同一時段打倒咗就等下一個時段） */
export const BANDIT_SLOT_MS = 2 * 3600_000;
/** 每人每隻山賊出手冷卻 */
export const BANDIT_STRIKE_COOLDOWN_MS = 5 * 60_000;
/** 一擊基本傷害 */
export const BANDIT_STRIKE_BASE = 100;
/** 境界每高過頻道門檻一級，傷害加幾多（最多計 BANDIT_TIER_CAP 級） */
export const BANDIT_TIER_STEP = 0.15;
export const BANDIT_TIER_CAP = 6;
/** 傷害浮動（0.85–1.15） */
export const BANDIT_SPREAD = 0.3;
/** 有出手就保底嘅銀兩同修為秒數 */
export const BANDIT_MIN_SILVER = 5;
export const BANDIT_MIN_XP_SEC = 60;
/** 傷害前十名獎勵倍數 */
export const BANDIT_TOP = 10;
export const BANDIT_TOP_MUL = 1.5;
/** 伺服器保留幾多條未領獎勵記錄 */
export const BANDIT_REWARD_KEEP = 12;

export const banditFor = (room: string | null | undefined) => BANDITS.find(b => b.room === room) ?? null;
