import { clearLifeSave } from '@core/life/saveIndexedDb';
import { cloudConfigured, deleteCloudAccount } from '../cloud/cloud';
import { stopCloudSync } from '../cloud/sync';
import { stopPersistence } from './persistSchedule';

const DELETED = 'jianghu:account-deleted';
const ACCOUNT_KEYS = [
  'jianghu_ancestry_v1', 'jianghu_ancestry_saved_at_v1', 'jianghu-world-joined',
  'jianghu:guide-day', 'jianghu:guide-muted', 'jianghu:cloud-empty', 'jianghu:cloud-claim', 'jianghu:steps',
];

function stopWrites() {
  stopPersistence();
  stopCloudSync();
}

/** 其他分頁刪帳後，唔可以喺離頁嗰刻重新寫入舊卷。 */
export function watchAccountDeletion(): void {
  window.addEventListener('storage', event => {
    if (event.key !== DELETED || !event.newValue) return;
    stopWrites();
    window.location.reload();
  });
}

/** 只由設定頁嘅最後確認調用。雲端必須明確回覆成功先清理本機。 */
export async function deleteGameAccount(userId?: string): Promise<boolean> {
  if (cloudConfigured() && (!userId || !await deleteCloudAccount(userId))) return false;
  stopWrites();
  await clearLifeSave(true);
  if (typeof localStorage !== 'undefined') {
    for (const key of ACCOUNT_KEYS) localStorage.removeItem(key);
    localStorage.setItem(DELETED, String(Date.now()));
  }
  return true;
}
