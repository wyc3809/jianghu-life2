/**
 * 戰鬥畫面「加速」「跳過」解鎖（2026-12-23 玩家定）：
 * 演武台過咗第五關先可以加速，過咗第十關先可以跳過。所有用統一戰鬥框嘅交手都跟呢條。
 */
import { bestSparStage } from './rebirth';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { BATTLE_SKIP_UNLOCK_STAGE, BATTLE_SPEED_UNLOCK_STAGE } from '@data/redesign/battleBookendParams';

/** 演武台歷世最多過到幾多關（spar_stage 係下一關；轉世唔會鎖返） */
export function sparStagesCleared(state: LifeGameState | null | undefined): number {
  return state ? Math.floor(bestSparStage(state.character)) - 1 : 0;
}

export function battleControls(state: LifeGameState | null | undefined): { speed: boolean; skip: boolean } {
  const cleared = sparStagesCleared(state);
  return { speed: cleared >= BATTLE_SPEED_UNLOCK_STAGE, skip: cleared >= BATTLE_SKIP_UNLOCK_STAGE };
}
