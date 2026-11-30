/**
 * 同遊江湖頻道（2026-11-30 玩家決定，第 105 項）：
 * 同遊只留聊天室，頻道＝江湖地點；入頻道掛機練功。
 * 標明野外嘅頻道先可以開紅（同頻道互相挑戰），在線收益 ×WILD_SILVER_MUL；離線自動回安全頻道。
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

/** 新入同遊同離線之後回到嘅安全頻道 */
export const LIVE_SAFE_ROOM = 'qiandeng';
/** 野外在線銀兩倍數 */
export const WILD_SILVER_MUL = 1.5;
/** 門派頻道 room 前綴（room＝sect:<門派 id>，只限同門） */
export const SECT_ROOM_PREFIX = 'sect:';

export function liveRoom(id: string | null | undefined): LiveRoom {
  return LIVE_ROOMS.find((r) => r.id === id) ?? LIVE_ROOMS.find((r) => r.id === LIVE_SAFE_ROOM)!;
}
