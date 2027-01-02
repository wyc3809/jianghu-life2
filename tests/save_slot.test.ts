import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { createNewLife } from '../core/life/gameState';
import { loadLifeSave, persistLife, saveLifeToIndexedDb, saveLifeToLocalStorage } from '../core/life/saveIndexedDb';
import { useLifeStore } from '../src/store/lifeStore';
import { inspectSlot } from '../src/store/saveSlot';
import { deleteGameAccount } from '../src/store/accountDeletion';
import { writeLocal } from '../src/cloud/localBridge';

const cloud = vi.hoisted(() => ({ enabled: false, download: vi.fn(), remove: vi.fn(), claim: vi.fn() }));
vi.mock('../src/cloud/cloud', () => ({
  cloudConfigured: () => cloud.enabled,
  claimCloudSlot: cloud.claim,
  downloadSave: cloud.download,
  deleteCloudAccount: cloud.remove,
}));
vi.mock('../src/cloud/sync', () => ({ queueCloudSync: vi.fn(), stopCloudSync: vi.fn() }));

function signedIn(id: string) { localStorage.setItem('sb-demo-auth-token', JSON.stringify({ user: { id } })); }

describe('每個帳戶只可立一卷', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    vi.stubGlobal('indexedDB', new IDBFactory());
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
      removeItem: (key: string) => data.delete(key),
      key: (i: number) => [...data.keys()][i] ?? null,
      get length() { return data.size; },
    });
    useLifeStore.setState({ state: null, creating: false });
    cloud.enabled = false;
    cloud.claim.mockImplementation(async () => !cloud.enabled);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetAllMocks(); });

  it('空卷可立卷，第二次無法覆寫', async () => {
    const store = useLifeStore.getState();
    expect(await inspectSlot()).toBeNull();
    store.beginCreate();
    expect(await store.newLife(42)).toBe(true);
    expect(await store.newLife(7)).toBe(false);
    expect((await loadLifeSave())?.state.seed).toBe(42);
  });

  it.each(['indexedDB', 'localStorage'])('立卷途中另一頁已有 %s 存檔，保留原名', async layer => {
    const store = useLifeStore.getState();
    store.beginCreate();
    const old = createNewLife({ seed: 42, name: '沈聽風' });
    if (layer === 'indexedDB') await saveLifeToIndexedDb(old);
    else saveLifeToLocalStorage(old);
    expect(await store.newLife(7)).toBe(false);
    expect((await inspectSlot())?.state.character.name).toBe('沈聽風');
  });

  it('損壞紀錄不可當成空卷，有另一份正常副本則可讀取', async () => {
    localStorage.setItem('jianghu_life_v1_ls', '{');
    await expect(inspectSlot()).rejects.toThrow();
    await saveLifeToIndexedDb(createNewLife({ seed: 42 }));
    expect(await inspectSlot()).toBeTruthy();
  });

  it('另一部機先立卷時，本機不可寫入另一個角色', async () => {
    cloud.enabled = true;
    cloud.download.mockResolvedValueOnce(null);
    const store = useLifeStore.getState();
    store.beginCreate();
    expect(await store.newLife(42)).toBe(false);
    expect(await loadLifeSave()).toBeNull();
    expect(useLifeStore.getState().state).toBeNull();
  });

  it('雲端逾時不可當成空卷，恢復後只可續寫', async () => {
    cloud.enabled = true;
    signedIn('owner');
    cloud.download.mockRejectedValueOnce(new Error('timeout'));
    await expect(inspectSlot()).rejects.toThrow('timeout');
    cloud.download.mockResolvedValueOnce({ payload: { life: createNewLife({ seed: 77 }), ancestry: null } });
    expect((await inspectSlot())?.state.seed).toBe(77);
    await writeLocal(null, null);
    expect((await inspectSlot())?.state.seed).toBe(77);
  });

  it('未確認刪帳前不清本機，成功先清角色和帳戶資料，保留音量設定', async () => {
    cloud.enabled = true;
    await persistLife(createNewLife({ seed: 42 }));
    localStorage.setItem('jianghu_ancestry_v1', '{}');
    localStorage.setItem('audio', '1');
    expect(await deleteGameAccount()).toBe(false);
    expect(cloud.remove).not.toHaveBeenCalled();
    cloud.remove.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    expect(await deleteGameAccount('owner')).toBe(false);
    expect(await loadLifeSave()).toBeTruthy();
    expect(localStorage.getItem('jianghu_ancestry_v1')).toBe('{}');
    expect(await deleteGameAccount('owner')).toBe(true);
    expect(await loadLifeSave()).toBeNull();
    expect(localStorage.getItem('jianghu_ancestry_v1')).toBeNull();
    expect(localStorage.getItem('audio')).toBe('1');
  });

  it('從未登入的新裝置離線亦可開卷，並記下未認領', async () => {
    cloud.enabled = true;
    cloud.download.mockRejectedValue(new Error('offline'));
    cloud.claim.mockRejectedValue(new Error('offline'));
    expect(await inspectSlot()).toBeNull();
    const store = useLifeStore.getState();
    store.beginCreate();
    expect(await store.newLife(42)).toBe(true);
    expect((await loadLifeSave())?.state.seed).toBe(42);
    expect(localStorage.getItem('jianghu:cloud-claim')).toBe('waiting');
  });

  it('有登入記錄而未確認空白，離線不可開新卷；確認過空白則可以', async () => {
    cloud.enabled = true;
    cloud.download.mockRejectedValue(new Error('offline'));
    signedIn('owner');
    await expect(inspectSlot()).rejects.toThrow('offline');
    localStorage.setItem('jianghu:cloud-empty', 'someone');
    await expect(inspectSlot()).rejects.toThrow('offline');
    localStorage.setItem('jianghu:cloud-empty', 'owner');
    expect(await inspectSlot()).toBeNull();
    localStorage.setItem('sb-demo-auth-token', 'broken');
    await expect(inspectSlot()).rejects.toThrow('offline');
  });
});
