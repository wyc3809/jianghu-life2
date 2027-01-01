import { afterEach, describe, expect, it } from 'vitest';
import { AFTERMATH_THREADS } from '../data/story/aftermath';
import { AFTERMATH_GAP_MONTHS, buildAftermathEvent, deferAftermath, lookupAftermathEvent, nextAftermathEvent } from '../core/life/aftermath';
import { applyChoice, passMonths, QUIET_MONTH_RUN, validateEvents } from '../core/life/eventEngine';
import { createNewLife } from '../core/life/gameState';
import { aftermathBanner } from '../src/ui/aftermathBanner';
import { initRng } from '../core/random';
import { NPC_NAME } from '../scripts/lib/aftermathNames.mts';

const original = AFTERMATH_THREADS.map((t) => t.ready);
const openAll = () => AFTERMATH_THREADS.forEach((t) => { t.ready = true; });
afterEach(() => AFTERMATH_THREADS.forEach((t, i) => { t.ready = original[i]!; }));
function life() {
  initRng(7);
  const s = createNewLife({ seed: 7, skipCoach: true });
  s.character.money = 1e6;
  s.character.cultivation.tier = 8;
  return s;
}

describe('雙章餘波連載', () => {
  it('test_every_scene_is_valid_under_every_ending_and_past_choice', () => {
    for (const t of AFTERMATH_THREADS) for (const qd of ['sharp', 'half', 'dark']) for (const ym of [undefined, 'clear', 'half', 'buried']) {
      if (t.after === 'ym' && !ym) continue;
      for (const origin of ['甲', '乙']) for (const p of ['a', 'b', 'c']) t.scenes.forEach((_, n) => {
        const s = life();
        Object.assign(s.character.flags, { qd_ending: qd, qd_origin: origin, [`af_picks_${t.id}`]: p.repeat(n), ...(ym ? { ym_ending: ym } : {}) });
        const e = buildAftermathEvent(s, t)!;
        expect(() => validateEvents([e])).not.toThrow();
        expect(JSON.stringify(e)).not.toMatch(/undefined|\[object/);
      });
    }
  });

  it('test_threads_have_unique_ids_titles_and_real_people', () => {
    expect(new Set(AFTERMATH_THREADS.map((t) => t.id)).size).toBe(AFTERMATH_THREADS.length);
    // 編號唔可以互為前綴，否則讀檔會認錯故事
    for (const a of AFTERMATH_THREADS) for (const b of AFTERMATH_THREADS) if (a !== b) expect(`af_${b.id}_`.startsWith(`af_${a.id}_`)).toBe(false);
    for (const t of AFTERMATH_THREADS) {
      expect(t.scenes).toHaveLength(5);
      expect(aftermathBanner(`af_${t.id}_1`)).toBeTruthy();
      for (const s of t.scenes) for (const c of s.choices) if (c.gain?.bond) expect(NPC_NAME[c.gain.bond[0]]).toBeTruthy();
    }
  });

  it('test_unreviewed_threads_never_appear', () => {
    AFTERMATH_THREADS.forEach((t) => { t.ready = false; });
    const s = life();
    Object.assign(s.character.flags, { qd_ending: 'sharp', ym_ending: 'clear' });
    expect(nextAftermathEvent(s)).toBeNull();
  });

  it('test_threads_unlock_by_chapter_and_play_through_once_with_gaps', () => {
    openAll();
    const s = life();
    expect(nextAftermathEvent(s)).toBeNull();
    s.character.flags.qd_ending = 'sharp';
    expect(AFTERMATH_THREADS.find((t) => nextAftermathEvent(s)!.id.startsWith(`af_${t.id}_`))!.after).toBe('qd');
    s.character.flags.ym_ending = 'half';
    const seen: string[] = [];
    for (let e = nextAftermathEvent(s); e; e = nextAftermathEvent(s)) {
      expect(lookupAftermathEvent(s, e.id)).toEqual(e);
      seen.push(e.id);
      s.pending = { eventId: e.id, year: s.year, month: s.month, kind: 'story' };
      applyChoice(s, e, 'a');
      s.pending = null;
      expect(nextAftermathEvent(s)).toBeNull();
      s.character.stats.monthsLived += AFTERMATH_GAP_MONTHS;
    }
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen).toHaveLength(AFTERMATH_THREADS.reduce((n, t) => n + t.scenes.length, 0));
  });

  it('test_defer_keeps_the_same_scene_for_later', () => {
    openAll();
    const s = life();
    s.character.flags.qd_ending = 'dark';
    const first = nextAftermathEvent(s)!.id;
    deferAftermath(s);
    expect(nextAftermathEvent(s)).toBeNull();
    s.character.stats.monthsLived += 4;
    expect(nextAftermathEvent(s)!.id).toBe(first);
  });
});

describe('平靜月份自動連過', () => {
  it('test_pass_months_stops_at_something_to_handle_or_the_limit', () => {
    const s = life();
    for (let i = 0; i < 60; i++) {
      const before = s.character.stats.monthsLived, n = passMonths(s);
      expect(s.character.stats.monthsLived - before).toBe(n);
      expect(n).toBeLessThanOrEqual(QUIET_MONTH_RUN);
      if (n < QUIET_MONTH_RUN) expect(Boolean(s.pending || s.pendingCombat || s.moments?.length || s.phase !== 'playing')).toBe(true);
      s.pending = null; s.pendingCombat = null; s.moments = []; s.character.health = s.character.maxHealth;
      if (s.phase !== 'playing') break;
    }
  });
});
