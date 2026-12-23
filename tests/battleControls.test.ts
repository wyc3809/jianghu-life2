import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { battleControls, sparStagesCleared } from '../core/life/battleControls';
import { BATTLE_SKIP_UNLOCK_STAGE, BATTLE_SPEED_UNLOCK_STAGE } from '../data/redesign/battleBookendParams';

function atStage(next: number) {
  const s = createNewLife({ seed: 3, skipCoach: true } as never);
  s.character.flags.spar_stage = next;
  return s;
}

describe('戰鬥加速、跳過解鎖', () => {
  it('test_battle_controls_new_player_locked', () => {
    expect(battleControls(atStage(1))).toEqual({ speed: false, skip: false });
    expect(battleControls(null)).toEqual({ speed: false, skip: false });
  });
  it('test_battle_controls_speed_after_stage_5', () => {
    expect(battleControls(atStage(BATTLE_SPEED_UNLOCK_STAGE)).speed).toBe(false);
    expect(battleControls(atStage(BATTLE_SPEED_UNLOCK_STAGE + 1))).toEqual({ speed: true, skip: false });
  });
  it('test_battle_controls_skip_after_stage_10', () => {
    expect(battleControls(atStage(BATTLE_SKIP_UNLOCK_STAGE)).skip).toBe(false);
    expect(battleControls(atStage(BATTLE_SKIP_UNLOCK_STAGE + 1))).toEqual({ speed: true, skip: true });
    expect(sparStagesCleared(atStage(169))).toBe(168);
  });
});
