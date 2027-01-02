import { useCallback, useEffect, useRef, useState } from 'react';
import type { LiveFriends } from '@interfaces/live';
import { liveRequest } from '../../cloud/live';
import { OnlineApiError } from '../../online/client';

/** 好友名冊；伺服器未支援時 friends 保持 null，介面不顯示入口。 */
export function useFriends(joined: boolean) {
  const [friends, setFriends] = useState<LiveFriends | null>(null);
  const off = useRef(false);
  const load = useCallback(async () => {
    if (off.current || document.hidden) return;
    try { setFriends(await liveRequest<LiveFriends>('friends')); }
    catch (e) { if (e instanceof OnlineApiError && e.status === 400) off.current = true; }
  }, []);
  useEffect(() => {
    if (!joined) return;
    void load();
    const timer = setInterval(() => void load(), 30000);
    return () => clearInterval(timer);
  }, [joined, load]);
  const has = (list: 'friends' | 'incoming' | 'outgoing', id: string) => Boolean(friends?.[list].some(f => f.id === id));
  return { friends, load, has };
}
