import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import {
  gainSectContribution, promoteSect, sectContribution, sectTrialBlockReason, sectTrialStatus, startSectTrial,
} from '../core/life/sectStanding';
import { sectArtMult, secretMult } from '../core/life/sectArtBonus';
import { ownedVolumes } from '../core/life/volumes';
import { listSectArts, MAX_SECT_STANDING } from '../data/content/packs';
import { getSkillDef } from '../data/skills/catalog';
import { SECT_PROMOTION_CONTRIB, SECT_PROMOTION_TIER } from '../data/redesign/sectParams';
import type { LifeGameState } from '../interfaces/lifeEngine';

function inSect(seed: number): LifeGameState {
  initRng(seed);
  const s = createNewLife({ seed, skipCoach: true } as never);
  s.pending = null;
  s.character.sectId = 'sect_qingyun';
  s.character.sectStanding = 0;
  s.character.flags.sect_contrib = 0;
  for (const a of listSectArts('sect_qingyun')) if (!s.character.skills.includes(a.skillId)) s.character.skills.push(a.skillId);
  return s;
}

describe('門派晉升改版', () => {
  it('test_sect_trial_needs_contribution_and_tier', () => {
    const s = inSect(1);
    expect(sectTrialBlockReason(s)).toContain('門派貢獻');
    gainSectContribution(s, SECT_PROMOTION_CONTRIB[1]!);
    expect(sectTrialBlockReason(s)).toBeNull();
    s.character.sectStanding = 1; s.character.flags.sect_contrib = SECT_PROMOTION_CONTRIB[2];
    s.character.cultivation.tier = SECT_PROMOTION_TIER[2]! - 1;
    expect(sectTrialBlockReason(s)).toContain('境界');
    s.character.cultivation.tier = SECT_PROMOTION_TIER[2]!;
    expect(sectTrialStatus(s).ready).toBe(true);
  });

  it('test_sect_trial_starts_a_spar_combat_not_instant_promotion', () => {
    const s = inSect(2);
    gainSectContribution(s, 999);
    const lines = startSectTrial(s);
    expect(lines.length).toBeGreaterThan(0);
    expect(s.pendingCombat?.eventId).toBe('sect_trial');
    expect(s.character.sectStanding).toBe(0);
  });

  it('test_sect_old_save_contribution_starts_at_current_rank', () => {
    const s = inSect(3);
    delete s.character.flags.sect_contrib;
    s.character.sectStanding = 4;
    expect(sectContribution(s)).toBe(SECT_PROMOTION_CONTRIB[4]);
  });

  it('test_sect_promotion_to_zhangmen_completes_sect_volumes_and_two_secrets', () => {
    const s = inSect(4);
    for (let i = 0; i < 20; i++) promoteSect(s);
    expect(s.character.sectStanding).toBe(MAX_SECT_STANDING);
    const externals = listSectArts('sect_qingyun').map((a) => a.skillId).filter((id) => getSkillDef(id)?.kind === 'external');
    for (const id of externals) expect(ownedVolumes(s.character, id)).toHaveLength(7);
    expect(externals.filter((id) => secretMult(s.character, id) > 1)).toHaveLength(2);
  });

  it('test_sect_art_bonus_scales_with_rank_and_only_own_sect', () => {
    const s = inSect(5);
    const own = listSectArts('sect_qingyun')[0]!.skillId;
    expect(sectArtMult(s.character, own)).toBeCloseTo(1.05, 5);
    s.character.sectStanding = MAX_SECT_STANDING;
    expect(sectArtMult(s.character, own)).toBeCloseTo(1.35, 5);
    const other = listSectArts('sect_tiandao')[0]!.skillId;
    expect(sectArtMult(s.character, other)).toBe(1);
  });
});
