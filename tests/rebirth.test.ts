import { describe, expect, it } from 'vitest';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { recomputeCapBonuses } from '../core/life/equipment';
import { REBIRTH_STAGE, bestSparStage, canRebirth, rebirth, rebirthCount } from '../core/life/rebirth';
import { SPAR_CAMPAIGN_END, SparDuel, sparHeroStats, sparStageFoes, sparStageReward, sparStageRewardFor } from '../core/life/sparDuel';
import { effectiveCultivationRate } from '../core/life/cultivation';
import { battleControls } from '../core/life/battleControls';
import { currentGoal } from '../core/life/goals';
import { talentBonus, talentText } from '../core/life/talents';
import { START_MAX_HP } from '../data/redesign/baseStats';
import { TALENT_MAX_POINTS, TALENT_PER_POINT } from '../data/redesign/rebirthParams';

const PLAN = { genGu: 2, danShi: 3 };
function veteran() {
  const s = createNewLife({ seed: 11, skipCoach: true }), c = s.character;
  Object.assign(c.flags, { spar_stage: SPAR_CAMPAIGN_END + 1, baseMaxHp: 2200, spar_jade_stage: 260, spar_forge_stage: 260, spar_iron_stage: 260, attr_part_genGu: 0.5, qd_next_stage: 265, title_x: true });
  c.cultivation = { xp: 9, tier: 14, reserve: 5 }; c.martial = 900; c.money = 99999;
  c.skills.push('pr_blood_lotus'); c.volumes = { pr_blood_lotus: [1, 2, 3] }; c.skillRanks.pr_blood_lotus = 3;
  c.forgeTables = { epic: 3 }; c.quenchIron = 40; c.sectId = 'sect_shaolin'; c.stats.monthsLived = 500;
  c.gear.push('jade-pendant');
  return s;
}

describe('轉世（八項平衡第 8 項）', () => {
  it('test_rebirth_requires_full_campaign_and_exact_talent_points', () => {
    expect(REBIRTH_STAGE).toBe(SPAR_CAMPAIGN_END);
    const s = veteran();
    s.character.flags.spar_stage = SPAR_CAMPAIGN_END;
    expect(canRebirth(s)).toBe(false);
    s.character.flags.spar_stage = SPAR_CAMPAIGN_END + 1;
    const before = structuredClone(s);
    expect(rebirth(s, { genGu: 4 })).toBe(false);
    expect(rebirth(s, { genGu: 6 })).toBe(false);
    expect(rebirth(s, { genGu: -1, danShi: 6 })).toBe(false);
    expect(s).toEqual(before);
  });

  it('test_rebirth_keeps_arts_and_story_but_resets_growth', () => {
    const s = veteran();
    expect(rebirth(s, PLAN)).toBe(true);
    recomputeCapBonuses(s.character);
    const c = s.character;
    expect(c.skills).toContain('pr_blood_lotus');
    expect(c.volumes!.pr_blood_lotus).toEqual([1, 2, 3]);
    expect(c.skillRanks.pr_blood_lotus).toBe(3);
    expect(c.sectId).toBe('sect_shaolin');
    expect(c.stats.monthsLived).toBe(500);
    expect(c.flags.title_x).toBe(true);
    expect(c.cultivation).toEqual({ xp: 0, tier: 0 });
    expect(c.money).toBe(100);
    expect(c.martial).toBe(8);
    expect(c.forgeTables).toEqual({});
    expect(c.quenchIron).toBe(0);
    expect(c.gear).toEqual(['old-sword', 'plain-robe']);
    expect(Number(c.flags.baseMaxHp)).toBeLessThan(400);
    expect(c.flags).toMatchObject({ spar_stage: 1, spar_jade_stage: 0, spar_forge_stage: 0, spar_iron_stage: 0, qd_next_stage: 1 });
    expect(rebirthCount(c)).toBe(1);
    expect(canRebirth(s)).toBe(false);
  });

  it('test_talents_stack_over_lives_and_result_is_deterministic', () => {
    const a = veteran(), b = veteran(), none = veteran();
    rebirth(a, PLAN); rebirth(b, PLAN); rebirth(none, { meiLi: 5 });
    expect(a).toEqual(b);
    expect(Number(a.character.flags.baseMaxHp)).toBe(START_MAX_HP + 2 * TALENT_PER_POINT.genGu);
    expect(Number(none.character.flags.baseMaxHp)).toBe(START_MAX_HP);
    expect(sparHeroStats(a).critRate - sparHeroStats(none).critRate).toBeCloseTo(3 * TALENT_PER_POINT.danShi);
    expect(sparHeroStats(none).guard).toBeGreaterThan(sparHeroStats(a).guard);
    a.character.flags.spar_stage = SPAR_CAMPAIGN_END + 1;
    rebirth(a, PLAN);
    expect(a.character.flags.rebirth_talent_danShi).toBe(6);
    expect(rebirthCount(a.character)).toBe(2);
  });

  it('test_second_life_has_stronger_foes_better_rewards_and_faster_cultivation', () => {
    const s = veteran(); rebirth(s, PLAN); recomputeCapBonuses(s.character);
    const base = sparStageFoes(1)[0]!, duel = new SparDuel(sparHeroStats(s), 1);
    expect(duel.foe!.maxHp).toBe(Math.round(base.maxHp * 1.15));
    expect(duel.foe!.atk).toBe(Math.round(base.atk * 1.08));
    expect(sparStageRewardFor(s, 100).xp).toBe(Math.round(sparStageReward(100).xp * 1.25));
    const rate = effectiveCultivationRate(s);
    s.character.flags.rebirths = 0;
    expect(rate / effectiveCultivationRate(s)).toBeCloseTo(1.15);
  });

  it('test_unlocks_survive_rebirth_and_save_migration_is_stable', () => {
    const s = veteran(); rebirth(s, PLAN);
    expect(bestSparStage(s.character)).toBe(SPAR_CAMPAIGN_END + 1);
    expect(battleControls(s)).toEqual({ speed: true, skip: true });
    const m = migrateLifeState(structuredClone(s));
    expect(m.character.flags).toMatchObject({ spar_stage: 1, rebirths: 1, spar_iron_stage: 0 });
    expect(m.character.quenchIron).toBe(0);
  });

  it('test_goal_offers_rebirth_only_after_campaign', () => {
    const s = veteran(); s.character.flags.qd_page = 99; s.character.flags.ym_page = 99;
    expect(currentGoal(s).action).toBe('rebirth');
    rebirth(s, PLAN);
    expect(currentGoal(s).action).not.toBe('rebirth');
  });

  it('test_talent_text_and_cap', () => {
    expect([talentText('genGu', 2), talentText('fuYuan', 3), talentText('danShi', 3)]).toEqual(['＋20', '＋6', '＋1.5%']);
    const s = veteran(); s.character.flags.rebirth_talent_fuYuan = TALENT_MAX_POINTS + 9;
    expect(talentBonus(s.character).attack).toBe(TALENT_MAX_POINTS * TALENT_PER_POINT.fuYuan);
    expect(rebirth(s, { fuYuan: 5 })).toBe(false);
    for (const k of ['genGu', 'wuXing', 'meiLi', 'danShi']) s.character.flags[`rebirth_talent_${k}`] = TALENT_MAX_POINTS;
    expect(rebirth(s, {})).toBe(true);
  });
});
