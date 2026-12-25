import type { CharacterAppearance } from './appearance';
import type { CombatReplay, LifeCharacter } from './lifeEngine';

export type OnlineAccountId = string;
export interface OnlinePlayer {
  id: OnlineAccountId;
  character: LifeCharacter;
  rank: number;
  protectedUntil: number;
  onlineUntil: number;
  busy: string | null;
  rewardAt: number;
  offlineAccruedMs: number;
  pendingOnline: number;
  pendingOffline: number;
  onlineRemainder: number;
  offlineRemainder: number;
  silver: number;
  /** 服務端累計已派免費玉石，帳戶以來源高水位收據接收。 */
  jadeEarnedTotal?: number;
  rankOneEarned?: boolean;
  topFourWon?: boolean;
  /** 營運補發付費玉石累計（帳戶按高水位接收） */
  paidJadeGrantTotal?: number;
  wild?: import('../core/online/wild').Wild;
  /** 野外掛機玉石今日已得（每日上限） */
  wildJadeDay?: { day: string; count: number };
  /** 恃強凌弱惡名到期時間 */
  bullyUntil?: number;
  wildShield?: number;
  raids?: { day:string; ids:string[] };
  live?: { joined: boolean; red: boolean; room?: string };
  jadeDay?: { day: string; attackWins: number; defendWins: number; opponents: string[] };
  /** 多人賽季（core/online/season.ts）：本季分數同最高段 */
  season?: { key: string; points: number; best: number };
  /** 已結算季末獎勵（玉石已入 jadeEarnedTotal；鍛造台由前端按 key 領一次） */
  seasonRewards?: { key: string; tier: number; jade: number; table: string | null }[];
  /** 仇敵名單：守方輸咗入名單 24 小時，可復仇一次 */
  enemies?: { id: string; name: string; until: number; used: boolean }[];
  /** 頻道山賊獎勵（seq 遞增；前端按 flags.bandit_reward_seq 高水位領一次） */
  banditRewards?: OnlineBanditReward[];
}
/** 江湖快報一條：seq 遞增，前端按高水位顯示未睇過嘅 */
export interface OnlineNews { seq: number; at: number; text: string; kind: 'duel' | 'revenge' | 'bandit' | 'season' | 'huashan'; who?: OnlineAccountId[] }
export interface OnlineBanditReward { seq: number; room: string; name: string; rank: number; damage: number; silver: number; xpSec: number; wildXp?: number }
/** 野外頻道山賊（core/online/bandit.ts） */
export interface OnlineBandit {
  room: string;
  slot: number;
  hp: number;
  maxHp: number;
  damage: Record<OnlineAccountId, number>;
  names: Record<OnlineAccountId, string>;
  lastHit: Record<OnlineAccountId, number>;
  defeatedAt: number | null;
}
export interface OnlineBanditView {
  room: string; name: string; hp: number; maxHp: number; defeated: boolean;
  nextSpawnAt: number; myDamage: number; nextStrikeAt: number; fighters: number;
  top: { name: string; damage: number }[];
}
export interface OnlineBattle {
  id: string;
  attacker: OnlineAccountId;
  defender: OnlineAccountId;
  winner: OnlineAccountId | null;
  startedAt: number;
  endsAt: number;
  settledAt: number | null;
  before: Record<OnlineAccountId, number>;
  after: Record<OnlineAccountId, number> | null;
  replays: Record<OnlineAccountId, CombatReplay>;
  characters: Record<OnlineAccountId, LifeCharacter>;
  mode?: 'red';
  hitMs?: number;
  jadeAwards?: Record<OnlineAccountId, number>;
  /** 復仇戰（贏分 ×1.5，唔受頻道同保護限制） */
  revenge?: boolean;
  /** 結算時各人段位分變動 */
  seasonDelta?: Record<OnlineAccountId, number>;
}
export interface OnlineWorld {
  version: 1;
  revision: number;
  players: Record<OnlineAccountId, OnlinePlayer>;
  battles: OnlineBattle[];
  /** 各野外頻道山賊 */
  bandits?: Record<string, OnlineBandit>;
  /** 江湖快報（全服大事，新嘅喺尾） */
  news?: OnlineNews[];
  newsSeq?: number;
  banditSeq?: number;
  /** 華山論劍全服週賽（core/online/huashanWeekly.ts） */
  huashan?: import('../core/online/huashanWeekly').OnlineHuashan;
}
export interface OnlinePeer {
  titles?: string[];
  live?: { joined:boolean; red:boolean; room?: string };
  appearance?: CharacterAppearance;
  /** 門派同境界（聊天室名牌用） */
  sectId?: string | null;
  tier?: number;
  /** 本季段（0–5） */
  seasonTier?: number;
  /** 戰力（同主畫面同一公式） */
  power?: number;
  id: OnlineAccountId;
  name: string;
  rank: number;
  online: boolean;
  protectedUntil: number;
  busy: string | null;
}
export interface OnlineSnapshot {
  population?: number;
  /** 本季段位排行（前 SEASON_BOARD_SIZE 名）同自己名次（未上榜＝null） */
  seasonBoard?: { top: { id: string; name: string; points: number }[]; myRank: number | null; key: string };
  liveBattles?: {id:string;attacker:string;defender:string;startedAt:number;endsAt:number;names:string[]}[];
  /** 江湖快報（最近 20 條） */
  news?: OnlineNews[];
  /** 自己所在野外頻道嘅山賊（安全頻道＝null） */
  bandit?: OnlineBanditView | null;
  room?: { id: string; invite?: string; waiting: boolean };
  serverNow: number;
  revision: number;
  me: OnlinePlayer;
  peers: OnlinePeer[];
  battles: OnlineBattle[];
  confirmedRequests: string[];
  params: {
    protectionMs: number;
    onlineSilverPerMinute: number;
    offlineSilverPerMinute: number;
    offlineCapMs: number;
  };
}
