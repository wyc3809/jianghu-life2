import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { initRng } from '../core/random';
import {
  awardSparStageForgeTable,
  forgeBlockReason,
  forgeCost,
  forgeItem,
  forgeTableCount,
  grantForgeTable,
  meltForgedGear,
  rollEventForgeDrop,
  rollForgeDrop,
} from '../core/life/forge';
import { equipGear, gearTotals } from '../core/life/equipment';
import { GEAR_SLOTS, getGearDef, registerForgedGear } from '../data/equipment/catalog';
import {
  FORGE_BAG_LIMIT,
  FORGE_DROP_DAILY_CAP,
  FORGE_MELT_REFUND,
  FORGE_RARITIES,
  FORGE_UPGRADE_MAX,
} from '../data/redesign/forgeParams';
import { getForgedGearDesign } from '../data/equipment/forgedDesigns';
import { equipmentArtUrl } from '../src/ui/equipmentArt';
import type { LifeGameState } from '../interfaces/lifeEngine';

const NOW = Date.UTC(2026, 10, 28, 6);

function fresh(seed: number): LifeGameState {
  initRng(seed);
  const s = createNewLife({ seed, skipCoach: true } as never);
  s.pending = null;
  s.character.money = 100000;
  return s;
}

describe('新裝備部位', () => {
  it('test_slots_old_save_without_new_slots_migrates_and_keeps_gear', () => {
    const s = fresh(1);
    const eq = s.character.equipment as unknown as Record<string, string | null>;
    delete eq.head; delete eq.feet; delete eq.cloak;
    const m = migrateLifeState(structuredClone(s));
    expect(m.character.equipment.weapon).toBe(s.character.equipment.weapon);
    expect(GEAR_SLOTS).toEqual(expect.arrayContaining(['head', 'feet', 'cloak']));
  });

  it('test_slots_new_slot_catalog_gear_equips_and_counts', () => {
    const s = fresh(2);
    s.character.gear.push('swift-boots');
    expect(equipGear(s, 'swift-boots')).toContain('快靴');
    expect(s.character.equipment.feet).toBe('swift-boots');
    expect(gearTotals(s.character).defense).toBeGreaterThanOrEqual(getGearDef('swift-boots')!.defense ?? 0);
  });
});

describe('鍛造台跌落', () => {
  it('test_forge_drop_daily_cap_stops_extra_tables', () => {
    const s = fresh(3);
    for (let i = 0; i < FORGE_DROP_DAILY_CAP; i++) expect(grantForgeTable(s, 'common', NOW)).not.toBeNull();
    expect(grantForgeTable(s, 'common', NOW)).toBeNull();
    expect(forgeTableCount(s, 'common')).toBe(FORGE_DROP_DAILY_CAP);
    expect(grantForgeTable(s, 'common', NOW + 24 * 3600_000)).not.toBeNull();
  });

  it('test_forge_drop_event_only_rare_events_and_only_once', () => {
    const s = fresh(4);
    expect(rollEventForgeDrop(s, { id: 'ord_dojo', tags: ['ordinary'] }, NOW)).toBeNull();
    rollEventForgeDrop(s, { id: 'secret_cave_manual' }, NOW);
    expect(s.character.flags.forge_ev_secret_cave_manual).toBe(true);
    const total = FORGE_RARITIES.reduce((n, r) => n + forgeTableCount(s, r), 0);
    rollEventForgeDrop(s, { id: 'secret_cave_manual' }, NOW);
    expect(FORGE_RARITIES.reduce((n, r) => n + forgeTableCount(s, r), 0)).toBe(total);
  });

  it('test_forge_drop_combat_never_above_rare', () => {
    for (let seed = 10; seed < 400; seed++) {
      const s = fresh(seed);
      s.character.cultivation = { xp: 0, tier: 13 };
      rollForgeDrop(s, 'combat', { key: 'x', now: NOW });
      for (const r of ['epic', 'mythic', 'divine'] as const) expect(forgeTableCount(s, r)).toBe(0);
    }
  });

  it('test_forge_drop_spar_boss_every_ten_stages_once', () => {
    const s = fresh(5);
    expect(awardSparStageForgeTable(s, 9, NOW)).toBeNull();
    expect(awardSparStageForgeTable(s, 10, NOW)).not.toBeNull();
    expect(awardSparStageForgeTable(s, 10, NOW)).toBeNull();
  });
});

describe('打造', () => {
  it('test_forge_same_seed_same_result', () => {
    const a = fresh(6), b = fresh(6);
    for (const s of [a, b]) grantForgeTable(s, 'rare', NOW);
    const ra = forgeItem(a, { tableRarity: 'rare', slot: 'weapon', weaponKind: 'blade', heat: 'fierce' });
    const rb = forgeItem(b, { tableRarity: 'rare', slot: 'weapon', weaponKind: 'blade', heat: 'fierce' });
    expect(ra.ok).toBe(true);
    expect(ra.item).toEqual(rb.item);
    expect(ra.record).toEqual(rb.record);
  });

  it('test_forge_result_written_before_animation_and_costs_paid', () => {
    const s = fresh(7);
    grantForgeTable(s, 'fine', NOW);
    const money = s.character.money;
    const cost = forgeCost(s, 'fine', 'strong');
    const r = forgeItem(s, { tableRarity: 'fine', slot: 'cloak', heat: 'strong' });
    expect(r.ok).toBe(true);
    expect(s.character.money).toBe(money - cost);
    expect(forgeTableCount(s, 'fine')).toBe(0);
    expect(s.character.forgeLast?.itemId).toBe(r.item!.id);
    expect(s.character.forgeLast?.seen).toBe(false);
    expect(s.character.gear).toContain(r.item!.id);
    expect(s.character.forgedGear?.some((g) => g.id === r.item!.id)).toBe(true);
  });

  it('test_forge_upgrade_never_more_than_two_and_strikes_follow_final_rarity', () => {
    for (let seed = 20; seed < 220; seed++) {
      const s = fresh(seed);
      grantForgeTable(s, 'common', NOW);
      const r = forgeItem(s, { tableRarity: 'common', slot: 'weapon', heat: 'fierce' });
      const steps = FORGE_RARITIES.indexOf(r.item!.rarity) - FORGE_RARITIES.indexOf('common');
      expect(steps).toBeLessThanOrEqual(FORGE_UPGRADE_MAX);
      expect(r.record!.strikes.filter((x) => x.upgraded)).toHaveLength(steps);
      expect(r.record!.strikes.at(-1)!.rarity).toBe(r.item!.rarity);
    }
  });

  it('test_forge_blocked_without_table_money_or_bag_space', () => {
    const s = fresh(8);
    expect(forgeBlockReason(s, { tableRarity: 'rare', slot: 'head', heat: 'gentle' })).toBe('no_table');
    grantForgeTable(s, 'rare', NOW);
    s.character.money = 0;
    expect(forgeBlockReason(s, { tableRarity: 'rare', slot: 'head', heat: 'gentle' })).toBe('no_money');
    s.character.money = 100000;
    s.character.forgedGear = Array.from({ length: FORGE_BAG_LIMIT }, (_, i) => ({ id: `forged:x-${i}`, name: 'x', slot: 'head', rarity: 'common' }));
    expect(forgeBlockReason(s, { tableRarity: 'rare', slot: 'head', heat: 'gentle' })).toBe('bag_full');
    expect(forgeItem(s, { tableRarity: 'rare', slot: 'head', heat: 'gentle' }).ok).toBe(false);
    expect(forgeTableCount(s, 'rare')).toBe(1);
  });

  it('test_forge_epic_or_above_has_special', () => {
    const s = fresh(9);
    grantForgeTable(s, 'epic', NOW);
    const r = forgeItem(s, { tableRarity: 'epic', slot: 'armor', heat: 'gentle' });
    expect(r.item!.special).toBeDefined();
    expect(r.record!.special).toContain('絕技');
  });
});

describe('高稀有度鍛造造型', () => {
  it('test_forge_design_all_fifteen_are_reachable_by_final_slot_and_rarity', () => {
    const slots = ['head', 'cloak', 'feet'] as const;
    const tiers = ['epic', 'mythic', 'divine'] as const;
    const found = new Set<string>();
    let sawUpgrade = false;

    for (const slot of slots) {
      for (const tableRarity of tiers) {
        for (let seed = 1; seed <= 16; seed++) {
          const state = fresh(seed);
          grantForgeTable(state, tableRarity, NOW);
          const { item, record } = forgeItem(state, { tableRarity, slot, heat: 'gentle' });
          expect(item).toBeDefined();
          const design = getForgedGearDesign(item!);
          expect(design).toBeDefined();
          expect(item!.slot).toBe(slot);
          expect(item!.rarity).toBe(record!.finalRarity);
          expect(item!.name).toBe(design!.name);
          expect(equipmentArtUrl(item)).toContain(`/rare-slot-gear/${design!.id}.webp`);
          if (item!.rarity !== tableRarity) sawUpgrade = true;
          found.add(`${design!.id}.webp`);
        }
      }
    }

    const files = readdirSync(new URL('../public/ink/art/manhua/icons/rare-slot-gear/', import.meta.url));
    expect(found.size).toBe(15);
    expect([...found].sort()).toEqual(files.sort());
    expect(sawUpgrade).toBe(true);
  });

  it('test_forge_design_old_equipped_item_keeps_name_stats_and_image_after_load', () => {
    const state = fresh(23);
    grantForgeTable(state, 'divine', NOW);
    const { item } = forgeItem(state, { tableRarity: 'divine', slot: 'cloak', heat: 'gentle' });
    const id = item!.id;
    const saved = JSON.parse(JSON.stringify(state)) as LifeGameState;
    saved.character.forgedGear![0]!.name = '磐石・披風';
    saved.character.equipment.cloak = id;

    const beforeLoadArt = equipmentArtUrl(item);
    registerForgedGear([], true);
    const loaded = migrateLifeState(saved);
    const restored = getGearDef(id);
    expect(restored?.name).toBe('磐石・披風');
    expect(restored?.defense).toBe(item!.defense);
    expect(restored?.special).toEqual(item!.special);
    expect(loaded.character.equipment.cloak).toBe(id);
    expect(equipmentArtUrl(restored)).toBe(beforeLoadArt);
    expect(beforeLoadArt).toContain('/rare-slot-gear/sunfire-phoenix-mantle.webp');
  });

  it('test_forge_design_existing_gear_and_low_tiers_keep_original_art_paths', () => {
    expect(equipmentArtUrl(getGearDef('swift-boots'))).toContain('/manhua/icons/swift-boots.webp');
    expect(equipmentArtUrl(undefined, 'feet')).toContain('/person/gear-feet.webp');

    const state = fresh(24);
    grantForgeTable(state, 'common', NOW);
    const { item } = forgeItem(state, { tableRarity: 'common', slot: 'feet', heat: 'gentle' });
    expect(item).toBeDefined();
    expect(equipmentArtUrl(item)).toContain('/person/gear-feet.webp');
  });
});

describe('熔煉同存檔', () => {
  it('test_forge_melt_refunds_share_and_refuses_equipped', () => {
    const s = fresh(11);
    grantForgeTable(s, 'rare', NOW);
    const r = forgeItem(s, { tableRarity: 'rare', slot: 'feet', heat: 'gentle' });
    const id = r.item!.id;
    equipGear(s, id);
    expect(meltForgedGear(s, id).reason).toBe('equipped');
    s.character.equipment.feet = null;
    const money = s.character.money;
    const m = meltForgedGear(s, id);
    expect(m.ok).toBe(true);
    expect(m.refund).toBe(Math.floor(r.record!.cost * FORGE_MELT_REFUND));
    expect(s.character.money).toBe(money + m.refund);
    expect(s.character.gear).not.toContain(id);
    expect(meltForgedGear(s, 'old-sword').reason).toBe('not_forged');
  });

  it('test_forge_save_roundtrip_reregisters_equipped_stats', () => {
    const s = fresh(12);
    grantForgeTable(s, 'rare', NOW);
    const r = forgeItem(s, { tableRarity: 'rare', slot: 'weapon', heat: 'gentle' });
    equipGear(s, r.item!.id);
    const attack = gearTotals(s.character).attack;
    registerForgedGear([], true); // 模擬重開遊戲
    const loaded = migrateLifeState(JSON.parse(JSON.stringify(s)));
    expect(getGearDef(r.item!.id)?.name).toBe(r.item!.name);
    expect(gearTotals(loaded.character).attack).toBe(attack);
  });
});
