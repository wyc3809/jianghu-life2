/**
 * 外功七卷：角色同家族收藏兩邊嘅卷號管理（data/skills/volumes.ts 定義七卷招式）。
 * 新收藏按實際卷次學習；舊無卷記錄保留卷一，抽卡／奇遇收藏同步本代。
 */
import { canStockBreak } from './artBreak';
import type { LifeCharacter, LifeGameState } from '@interfaces/lifeEngine';
import type { AncestryMeta } from '@interfaces/ancestry';
import { getSkillDef, type CombatMoveDef } from '@data/skills/catalog';
import { VOLUME_COUNT, artVolumeMoves, hasVolumes, normalizeVolumes, volumeSetMult } from '@data/skills/volumes';
import { MANUAL_STAR_BONUS, PAGES_PER_DUPLICATE } from '@data/redesign/testParams';
import { equippedMartialArts } from './martialLoadout';

export const ALL_VOLUMES = Array.from({ length: VOLUME_COUNT }, (_, i) => i + 1);

/** 角色實際已得卷；只有無明確卷記錄的舊角色才沿用卷一 */
export function ownedVolumes(c: LifeCharacter, skillId: string): number[] {
  if (!hasVolumes(skillId) || !c.skills.includes(skillId)) return [];
  return normalizeVolumes(c.volumes?.[skillId] ?? [1]);
}

/** 角色加卷；返回係咪新卷 */
export function grantVolume(c: LifeCharacter, skillId: string, vol: number): boolean {
  if (!hasVolumes(skillId)) return false;
  const cur = c.skills.includes(skillId) ? ownedVolumes(c, skillId) : normalizeVolumes(c.volumes?.[skillId]);
  if (cur.includes(vol)) return false;
  c.volumes = { ...(c.volumes ?? {}), [skillId]: normalizeVolumes([...cur, vol]) };
  return true;
}

/** 家族收藏入面某門外功收咗邊幾卷（舊記錄冇 vols＝當年係成本入藏＝七卷齊） */
export function collectionVolumes(meta: AncestryMeta, skillId: string): number[] {
  const e = meta.manuals?.[skillId];
  if (!e || !hasVolumes(skillId)) return [];
  return e.vols ? normalizeVolumes(e.vols) : ALL_VOLUMES;
}

/** 家族收藏加卷；返回係咪新卷；新重複卷自動轉頁，舊重複本保留 */
export function addCollectionVolume(meta: AncestryMeta, skillId: string, vol: number): boolean {
  meta.manuals ??= {};
  const e = meta.manuals[skillId];
  if (!e) {
    meta.manuals[skillId] = { stars: 0, copies: 0, vols: [vol] };
    return true;
  }
  const have = collectionVolumes(meta, skillId);
  if (have.includes(vol)) {
    // 齊冊嘅玉、鑽外功：重複冊留嚟突破
    if (canStockBreak(meta, skillId)) { e.extra = (e.extra ?? 0) + 1; return false; }
    meta.pages = (meta.pages ?? 0) + PAGES_PER_DUPLICATE;
    return false;
  }
  e.vols = normalizeVolumes([...have, vol]);
  return true;
}

/** 將家族收藏嘅卷同步落今世角色已學嘅外功；返回有冇變 */
export function syncCollectionVolumes(c: LifeCharacter, meta: AncestryMeta): boolean {
  let changed = false;
  for (const id of c.skills) {
    for (const v of collectionVolumes(meta, id)) if (grantVolume(c, id, v)) changed = true;
  }
  return changed;
}

/** 自動戰鬥用邊門外功：欄位次序第一門已裝備外功 */
export function autoBattleArt(c: LifeCharacter): string | null {
  return equippedMartialArts(c).find(id => hasVolumes(id)) ?? null;
}

/**
 * 自動戰鬥輪替次序（玩家決定 2026-10-08：每回合輪一門武學）：
 * 只輪替已裝備外功，按欄位次序排列；輪完再由頭。
 */
export function autoBattleRotation(c: LifeCharacter): string[] {
  const first = autoBattleArt(c);
  if (!first) return [];
  return [first, ...equippedMartialArts(c).filter((id) => id !== first && hasVolumes(id))];
}

/** 第 round 回合（由 1 起）輪到邊門外功 */
export function autoBattleArtForRound(c: LifeCharacter, round: number): string | null {
  const rot = autoBattleRotation(c);
  return rot.length ? rot[(Math.max(1, round) - 1) % rot.length]! : null;
}

/** 自動戰鬥第 round 回合出嘅招（嗰門外功已得嘅卷，按卷序；秘笈升階照加） */
export function autoBattleMoves(state: LifeGameState, round = 1): { skillId: string; vol: number; move: CombatMoveDef }[] {
  const c = state.character;
  const art = autoBattleArtForRound(c, round);
  if (!art) return [];
  const stars = c.manualStars?.[art] ?? 0;
  const moves = artVolumeMoves(art);
  const owned = ownedVolumes(c, art), scale = (1 + MANUAL_STAR_BONUS * stars) * volumeSetMult(owned);
  return owned.map((vol) => {
    const m = moves[vol - 1]!;
    return { skillId: art, vol, move: scale === 1 ? m : { ...m, power: m.power * scale } };
  });
}

/** 介面用：外功名＋已得卷數 */
export function volumeSummary(c: LifeCharacter, skillId: string): string {
  const def = getSkillDef(skillId);
  const n = ownedVolumes(c, skillId).length;
  return `${def?.name ?? skillId} ${n}／${VOLUME_COUNT} 卷`;
}
