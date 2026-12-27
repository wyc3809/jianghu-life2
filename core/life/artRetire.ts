/**
 * 收起武學嘅存檔轉換（玩家定 2026-12-27「全部轉為保留武學」）。
 * 角色同家族收藏一齊轉；可重複行（冇舊 id 就乜都唔做）。
 * 重複嘅藏卷按品階折書頁；重複升階退返已花書頁。
 */
import type { LifeCharacter } from '@interfaces/lifeEngine';
import type { AncestryMeta } from '@interfaces/ancestry';
import { canonicalSkillId, getSkillDef } from '@data/skills/catalog';
import { VOLUME_COUNT, hasVolumes, normalizeVolumes } from '@data/skills/volumes';
import { ART_ROSTER, RETIRED_DUPLICATE_PAGES, isRetiredArt } from '@data/redesign/artRoster';
import { MANUAL_STAR_PAGE_COSTS } from '@data/redesign/martialEconomyParams';

const keep = (id: string) => (isRetiredArt(id) ? canonicalSkillId(id) : id);
const unique = (ids: readonly string[]) => [...new Set(ids.map(keep))];
const ALL = Array.from({ length: VOLUME_COUNT }, (_, i) => i + 1);

/** 逐格轉；重複嘅格留空 */
function convertSlots(slots: readonly (string | null)[]): (string | null)[] {
  const seen = new Set<string>();
  return slots.map((id) => {
    if (!id) return null;
    const next = keep(id);
    if (seen.has(next)) return null;
    seen.add(next);
    return next;
  });
}

/** 原本有招、合併後空咗嘅格，用已學未裝備嘅外功補返；玩家自己留空嘅格唔郁 */
function convertExternal(before: readonly (string | null)[], skills: readonly string[]): (string | null)[] {
  const slots = convertSlots(before);
  const spare = skills.filter((id) => getSkillDef(id)?.kind === 'external' && !slots.includes(id));
  return slots.map((id, i) => id ?? (before[i] ? spare.shift() ?? null : null));
}

export function convertCharacterArts(c: LifeCharacter): boolean {
  const old = c.skills.filter(isRetiredArt);
  const stray = [c.equippedArts, c.combatLoadout?.external].some((s) => s?.some((id) => id && isRetiredArt(id)));
  if (!old.length && !stray) return false;
  for (const id of old) {
    const to = keep(id);
    const had = c.skills.includes(to);
    const rank = c.skillRanks?.[id] ?? 0, now = c.skillRanks?.[to] ?? 0;
    c.skillRanks ??= {}; c.skillProgress ??= {}; c.skillAdvanceNeed ??= {};
    // 熟練跟較高嗰門
    if (!had || rank > now || (rank === now && (c.skillProgress[id] ?? 0) > (c.skillProgress[to] ?? 0))) {
      c.skillRanks[to] = Math.max(rank, now);
      c.skillProgress[to] = c.skillProgress[id] ?? 0;
      if (c.skillAdvanceNeed[id] !== undefined) c.skillAdvanceNeed[to] = c.skillAdvanceNeed[id]!;
    }
    if (hasVolumes(to)) {
      const mine = c.volumes?.[id] ?? [1];
      c.volumes = { ...c.volumes, [to]: normalizeVolumes([...(c.volumes?.[to] ?? (had ? [1] : [])), ...mine]) };
    }
    if (c.manualStars?.[id]) c.manualStars[to] = Math.max(c.manualStars[to] ?? 0, c.manualStars[id]!);
    if (c.flags[`sect_secret_${id}`]) { c.flags[`sect_secret_${to}`] = true; delete c.flags[`sect_secret_${id}`]; }
    // 之後遇到第二門併入同一門，had 要計埋
    c.skills = c.skills.map((s) => (s === id ? to : s));
    delete c.skillRanks[id]; delete c.skillProgress[id]; delete c.skillAdvanceNeed[id];
    if (c.volumes) delete c.volumes[id];
    if (c.manualStars) delete c.manualStars[id];
  }
  c.skills = unique(c.skills);
  if (c.equippedArts) c.equippedArts = convertExternal(c.equippedArts, c.skills);
  if (c.supportArts) c.supportArts = { internal: c.supportArts.internal && keep(c.supportArts.internal), qinggong: c.supportArts.qinggong && keep(c.supportArts.qinggong) };
  if (c.mainArts) for (const k of ['external', 'internal', 'qinggong'] as const) if (c.mainArts[k]) c.mainArts[k] = keep(c.mainArts[k]!);
  if (c.combatLoadout) {
    const p = c.combatLoadout;
    c.combatLoadout = { ...p, external: convertExternal(p.external, c.skills), internal: p.internal && keep(p.internal), qinggong: p.qinggong && keep(p.qinggong) };
  }
  return true;
}

export function convertAncestryArts(meta: AncestryMeta): boolean {
  const manuals = meta.manuals ?? {};
  const old = Object.keys(manuals).filter(isRetiredArt);
  let pages = 0;
  for (const id of old) {
    const to = keep(id), from = manuals[id]!, mine = manuals[to];
    const worth = RETIRED_DUPLICATE_PAGES[ART_ROSTER[to]!.grade];
    const vols = hasVolumes(to) ? (from.vols ? normalizeVolumes(from.vols) : ALL) : undefined;
    if (!mine) manuals[to] = { stars: from.stars, copies: from.copies, ...(vols ? { vols } : {}) };
    else {
      const have = vols ? (mine.vols ? normalizeVolumes(mine.vols) : ALL) : [];
      pages += (vols ? vols.filter((v) => have.includes(v)).length : 1) * worth;
      // 低嗰門升過嘅階，書頁原數退還
      for (let i = 0; i < Math.min(mine.stars, from.stars); i++) pages += MANUAL_STAR_PAGE_COSTS[i] ?? 0;
      manuals[to] = { stars: Math.max(mine.stars, from.stars), copies: mine.copies + from.copies, ...(vols ? { vols: normalizeVolumes([...have, ...vols]) } : {}) };
    }
    delete manuals[id];
  }
  if (pages) meta.pages = (meta.pages ?? 0) + pages;
  let changed = old.length > 0;
  for (const k of ['artsSeen', 'unlockedArts', 'familyArts'] as const) {
    if (!meta[k].some(isRetiredArt)) continue;
    meta[k] = unique(meta[k]);
    changed = true;
  }
  for (const b of Object.values(meta.gacha?.banners ?? {})) if (b.wish && isRetiredArt(b.wish)) { b.wish = keep(b.wish); changed = true; }
  return changed;
}
