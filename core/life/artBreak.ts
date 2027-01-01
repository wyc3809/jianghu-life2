/** 武學突破：玉、鑽外功齊七冊後，重複冊儲起嚟突破，每重加威力。純函數，改帳戶收藏。 */
import type { AncestryMeta } from '@interfaces/ancestry';
import { artGrade } from '@data/redesign/grades';
import { ART_BREAK_COSTS } from '@data/redesign/gateParams';
import { VOLUME_COUNT, hasVolumes } from '@data/skills/volumes';

/** 已突破幾多重 */
export function artBreaks(meta: AncestryMeta, id: string): number {
  return Math.min(ART_BREAK_COSTS.length, Math.max(0, meta.manuals?.[id]?.breaks ?? 0));
}

/** 呢門武學可唔可以突破（玉、鑽外功、已齊冊、未到頂） */
export function canStockBreak(meta: AncestryMeta, id: string): boolean {
  const e = meta.manuals?.[id], grade = artGrade(id);
  return Boolean(e) && hasVolumes(id) && (grade === 'jade' || grade === 'diamond')
    && (!e!.vols || new Set(e!.vols).size >= VOLUME_COUNT) && artBreaks(meta, id) < ART_BREAK_COSTS.length;
}

/** 重複冊而家儲到幾多、下一重要幾多；唔可以突破就 null */
export function artBreakProgress(meta: AncestryMeta, id: string): { have: number; need: number; next: number } | null {
  if (!canStockBreak(meta, id)) return null;
  const n = artBreaks(meta, id);
  return { have: Math.max(0, meta.manuals![id]!.extra ?? 0), need: ART_BREAK_COSTS[n]!, next: n + 1 };
}

/** 突破一重：扣重複冊；唔夠就唔郁 */
export function breakArt(meta: AncestryMeta, id: string): boolean {
  const p = artBreakProgress(meta, id);
  if (!p || p.have < p.need) return false;
  const e = meta.manuals![id]!;
  e.extra = p.have - p.need;
  e.breaks = p.next;
  return true;
}

/** 突破重數（鏡像去角色，畀戰鬥用） */
export function artBreakMap(meta: AncestryMeta): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of Object.keys(meta.manuals ?? {})) { const n = artBreaks(meta, id); if (n) out[id] = n; }
  return out;
}
