import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { lifeGameStateSchema, type LifeGameState } from '../interfaces/lifeEngine';
import {
  CHAPTER_TWO_KEEPSAKE, YM_DUEL_STAGE, YM_ENDING_TITLE, advanceYanmen, chapterTwo, scheduleYanmen, startYanmenDuel,
  yanmenChoice, yanmenDue, yanmenEnding, yanmenGoal, yanmenProgress, yanmenText,
} from '../core/life/yanmen';
import { currentGoal } from '../core/life/goals';
import { getGearDef } from '../data/equipment/catalog';
import { allTitles } from '../core/life/titles';
import { isStatDeltaLine } from '../core/life/playerText';

function afterChapterOne(seed: number, ending = 'half', origin = '甲甲甲'): LifeGameState {
  const s = createNewLife({ seed, skipCoach: true } as never);
  s.pending = null;
  s.character.flags.qd_page = 19;
  s.character.flags.qd_ending = ending;
  s.character.flags.qd_origin = origin;
  return s;
}

/** 由頭讀到尾；picks 係十三個甲乙 */
function readAll(s: LifeGameState, picks: string) {
  for (let i = 0; i < chapterTwo.length; i++) {
    const answers = yanmenProgress(s).answers;
    if (yanmenChoice(i, answers)) advanceYanmen(s, i, picks[answers.length] as '甲' | '乙');
    if (i === 16) s.character.flags.ym_duel_won = true;
    advanceYanmen(s, i);
  }
}

describe('第二章〈雁門雪〉', () => {
  it('test_yanmen_locked_until_chapter_one_done', () => {
    const s = createNewLife({ seed: 1, skipCoach: true } as never);
    expect(yanmenGoal(s)).toBeNull();
    expect(yanmenDue(s)).toBe(false);
    advanceYanmen(s, 0);
    expect(yanmenProgress(s).page).toBe(0);
  });

  it('test_yanmen_thirteen_choices_all_jia_yi_and_saves', () => {
    const s = afterChapterOne(2);
    const choices = chapterTwo.map((_, i) => yanmenChoice(i, '甲'.repeat(13))).filter(Boolean);
    expect(choices).toHaveLength(13);
    for (const c of choices) expect(Object.keys(c!)).toEqual(['甲', '乙']);
    readAll(s, '乙'.repeat(13));
    const loaded = lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s)));
    expect(yanmenProgress(loaded).page).toBe(chapterTwo.length);
    expect(loaded.character.flags.ym_choices).toBe('乙'.repeat(13));
  });

  it('test_yanmen_clue_count_decides_ending', () => {
    // 線索：答案序號 1乙、3甲、6乙、8甲
    expect(yanmenEnding('甲乙甲甲甲甲乙甲甲甲甲甲甲')).toBe('clear');
    expect(yanmenEnding('甲乙乙乙甲甲甲甲乙甲甲甲甲')).toBe('half');
    expect(yanmenEnding('甲甲乙乙甲甲甲甲乙甲甲甲甲')).toBe('buried');
  });

  it('test_yanmen_finish_grants_title_and_keepsake_once', () => {
    const s = afterChapterOne(3);
    readAll(s, '甲乙甲甲甲甲乙甲甲甲甲甲甲');
    expect(s.character.flags.ym_ending).toBe('clear');
    expect(s.character.gear.filter((g) => g === CHAPTER_TWO_KEEPSAKE)).toHaveLength(1);
    expect(getGearDef(CHAPTER_TWO_KEEPSAKE)?.keepsake).toBe(true);
    expect(allTitles(s).map((t) => t.label)).toContain(YM_ENDING_TITLE.clear);
    advanceYanmen(s, chapterTwo.length - 1);
    expect(s.character.gear.filter((g) => g === CHAPTER_TWO_KEEPSAKE)).toHaveLength(1);
  });

  it('test_yanmen_opening_follows_chapter_one_ending_and_origin', () => {
    expect(yanmenText(1, '', afterChapterOne(4, 'sharp'))).toContain('路引');
    expect(yanmenText(1, '', afterChapterOne(4, 'half'))).toContain('中秋');
    expect(yanmenText(1, '', afterChapterOne(4, 'dark'))).toContain('雁門');
    expect(yanmenText(8, '', afterChapterOne(4, 'half', '甲乙乙'))).toContain('饅頭');
    expect(yanmenText(8, '', afterChapterOne(4, 'half', '乙甲甲'))).toContain('筷子');
    expect(yanmenText(12, '', afterChapterOne(4, 'sharp'))).toContain('路引沒白給你');
  });

  it('test_yanmen_duel_gated_by_stage_100', () => {
    const s = afterChapterOne(5);
    for (let i = 0; i < 16; i++) {
      const answers = yanmenProgress(s).answers;
      if (yanmenChoice(i, answers)) advanceYanmen(s, i, '甲');
      advanceYanmen(s, i);
    }
    advanceYanmen(s, 16, '甲');
    expect(yanmenProgress(s).action).toBe('duel');
    s.character.flags.spar_stage = YM_DUEL_STAGE;
    expect(startYanmenDuel(s)).toEqual([]);
    expect(yanmenGoal(s)?.id).toBe('ym_trial_gate');
    s.character.flags.spar_stage = YM_DUEL_STAGE + 1;
    expect(yanmenGoal(s)?.action).toBe('duel');
    expect(startYanmenDuel(s).length).toBeGreaterThan(0);
    expect(s.pendingCombat?.eventId).toBe('ym_duel');
    advanceYanmen(s, 16);
    expect(yanmenProgress(s).page).toBe(16);
  });

  it('test_yanmen_schedule_spaces_acts_and_goal_shows_in_task_bar', () => {
    const s = afterChapterOne(6);
    expect(yanmenDue(s)).toBe(true);
    scheduleYanmen(s);
    expect(yanmenDue(s)).toBe(false);
    s.character.stats.monthsLived += 2;
    expect(yanmenDue(s)).toBe(true);
    expect(currentGoal(s)?.kicker ?? '').toContain('第二章');
  });

  it('test_yanmen_text_has_no_stat_lines_and_short_dialogue', () => {
    const s = afterChapterOne(7);
    for (let i = 0; i < chapterTwo.length; i++) {
      for (const line of yanmenText(i, '甲'.repeat(13), s).split('\n')) {
        expect(isStatDeltaLine(line)).toBe(false);
        expect(line.length).toBeLessThanOrEqual(120);
      }
    }
  });
});
