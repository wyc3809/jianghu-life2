import type { CombatFoeCue } from '@interfaces/lifeEngine';

type Brush = CanvasRenderingContext2D;
const tau = Math.PI * 2;
const gold = '#ffe39a';
const jade = '#184e49';

export type InkMark = {
  kind: CombatFoeCue | 'venom' | 'drain';
  age: number;
  dur: number;
  stacks?: number;
};

// 飛白兩端收尖，內外兩層保留淺色山景上嘅輪廓。
function stroke(c: Brush, x: number, y: number, angle: number, length: number, width: number, outer: string, inner: string) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  for (const k of [1, .53]) {
    c.fillStyle = k === 1 ? outer : inner;
    c.beginPath();
    c.moveTo(-length * .18, 0);
    c.quadraticCurveTo(0, -width * k, length, -width * .55);
    c.quadraticCurveTo(length * .23, width * k, -length * .18, 0);
    c.fill();
  }
  c.restore();
}

function ring(c: Brush, r: number, start: number, arc: number, width: number, ink: string, light: string) {
  // 用逐漸收細嘅弧形筆尾，唔畫等粗圓框。
  for (const k of [1, .48]) {
    c.beginPath();
    c.arc(0, 0, r, start, start + arc);
    for (let i = 12; i >= 0; i--) {
      const a = start + arc * i / 12;
      const inner = r - width * k * (1 - i / 12) ** .65;
      c.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
    }
    c.closePath();
    c.fillStyle = k === 1 ? ink : light;
    c.fill();
  }

}

/** 座標原點係真正交手位置，正 x 係受力方向。 */
export function paintContact(c: Brush, p: number, strength: number, guard: boolean, splash?: CanvasImageSource) {
  if (p >= 1) return;
  const heavy = strength >= .8 && !guard;
  const size = guard ? 26 : 13 + strength * 24;
  const travel = 1 - (1 - p) ** 3;
  const ink = guard ? jade : heavy ? '#772e20' : '#4c392b';
  c.globalAlpha *= 1 - p * p;
  c.lineCap = 'round';
  if (splash && !guard) {
    const span = size * (2.4 + travel * 1.15);
    c.save();
    c.globalAlpha *= (1 - p) ** 1.6;
    c.drawImage(splash, -span / 2, -span / 2, span, span);
    c.restore();
  }
  if (guard) {
    c.save();
    c.translate(18, 0);
    ring(c, 23 + travel * 6, 2.02, 2.24, 5 - p * 3, jade, '#bde4ca');
    ring(c, 16 + travel * 6, 2.42, 1.53, 2, jade, gold);
    c.restore();
  } else {
    const radius = size * (.2 + travel * .83);
    ring(c, radius, -.99, 1.66, (1 - p) * 3.6, ink, gold);
    if (heavy) ring(c, radius * .78, 2.45, 1.08, 2.8, ink, gold);
  }
  const count = guard ? 6 : heavy ? 9 : 5;
  for (let i = 0; i < count; i++) {
    const angle = guard ? (i % 2 ? -1 : 1) * (1.3 + i * .16) : (i * 2.4 + .24);
    const long = i % 3 === 0;
    const reach = size * (long ? 1.26 : .67) * (.42 + travel);
    const dx = Math.cos(angle) * reach, dy = Math.sin(angle) * reach;
    stroke(c, dx * travel, dy * travel + p * p * 9, angle, size * (long ? .95 : .42) * (1 - p), long ? 2.65 : 1.4, ink, gold);
  }
  c.globalAlpha *= Math.max(0, 1 - p * 1.6);
  stroke(c, -size * .46, 4, -.29, size * 1.75, 5, ink, '#fff8d6');
  stroke(c, -2, 9, -1.29, size * .71, 4, ink, '#fff8d6');
}

/** 各狀態用不同軌跡，減少動態時保留靜態墨記。 */
export function paintMark(c: Brush, mark: InkMark, x: number, foot: number, height: number, quiet: boolean, wash?: CanvasImageSource) {
  const { kind, age, dur } = mark;
  if (age >= dur) return;
  const p = quiet ? .32 : age / dur;
  const unit = Math.min(1.48, Math.max(.74, height / 100));
  c.save();
  c.translate(x, foot - height * (kind === 'stagger' ? .91 : kind === 'venom' ? .37 : .52));
  c.scale(unit, unit);
  c.globalAlpha *= quiet ? .8 : Math.min(1, .5 + p * 5, (1 - p) * 3);
  c.lineCap = 'round';
  if (kind === 'bleed') {
    const red = '#90211b';
    if (wash) {
      c.save();
      c.globalAlpha *= .9 - p * .6;
      c.drawImage(wash, -32, -32, 64, 64);
      c.restore();
    }
    stroke(c, -15, 7, -.48, 34, 6, red, '#ff7550');
    for (let i = 0; i < 9; i++) {
      const t = Math.max(0, p - i % 3 * .06);
      const dx = -9 + i * 2.3 + (i - 3) * t * 9;
      const dy = 2 - i * 1.3 + t * (i % 4 - 1) * 22 + 63 * t * t;
      c.beginPath();
      c.ellipse(dx, dy, i % 2 ? .78 : 1.48, 1.2 + 3.2 * t, (.4 - t) * (i - 4) * .56, 0, tau);
      c.fillStyle = '#dc4030';
      c.fill();
      c.strokeStyle = red;
      c.lineWidth = .9;
      c.stroke();
    }
  } else if (kind === 'venom') {
    const n = mark.stacks ?? 1;
    const burst = n === 5;
    const r = 20 + n * 2 + (burst ? 22 * p : 0);
    if (wash) {
      c.save();
      c.globalAlpha *= burst ? .83 : .46;
      c.drawImage(wash, -r, -r * 1.36, r * 2, r * 2);
      c.restore();
    }
    c.save();
    c.scale(1, .44);
    ring(c, r, 2 * p - .6, 4.7, burst ? 10 : 6, '#18553b', '#acdb68');
    ring(c, r * .79, 3.1 - p * 2, 3.3, 4, jade, '#87c766');
    c.restore();
    for (let i = 0; i < n * 2 + 2; i++) {
      const t = (p + i * .37) % 1;
      const dx = Math.sin(i * 2.17 + t * 2.8) * r;
      const dy = 9 - t * (burst ? 73 : 48);
      const radius = (1.5 + i % 3) * Math.sin(Math.PI * t);
      c.fillStyle = '#85bd48';
      c.beginPath(); c.arc(dx, dy, radius, 0, tau); c.fill();
      c.strokeStyle = '#164f37'; c.lineWidth = .9; c.stroke();
      if (burst) stroke(c, dx, dy, -1.6 + dx / r, 14 * (1 - p), 3, jade, '#d5e96f');
    }
  } else if (kind === 'break') {
    for (let i = 0; i < 7; i++) {
      const a = i * tau / 7;
      c.save();
      c.rotate(a);
      c.translate(p * 27, 0);
      ring(c, 18, -.37, .66, 6, jade, '#8fe1c4');
      stroke(c, 20, 0, -.35, 9 + p * 8, 4, jade, '#ccf2cd');
      c.restore();
    }
  } else if (kind === 'stagger') {
    c.scale(1, .44);
    ring(c, 21, p * 4, 5, 3, '#8e571b', gold);
    for (let i = 0; i < 3; i++) {
      const a = i * tau / 3 + p * 4;
      const dx = 21 * Math.cos(a), dy = 21 * Math.sin(a);
      stroke(c, dx, dy + 6, -1.45, 18, 6, '#98511d', gold);
      stroke(c, dx - 4, dy, 0, 10, 5, '#98511d', gold);
    }
  } else {
    for (let i = 0; i < 5; i++) {
      stroke(c, (i - 2) * 11, 28 - p * 48 + (i % 2) * 9, -1.42, 14, 4, jade, '#c5efb2');
    }
  }
  c.restore();
}
