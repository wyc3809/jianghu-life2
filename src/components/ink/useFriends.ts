import { useCallback, useEffect, useRef, useState } from 'react';
import type { LiveFriends, LiveGifts } from '@interfaces/live';
import { liveRequest } from '../../cloud/live';
import { useLifeStore } from '../../store/lifeStore';
import { OnlineApiError } from '../../online/client';

/** 好友名冊；伺服器未支援時 friends 保持 null，介面不顯示入口。 */
export function useFriends(joined: boolean) {
  const [friends, setFriends] = useState<LiveFriends | null>(null);
  const off = useRef(false);
  const load = useCallback(async () => {
    if (off.current || document.hidden) return;
    try {
      const next = await liveRequest<LiveFriends>('friends');
      setFriends(next);
      // 上次收禮回覆遺失，呢度補返
      if (next.gifts) useLifeStore.getState().settleGifts(next.gifts.day, next.gifts.claimed);
    }
    catch (e) { if (e instanceof OnlineApiError && e.status === 400) off.current = true; }
  }, []);
  // 伺服器通知同場任何變動都會響，合併成最多兩秒讀一次
  const waking = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wake = useCallback(() => {
    if (waking.current) return;
    waking.current = setTimeout(() => { waking.current = null; void load(); }, 2000);
  }, [load]);
  useEffect(() => () => { if (waking.current) clearTimeout(waking.current); waking.current = null; }, []);
  useEffect(() => {
    if (!joined) return;
    void load();
    const timer = setInterval(() => void load(), 30000);
    return () => clearInterval(timer);
  }, [joined, load]);
  const gift = useCallback(async (action: 'giftSend' | 'giftClaim', data: { target?: string } = {}) => {
    const gifts = await liveRequest<LiveGifts>(action, data);
    setFriends(old => old && { ...old, gifts });
    return useLifeStore.getState().settleGifts(gifts.day, gifts.claimed);
  }, []);
  const has = (list: 'friends' | 'incoming' | 'outgoing', id: string) => Boolean(friends?.[list].some(f => f.id === id));
  return { friends, load, wake, has, gift };
}
