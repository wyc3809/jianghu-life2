import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { SparDuel, sparHeroStats, sparRand, sparSavedProgress, sparSavedStage, sparStageFoes } from '../core/life/sparDuel';

describe('演武進度：離開遊戲再返嚟唔重置血量（2026-12-20）', () => {
  it('test_spar_progress_重開後由同一個敵人同血量接住打', () => {
    const s = createNewLife({ seed: 7, skipCoach: true });
    const stage = sparSavedStage(s);
    const bossIdx = sparStageFoes(stage).length - 1;
    const first = new SparDuel(sparHeroStats(s), stage, sparRand(s.seed, stage));
    expect(first.restoreProgress({ stage, idx: bossIdx, foeHp: 123 })).toBe(true);
    const p = first.progress();
    s.character.flags.spar_progress_stage = p.stage;
    s.character.flags.spar_progress_idx = p.idx;
    s.character.flags.spar_progress_foe_hp = p.foeHp;

    const again = new SparDuel(sparHeroStats(s), stage, sparRand(s.seed, stage));
    expect(again.restoreProgress(sparSavedProgress(s))).toBe(true);
    expect(again.snapshot().foe?.boss).toBe(true);
    expect(again.foeHp).toBe(123);
    again.setHero(sparHeroStats(s), 77);
    expect(again.heroHp).toBe(77);
  });

  it('test_spar_progress_關數唔同或者資料唔合理就由頭打', () => {
    const s = createNewLife({ seed: 7, skipCoach: true });
    const stage = sparSavedStage(s);
    const d = new SparDuel(sparHeroStats(s), stage, sparRand(s.seed, stage));
    expect(d.restoreProgress({ stage: stage + 1, idx: 1, foeHp: 10 })).toBe(false);
    expect(d.restoreProgress({ stage, idx: 99, foeHp: 10 })).toBe(false);
    expect(d.restoreProgress({ stage, idx: 1, foeHp: 0 })).toBe(false);
    expect(d.progress().idx).toBe(0);
    s.character.flags.spar_progress_stage = stage + 3;
    s.character.flags.spar_progress_idx = 1;
    s.character.flags.spar_progress_foe_hp = 5;
    expect(sparSavedProgress(s)).toBeNull();
  });
});
