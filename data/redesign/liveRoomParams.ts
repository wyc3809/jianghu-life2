/**
 * 同遊江湖頻道（2026-11-30 玩家決定，第 105 項）：
 * 同遊只留聊天室，頻道＝江湖地點；入頻道掛機練功。
 * 標明野外嘅頻道先可以開紅（同頻道互相挑戰），在線收益 ×WILD_SILVER_MUL；離線保留影子。
 * 全部係候選值。minTier＝CULTIVATION_TIERS 索引。
 */
export interface LiveRoom {
  id: string;
  name: string;
  wild: boolean;
  minTier: number;
}

export const LIVE_ROOMS: readonly LiveRoom[] = [
  { id: 'qiandeng', name: '千燈鎮', wild: false, minTier: 0 },
  { id: 'market', name: '水鄉市集', wild: false, minTier: 0 },
  { id: 'bamboo', name: '竹林清修', wild: false, minTier: 3 },
  { id: 'road', name: '山道', wild: true, minTier: 1 },
  { id: 'inn', name: '雨夜客棧', wild: true, minTier: 5 },
  { id: 'fort', name: '黑風寨', wild: true, minTier: 8 },
];

/** 新入同遊初始安全頻道 */
export const LIVE_SAFE_ROOM = 'qiandeng';
/** 野外在線銀兩倍數 */
export const WILD_SILVER_MUL = 1.5;
/** 野外在線修為倍數（前端：同遊頁開住、伺服器確認身處野外先生效） */
export const WILD_XP_MUL = 1.5;
/** 每次心跳確認後加成維持幾耐（毫秒；心跳約 5 秒一次） */
export const WILD_XP_GRACE_MS = 12_000;
/**
 * 野外影子（2026-12-20 玩家揀）：離線玩家留喺最後到過嘅野外頻道，可被挑戰、計段位分，
 * 用佢保存咗嘅配搭自動應戰。false＝舊規則（離線回安全頻道）。
 */
export const WILD_SHADOW = true;
/** 江湖快報保留幾多條 */
export const LIVE_NEWS_KEEP = 40;
/** 門派頻道 room 前綴（room＝sect:<門派 id>，只限同門） */
export const SECT_ROOM_PREFIX = 'sect:';

export function liveRoom(id: string | null | undefined): LiveRoom {
  return LIVE_ROOMS.find((r) => r.id === id) ?? LIVE_ROOMS.find((r) => r.id === LIVE_SAFE_ROOM)!;
}

/** 野外額外收益試行值。倍率只作用於其後時間，半級為最小單位。銀兩 2026-12-24 玩家要求減半（10→5）。 */
export const WILD = {
  hoursOffline: 8, protectionMs: 2 * 3600000,
  normal: 3, red: 6, silverPerMinute: 5, xpPerMinute: 30, minutesPerJade: 60,
  steps: [[0,1],[15,1.5],[30,2],[60,2.5],[120,3],[240,4]],
  /** 行囊：未領收益最多積幾多小時份量，滿咗停止累積（2026-12-24 平衡檢視） */
  bagHours: 12,
  /** 野外掛機玉石每日上限（2026-12-24 平衡檢視） */
  jadeDailyCap: 120,
} as const;
/** 恃強凌弱：打低自己幾多個境界或以上嘅人，搶唔到嘢、冇玉石，記惡名（2026-12-24 平衡檢視） */
export const BULLY_TIER_GAP = 2;
/** 惡名維持幾耐 */
export const BULLY_MARK_MS = 24 * 3600000;
export function luckAt(ms:number) {
  let mul=1;
  for(const [min,m] of WILD.steps) if(ms>=min*60000)mul=m;
  return mul;
}
