import { describe, expect, it } from 'vitest';
import { buildPlayerFighter } from '../core/life/combat';
import { resolveStrike, tickStatus } from '../core/life/combatCore';
import { createNewLife } from '../core/life/gameState';
import { createRng } from '../core/random';
import { getSkillDef, effectiveMoveCooldown, type CombatMoveDef } from '../data/skills/catalog';
import { ART_ROSTER } from '../data/redesign/artRoster';
import { BLEED_STACK_CAP, SUNDER_TURNS } from '../data/redesign/schoolCounterParams';
import { volumeTotalText } from '../src/spar/volumeTotal';

const fighter = () => ({ ...buildPlayerFighter(createNewLife({ seed: 1, skipCoach: true })), hp: 1e6, maxHp: 1e6, qi: 999, maxQi: 999, attack: 100, evasion: 0, hitBonus: 1, reflect: 0, gearSpecials: [] });
const move = (id: string, over: Partial<CombatMoveDef> = {}): CombatMoveDef => ({ ...getSkillDef(id)!.move!, qiCost: 0, ...over });

describe('武學專長', () => {
  it('test_bleed_stacks_by_layer_and_stops_at_cap', () => {
    const a = fighter(), b = fighter(), m = move('art_thunder_blade', { bleedChance: 1 }), rng = createRng(3);
    resolveStrike(a, b, m, rng);
    const one = b.bleedDamage;
    resolveStrike(a, b, m, rng);
    expect(b.bleedDamage).toBeGreaterThan(one * 1.8);
    for (let i = 0; i < 20; i++) resolveStrike(a, b, m, rng);
    expect(b.bleedDamage).toBeLessThanOrEqual(one * BLEED_STACK_CAP + BLEED_STACK_CAP);
  });
  it('test_sunder_raises_damage_then_expires', () => {
    const a = fighter(), b = fighter();
    resolveStrike(a, b, move('hs_split_peak'), createRng(5));
    expect(b.sunder).toBeGreaterThan(0.3);
    for (let i = 0; i < SUNDER_TURNS; i++) tickStatus(b);
    expect(b.sunder).toBe(0);
  });
  it('test_cold_palm_halves_the_next_blow', () => {
    const a = fighter(), b = fighter();
    resolveStrike(a, b, move('art_cold_palm'), createRng(5));
    expect(b.weakened).toBeCloseTo(0.5);
  });
  it('test_every_external_art_keeps_a_cooldown_in_range', () => {
    for (const id of Object.keys(ART_ROSTER)) { const m = getSkillDef(id)!.move; if (m) expect(effectiveMoveCooldown(m), id).toBeGreaterThan(1); }
  });
});

describe('總傷害字', () => {
  it('test_total_text_switches_to_wan_and_yi', () => {
    expect(volumeTotalText(999_999)).toBe('999,999');
    expect(volumeTotalText(1_234_567)).toBe('123萬');
    expect(volumeTotalText(234_000_000)).toBe('2.34億');
  });
});
