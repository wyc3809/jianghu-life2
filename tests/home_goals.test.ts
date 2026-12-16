import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import { currentGoal, ensureNewbieReward, newbieActive, startNewbieTrial } from '../core/life/goals';
import { playerCombatTurn, resolveCombatDisposition } from '../core/life/combat';
import { equipGear, resolveGearCompare } from '../core/life/equipment';
import { GROWTH_GUIDES } from '../core/life/accountEconomy';
import { newbieGuide } from '../core/life/newbieGuide';
import { startMonth } from '../core/life/eventEngine';
import { NEWBIE_TRIAL } from '../data/redesign/newbie';
import { currentCultivationTier } from '../core/life/cultivation';

describe('home goal + newbie flow (agreed-design §2 §5)', () => {
  it('test_newbie_flow_trial_then_equip_then_next_goal', () => {
    initRng(11);
    const s = createNewLife({ seed: 11 });
    expect(newbieActive(s)).toBe(true);
    expect(currentGoal(s).action).toBe('trial');

    startNewbieTrial(s);
    expect(s.pendingCombat?.eventId).toBe(NEWBIE_TRIAL.eventId);
    // 打到贏（弱敵）
    for (let i = 0; i < 40 && s.pendingCombat && s.pendingCombat.phase === 'player'; i++) {
      s.pendingCombat.foe.hp = Math.min(s.pendingCombat.foe.hp, 1);
      playerCombatTurn(s, 'basic_strike');
    }
    expect(s.pendingCombat?.phase).toBe('resolve');
    resolveCombatDisposition(s, 'release');
    expect(s.character.flags.newbie_trial_won).toBe(true);
    expect(s.character.gear).toContain(NEWBIE_TRIAL.rewardGearId);
    expect(currentGoal(s).action).toBe('equip');

    equipGear(s, NEWBIE_TRIAL.rewardGearId);
    const g = currentGoal(s);
    // 換裝後任務欄跟主線第一章推進
    expect(g.kicker).toContain('主線 · 第一章');
    expect(g.id.startsWith('qd_')).toBe(true);

    equipGear(s, 'old-sword');
    const saved = JSON.parse(JSON.stringify(s)) as typeof s;
    expect(saved.character.equipment.weapon).toBe('old-sword');
    expect(currentGoal(saved).id.startsWith('qd_')).toBe(true);
    expect(newbieGuide(saved)?.step).toBe('ready');
    expect(GROWTH_GUIDES.find(guide => guide.id === 'equip')?.done(saved)).toBe(true);
    saved.pending = null;
    startMonth(saved);
    expect(newbieActive(saved)).toBe(false);
    expect(currentGoal(saved).kicker).toContain('主線');
    // 第一章讀完先返去修為目標
    saved.character.flags.qd_page = 19;
    expect(currentGoal(saved).kicker).toBe('當前目標');
  });

  it('test_legacy_equip_evidence_and_comparison_do_not_reopen_newbie_swap', () => {
    const legacy = createNewLife({ seed: 24 });
    legacy.character.flags.newbie_trial_won = true;
    legacy.character.flags.newbie_weapon_attack_before = 0;
    expect(currentGoal(legacy).id).not.toBe('newbie_equip');
    expect(newbieGuide(legacy)?.step).toBe('ready');

    const compare = createNewLife({ seed: 25 });
    compare.character.flags.newbie_trial_won = true;
    ensureNewbieReward(compare);
    compare.pendingGearCompare = { gearId: NEWBIE_TRIAL.rewardGearId };
    expect(resolveGearCompare(compare, 'equip')).toContain('已裝備');
    expect(equipGear(compare, 'old-sword')).toContain('已裝備');
    expect(currentGoal(compare).id).not.toBe('newbie_equip');

    const wearing = createNewLife({ seed: 26 });
    wearing.character.flags.newbie_trial_won = true;
    wearing.character.equipment.weapon = NEWBIE_TRIAL.rewardGearId;
    expect(equipGear(wearing, 'old-sword')).toContain('已裝備');
    expect(wearing.character.flags.newbie_equipped).toBe(true);
    expect(currentGoal(wearing).id).not.toBe('newbie_equip');
  });

  it('test_newbie_reward_kept_when_foe_stunned_for_all_seeds', () => {
    for (let seed = 1; seed <= 12; seed++) {
      initRng(seed);
      const s = createNewLife({ seed });
      startNewbieTrial(s);
      for (let i = 0; i < 40 && s.pendingCombat && s.pendingCombat.phase === 'player'; i++) {
        s.pendingCombat.foe.hp = Math.min(s.pendingCombat.foe.hp, 1);
        playerCombatTurn(s, 'basic_strike');
      }
      resolveCombatDisposition(s, 'stun');
      expect(s.character.gear).toContain(NEWBIE_TRIAL.rewardGearId);
    }
  });

  it('test_old_save_missing_newbie_blade_is_repaired_so_equip_works', () => {
    initRng(14);
    const s = createNewLife({ seed: 14 });
    s.character.flags.newbie_trial_won = true;
    s.character.gear = s.character.gear.filter((g) => g !== NEWBIE_TRIAL.rewardGearId);
    expect(equipGear(s, NEWBIE_TRIAL.rewardGearId)).toContain('尚未擁有');
    expect(ensureNewbieReward(s)).toBe(true);
    expect(equipGear(s, NEWBIE_TRIAL.rewardGearId)).toContain('已裝備');
  });

  it('test_heir_and_old_saves_skip_newbie', () => {
    initRng(12);
    const s = createNewLife({ seed: 12, skipCoach: true });
    expect(newbieActive(s)).toBe(false);
    expect(currentGoal(s).action).not.toBe('trial');
  });

  it('test_goal_is_breakthrough_when_capped', () => {
    initRng(13);
    const s = createNewLife({ seed: 13, skipCoach: true });
    s.character.cultivation.xp = currentCultivationTier(s).cap;
    expect(currentGoal(s).action).toBe('breakthrough');
  });
});
