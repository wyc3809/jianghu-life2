/**
 * 同場俠客（2026-11-29 第 104 項第一期：世界首領同場感）。
 * 主角身後兩三個淡墨俠客剪影，輪流出招；純演出，唔計傷害、唔影響戰報。
 * 單機用 NPC（名牌寫「江湖俠客」），唔扮真玩家。
 */
import { HERO_ATK_FRAMES, HERO_SIL, drawSilhouetteSprite } from './silhouetteDraw';

/** 每位俠客出招週期（秒）同出招長度 */
export const ALLY_CYCLE = 2.6;
export const ALLY_STRIKE = 0.42;

export interface AllyPose {
  /** 相對主角腳底嘅水平位移（設計單位，負數＝喺主角身後） */
  x: number;
  /** 深度：越後越細、越淡 */
  scale: number;
  alpha: number;
  /** null＝待機；否則出招第幾格 */
  atkFrame: number | null;
  /** 出招時向前衝嘅位移（設計單位） */
  lunge: number;
}

/** 純函數：第 i 位俠客喺 t 秒嘅姿勢（輪流錯開，唔會同時出手） */
export function allyPose(t: number, i: number, count: number, quiet = false): AllyPose {
  const depth = i + 1;
  const base: AllyPose = { x: -300 - 170 * i, scale: 0.86 - 0.06 * i, alpha: 0.7 - 0.1 * i, atkFrame: null, lunge: 0 };
  if (quiet || count <= 0) return base;
  const local = (((t + (ALLY_CYCLE / count) * i) % ALLY_CYCLE) + ALLY_CYCLE) % ALLY_CYCLE;
  if (local >= ALLY_STRIKE) return base;
  const p = local / ALLY_STRIKE;
  const frame = Math.min(HERO_ATK_FRAMES.length - 1, Math.floor(p * HERO_ATK_FRAMES.length));
  return { ...base, atkFrame: frame, lunge: Math.sin(p * Math.PI) * 60 / depth };
}

export interface AllyImages {
  idle: CanvasImageSource;
  atk?: CanvasImageSource[];
}

/** 畫俠客（喺主角之前畫＝喺主角身後）；名牌細字淡墨 */
export function drawAllies(
  ctx: CanvasRenderingContext2D,
  names: readonly string[],
  imgs: AllyImages,
  at: { heroX: number; groundY: number; k: number; t: number; quiet: boolean; font: string },
): void {
  names.forEach((name, i) => {
    const pose = allyPose(at.t, i, names.length, at.quiet);
    const k = at.k * pose.scale;
    const x = at.heroX + (pose.x + pose.lunge) * at.k;
    const y = at.groundY - 6 * (i + 1) * at.k;
    const img = pose.atkFrame !== null ? imgs.atk?.[pose.atkFrame] ?? imgs.idle : imgs.idle;
    const part = pose.atkFrame !== null ? HERO_ATK_FRAMES[pose.atkFrame] ?? HERO_SIL.attack : HERO_SIL.idle;
    ctx.save();
    ctx.globalAlpha = pose.alpha;
    ctx.translate(x, y);
    drawSilhouetteSprite(ctx, img, { k, w: part.w, h: part.h, dx: part.dx, dy: part.dy });
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, pose.alpha + 0.25);
    ctx.font = `600 10px ${at.font}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2b241c';
    // 名牌按次序上下錯開，免得疊埋
    ctx.fillText(name, x, y - part.h * k * 0.98 - i * 13);
    ctx.restore();
  });
}
