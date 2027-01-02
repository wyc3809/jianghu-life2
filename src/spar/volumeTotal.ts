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

/** 過百萬改用「萬」，唔好成串數字霸住演武台 */
export function volumeTotalText(damage: number): string {
  const n = Math.max(0, Math.round(damage));
  if (n < 1_000_000) return n.toLocaleString('en-US');
  const wan = n / 10_000;
  return wan < 10_000 ? `${Math.round(wan).toLocaleString('en-US')}萬` : `${(wan / 10_000).toFixed(2)}億`;
}

let stroke: HTMLImageElement | undefined;
/** 朱紅筆劃（點陣圖），未載好就唔畫 */
function underline(): HTMLImageElement | undefined {
  if (!stroke && typeof Image !== 'undefined') {
    stroke = new Image();
    stroke.src = `${import.meta.env.BASE_URL}ink/art/ui/slash-stroke.webp`;
  }
  return stroke?.complete && stroke.naturalWidth ? stroke : undefined;
}

/** 跟最後一拍落墨：細字招名、毛筆數字、底下一劃；只用淡宣紙光暈，唔用粗白邊。 */
export function paintVolumeTotal(ctx: CanvasRenderingContext2D, total: VolumeTotal, age: number,
  width: number, height: number, font: string, battle: boolean) {
  const size = Math.max(22, Math.min(32, width * .082, height * .12));
  const pop = age < .08 ? .8 + age * 3.75 : Math.max(1, 1.10 - (age - .08) * 1.1);
  ctx.save();
  ctx.translate(width / 2, height * (battle ? .43 : .35) - size * .45 * age);
  ctx.globalAlpha = Math.min(1, age * 20, Math.max(0, (1.14 - age) / .32));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#fffaf0';
  const text = (s: string, y: number, px: number, color: string, weight: number) => {
    ctx.font = `${weight} ${Math.round(px)}px ${font}`;
    ctx.fillStyle = color;
    // 疊幾層光暈先夠襯住深色背景
    for (const blur of [9, 6, 4, 2, 2]) { ctx.shadowBlur = blur; ctx.fillText(s, 0, y, width * .7); }
  };
  text(`${total.art}　總傷害`, -size * .82, Math.max(11, size * .38), '#3a281c', 700);
  ctx.scale(pop, pop);
  const value = volumeTotalText(total.damage);
  text(value, 0, size, '#a3241a', 800);
  const ink = underline();
  if (ink) {
    ctx.shadowBlur = 0;
    const w = (ctx.measureText(value).width + size * .9) * Math.min(1, age / .16), h = size * .3;
    ctx.drawImage(ink, 0, 0, ink.naturalWidth, ink.naturalHeight, -(ctx.measureText(value).width + size * .9) / 2, size * .48, w, h);
  }
  ctx.restore();
}
