import { expect, it } from 'vitest';
import { emptyAncestry } from '../core/life/ancestry';
import { tickEncounter } from '../core/life/encounters';
import { createNewLife } from '../core/life/gameState';
import { equipGear } from '../core/life/equipment';
import { setDuelGear } from '../core/life/loadoutPresets';
import { equippedMartialState, gearRating, presetRating } from '../core/life/loadoutPreview';

it('previews both loadouts without changing live equipment or learning a manual', () => {
  const s = createNewLife({ seed: 42, skipCoach: true });
  s.character.gear = ['old-sword','iron-blade'];
  equipGear(s, 'old-sword');
  const meta = emptyAncestry();
  meta.manuals = { art_spear_cloud: { stars: 2, copies: 3, vols: [2,5] } };
  const original = structuredClone(s);
  for (const preset of ['normal','duel'] as const) {
    const actual = structuredClone(s);
    if (preset === 'normal') equipGear(actual, 'iron-blade');
    else setDuelGear(actual.character, 'iron-blade');
    expect(gearRating(s, 'iron-blade', preset)).toBe(presetRating(actual,preset));
    const learned = equippedMartialState(s, meta, 0, 'art_spear_cloud', preset);
    expect(learned.character.skills).toContain('art_spear_cloud');
    expect(s).toEqual(original);
    expect(Object.isFrozen(s.character)).toBe(false);
  }
});

it('mixes arrival and in-play offers and preserves deferred deadlines on reentry', () => {
  const s = createNewLife({ seed: 42, skipCoach: true });
  const now = 1_800_000_000_000;
  let immediate = 0, deferred = 0;
  for (let i = 0; i < 64; i++) {
    const meta = emptyAncestry();
    const state = { ...s, seed: i + 1 };
    if (tickEncounter(meta,state,now,true) === 'offered') immediate++;
    else {
      expect(meta.encounter!.nextAt - now).toBeGreaterThanOrEqual(30_000);
      expect(tickEncounter(meta,state,now+600_000,false)).toBe('offered');
    }
    expect(tickEncounter(meta,state,now+600_001,true)).toBe('none');
    meta.encounter = { nextAt:now-1, seq:1, done:0, expired:0 };
    if (tickEncounter(meta,state,now,true) === 'none') {
      deferred++;
      const reload = structuredClone(meta);
      expect(tickEncounter(reload,state,meta.encounter.nextAt,true)).toBe('offered');
    }
  }
  expect(immediate).toBeGreaterThan(0);
  expect(immediate).toBeLessThan(64);
  expect(deferred).toBeGreaterThan(0);
  expect(deferred).toBeLessThan(64);
});
