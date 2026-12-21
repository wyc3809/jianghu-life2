import cells from './giantCells.json';

export type GiantId = keyof typeof cells;
export interface GiantBoss {
  id: GiantId;
  sheet: HTMLImageElement;
  rest?: HTMLImageElement;
  finale: boolean;
}
export function isGiantId(id: string): id is GiantId {
  return Object.prototype.hasOwnProperty.call(cells, id);
}
export function giantHeight(hero: number, width: number, ground: number, finale: boolean, chapter = false) {
  return Math.min(hero * (chapter ? 3 : finale ? 2.8 : 2.2), width * (chapter ? 0.54 : 0.49), ground * 0.71);
}
interface Phase {
  dead: boolean;
  t: number;
  lungeT: number | null;
  hitT: number;
  quiet: boolean;
}
// 只讀取引擎時計，絕不另排傷害或結算。赤髮寨主保留已確認的十二格試演。
export function giantFrame(id: GiantId, phase: Phase, hit: number) {
  const { dead, t, lungeT, hitT, quiet } = phase;
  const road = id === 'road_boss';
  if (dead) {
    if (quiet) return road ? 11 : 8;
    if (road) return t < 0.07 ? 6 : t < 0.13 ? 7 : t < 0.23 ? 8 : t < 0.31 ? 9 : t < 0.39 ? 10 : 11;
    return t < 0.11 ? 6 : t < 0.32 ? 7 : 8;
  }
  if (!quiet && lungeT !== null) {
    const d = lungeT - hit;
    if (id === 'hanqi') return d < -0.19 ? 1 : d < -0.095 ? 2 : d < 0 ? 3 : d < 0.14 ? 4 : 5;
    if (road) return d < -0.215 ? 0 : d < -0.13 ? 1 : d < -0.06 ? 2 : d < 0 ? 3 : d < 0.13 ? 4 : 5;
    return d < -0.17 ? 1 : d < -0.065 ? 2 : d < 0.052 ? 3 : d < 0.154 ? 4 : 5;
  }
  if (!quiet && hitT < 0.18) return road && hitT > 0.088 ? 7 : 6;
  return road ? -1 : 0;
}

interface Draw extends Phase {
  width: number;
  ground: number;
  x: number;
  heroX: number;
  heroH: number;
  height: number;
  clock: number;
  contact: number;
  charging: boolean;
  enraged: boolean;
  alpha: number;
}
const palette: Record<GiantId, string> = {
  hanqi: '#245762',
  town_boss: '#a9692b',
  road_boss: '#bc3717',
  bamboo_boss: '#216953',
  inn_boss: '#374e70',
  gate_boss: '#986128',
  peak_boss: '#932d1e',
  daoke: '#98431b',
  tiemian: '#7c4624',
  gouke: '#295257',
  nvcike: '#396c74',
};
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function trail(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tx: number,
  ty: number,
  bend: number,
  w: number,
  color: string,
) {
  const mid = (x + tx) * 0.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(mid + bend, (y + ty) / 2 - w, tx, ty);
  ctx.quadraticCurveTo(mid + bend - w, (y + ty) / 2 + w, x, y);
  ctx.fillStyle = color;
  ctx.fill();
}

function strike(ctx: CanvasRenderingContext2D, id: GiantId, p: Draw, d: number) {
  const x = p.heroX + 5,
    y = p.ground - p.heroH * 0.53,
    h = p.height;
  const color = palette[id];
  const smash = ['gate_boss', 'tiemian', 'town_boss'].includes(id);
  ctx.save();
  ctx.globalAlpha *= clamp(1 - Math.max(0, d) / 0.21) * clamp((d + 0.09) / 0.07);
  if (smash) {
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.ellipse(
        x + 13,
        p.ground - 2,
        h * (0.08 + clamp(d * 5) * 0.55 + i * 0.09),
        4 + i * 3,
        0,
        0,
        Math.PI * 2,
      );
      ctx.strokeStyle = i ? '#fff7d7' : color;
      ctx.lineWidth = i ? 1.8 : 4;
      ctx.stroke();
    }
  } else if (id === 'bamboo_boss' || id === 'nvcike') {
    trail(ctx, p.x, y - h * 0.17, x - 17, y, 0, 10, color);
    trail(ctx, p.x, y - h * 0.17, x - 17, y, 0, 3, '#fffbe3');
  } else {
    const paired = id === 'inn_boss' || id === 'gouke';
    trail(ctx, p.x + 9, p.ground - h * 1.12, x - 6, p.ground - 2, -h * 0.54, h * 0.1, color);
    trail(ctx, p.x + 9, p.ground - h * 1.12, x - 6, p.ground - 2, -h * 0.54, h * 0.034, '#fff3cb');
    if (paired) trail(ctx, p.x, p.ground - 2, x - 8, y - h * 0.27, -h * 0.13, 10, '#f9eee2');
  }
  if (d >= 0) {
    const u = clamp(d / 0.23);
    for (let i = 0; i < 19; i++) {
      const dx = Math.sin(i * 43) * h * 0.44 * u,
        dy = h * (u * u * 0.72 - u * (0.38 + 0.55 * Math.abs(Math.sin(i * 7))));
      const py = p.ground + dy;
      if (py > p.ground) continue;
      ctx.fillStyle = i % 2 ? '#44362b' : '#ed9b47';
      ctx.fillRect(x + dx, py, 2 + (i % 4), 1 + (i % 3));
    }
    if (id === 'road_boss' || id === 'peak_boss' || smash) {
      ctx.strokeStyle = '#403327';
      ctx.lineWidth = 1.4;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x, p.ground);
        for (let i = 1; i <= 6; i++) ctx.lineTo(x + side * i * 9, p.ground + Math.sin(i * 17) * 3 + i);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// 韓七 · 斷水。只跟撲擊時計，刀光與水花均不另觸發命中。
function severWater(ctx: CanvasRenderingContext2D, p: Draw, d: number) {
  const h = p.height,
    x = p.x,
    y = p.ground,
    tip = p.heroX + 4,
    cut = y - p.heroH * 0.58;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const phase = (p.clock * 0.42 + i / 3) % 1;
    ctx.globalAlpha = p.alpha * (1 - phase) * 0.75;
    ctx.beginPath();
    ctx.ellipse(x, y, h * (0.12 + 0.63 * phase), h * (0.01 + 0.052 * phase), 0, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#255461';
    ctx.stroke();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = '#f5ffff';
    ctx.stroke();
  }
  if (d < 0) {
    const u = clamp((d + 0.3) / 0.3);
    ctx.globalAlpha = p.alpha * (0.32 + 0.68 * u);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4 + u * 1.6,
        r = h * (1.05 - 0.78 * u);
      const xx = x + Math.cos(a) * r,
        yy = y - h * 0.5 + Math.sin(a) * r * 0.66;
      trail(ctx, xx, yy, xx + Math.sin(a) * 18, yy - Math.cos(a) * 20, 0, 2, i % 3 ? '#2b6267' : '#fffef3');
    }
  }
  if (d > -0.09 && d < 0.25) {
    const u = clamp((d + 0.09) / 0.09),
      z = clamp(d / 0.25),
      end = x + (tip - 20 - x) * u;
    ctx.globalAlpha = p.alpha * (1 - z * z);
    ctx.shadowBlur = 9;
    ctx.shadowColor = '#b7ffff';
    for (const side of [-1, 1]) {
      const yy = cut + side * (4 + z * h * 0.29);
      trail(ctx, x + h * 0.3, yy - h * 0.19, end, yy, side * 12, 11, '#1c4b53');
      trail(ctx, x + h * 0.3, yy - h * 0.19, end, yy, side * 12, 5, '#d2fff6');
      trail(ctx, x, yy - h * 0.12, end, yy, 0, 1.8, 'white');
    }
    ctx.shadowBlur = 0;
    if (d >= 0)
      for (let i = 0; i < 28; i++) {
        const vx = Math.sin(i * 13) * h * 0.72,
          vy = (0.23 + 0.7 * Math.abs(Math.cos(i * 32))) * h;
        const dx = tip + vx * z,
          dy = y - vy * z + h * 0.66 * z * z;
        if (dy > y) continue;
        trail(
          ctx,
          dx,
          dy,
          dx - vx * 0.08,
          dy + (vy - h * 1.32 * z) * 0.08,
          2,
          2 + (i % 3),
          i % 2 ? '#fafce6' : '#266368',
        );
      }
  }
  ctx.restore();
}

export function paintGiant(ctx: CanvasRenderingContext2D, b: GiantBoss, p: Draw) {
  const f = giantFrame(b.id, p, p.contact);
  const rest = f === -1 && b.rest;
  const img = rest || b.sheet;
  const [sx, sy, sw, sh] = (
    rest ? [0, 0, img.naturalWidth, img.naturalHeight] : cells[b.id][Math.max(0, f)]!
  ) as [number, number, number, number];
  const road = b.id === 'road_boss';
  const norm = rest ? img.naturalHeight * 0.9 : road ? (f < 6 ? 373 : 440) : cells[b.id][0]![3]!;
  const k = Math.min(p.height / norm, (p.width * 0.68) / sw, (p.ground * 0.92) / sh);
  const w = sw * k,
    h = sh * k;
  const d = p.lungeT === null ? 1 : p.lungeT - p.contact;
  const extend = !p.dead && !p.quiet && (f === 3 || f === 4);
  const anchor = rest ? 0.38 : road && f === 5 ? 0.55 : road && f === 6 ? 0.43 : 0.45;
  const left = Math.max(1, Math.min(p.width - w - 2, extend ? p.heroX + 2 : p.x - w * anchor));
  const y = p.ground - h;
  ctx.save();
  ctx.globalAlpha *= p.alpha;
  if (!p.quiet && !p.dead && (p.charging || p.enraged || d < 0 || p.hitT < 0.085)) {
    ctx.shadowColor = p.hitT < 0.085 ? 'white' : p.enraged ? '#e5300f' : palette[b.id];
    ctx.shadowBlur = 10 + 3 * Math.sin(p.clock * 9);
  }
  if (b.id === 'hanqi' && !p.quiet && extend) {
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.globalAlpha *= 0.2;
    for (const shift of [0.26, 0.13]) ctx.drawImage(img, sx, sy, sw, sh, left + shift * h, y, w, h);
    ctx.restore();
  }
  ctx.drawImage(img, sx, sy, sw, sh, left, y, w, h);
  ctx.shadowBlur = 0;
  if (!p.dead && !p.quiet && p.lungeT === null && p.hitT > 0.18) {
    const ax = left + w * 0.53,
      ay = y + h * 0.3;
    for (let i = 0; i < 2; i++) {
      const v = p.clock * 5 + i * 2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.bezierCurveTo(
        ax + w * 0.14,
        ay + h * 0.12 * Math.sin(v),
        ax + w * 0.27,
        ay - h * 0.11,
        ax + w * 0.44,
        ay + h * 0.08 * Math.cos(v),
      );
      ctx.strokeStyle = i ? '#9f251a' : '#290f0c';
      ctx.lineWidth = i ? 1 : 2;
      ctx.stroke();
    }
  }
  if (!p.dead && !p.quiet && b.id === 'hanqi') severWater(ctx, p, d);
  else if (!p.dead && !p.quiet && d >= -0.09 && d < 0.21) strike(ctx, b.id, p, d);
  ctx.restore();
}
