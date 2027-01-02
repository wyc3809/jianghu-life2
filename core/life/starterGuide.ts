import type { LifeGameState } from '@interfaces/lifeEngine';
import { ENTRANCES, type Entrance } from '@data/redesign/entrances';
import { NEWBIE_TRIAL } from '@data/redesign/newbie';
import { getGearDef } from '@data/equipment/catalog';
import { canAttemptBreakthrough } from './cultivation';
import { newbieEquipmentDone } from './equipment';
import { newbieActive } from './goals';
import { newbieGuide } from './newbieGuide';
import { bestSparStage } from './rebirth';

/**
 * 新手指引（EA0.177.0，design/gdd/starter-guide.md）：只讀真實進度，唔派獎、唔代玩家做。
 * 贏試煉 → 換刀 → 過一月 → 修煉 → 首次突破。
 */
export type StarterStep = 'trial' | 'equip' | 'month' | 'practice' | 'breakthrough';

export function practised(state: LifeGameState): boolean {
  return Boolean(state.character.flags.coach_practiced) || Boolean(state.court?.hits.some(n => n > 0));
}

export function starterStep(state: LifeGameState): StarterStep | null {
  const f = state.character.flags;
  if (!state.character.alive || state.phase !== 'playing' || f.coach_done) return null;
  const newbie = newbieGuide(state)?.step;
  if (newbie === 'trial' || newbie === 'equip') return newbie;
  if (newbieActive(state) && newbie !== 'ready') return null;
  // 修為一滿，中間嗰個掣已經變做「突破」，先教突破
  if (canAttemptBreakthrough(state)) return f.starter_guide && !f.guide_done ? 'breakthrough' : null;
  if (!f.coach_flipped || newbie === 'ready') return 'month';
  return practised(state) ? null : 'practice';
}

export function starterCopy(step: StarterStep): string {
  const blade = getGearDef(NEWBIE_TRIAL.rewardGearId);
  switch (step) {
    case 'trial': return '按「應戰」，和武館陪練過兩招。';
    case 'equip': return `周百川贈你「${blade?.name ?? '兵器'}」，去人物頁換上。`;
    case 'month': return '按「過一月」，看看鎮上有甚麼事。';
    case 'practice': return '按「修煉」，去開礦，得修為和銀兩。';
    case 'breakthrough': return '修為已滿，按「突破」。';
  }
}

/** 首次突破成功就算完成指引 */
export function settleStarterGuide(state: LifeGameState): void {
  const f = state.character.flags;
  if (f.starter_guide && !f.guide_done) f.guide_done = true;
}

/** 新角色逐步開放入口；舊存檔冇 starter_guide，全部照開。返回 null＝已開放，否則係條件字句。 */
export function entranceLock(state: LifeGameState, id: Entrance): string | null {
  const c = state.character, rule = ENTRANCES[id];
  if (!c.flags.starter_guide || !rule) return null;
  if (id === 'sect' && c.sectId) return null;
  if ('stage' in rule) return bestSparStage(c) > rule.stage ? null : `過第 ${rule.stage} 關後開放`;
  return newbieEquipmentDone(c) ? null : '換上第一件兵器後開放';
}

/** 第一件兵器未換上，奇遇先唔出嚟打斷 */
export function encountersHeld(state: LifeGameState | null): boolean {
  return Boolean(state && entranceLock(state, 'encounter'));
}

const seenFlag = (id: Entrance) => `entrance_${id}`;
/** 啱啱開放、仲未入過 */
export function entranceNew(state: LifeGameState, id: Entrance): boolean {
  const f = state.character.flags;
  return Boolean(f.starter_guide && ENTRANCES[id] && !f[seenFlag(id)] && !entranceLock(state, id));
}
export function markEntrance(state: LifeGameState, id: Entrance): void { state.character.flags[seenFlag(id)] = true; }
