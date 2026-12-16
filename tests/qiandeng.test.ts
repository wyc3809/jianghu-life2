import { expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { lifeGameStateSchema } from '../interfaces/lifeEngine';
import { advanceStory, chapterDue, scheduleChapter, chapterOne, storyProgress, storyText } from '../core/life/qiandeng';

it('十幕均只有甲乙，選擇可存檔，重讀不改獎勵或推進月份', () => {
  const state = createNewLife({seed:57,skipCoach:true});
  const before = structuredClone(state);
  for (const [i, scene] of chapterOne.entries()) {
    if (scene.choice) {
      expect(Object.keys(scene.choice)).toEqual(['甲','乙']);
      advanceStory(state,i);
      expect(storyProgress(state).page).toBe(i);
      advanceStory(state,i,'乙');
      advanceStory(state,i,'甲');
    }
    advanceStory(state,i);
    advanceStory(state,i);
    expect(storyProgress(state).page).toBe(i+1);
  }
  const loaded = lifeGameStateSchema.parse(JSON.parse(JSON.stringify(state)));
  advanceStory(loaded,15);
  expect(storyProgress(loaded)).toEqual({page:15, answers:'乙'.repeat(10), action:null});
  delete state.character.flags.qd_choices;
  delete state.character.flags.qd_page;
  expect(state).toEqual(before);
});

it('布條、行商和腰牌隨路線改變對白', () => {
  expect(storyText(8,'乙')).toContain('你在柴房拾來');
  expect(storyText(8,'甲')).toContain('針線籃');
  expect(storyText(11,'甲甲甲甲甲乙甲')).toContain('四根指頭');
  expect(storyText(11,'甲'.repeat(8))).not.toContain('四根指頭');
  expect(storyText(14,'乙'.repeat(9))).toContain('腰牌');
});

it('新手需要完成既有試煉及換裝，已完成角色毋須重打', () => {
  const s = createNewLife(52);
  for (let i=0; i<4; i++) { if (i===3) advanceStory(s,i,'甲'); advanceStory(s,i); }
  advanceStory(s,4,'乙');
  advanceStory(s,4);
  expect(storyProgress(s).action).toBe('trial');
  s.character.flags.newbie_trial_won=true;
  advanceStory(s,4);
  advanceStory(s,5,'甲');
  advanceStory(s,5);
  expect(storyProgress(s).action).toBe('equip');
  s.character.flags.newbie_equipped=true;
  advanceStory(s,5);
  expect(storyProgress(s).page).toBe(6);
});

it('立卷往事只改小傳，讀檔後直接到失刀案，舊角色仍從序章開始', () => {
  const make = (openingMemories?: string) => createNewLife({seed:57, skipCoach:true, openingMemories});
  const base = make();
  expect(storyProgress(base).page).toBe(0);
  expect(storyProgress(make('甲乙')).page).toBe(0);
  for (const picks of ['甲乙甲','乙甲乙']) {
    const saved = lifeGameStateSchema.parse(JSON.parse(JSON.stringify(make(picks))));
    expect(storyProgress(saved).page).toBe(3);
    expect(saved.character.flags.qd_origin).toBe(picks);
    expect(saved.lifeLog.join('')).toContain(picks[0] === '甲' ? '一人一個饅頭' : '多了一雙筷子');
    expect(saved.lifeLog.join('')).not.toContain('辭別父母');
    expect(saved.character.attributes).toEqual(base.character.attributes);
    expect(saved.character.nature).toEqual(base.character.nature);
    expect(saved.character.health).toEqual(base.character.health);
  }
});

it('立卷後先玩，收起主線後隔兩次過月或五關先再出現', () => {
  const s = createNewLife({seed:57, skipCoach:true, openingMemories:'甲乙甲'});
  expect(chapterDue(s)).toBe(false);
  s.character.stats.monthsLived++;
  expect(chapterDue(s)).toBe(true);
  scheduleChapter(s);
  const saved = lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s)));
  expect(chapterDue(saved)).toBe(false);
  saved.character.stats.monthsLived++;
  saved.character.flags.spar_stage = 5;
  expect(chapterDue(saved)).toBe(false);
  saved.character.flags.spar_stage = 6;
  expect(chapterDue(saved)).toBe(true);
  saved.character.flags.spar_stage = 5;
  saved.character.stats.monthsLived++;
  expect(chapterDue(saved)).toBe(true);
  saved.character.flags.qd_page = chapterOne.length;
  expect(chapterDue(saved)).toBe(false);
});
