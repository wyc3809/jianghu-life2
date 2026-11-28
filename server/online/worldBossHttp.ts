import { lifeGameStateSchema, type LifeGameState } from '../../interfaces/lifeEngine';
import { migrateLifeState } from '../../core/life/gameState';
import { OnlineError } from '../../core/online/commands';
import {
  WorldBossService,
  type WorldBossReceipt,
  type WorldBossRepository,
  type WorldBossWorld,
} from '../../core/online/worldBoss';
import { createOnlineHandler } from './pairHttp';

type Config = { url: string; anonKey: string; serviceKey: string };

/** 世界首領血池同收據：RLS 禁止前端直寫，只經 service role 呼叫 CAS RPC；人物讀伺服器存檔。 */
export function worldBossRepository(config: Config, fetcher: typeof fetch): WorldBossRepository {
  const request = async <T>(path: string, data?: unknown): Promise<T> => {
    const response = await fetcher(`${config.url}/rest/v1/${path}`, {
      method: data === undefined ? 'GET' : 'POST',
      headers: { apikey: config.serviceKey, Authorization: `Bearer ${config.serviceKey}`, 'Content-Type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new OnlineError(503, '首領戰況暫時未能儲存，請用同一操作重試。');
    return response.json() as Promise<T>;
  };
  return {
    load: async () => (await request<WorldBossWorld[]>('jianghu_world_boss?id=eq.1&select=revision,payload'))[0]!,
    profile: async (user) => {
      const rows = await request<{ payload: { life: unknown } }[]>(`saves?user_id=eq.${encodeURIComponent(user)}&select=payload`);
      const parsed = lifeGameStateSchema.safeParse(rows[0]?.payload?.life);
      return parsed.success ? migrateLifeState(parsed.data as LifeGameState) : null;
    },
    receipt: async (user, id) =>
      (await request<WorldBossReceipt[]>(
        `jianghu_world_boss_receipts?user_id=eq.${encodeURIComponent(user)}&request_id=eq.${encodeURIComponent(id)}&select=user_id,request_id,input,result`,
      ))[0] ?? null,
    save: (world, expected, receipt) =>
      request<boolean>('rpc/commit_jianghu_world_boss', { p_expected: expected, p_payload: world.payload, p_receipt: receipt }),
  };
}

/** 沿用 JWT 驗證、來源白名單同請求長度限制；前端唔可以提交傷害或獎勵。 */
export function createWorldBossHandler(config: Config, fetcher: typeof fetch = fetch) {
  return createOnlineHandler(
    config,
    new WorldBossService(worldBossRepository(config, fetcher), Date.now, () => crypto.getRandomValues(new Uint32Array(1))[0]!),
    fetcher,
  );
}
