/**
 * 敵人逐格動作（2026-11-29 演武動作）：public/ink/spar/sil/frames/enemy-<id>-<action>-<n>.webp。
 *
 * - 有齊一個動作嘅全部格先用；未有或者缺格就退回原本單張剪影＋條帶擺動。
 * - 每款敵人先試載 idle-0：載唔到就當未有逐格圖，唔再請求其他格（免得一堆 404）。
 * - 揀格邏輯係純函數（pickEnemyFrame），有單元測試；時間軸沿用演武引擎嘅撲擊／受擊計時。
 * - 逐格圖人物大細同位置可以同原剪影唔同（Codex 第一批約細一半）：載入時量 idle-0 同原剪影嘅
 *   實際人物範圍，計一個「腳底對齊＋身高一致」嘅變換，十一格共用，動作幅度唔變（frameFit）。
 */

export type EnemyAction = 'idle' | 'windup' | 'strike' | 'recover' | 'hit';

/** 每個動作幾多格（Codex 出圖規格） */
export const ENEMY_FRAME_COUNTS: Readonly<Record<EnemyAction, number>> = {
  idle: 4,
  windup: 2,
  strike: 2,
  recover: 1,
  hit: 2,
};

/** 待機每秒換幾格 */
export const ENEMY_IDLE_FPS = 5;
/** 受擊兩格嘅分界（秒）同受擊動作總長 */
export const ENEMY_HIT_SPLIT = 0.12;
export const ENEMY_HIT_DUR = 0.32;

/** 由單張剪影路徑推出逐格路徑；路徑唔係 enemy-<id>.webp 就回傳 null */
export function enemyFrameSrc(partSrc: string, action: EnemyAction, n: number): string | null {
  const m = /^(.*\/sil\/)(enemy-[^/]+)\.webp$/.exec(partSrc);
  return m ? `${m[1]}frames/${m[2]}-${action}-${n}.webp` : null;
}

export interface EnemyTiming {
  lungeT: number | null;
  hitT: number;
  bob: number;
}

/**
 * 揀格：撲擊（起手 → 出手 → 收招）優先，其次受擊，其餘待機循環。
 * lungeHitAt＝命中時刻；起手佔命中前 0.1 秒之前嘅時間，出手由起手完到命中後 0.08 秒。
 */
export function pickEnemyFrame(e: EnemyTiming, lungeHitAt: number): { action: EnemyAction; n: number } {
  if (e.lungeT !== null) {
    const t = e.lungeT;
    const windupEnd = Math.max(0.05, lungeHitAt - 0.1);
    if (t < windupEnd) return { action: 'windup', n: t < windupEnd / 2 ? 0 : 1 };
    if (t < lungeHitAt + 0.08) return { action: 'strike', n: t < lungeHitAt ? 0 : 1 };
    return { action: 'recover', n: 0 };
  }
  if (e.hitT < ENEMY_HIT_DUR) return { action: 'hit', n: e.hitT < ENEMY_HIT_SPLIT ? 0 : 1 };
  const n = Math.floor(Math.max(0, e.bob) * ENEMY_IDLE_FPS) % ENEMY_FRAME_COUNTS.idle;
  return { action: 'idle', n };
}

type FrameSet = Partial<Record<EnemyAction, HTMLImageElement[]>> & { fit?: FrameFit };

/** 圖內實際人物範圍（像素，含邊界） */
export interface AlphaBox { w: number; h: number; left: number; top: number; right: number; bottom: number }

/**
 * 逐格圖對原剪影嘅變換：逐格像素 (x, y) → 原剪影像素 (ox + x·s, oy + y·s)。
 * s 令 idle-0 人物高度等於原剪影；ox／oy 令兩者腳底中點重合。
 */
export interface FrameFit { s: number; ox: number; oy: number }

/** 由兩個人物範圍計變換；量唔到（空圖）就回傳 null＝唔變換 */
export function frameFit(base: AlphaBox | null, idle: AlphaBox | null): FrameFit | null {
  if (!base || !idle) return null;
  const baseH = base.bottom - base.top, idleH = idle.bottom - idle.top;
  if (baseH <= 0 || idleH <= 0) return null;
  const s = baseH / idleH;
  const baseFoot = (base.left + base.right) / 2, idleFoot = (idle.left + idle.right) / 2;
  return { s, ox: baseFoot - idleFoot * s, oy: base.bottom - idle.bottom * s };
}

/**
 * 原剪影畫法嘅矩形（設計單位）換成逐格圖矩形：同一個變換套落 w／h／dx／dy。
 * natW／natH＝原剪影像素大小（設計單位 ÷ 像素 ＝ 每像素幾多設計單位）。
 */
export function fitSprite<T extends { w: number; h: number; dx: number; dy: number }>(sprite: T, fit: FrameFit | null, natW: number, natH: number): T {
  if (!fit || !(natW > 0) || !(natH > 0)) return sprite;
  const u = sprite.w / natW, v = sprite.h / natH;
  return { ...sprite, dx: sprite.dx + fit.ox * u, dy: sprite.dy + fit.oy * v, w: sprite.w * fit.s, h: sprite.h * fit.s };
}

/** 逐格圖庫：按剪影路徑懶載入 */
export class EnemyFrameBank {
  private sets = new Map<string, FrameSet | 'missing' | 'loading'>();

  constructor(
    private loader: (src: string) => Promise<HTMLImageElement | null> = defaultLoader,
    private measure: (img: HTMLImageElement) => AlphaBox | null = measureAlpha,
  ) {}

  /** 開始載入（每款只做一次） */
  request(partSrc: string): void {
    if (this.sets.has(partSrc)) return;
    const probe = enemyFrameSrc(partSrc, 'idle', 0);
    if (!probe) { this.sets.set(partSrc, 'missing'); return; }
    this.sets.set(partSrc, 'loading');
    void this.loader(probe).then(async (first) => {
      if (!first) { this.sets.set(partSrc, 'missing'); return; }
      const set: FrameSet = {};
      const base = await this.loader(partSrc);
      set.fit = frameFit(base ? this.measure(base) : null, this.measure(first)) ?? undefined;
      for (const action of Object.keys(ENEMY_FRAME_COUNTS) as EnemyAction[]) {
        const imgs = await Promise.all(
          Array.from({ length: ENEMY_FRAME_COUNTS[action] }, (_, n) =>
            action === 'idle' && n === 0 ? Promise.resolve(first) : this.loader(enemyFrameSrc(partSrc, action, n)!)),
        );
        // 一個動作缺任何一格就成個動作唔用，免得混入舊剪影跳格
        if (imgs.every((x): x is HTMLImageElement => Boolean(x))) set[action] = imgs;
      }
      this.sets.set(partSrc, set);
    });
  }

  /** 取格；未載好或者冇呢個動作回傳 null */
  get(partSrc: string, action: EnemyAction, n: number): HTMLImageElement | null {
    const set = this.sets.get(partSrc);
    if (!set || set === 'missing' || set === 'loading') return null;
    return set[action]?.[n] ?? null;
  }

  /** 逐格圖對原剪影嘅變換（未載好或者唔使變換回傳 null） */
  fit(partSrc: string): FrameFit | null {
    const set = this.sets.get(partSrc);
    return set && set !== 'missing' && set !== 'loading' ? set.fit ?? null : null;
  }

  /** 呢款敵人有冇任何逐格圖 */
  has(partSrc: string): boolean {
    const set = this.sets.get(partSrc);
    return Boolean(set && set !== 'missing' && set !== 'loading' && Object.keys(set).some((k) => k !== 'fit'));
  }
}

function defaultLoader(src: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img.naturalWidth > 0 ? img : null);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** 量圖內實際人物範圍（透明度 > 40）；隔兩像素取樣，載入時每款量兩張 */
function measureAlpha(img: HTMLImageElement): AlphaBox | null {
  if (typeof document === 'undefined') return null;
  const w = img.naturalWidth, h = img.naturalHeight;
  if (!w || !h) return null;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  let data: Uint8ClampedArray;
  try { data = ctx.getImageData(0, 0, w, h).data; } catch { return null; }
  let left = w, top = h, right = -1, bottom = -1;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (data[(y * w + x) * 4 + 3]! > 40) {
        if (x < left) left = x; if (x > right) right = x;
        if (y < top) top = y; if (y > bottom) bottom = y;
      }
    }
  }
  return right < 0 ? null : { w, h, left, top, right, bottom };
}
