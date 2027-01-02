/**
 * 離線開局（EA0.177.0，docs/architecture/adr-003-cloud-supabase.md）。
 *
 * 只有確定呢部機未有雲端角色，先可以喺連唔到雲端時照樣開卷：
 * - 本機完全冇登入記錄；或
 * - 登入身份係剛剛建立，或上次查過確認冇存檔。
 * 其他情況照舊停低，唔會誤開新卷。
 *
 * 開咗之後記住「未認領」。上傳前一定先認領雲端空位，認領唔到就唔上傳，唔會蓋過原有角色。
 */
const EMPTY_KEY = 'jianghu:cloud-empty';
export const CLAIM_KEY = 'jianghu:cloud-claim';

export type CloudClaim = 'done' | 'waiting' | 'conflict';

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value);
    return true;
  } catch { return false; }
}

/** 本機登入身份；null＝未登入過；undefined＝有記錄但讀唔到 */
function storedUserId(): string | null | undefined {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !/^sb-.+-auth-token$/.test(key)) continue;
      const id = JSON.parse(localStorage.getItem(key) ?? '')?.user?.id;
      return typeof id === 'string' && id ? id : undefined;
    }
    return null;
  } catch { return undefined; }
}

/** 記低呢個身份冇雲端存檔 */
export function markCloudEmpty(userId: string): void { write(EMPTY_KEY, userId); }
export function clearCloudEmpty(): void { write(EMPTY_KEY, null); }

export function mayStartOffline(): boolean {
  // 電郵登入連結帶返嚟嘅身份未入本機，要等雲端核對
  if (typeof location !== 'undefined' && /access_token=|[?&]code=/.test(`${location.hash ?? ''}${location.search ?? ''}`)) return false;
  const user = storedUserId();
  if (user === undefined) return false;
  return user === null || read(EMPTY_KEY) === user;
}

export function cloudClaim(): CloudClaim {
  const value = read(CLAIM_KEY);
  return value === 'waiting' || value === 'conflict' ? value : 'done';
}
/** 寫唔到記號就唔可以離線開局，否則之後分唔到邊份係新角色 */
export function setCloudClaim(claim: CloudClaim): boolean {
  return write(CLAIM_KEY, claim === 'done' ? null : claim);
}

const FIRST_WAIT_MS = 5_000;
const NEXT_WAIT_MS = 1_200;
let gaveUp = false;

/** 可以離線開局時只等一陣；等過一次冇回音，之後等短啲。 */
export async function withinReach<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([work, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('cloud unreachable')), gaveUp ? NEXT_WAIT_MS : FIRST_WAIT_MS);
    })]);
  } catch (error) {
    gaveUp = true;
    throw error;
  } finally { clearTimeout(timer); }
}
