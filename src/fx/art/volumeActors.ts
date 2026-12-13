import grips from './volumeGrips.json';
import { volumeFrameTime, volumeMotion } from './volumeMotion';

export const CELL_W = 240, CELL_H = 160, FOOT_X = 106, FOOT_Y = 143;
export const actorGrips: Readonly<Record<string, number[][][]>> = grips;

export function actorRow(volume?: number) {
  return volume && Number.isInteger(volume) && volume >= 1 && volume <= 7 ? volume - 1 : 0;
}

// 第五格係接觸。連擊只喺原本兩個命中時點之間收再出，唔影響結算。
export function actorFrame(id: string, row: number, t: number, duration: number, hits: readonly number[],
  quiet: boolean, result?: {dmg: number; crit: boolean; killed: boolean} | null) {
  const first = hits[0] ?? .36, last = hits[hits.length - 1] ?? first;
  if (quiet) return t >= first && t < last + .12 ? 4 : 0;
  if (t < first) {
    const p = volumeFrameTime(volumeMotion(id, row + 1), t, first) / first;
    return Math.min(3, Math.floor(p * 4));
  }
  for (let i = 1; i < hits.length; i++) {
    if (t < hits[i]) {
      const p = (t - hits[i - 1]) / (hits[i] - hits[i - 1]);
      return p < .35 ? 4 : p < .66 ? 5 : 3;
    }
  }
  const hold = result && result.dmg > 0 ? result.killed ? .32 : result.crit ? .24 : .16 : .12;
  const p = (t - last) / Math.max(.001, duration - last);
  return p < hold ? 4 : p < .52 ? 5 : p < .79 ? 6 : 7;
}
