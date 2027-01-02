import type { LifeGameState } from '@interfaces/lifeEngine';
import { newbieEquipmentDone } from '@core/life/equipment';
import { recordStep, type Step } from './collector';

const MARKS: [Step, (s: LifeGameState) => boolean][] = [
  ['trial_won', s => Boolean(s.character.flags.newbie_trial_won)],
  ['equip', s => newbieEquipmentDone(s.character)],
  ['practice', s => Boolean(s.character.flags.coach_practiced) || Boolean(s.court?.hits.some(n => n > 0))],
  ['guide_done', s => Boolean(s.character.flags.guide_done)],
];

/** 同一角色由「未做到」變「做到」先計一步；讀檔、換機唔計。 */
export function stepsBetween(before: LifeGameState | null, after: LifeGameState | null): Step[] {
  if (!before || !after || before === after || before.seed !== after.seed) return [];
  return MARKS.filter(([, done]) => done(after) && !done(before)).map(([step]) => step);
}

export function watchLife(subscribe: (listener: (s: { state: LifeGameState | null }, p: { state: LifeGameState | null }) => void) => void): void {
  subscribe((now, before) => { if (now.state !== before.state) for (const step of stepsBetween(before.state, now.state)) recordStep(step); });
}
