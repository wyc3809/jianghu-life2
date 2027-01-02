/**
 * 封面載入進度（EA0.178.0）。打包時 vite.config.ts 將遊戲本體要用嘅檔案同大小寫入 index.html（#game-files），
 * 呢度先逐個讀入瀏覽器快取，再交返俾 import()。開發版冇清單，直接略過。
 */
const KEEP_BUSY = 99;
let percent: number | null = null;
const listeners = new Set<() => void>();

export const watchLoad = (listener: () => void): (() => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
/** 0–99；未有資料＝null */
export const loadPercent = (): number | null => percent;

function gameFiles(): [string, number][] {
  try { return JSON.parse(document.getElementById('game-files')?.textContent ?? '[]') as [string, number][]; } catch { return []; }
}

/** 讀唔到都唔會失敗，交返俾 import() 決定 */
export async function fetchGameFiles(files = gameFiles()): Promise<void> {
  const total = files.reduce((n, [, size]) => n + size, 0);
  if (!total) return;
  let got = 0;
  const show = () => {
    const next = Math.min(KEEP_BUSY, Math.floor(got / total * 100));
    if (next === percent) return;
    percent = next;
    listeners.forEach(f => f());
  };
  show();
  await Promise.all(files.map(async ([url, size]) => {
    let mine = 0;
    try {
      const reader = (await fetch(url, { credentials: 'same-origin', priority: 'high' })).body?.getReader();
      for (let part = await reader?.read(); part && !part.done; part = await reader?.read()) {
        const step = Math.min(size - mine, part.value.byteLength);
        mine += step; got += step; show();
      }
    } catch { /* import() 會再試 */ }
    got += size - mine; show();
  }));
}
