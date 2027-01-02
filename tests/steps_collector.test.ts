import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { stepsBetween } from '../src/telemetry/watchLife';

const load = async () => import('../src/telemetry/collector');
const reply = (status: number) => vi.fn(async (_url: string, _init: RequestInit) => new Response(null, { status }));

describe('匿名步驟同錯誤回報', () => {
  const data = new Map<string, string>();
  beforeEach(() => {
    vi.resetModules(); vi.useFakeTimers(); data.clear();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo.invalid'); vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'public');
    vi.stubGlobal('localStorage', { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v), removeItem: (k: string) => data.delete(k) });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it('只送隨機碼、版本、步驟次數，送達後清數', async () => {
    const fetch = reply(204); vi.stubGlobal('fetch', fetch);
    const c = await load();
    c.recordStep('open'); c.recordStep('month'); c.recordStep('month');
    await vi.advanceTimersByTimeAsync(15_000);
    const body = JSON.parse(String(fetch.mock.calls[0]![1].body));
    expect(Object.keys(body).sort()).toEqual(['p_device', 'p_errors', 'p_steps', 'p_version']);
    expect(body.p_steps).toEqual({ open: 1, month: 2 });
    expect(JSON.parse(data.get('jianghu:steps')!).steps).toEqual({});
    await c.flushSteps(); expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('離線保留，伺服器未開通則停止再試', async () => {
    const c = await load();
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('offline'); }));
    c.recordStep('open'); await c.flushSteps();
    expect(JSON.parse(data.get('jianghu:steps')!).steps).toEqual({ open: 1 });
    const missing = reply(404); vi.stubGlobal('fetch', missing);
    await c.flushSteps(); await c.flushSteps();
    expect(missing).toHaveBeenCalledTimes(1);
  });
  it('關閉後不記、不送，並清走未送資料', async () => {
    const fetch = reply(204); vi.stubGlobal('fetch', fetch);
    const c = await load();
    c.recordStep('open'); c.setStepsEnabled(false); c.recordStep('month'); c.recordError(new Error('x'));
    await vi.advanceTimersByTimeAsync(200_000);
    expect(fetch).not.toHaveBeenCalled(); expect(data.has('jianghu:steps')).toBe(false);
  });
  it('錯誤訊息去除玩家內容，同一錯誤合併，網絡噪音不記', async () => {
    const c = await load();
    const e = new Error('讀取沈雲舟失敗 me@example.com "a very long quoted player text" https://a.b/c?token=1');
    c.recordError(e); c.recordError(e); c.recordError(new TypeError('Failed to fetch'));
    const { errors } = JSON.parse(data.get('jianghu:steps')!);
    expect(errors).toHaveLength(1); expect(errors[0].n).toBe(2);
    expect(errors[0].message).not.toMatch(/沈雲舟|example|player|token/);
  });
  it('步驟名與伺服器白名單一致', async () => {
    const sql = readFileSync('supabase/migrations/20270102150000_jianghu_steps.sql', 'utf8');
    const allowed = [.../array\[([\s\S]*?)\]/.exec(sql)![1]!.matchAll(/'(\w+)'/g)].map(m => m[1]);
    expect(allowed).toEqual([...(await load()).STEPS]);
  });
  it('只計由未做到變做到，讀檔不計', () => {
    const before = createNewLife({ seed: 42 }), after = structuredClone(before);
    after.character.flags.newbie_trial_won = true;
    expect(stepsBetween(before, after)).toEqual(['trial_won']);
    expect(stepsBetween(null, after)).toEqual([]);
    expect(stepsBetween(after, structuredClone(after))).toEqual([]);
  });
});
