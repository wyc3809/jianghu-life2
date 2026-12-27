/** 內功／輕功嘅場上特色（先聲、護體、反擊、自癒等），按熟練同升階放大；所有戰鬥共用。 */
import type { LifeCharacter } from '@interfaces/lifeEngine';
import type { ArtPassives } from '@interfaces/lifeEngine';
import { getSkillDef } from '@data/skills/catalog';
import { MANUAL_STAR_BONUS } from '@data/redesign/testParams';
import { ART_PASSIVE_CAPS } from '@data/redesign/schoolCounterParams';
import { equippedMartialArts } from './martialLoadout';

const KEYS = Object.keys(ART_PASSIVE_CAPS) as (keyof ArtPassives)[];

/** 已裝備內功、輕功特色總和（每項有上限） */
export function artPassives(c: LifeCharacter, ids: readonly string[] = equippedMartialArts(c)): ArtPassives {
  const out: ArtPassives = {};
  for (const id of ids) {
    const p = getSkillDef(id)?.passive;
    if (!p) continue;
    const scale = (1 + (c.skillRanks?.[id] ?? 0) * 0.25) * (1 + MANUAL_STAR_BONUS * (c.manualStars?.[id] ?? 0));
    for (const k of KEYS) {
      const v = p[k];
      // 必閃次數唔跟熟練放大
      if (v) out[k] = Math.min(ART_PASSIVE_CAPS[k], (out[k] ?? 0) + (k === 'phantom' ? v : v * scale));
    }
  }
  return out;
}
