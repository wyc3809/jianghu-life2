import { describe, expect, it } from 'vitest';
import { REALM_PACK_EVENTS } from '../data/events/realmPack';
import { listEligibleEvents, validateEvents } from '../core/life/eventEngine';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import { getGearDef } from '../data/equipment/catalog';

function at(tier: number) {
  initRng(tier + 1);
  const s = createNewLife({ seed: tier + 1, skipCoach: true } as never);
  s.pending = null;
  s.character.cultivation = { xp: 0, tier };
  s.character.money = 100000;
  return s;
}

describe('境界事件包', () => {
  it('test_realm_pack_sixty_valid_events_four_per_realm', () => {
    expect(() => validateEvents(REALM_PACK_EVENTS as unknown[])).not.toThrow();
    expect(REALM_PACK_EVENTS).toHaveLength(60);
    for (let tier = 0; tier <= 14; tier++) {
      expect(REALM_PACK_EVENTS.filter((e) => e.requirements?.minTier === tier)).toHaveLength(4);
    }
  });

  it('test_realm_pack_gated_by_realm', () => {
    const early = at(0), late = at(12);
    const qiyu12 = REALM_PACK_EVENTS.find((e) => e.id === 'realm_12_heaven_echo')!;
    expect(listEligibleEvents([qiyu12], early)).toEqual([]);
    expect(listEligibleEvents([qiyu12], late)).toHaveLength(1);
    const qiyu0 = REALM_PACK_EVENTS.find((e) => e.id === 'realm_0_well_echo')!;
    expect(listEligibleEvents([qiyu0], late)).toEqual([]);
  });

  it('test_realm_pack_qiyu_are_special_once_and_gear_ids_exist', () => {
    for (const e of REALM_PACK_EVENTS.filter((x) => x.tags?.includes('realm_qiyu'))) {
      expect(e.tags).toContain('special');
      expect(e.requirements?.once).toBe(true);
    }
    for (const e of REALM_PACK_EVENTS) for (const c of e.choices) for (const o of c.outcomes) for (const f of o.effects) {
      if (f.type === 'grantGear') expect(getGearDef(f.gearId)).toBeDefined();
    }
  });
});

describe('境界事件包：每月抽取', () => {
  it('test_realm_pack_events_drawn_by_month_at_their_realm', async () => {
    const { startMonth, resolvePendingEvent, lookupEvent, applyChoice } = await import('../core/life/eventEngine');
    const s = at(9);
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) {
      s.pending = null;
      s.pendingCombat = null;
      startMonth(s);
      const p = s.pending as { eventId: string } | null;
      if (!p) continue;
      if (p.eventId.startsWith('realm_')) seen.add(p.eventId);
      const ev = resolvePendingEvent(s) ?? lookupEvent(p.eventId);
      if (ev) { try { applyChoice(s, ev, ev.choices[0]!.id); } catch { /* 忽略 */ } }
      s.character.health = s.character.maxHealth;
      s.character.alive = true;
    }
    expect(seen.size).toBeGreaterThan(0);
    for (const id of seen) expect(Number(id.split('_')[1])).toBeGreaterThanOrEqual(8);
  });
});
