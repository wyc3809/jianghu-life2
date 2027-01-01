import type { CombatReplayHit } from '@interfaces/lifeEngine';
import type { SparRounds, SparRoundMove } from '@core/life/sparRounds';
import { skillLabel } from '@data/skills/catalog';

export type VolumeTotal = { art: string; damage: number };
type ReplayVolume = Pick<CombatReplayHit, 'side'|'skillId'|'vol'|'damage'> & { round: number };

/** 只讀當前招式已結算嘅傷害。卷號可跳號，同一門下一回合重新計。 */
export function replayVolumeTotal(hits: readonly ReplayVolume[], index: number): VolumeTotal | undefined {
  const hit = hits[index];
  if (!hit?.skillId || !hit.vol || hit.side !== 'player') return;
  const continues = (a: ReplayVolume | undefined, b: ReplayVolume | undefined) =>
    a && b && a.side === b.side && a.round === b.round && a.skillId === b.skillId && a.vol && b.vol && a.vol < b.vol;
  if (continues(hit, hits[index + 1])) return;
  let damage = hit.damage;
  for (let i = index - 1; continues(hits[i], hits[i + 1]); i--) damage += hits[i]!.damage;
  return { art: skillLabel(hit.skillId), damage };
}

// 演武台切頁可接住同一場交手，暫存跟隨該場回合游標，唔寫入存檔。
const pending = new WeakMap<SparRounds, number>();
export function sparVolumeTotal(rounds: SparRounds, move: SparRoundMove, damage: number, killed: boolean): VolumeTotal | undefined {
  if (!move.artId || !move.volume) return;
  const sum = (rounds.committedVolumes === 1 ? 0 : pending.get(rounds) ?? 0) + damage;
  if (rounds.phase === 'hero' && !killed) {
    pending.set(rounds, sum);
    return;
  }
  pending.delete(rounds);
  return { art: skillLabel(move.artId), damage: sum };
}

/** 跟最後一拍落墨，先放大、再收定，留白邊方便喺深淺背景睇清。 */
export function paintVolumeTotal(ctx: CanvasRenderingContext2D, total: VolumeTotal, age: number,
  width: number, height: number, font: string, battle: boolean) {
  const size = Math.min(52, width * .132, height * .19);
  const pop = age < .09 ? .65 + age * 5 : Math.max(1, 1.10 - (age - .09) * .95);
  ctx.save();
  ctx.translate(width / 2, height * (battle ? .43 : .35) - size * .28 * age);
  ctx.scale(pop, pop);
  ctx.globalAlpha = Math.min(1, age * 24, Math.max(0, (1.14 - age) / .32));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const line = (text: string, y: number, px: number, color: string) => {
    ctx.font = '900 ' + Math.round(px) + 'px ' + font;
    ctx.lineWidth = Math.max(3, px * .13);
    ctx.strokeStyle = '#fff6df';
    ctx.shadowColor = '#321e18aa';
    ctx.shadowOffsetY = 2;
    ctx.shadowBlur = 5;
    ctx.strokeText(text, 0, y, width * .83);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = color;
    ctx.fillText(text, 0, y, width * .83);
  };
  line(total.art + ' · 總傷害', -size * .66, Math.max(13, size * .38), '#291f1a');
  line(Math.round(total.damage).toLocaleString('zh-Hant'), size * .12, size, '#a02c20');
  ctx.restore();
}
