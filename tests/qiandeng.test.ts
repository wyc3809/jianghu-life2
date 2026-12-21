import { expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { lifeGameStateSchema } from '../interfaces/lifeEngine';
import { advanceStory, chapterDue, chapterEnding, scheduleChapter, chapterOne, sceneChoice, startChapterDuel, storyGoal, storyProgress, storyText, CHAPTER_ONE_BLADE, ENDING_TITLE } from '../core/life/qiandeng';
import { getGearDef } from '../data/equipment/catalog';
import { allTitles } from '../core/life/titles';
import { getPlayerMoves, playerCombatTurn } from '../core/life/combat';

it('十三幕均只有甲乙，選擇可存檔，重讀不改獎勵或推進月份', () => {
  const state = createNewLife({seed:57,skipCoach:true});
  const before = structuredClone(state);
  for (const [i] of chapterOne.entries()) {
    const choice = sceneChoice(i, String(state.character.flags.qd_choices ?? ''));
    if (choice) {
      expect(Object.keys(choice)).toEqual(['甲','乙']);
      advanceStory(state,i);
      expect(storyProgress(state).page).toBe(i);
      advanceStory(state,i,'乙');
      advanceStory(state,i,'甲');
    }
    if (i === 16) {
      advanceStory(state,i);
      expect(storyProgress(state).action).toBe('duel');
      state.character.flags.qd_duel_won = true;
    }
    if (i === chapterOne.length - 1) break;
    advanceStory(state,i);
    advanceStory(state,i);
    expect(storyProgress(state).page).toBe(i+1);
  }
  const loaded = lifeGameStateSchema.parse(JSON.parse(JSON.stringify(state)));
  advanceStory(loaded,18);
  expect(storyProgress(loaded)).toEqual({page:19, answers:'乙'.repeat(13), action:null});
  advanceStory(loaded,19);
  expect(loaded.character.gear.filter(g => g === CHAPTER_ONE_BLADE)).toHaveLength(1);
  // 主線甲乙只改千燈鎮人物情誼，其餘不變
  expect(state.npcs.npc_zhou_baichuan.affinity).toBeGreaterThan(before.npcs.npc_zhou_baichuan?.affinity ?? 25);
  expect(state.npcs.npc_han_qi.memories.join('')).toContain('說自己不是周百川的徒弟');
  for (const k of ['qd_choices','qd_page','qd_duel_won']) delete state.character.flags[k];
  state.npcs = before.npcs;
  expect(state).toEqual(before);
});

it('線索數決定第十三幕結局，讀完贈紀念刀同稱號', () => {
  // 線索：第一幕乙、第五幕甲、第六幕乙、第七幕甲
  expect(chapterEnding('乙甲甲甲甲乙甲')).toBe('sharp');
  expect(chapterEnding('乙甲甲甲乙甲乙')).toBe('half');
  expect(chapterEnding('甲甲甲甲乙甲乙')).toBe('dark');
  expect(storyText(17,'乙甲甲甲甲乙甲')).toContain('刀是我偷的');
  expect(storyText(17,'乙甲甲甲甲乙甲')).toContain('少了一根指頭');
  expect(storyText(17,'甲甲甲甲乙甲乙')).toContain('渡口拾到');
  expect(sceneChoice(17,'甲甲甲甲乙甲乙')?.甲[0]).toBe('去追他');
  const s = createNewLife({seed:9,skipCoach:true});
  s.character.flags.qd_page = 18;
  s.character.flags.qd_choices = '乙甲甲甲甲乙甲甲甲甲甲甲甲';
  advanceStory(s,18);
  expect(s.character.flags.qd_ending).toBe('sharp');
  expect(s.character.gear).toContain(CHAPTER_ONE_BLADE);
  expect(allTitles(s).some(t => t.label === ENDING_TITLE.sharp)).toBe(true);
  expect(getGearDef(CHAPTER_ONE_BLADE)?.keepsake).toBe(true);
});

it('試刀係切磋：贏咗唔使處置對手，主線可以繼續', () => {
  const s = createNewLife({seed:21,skipCoach:true});
  s.character.flags.spar_stage = 41; // 舊檔過咗第四十關但未讀試刀
  s.character.flags.qd_page = 16;
  s.character.flags.qd_choices = '甲'.repeat(11);
  advanceStory(s,16,'甲');
  expect(storyGoal(s)?.action).toBe('duel');
  startChapterDuel(s);
  expect(s.pendingCombat?.eventId).toBe('qd_duel');
  s.pendingCombat!.foe.hp = 1;
  s.pendingCombat!.player.hp = 99999;
  const move = getPlayerMoves(s)[0].id;
  for (let i = 0; i < 40 && s.pendingCombat?.phase === 'player'; i++) playerCombatTurn(s, move);
  expect(s.character.flags.qd_duel_won).toBe(true);
  expect(s.pendingCombat?.phase).not.toBe('resolve');
  expect(storyGoal(s)?.action).toBe('story');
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
