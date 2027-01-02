/**
 * 匿名步驟同錯誤回報（EA0.177.0，docs/architecture/adr-005-anonymous-steps.md）。
 *
 * 只送：隨機裝置碼、版本、步驟名同次數、程式錯誤嘅技術訊息。
 * 唔送：帳戶、電郵、角色名、聊天、存檔。伺服器端另有白名單同上限（jianghu_track）。
 * 玩家可以喺設定關閉；關閉後連未送出嘅都清走。
 */
import { APP_VERSION } from '../version';

export const STEPS = [
  'open', 'ready', 'create', 'month', 'choice', 'trial_won', 'equip', 'practice', 'breakthrough',
  'stage10', 'stage20', 'stage40', 'online', 'guide_done', 'guide_skip', 'death',
] as const;
export type Step = (typeof STEPS)[number];

export interface ErrorReport { key: string; message: string; source: string; n: number }
interface Queue { device: string; steps: Partial<Record<Step, number>>; errors: ErrorReport[] }

const KEY = 'jianghu:steps';
const OFF_KEY = 'jianghu:steps-off';
const FIRST_SEND_MS = 15_000;
const NEXT_SEND_MS = 120_000;
const MAX_ERRORS = 5;

const URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const PUBLIC_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

let queue: Queue | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let unavailable = false;
let sending = false;
let sentOnce = false;

export function stepsEnabled(): boolean {
  try { return localStorage.getItem(OFF_KEY) === null; } catch { return false; }
}
export function setStepsEnabled(on: boolean): void {
  try {
    if (on) localStorage.removeItem(OFF_KEY);
    else { localStorage.setItem(OFF_KEY, '1'); localStorage.removeItem(KEY); }
  } catch { /* 私隱模式本來就唔會記 */ }
  queue = null;
}

function load(): Queue {
  if (queue) return queue;
  try {
    const old = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Queue | null;
    if (old && typeof old.device === 'string' && old.steps && Array.isArray(old.errors)) return queue = old;
  } catch { /* 壞咗就重新開始 */ }
  return queue = { device: crypto.randomUUID(), steps: {}, errors: [] };
}
function store(): void {
  try { localStorage.setItem(KEY, JSON.stringify(queue)); } catch { /* 下次再記 */ }
}
function schedule(): void {
  if (!URL || !PUBLIC_KEY || unavailable || timer) return;
  timer = setTimeout(() => { timer = undefined; void flushSteps(); }, sentOnce ? NEXT_SEND_MS : FIRST_SEND_MS);
}

export function recordStep(step: Step): void {
  if (!stepsEnabled()) return;
  const q = load();
  q.steps[step] = (q.steps[step] ?? 0) + 1;
  store();
  schedule();
}

const NOISE = /ResizeObserver loop|^Script error|AbortError|TimeoutError|Failed to fetch|Load failed|NetworkError|The operation was aborted/i;

/** 只留技術內容：去走引號入面嘅字、電郵、網址參數同中文（可能係玩家輸入） */
export function cleanMessage(text: string): string {
  return text
    .replace(/[^\s@"']+@[^\s@"']+\.[^\s@"']+/g, '…')
    .replace(/(["'`])(?:(?!\1).){13,}\1/g, '$1…$1')
    .replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, '$1')
    .replace(/[\u3400-\u9fff]+/g, '…')
    .slice(0, 200);
}

export function recordError(error: unknown): void {
  if (!stepsEnabled()) return;
  const raw = error instanceof Error ? `${error.name}: ${error.message}` : String(error ?? '');
  if (!raw || NOISE.test(raw)) return;
  const frame = error instanceof Error ? /([\w.-]+\.(?:js|tsx?|mjs)[^\s)]*:\d+:\d+)/.exec(error.stack ?? '')?.[1] ?? '' : '';
  const message = cleanMessage(raw), source = cleanMessage(frame).slice(0, 120);
  const key = hash(`${message}|${source}`);
  const q = load();
  const same = q.errors.find(e => e.key === key);
  if (same) same.n += 1;
  else if (q.errors.length < MAX_ERRORS) q.errors.push({ key, message, source, n: 1 });
  else return;
  store();
  schedule();
}

function hash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** 送出後先扣數；送唔到就留低下次再送。伺服器未開通就今次唔再試。 */
export async function flushSteps(): Promise<void> {
  if (!URL || !PUBLIC_KEY || unavailable || sending || !stepsEnabled()) return;
  const q = load();
  const steps = { ...q.steps }, errors = q.errors.map(e => ({ ...e }));
  if (!Object.keys(steps).length && !errors.length) return;
  sending = true;
  sentOnce = true;
  try {
    const response = await fetch(`${URL}/rest/v1/rpc/jianghu_track`, {
      method: 'POST', keepalive: true, signal: AbortSignal.timeout(10_000),
      headers: { apikey: PUBLIC_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_device: q.device, p_version: APP_VERSION, p_steps: steps, p_errors: errors }),
    });
    if (!response.ok) { if (response.status < 500) unavailable = true; return; }
    if (queue !== q) return;
    for (const [step, n] of Object.entries(steps) as [Step, number][]) {
      const left = (q.steps[step] ?? 0) - n;
      if (left > 0) q.steps[step] = left; else delete q.steps[step];
    }
    for (const sent of errors) {
      const e = q.errors.find(x => x.key === sent.key);
      if (e) e.n -= sent.n;
    }
    q.errors = q.errors.filter(e => e.n > 0);
    store();
  } catch { /* 離線，留待下次 */ } finally { sending = false; }
}

/** 開機接一次：未處理錯誤，同離開畫面時送出。 */
export function installCollector(): void {
  window.addEventListener('error', event => recordError(event.error ?? event.message));
  window.addEventListener('unhandledrejection', event => recordError(event.reason));
  document.addEventListener('visibilitychange', () => { if (document.hidden) void flushSteps(); });
  recordStep('open');
}
