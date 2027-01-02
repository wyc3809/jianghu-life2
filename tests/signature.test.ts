import { describe, expect, it } from 'vitest';
import { SparDuel, sparHeroStats, sparRand, sparStageFoes } from '../core/life/sparDuel';
import { createNewLife } from '../core/life/gameState';
import { schoolSignature, signatureAt } from '../core/life/signature';
import { MARTIAL_PRIMARY_SCHOOL } from '../data/redesign/martialSchools';
import { INTERNAL_ART_SLOT, QINGGONG_ART_SLOT, setMartialSlot } from '../core/life/martialLoadout';
import { getSkillDef } from '../data/skills/catalog';
import { SIGNATURES } from '../data/redesign/signatureParams';
import type { SchoolId } from '../core/life/schools';

const SCHOOL_IDS = Object.keys(SIGNATURES) as SchoolId[];

/** 外功 n 門同派，其餘留空；內功身法用同派（with7） */
function build(school: SchoolId, externals: number, support = false) {
  const s = createNewLife({ seed: 5, skipCoach: true }), c = s.character;
  c.cultivation.tier = 8; c.maxHealth = 60000; c.health = c.maxHealth;
  const of = (kind: string) => Object.keys(MARTIAL_PRIMARY_SCHOOL).filter((id) => MARTIAL_PRIMARY_SCHOOL[id] === school && getSkillDef(id)?.kind === kind);
  const ids = of('external').slice(0, externals), extra = support ? [of('internal')[0]!, of('qinggong')[0]!] : [];
  c.skills = [...ids, ...extra];
  for (let i = 0; i < 5; i++) setMartialSlot(s, i, ids[i] ?? null);
  setMartialSlot(s, INTERNAL_ART_SLOT, extra[0] ?? null);
  setMartialSlot(s, QINGGONG_ART_SLOT, extra[1] ?? null);
  for (const k of Object.keys(c.equipment) as (keyof typeof c.equipment)[]) c.equipment[k] = null;
  return s;
}

function fight(s: ReturnType<typeof build>, rounds: number, withSig: boolean) {
  const hero = { ...sparHeroStats(s), ...(withSig ? {} : { signature: null }) };
  const foe = { ...sparStageFoes(40).at(-1)!, maxHp: 1e9, atk: 50 };
  const d = new SparDuel(hero, 40, sparRand(3, 40), [foe]);
  let released = 0, sig = 0, base = 0;
  while (d.rounds.round <= rounds) {
    if (d.rounds.phase === 'hero') {
      if (d.skipStunnedHero()) continue;
      const m = d.rounds.beginMove(s.character)!; d.rounds.commitHeroMove();
      const h = d.heroStrike(m.power, m.move, m.artId);
      base += h.dmg;
      if (h.signature) { released++; sig += h.signature.dmg; }
    } else {
      if (d.skipStunnedFoe()) { d.rounds.commitFoeMove(); continue; }
      d.rounds.commitFoeMove(); d.foeStrike();
    }
  }
  return { released, sig, base, left: d.foeHp };
}

describe('合勢', () => {
  it('test_signature_needs_four_arts_and_grows_to_six', () => {
    for (const id of SCHOOL_IDS) {
      expect(signatureAt(id, 3)).toBeNull();
      const [four, five, six] = [4, 5, 6].map((n) => signatureAt(id, n)!.share) as [number, number, number];
      expect(five).toBeGreaterThan(four);
      expect(six).toBeGreaterThan(five);
      expect(signatureAt(id, 9)!.share).toBe(six);
    }
  });

  it('test_three_arts_of_a_school_have_no_signature', () => {
    expect(schoolSignature(build('xueren', 3).character)).toBeNull();
  });

  it('test_every_school_releases_and_adds_the_advertised_share_of_damage', () => {
    for (const id of SCHOOL_IDS) {
      const s = build(id, 5, true), sig = schoolSignature(s.character)!;
      expect(sig.school, id).toBe(id);
      const r = fight(s, 60, true);
      expect(r.released, id).toBeGreaterThan(8);
      expect(r.sig / r.base, id).toBeGreaterThan(sig.share * 0.75);
      expect(r.sig / r.base, id).toBeLessThanOrEqual(sig.share * 1.01);
    }
  });

  it('test_turning_signature_off_never_changes_the_dice', () => {
    const s = build('qingling', 5, true);
    expect(fight(s, 30, false).released).toBe(0);
    expect(fight(s, 30, true).base).toBe(fight(s, 30, false).base);
  });
});
