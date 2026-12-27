import { describe, expect, it } from 'vitest';
import { ART_ROSTER, RETIRED_ARTS } from '../data/redesign/artRoster';
import { SKILL_DEFS, getSkillDef } from '../data/skills/catalog';
import { artTraits, traitCount } from '../data/skills/artTraits';
import { artGrade } from '../data/redesign/grades';
import { convertAncestryArts, convertCharacterArts } from '../core/life/artRetire';
import { emptyAncestry, parseAncestry } from '../core/life/ancestry';
import { createNewLife, migrateLifeState } from '../core/life/gameState';
import { schoolDamageMult, dominantSchool, schoolEdge } from '../core/life/schoolCounter';
import { buildPlayerFighter } from '../core/life/combat';
import { artStrikeMult, resolveStrike } from '../core/life/combatCore';
import { createRng } from '../core/random';
import MARTIAL_RAW from '../content/martial/catalog.json';
import PREMIUM_RAW from '../content/martial/premium.json';

const fighter = (seed = 1) => buildPlayerFighter(createNewLife({ seed, skipCoach: true }));

describe('三派三十六門名冊', () => {
  it('test_roster_每派銀四金三玉三鑽二', () => {
    expect(Object.keys(ART_ROSTER).sort()).toEqual(Object.keys(SKILL_DEFS).sort());
    for (const school of ['xueren', 'jingang', 'qingling'] as const) {
      const of = (g: string) => Object.values(ART_ROSTER).filter((e) => e.school === school && e.grade === g).length;
      expect([of('silver'), of('gold'), of('jade'), of('diamond')]).toEqual([4, 3, 3, 2]);
    }
  });
  it('test_roster_特色數跟品階_鑽品有獨門絕技', () => {
    const want = { silver: 1, gold: 2, jade: 3, diamond: 4 };
    for (const def of Object.values(SKILL_DEFS)) {
      expect(traitCount(def), `${def.name} ${artTraits(def).map((t) => t.name)}`).toBe(want[artGrade(def.id)]);
      expect(artTraits(def).some((t) => t.ultimate), def.name).toBe(artGrade(def.id) === 'diamond');
      if (def.kind !== 'external') expect(ART_ROSTER[def.id]!.use, def.name).toBeTruthy();
    }
  });
  it('test_roster_同派同品階特色組合唔重複', () => {
    const seen = new Set<string>();
    for (const def of Object.values(SKILL_DEFS)) {
      const key = def.kind + artTraits(def).map((t) => t.key).sort().join();
      if (def.kind === 'internal' && ['基礎吐納', 'art_void_breath'].includes(def.id)) continue;
      expect(seen.has(key), def.name + key).toBe(false);
      seen.add(key);
    }
  });
  it('test_retired_每門都有同類保留武學', () => {
    const raw = [...MARTIAL_RAW.skills.filter((s) => !('legacyAliasOf' in s)), ...PREMIUM_RAW.skills];
    for (const s of raw) {
      const def = getSkillDef(s.id)!;
      expect(def.kind, s.id).toBe(s.kind);
      if (!ART_ROSTER[s.id]) expect(RETIRED_ARTS[s.id], s.id).toBe(def.id);
    }
  });
});

describe('存檔轉換', () => {
  it('test_character_熟練取高_卷數合併_空格補招_玩家留空不動_可重複行', () => {
    const c = createNewLife({ seed: 3, skipCoach: true }).character;
    c.skills = ['art_moon_sword', 'hs_pine_sword', 'art_thunder_blade', 'art_iron_body', 'qg_feiyan', 'art_cold_palm'];
    c.skillRanks = { art_moon_sword: 1, hs_pine_sword: 3, art_iron_body: 2 };
    c.volumes = { art_moon_sword: [1, 2], hs_pine_sword: [5] };
    c.equippedArts = ['art_moon_sword', 'hs_pine_sword', 'art_thunder_blade', null, null];
    c.supportArts = { internal: 'art_iron_body', qinggong: 'qg_feiyan' };
    expect(convertCharacterArts(c)).toBe(true);
    expect(c.skills).toEqual(['art_rain_sword', 'art_thunder_blade', 'sl_iron_shirt', 'qg_swallow_turn', 'art_cold_palm']);
    expect(c.skillRanks.art_rain_sword).toBe(3);
    expect(c.volumes!.art_rain_sword).toEqual([1, 2, 5]);
    expect(c.equippedArts).toEqual(['art_rain_sword', 'art_cold_palm', 'art_thunder_blade', null, null]);
    expect(c.supportArts).toEqual({ internal: 'sl_iron_shirt', qinggong: 'qg_swallow_turn' });
    const once = structuredClone(c);
    expect(convertCharacterArts(c)).toBe(false);
    expect(c).toEqual(once);
  });
  it('test_migrate_舊存檔讀返即轉_氣血上限重算', () => {
    const s = createNewLife({ seed: 4, skipCoach: true });
    s.character.skills.push('art_iron_body');
    s.character.supportArts = { internal: 'art_iron_body', qinggong: null };
    const base = Number(s.character.flags.baseMaxHp ?? s.character.maxHealth);
    const m = migrateLifeState(s);
    expect(m.character.supportArts!.internal).toBe('sl_iron_shirt');
    expect(m.character.maxHealth).toBeGreaterThan(base);
  });
  it('test_ancestry_重複卷折頁_升階退頁_心願跟轉', () => {
    const m = emptyAncestry();
    m.manuals = {
      pr_blood_lotus: { stars: 1, copies: 0, vols: [1, 2] },
      pr_crimson_moon: { stars: 2, copies: 1, vols: [2, 3] },
      art_buddha_heart: { stars: 0, copies: 0 },
    };
    m.artsSeen = ['art_moon_sword', 'hs_pine_sword'];
    m.gacha = { pulls: 1, banners: { zhenben: { wish: 'pr_soul_lock', sinceWish: 12, total: 12 } } };
    expect(convertAncestryArts(m)).toBe(true);
    expect(m.manuals).toEqual({ pr_blood_lotus: { stars: 2, copies: 1, vols: [1, 2, 3] }, sl_iron_shirt: { stars: 0, copies: 0 } });
    expect(m.pages).toBe(160 + 100); // 鑽品重複一卷 160 頁＋較低嗰門升過一階 100 頁
    expect(m.artsSeen).toEqual(['art_rain_sword']);
    expect(m.gacha.banners.zhenben).toEqual({ wish: 'pr_vajra_palm', sinceWish: 12, total: 12 });
    expect(convertAncestryArts(m)).toBe(false);
    expect(parseAncestry(JSON.stringify(m)).manuals).toEqual(m.manuals);
  });
});

describe('三派相剋同特色', () => {
  it('test_counter_三角剋制各十五個百分點', () => {
    expect(schoolDamageMult('xueren', 'jingang')).toBeCloseTo(1.15);
    expect(schoolDamageMult('jingang', 'xueren')).toBeCloseTo(0.85);
    expect(schoolEdge('jingang', 'qingling')).toBe('win');
    expect(schoolEdge('qingling', 'xueren')).toBe('win');
    expect(schoolDamageMult('xueren', 'xueren')).toBe(1);
    expect(schoolDamageMult(undefined, 'xueren')).toBe(1);
  });
  it('test_counter_落到真傷害', () => {
    const dmg = (school: 'jingang' | 'qingling') => {
      const a = fighter(), b = fighter();
      b.hp = b.maxHp = 1e6; b.defense = 0; b.evasion = 0; b.school = school;
      resolveStrike(a, b, { id: 'x', name: '試', qiCost: 0, power: 10, hitBonus: 1, school: 'xueren', description: '' }, createRng(7));
      return 1e6 - b.hp;
    };
    expect(dmg('jingang') / dmg('qingling')).toBeCloseTo(1.15 / 0.85, 1);
  });
  it('test_dominant_school_跟裝備最多嗰派', () => {
    const c = createNewLife({ seed: 5, skipCoach: true }).character;
    c.skills = ['art_river_fist', 'art_rain_sword', 'art_bow_star'];
    c.equippedArts = ['art_river_fist', 'art_rain_sword', 'art_bow_star', null, null];
    c.supportArts = { internal: null, qinggong: null };
    expect(dominantSchool(c)).toBe('qingling');
  });
  it('test_traits_倍率條件', () => {
    const s = { selfHp: 1, foeHp: 0.5, bleeding: false, warded: false, hitIndex: 0 };
    expect(artStrikeMult({ lowHpPower: 0.4 }, undefined, { ...s, selfHp: 0.5 })).toBeCloseTo(1.2);
    expect(artStrikeMult({ executePower: 0.4 }, undefined, s)).toBe(1);
    expect(artStrikeMult({ executePower: 0.4 }, undefined, { ...s, foeHp: 0.2 })).toBeCloseTo(1.4);
    expect(artStrikeMult({ openerPower: 0.4 }, { opener: 0.1 }, { ...s, foeHp: 1 })).toBeCloseTo(1.5);
    expect(artStrikeMult({ bleedBonus: 0.2 }, undefined, { ...s, bleeding: true })).toBeCloseTo(1.2);
    expect(artStrikeMult({ wardPower: 0.25 }, undefined, { ...s, warded: true })).toBeCloseTo(1.25);
    expect(artStrikeMult({ ramp: 0.1 }, undefined, { ...s, hitIndex: 2 })).toBeCloseTo(1.2);
  });
  it('test_ward_先擋傷_phantom_必閃_rally_一次', () => {
    const blow = { id: 'x', name: '試', qiCost: 0, power: 1, hitBonus: 1, description: '' };
    const a = fighter(), b = fighter();
    b.evasion = 0; b.ward = 1e6; const hp = b.hp;
    resolveStrike(a, b, blow, createRng(1));
    expect(b.hp).toBe(hp); expect(b.ward).toBeLessThan(1e6);
    b.ward = 0; b.phantomLeft = 1; b.arts = { counter: 0.3 };
    resolveStrike(a, b, blow, createRng(1));
    expect(b.hp).toBe(hp); expect(b.phantomLeft).toBe(0); expect(b.chargeBonus).toBe(0.3);
    b.arts = { rally: 0.2 }; b.hp = Math.round(b.maxHp * 0.3); a.attack = 1; b.defense = 0;
    resolveStrike(a, b, blow, createRng(1));
    expect(b.rallied).toBe(true); expect(b.hp).toBeGreaterThan(b.maxHp * 0.4);
  });
  it('test_detonate_引爆餘血並清走', () => {
    const a = fighter(), b = fighter();
    b.hp = b.maxHp = 1000; b.bleedDamage = 40; b.bleedTurns = 3; b.evasion = 0;
    const logs = resolveStrike(a, b, { id: 'x', name: '試', qiCost: 0, power: 0.01, hitBonus: 1, detonate: 0.5, description: '' }, createRng(1));
    expect(logs.join('')).toContain('氣血 −60');
    expect(b.bleedTurns).toBe(0);
  });
});
