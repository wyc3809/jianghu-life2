/**
 * 江湖快報佇列（2026-12-20）：伺服器 snapshot.news 按 seq 高水位入隊，
 * 畫面上方卷軸逐條顯示；睇過嘅 seq 記喺本機，換機會重新由最近幾條開始。
 */
import { create } from 'zustand';
import type { OnlineNews, OnlineSnapshot } from '@interfaces/online';

const SEEN_KEY = 'jianghu-news-seen';
/** 第一次見（未有紀錄）只顯示最近幾條，免得一開就洗版 */
const FIRST_SHOW = 3;

const readSeen = (): number | null => { try { const v = localStorage.getItem(SEEN_KEY); return v === null ? null : Number(v) || 0; } catch { return null; } };
const writeSeen = (n: number) => { try { localStorage.setItem(SEEN_KEY, String(n)); } catch { /* 私密模式照顯示 */ } };

export interface NewsLine extends OnlineNews { mine: boolean }

/** 揀出未睇過嘅快報（純函數，方便測試） */
export function unseenNews(news: readonly OnlineNews[] | undefined, seen: number | null, me: string): NewsLine[] {
  const list = [...(news ?? [])].sort((a, b) => a.seq - b.seq);
  const fresh = seen === null ? list.slice(-FIRST_SHOW) : list.filter(n => n.seq > seen);
  return fresh.map(n => ({ ...n, mine: Boolean(n.who?.includes(me)) }));
}

export const useNewsFeed = create<{ queue: NewsLine[]; take: () => NewsLine | null }>((set, get) => ({
  queue: [],
  take: () => { const [head, ...rest] = get().queue; if (!head) return null; set({ queue: rest }); writeSeen(Math.max(readSeen() ?? 0, head.seq)); return head; },
}));

/** 每次攞到 snapshot 就叫：只加未入隊、未睇過嘅 */
export function receiveNews(snapshot: Pick<OnlineSnapshot, 'news' | 'me'>): void {
  const queued = useNewsFeed.getState().queue;
  const top = Math.max(readSeen() ?? -1, ...queued.map(q => q.seq));
  const add = unseenNews(snapshot.news, readSeen() === null && !queued.length ? null : top, snapshot.me.id);
  if (add.length) useNewsFeed.setState({ queue: [...queued, ...add] });
  else if (readSeen() === null && snapshot.news?.length === 0) writeSeen(0);
}
