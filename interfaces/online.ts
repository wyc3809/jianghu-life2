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
  /** 同遊：已加入、舊開紅旗（2026-11-30 起改由野外頻道決定）、所在頻道（data/redesign/liveRoomParams.ts） */
  live?: { joined: boolean; red: boolean; room?: string };
  jadeDay?: { day: string; attackWins: number; defendWins: number; opponents: string[] };
  /** 多人賽季（core/online/season.ts）：本季分數同最高段 */
  season?: { key: string; points: number; best: number };
  /** 已結算季末獎勵（玉石已入 jadeEarnedTotal；鍛造台由前端按 key 領一次） */
  seasonRewards?: { key: string; tier: number; jade: number; table: string | null }[];
  /** 仇敵名單：守方輸咗入名單 24 小時，可復仇一次 */
  enemies?: { id: string; name: string; until: number; used: boolean }[];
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
}
export interface OnlinePeer {
  live?: { joined:boolean; red:boolean; room?: string };
  appearance?: CharacterAppearance;
  /** 門派同境界（聊天室名牌用） */
  sectId?: string | null;
  tier?: number;
  /** 本季段（0–5） */
  seasonTier?: number;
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
