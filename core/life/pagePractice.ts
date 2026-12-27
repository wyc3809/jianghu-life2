import type { AncestryMeta } from '@interfaces/ancestry';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { createRng } from '@core/random';
import { getSkillDef } from '@data/skills/catalog';
import { PAGES_TO_PROFICIENCY } from '@data/redesign/growthCaps';
import { tryAdvanceSkill } from './flavor';
import { enforceMartialCap } from './cultivation';

/** 呢門武學仲可唔可以用書頁研習（要已學、未到頂） */
export function canStudyWithPages(state: LifeGameState, id: string): boolean {
  const c = state.character;
  return state.phase === 'playing' && c.alive && c.skills.includes(id) && Boolean(getSkillDef(id)) && (c.skillRanks?.[id] ?? 0) < 3;
}

/** 書頁換熟練：扣帳戶書頁，加今世呢門武學進度；到數即升階。回傳結算字句，唔得就 null。 */
export function studyWithPages(meta: AncestryMeta, state: LifeGameState, id: string): string[] | null {
  if (!canStudyWithPages(state, id) || (meta.pages ?? 0) < PAGES_TO_PROFICIENCY.pages) return null;
  meta.pages! -= PAGES_TO_PROFICIENCY.pages;
  const c = state.character, before = c.martial;
  const rng = createRng((state.seed ^ Math.imul(meta.pages! + 1, 0x9e3779b1) ^ Math.imul((c.skillRanks?.[id] ?? 0) + 1, 0x85ebca6b)) >>> 0);
  const line = tryAdvanceSkill(state, id, 'practice', rng, PAGES_TO_PROFICIENCY.progress);
  enforceMartialCap(state, before);
  return line ? [line] : [];
}
