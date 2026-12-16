import { expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { lifeGameStateSchema } from '../interfaces/lifeEngine';
import { advanceStory, chapterOne, storyProgress, storyText } from '../core/life/qiandeng';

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
