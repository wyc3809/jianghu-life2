import { cloudAccess } from './cloud';

export const publicOnline = import.meta.env.VITE_ONLINE_PUBLIC === '1';
const JOINED = 'jianghu-world-joined';
const clientId = crypto.randomUUID();
let titlesPending = false;
let publishingTitles = false;

const BAG = 'jianghu-wild-bag-full-at';

/** 野外行囊幾時滿（主畫面提示用；只係估算，領取或離開野外就清走） */
export function rememberWildBag(fullAt: number | null): void {
  try { if (fullAt === null) localStorage.removeItem(BAG); else localStorage.setItem(BAG, String(Math.round(fullAt))); } catch { /* 冇提示照玩 */ }
}

/** 行囊估計已滿 */
export function wildBagLikelyFull(now = Date.now()): boolean {
  try { const at = Number(localStorage.getItem(BAG)); return at > 0 && now >= at; } catch { return false; }
}

export function rememberWorldHint(): void {
  try { localStorage.setItem(JOINED, '1'); } catch { /* 本頁仍可繼續玩 */ }
}

/** 合併連續換稱號；雲端存妥後先由已驗證服務讀新名帖。 */
export function queueOnlineTitleSync(): void {
  if (!publicOnline || !worldJoined()) return;
  titlesPending = true;
  void publishOnlineTitles();
}

export function retryOnlineTitleSync(): void {
  void publishOnlineTitles();
}

async function publishOnlineTitles(): Promise<void> {
  if (publishingTitles || !titlesPending || !worldJoined()) return;
  publishingTitles = true;
  try {
    while (titlesPending) {
      titlesPending = false;
      const [{useLifeStore},{saveProfileForOnline}] = await Promise.all([import('../store/lifeStore'),import('./sync')]);
      const state = useLifeStore.getState().state;
      if (!state || !await saveProfileForOnline(state)) throw new Error('稱號尚未保存。');
      const response = await publicOnlineRequest('titles', {}, false);
      if (response.status === 400 || response.status === 404) return; // 舊版公服未支援名帖更新
      if (!response.ok) throw new Error('稱號尚未同步。');
    }
  } catch {
    titlesPending = true; // 下次前景／多人刷新再試。
  } finally {
    publishingTitles = false;
  }
}

/** 同一瀏覽器保留入籍提示；真正身份仍由Supabase JWT決定。 */
export function worldJoined(): boolean {
  try { return localStorage.getItem(JOINED) === '1'; } catch { return false; }
}

/** 離場唔刪身份；只有認證失效或尚未入籍先重顯入籍入口。 */
export function forgetWorldHint(): void {
  try { localStorage.removeItem(JOINED); } catch { /* 私密瀏覽後備 */ }
}

/** 共用非同步江湖：每次由SDK取得最新JWT，唔發送房間／帳戶選擇。 */
export async function publicOnlineRequest(path: string, data: unknown, keepalive: boolean): Promise<Response> {
  if(path==='login'||path==='challenge'||path==='huashanJoin') {
    const [{useLifeStore},{saveProfileForOnline}]=await Promise.all([import('../store/lifeStore'),import('./sync')]);
    const state=useLifeStore.getState().state;
    if(!state || !await saveProfileForOnline(state))throw new Error('對戰配搭尚未保存，請待連線恢復後再試。');
  }
  const access = await cloudAccess();
  if (!access) throw new Error('暫時無法驗證雲端身份，請稍後重試。');
  const action = path === 'login' ? 'register' : path;
  const response = await fetch(`${access.url}/functions/v1/jianghu-world`, {
    method: 'POST', headers: { Authorization: `Bearer ${access.token}`, apikey: access.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, clientId, data: data ?? {} }),
    signal: AbortSignal.timeout(15_000), keepalive,
  });
  if (response.ok && path === 'login') rememberWorldHint();
  if (response.ok && (path === 'world' || path === 'heartbeat')) void publishOnlineTitles();
  return response;
}

/**
 * 華山論劍全服週賽（core/online/huashanWeekly.ts）。
 * 讀取時未入籍回傳 null；報名時未入籍就先用人物名入籍再報。
 */
export async function huashanRequest(action: 'huashan' | 'huashanJoin' | 'sijuePick', name?: string, data: unknown = {}): Promise<import('@core/online/huashanWeekly').OnlineHuashanView | null> {
  if (!publicOnline) throw new Error('華山論劍暫未開放。');
  const read = async (r: Response) => {
    const body = await r.json().catch(() => ({})) as { error?: string };
    if (!r.ok) throw new Error(body.error || '論劍名冊暫時未能打開，請稍後再試。');
    return body as import('@core/online/huashanWeekly').OnlineHuashanView;
  };
  let res = await publicOnlineRequest(action, data, false);
  if (res.status === 404) {
    if (action !== 'huashanJoin' || !name) return null;
    await read(await publicOnlineRequest('login', { name }, false));
    res = await publicOnlineRequest(action, data, false);
  }
  return read(res);
}
