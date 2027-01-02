import { loadLifeSave } from '@core/life/saveIndexedDb';
import { cloudConfigured, downloadSave } from '../cloud/cloud';
import { mayStartOffline, withinReach } from '../cloud/offlineStart';
import { writeLocal } from '../cloud/localBridge';
import { loadAncestry } from './ancestryMeta';
import { useAncestryStore } from './ancestryStore';

/** 先讀本機；雲端開機逾時或只剩帳戶資料時，另查一次角色，避免誤開新卷。 */
export async function inspectSlot() {
  const local = await loadLifeSave(true);
  if (local || !cloudConfigured()) return local;
  let row: Awaited<ReturnType<typeof downloadSave>>;
  if (mayStartOffline()) {
    // 呢部機未有過雲端角色：連唔到都可以開卷
    try { row = await withinReach(downloadSave(true)); }
    catch (error) { if (!mayStartOffline()) throw error; return loadLifeSave(true); }
  } else row = await downloadSave(true);
  const updated = await loadLifeSave(true);
  if (updated || !row || row.payload.life === null) return updated;
  await writeLocal(row.payload.life, row.payload.ancestry);
  useAncestryStore.setState({ meta: loadAncestry() });
  const restored = await loadLifeSave(true);
  if (!restored) throw new Error('未能取回存檔');
  return restored;
}

/** 最後一個選擇先落筆。支援 Web Locks 時，同源分頁逐一核對同寫入。 */
export async function withEmptySlot(create: () => Promise<boolean>): Promise<boolean> {
  const attempt = async () => (await inspectSlot()) ? false : create();
  return globalThis.navigator?.locks
    ? navigator.locks.request('jianghu-create-life', attempt)
    : attempt();
}
