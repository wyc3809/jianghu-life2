import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createNewLife } from '../core/life/gameState';

const cloud = vi.hoisted(() => ({ claim: vi.fn(), download: vi.fn(), upload: vi.fn(async () => true) }));
vi.mock('../src/cloud/cloud', () => ({
  cloudConfigured: () => true,
  ensureIdentity: async () => ({ userId: 'u1' }),
  claimCloudSlot: cloud.claim,
  downloadSave: cloud.download,
  uploadSave: cloud.upload,
  submitLive: async () => true,
  submitLifeScore: async () => true,
}));

const KEY = 'jianghu:cloud-claim';
const mine = createNewLife({ seed: 42 });

describe('離線開局後補認領雲端空位', () => {
  beforeEach(() => {
    vi.resetModules();
    cloud.claim.mockReset(); cloud.download.mockReset(); cloud.upload.mockClear();
    const data = new Map([[KEY, 'waiting']]);
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
      removeItem: (k: string) => data.delete(k),
    });
  });
  const save = async () => (await import('../src/cloud/sync')).saveProfileForOnline(mine);

  it('認領成功先上傳', async () => {
    cloud.claim.mockResolvedValue(true);
    expect(await save()).toBe(true);
    expect(cloud.claim).toHaveBeenCalledTimes(1);
    expect(cloud.upload).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(KEY)).toBeNull();
  });
  it('帳戶已有另一角色，絕不上傳覆蓋', async () => {
    cloud.claim.mockResolvedValue(false);
    cloud.download.mockResolvedValue({ payload: { life: createNewLife({ seed: 7 }) } });
    expect(await save()).toBe(false);
    expect(await save()).toBe(false);
    expect(cloud.upload).not.toHaveBeenCalled();
    expect(localStorage.getItem(KEY)).toBe('conflict');
    expect((await import('../src/cloud/sync')).getCloudSyncStatus()).toBe('conflict');
  });
  it('上次認領已寫入但收不到回覆，認得同一角色', async () => {
    cloud.claim.mockResolvedValue(false);
    cloud.download.mockResolvedValue({ payload: { life: mine } });
    expect(await save()).toBe(true);
    expect(cloud.upload).toHaveBeenCalled();
  });
  it('仍然離線時保留未認領，不上傳', async () => {
    cloud.claim.mockRejectedValue(new Error('offline'));
    expect(await save()).toBe(false);
    expect(cloud.upload).not.toHaveBeenCalled();
    expect(localStorage.getItem(KEY)).toBe('waiting');
  });
  it('未認領時開機不以雲端資料覆蓋本機', async () => {
    const write = vi.fn();
    const { bootCloud } = await import('../src/cloud/sync');
    expect((await bootCloud(async () => 1, write)).restored).toBe(false);
    expect(write).not.toHaveBeenCalled();
  });
});
