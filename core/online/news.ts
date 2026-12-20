/** 江湖快報（2026-12-20）：全服大事記入世界，前端喺畫面上方卷軸逐條顯示未睇過嘅。純函數。 */
import type { OnlineNews, OnlineWorld } from '@interfaces/online';
import { LIVE_NEWS_KEEP } from '@data/redesign/liveRoomParams';

export function pushNews(world: OnlineWorld, at: number, kind: OnlineNews['kind'], text: string, who?: string[]): void {
  world.newsSeq = (world.newsSeq ?? 0) + 1;
  world.news = [...(world.news ?? []), { seq: world.newsSeq, at, kind, text, ...(who?.length ? { who } : {}) }].slice(-LIVE_NEWS_KEEP);
}

export const recentNews = (world: OnlineWorld, n = 20): OnlineNews[] => (world.news ?? []).slice(-n);
