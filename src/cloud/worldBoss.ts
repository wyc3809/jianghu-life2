import { cloudAccess } from './cloud';
import { useLifeStore } from '../store/lifeStore';
import { saveProfileForOnline } from './sync';
import type { WorldBossChallengeResult, WorldBossOverview } from '@core/online/worldBoss';

/**
 * 全服世界首領：只傳操作意圖，傷害由伺服器讀雲端存檔計算。
 * 未連雲端或者伺服器未部署（jianghu-world-boss）就回傳 null，介面自動退返單機。
 */
async function request<T>(action: 'overview' | 'challenge'): Promise<T | null> {
  const access = await cloudAccess().catch(() => null);
  if (!access) return null;
  let requestId: string | undefined;
  if (action === 'challenge') {
    const state = useLifeStore.getState().state;
    if (!state || !(await saveProfileForOnline(state))) throw new Error('人物尚未保存，請恢復連線後重試。');
    requestId = crypto.randomUUID();
  }
  const response = await fetch(`${access.url}/functions/v1/jianghu-world-boss`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${access.token}`, apikey: access.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, data: {}, ...(requestId ? { requestId } : {}) }),
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (!response) return null;
  // 函數未部署（404）當作未開放
  if (response.status === 404) return null;
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error ?? '全服首領暫時未能連線。');
  return result as T;
}

export const worldBossOverview = () => request<WorldBossOverview>('overview');
export const worldBossSharedChallenge = () => request<WorldBossChallengeResult>('challenge');
