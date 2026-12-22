import type { BrushScore } from './brushScore';

// 只裁原畫透明像素。每卷用自己嘅墨路，局部座標跟人物方向同筆鋒一齊轉。
export function strokeDirection(path: BrushScore[0]): number | null {
  switch (path) {
    case 'fall': case 'bead': case 'drift': return Math.PI / 2;
    case 'erupt': case 'rise': case 'climb': case 'breath': return -Math.PI / 2;
    case 'return': case 'trail': return Math.PI;
    case 'frost': return -Math.PI / 4;
    case 'surge': case 'dash': case 'fan': case 'pierce': case 'sweep': return 0;
    default: return null;
  }
}

const bristles = [0, -.05, .04, -.09, .02, -.01, .1, -.04, .06, .01, -.07, .04, -.02, .07, -.04, 0];
export function revealInk(ctx: CanvasRenderingContext2D, score: BrushScore, size: number, progress: number) {
  if (progress >= 1) return;
  const direction = strokeDirection(score[0]);
  ctx.beginPath();
  if (direction !== null) {
    ctx.rotate(direction);
    const tip = (progress * 1.2 - .38) * size;
    ctx.moveTo(-size, -size);
    for (let i = 0; i < bristles.length; i++) {
      ctx.lineTo(tip + bristles[i]! * size, (i / (bristles.length - 1) - .5) * 1.5 * size);
    }
    ctx.lineTo(-size, size);
    ctx.rotate(-direction);
  } else if (score[0] === 'arc' || score[0] === 'coil' || score[0] === 'sway') {
    const reverse = score[4] < 0;
    const start = reverse ? Math.PI / 2 : -Math.PI / 2;
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, size, start, start + (reverse ? -1 : 1) * Math.PI * 2 * progress, reverse);
  } else {
    ctx.arc(0, 0, size * (.09 + .63 * progress), 0, Math.PI * 2);
  }
  ctx.clip();
}

// 短暫露出紙白鋒口，唔對整台加濾鏡。每張原畫只做一次細遮罩。
const rims = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
export function paperRim(image: HTMLImageElement) {
  const cached = rims.get(image);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return image;
  ctx.drawImage(image, 0, 0, 160, 160);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#fff9e6';
  ctx.fillRect(0, 0, 160, 160);
  rims.set(image, canvas);
  return canvas;
}
