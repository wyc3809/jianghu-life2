import { expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { getArcDef, listArcDefs } from '../core/life/arcs';
import { ensureStarterNpcs } from '../core/life/npcCatalog';
import { QD_CHOICE_BONDS, QD_NPC } from '../data/redesign/qiandengBonds';
import { chapterOne, sceneChoice } from '../core/life/qiandeng';

it('test_qd_npcs_四位主線人物係常駐人物_性別正確_岳長風屬周家武館', () => {
  const s = createNewLife({ seed: 5, skipCoach: true });
  ensureStarterNpcs(s);
  expect(s.npcs[QD_NPC.zhou]?.name).toBe('周百川');
  expect(s.npcs[QD_NPC.shen]?.gender).toBe('male');
  expect(s.npcs[QD_NPC.su]?.gender).toBe('female');
  expect(s.npcs[QD_NPC.han]?.name).toBe('韓七');
  expect(getArcDef('arc_yue_spar')!.beats[0]!.opening).toContain('周家武館');
});

it('test_qd_arcs_按主線進度開放_韓七要讀完第一章_周百川北上後唔開', () => {
  const s = createNewLife({ seed: 6, skipCoach: true });
  const can = (id: string) => getArcDef(id)!.canStart(s);
  expect(['arc_qd_zhou', 'arc_qd_shen', 'arc_qd_su', 'arc_qd_han'].map(can)).toEqual([false, false, false, false]);
  s.character.flags.qd_page = 8;
  expect(['arc_qd_zhou', 'arc_qd_shen', 'arc_qd_su', 'arc_qd_han'].map(can)).toEqual([true, true, true, false]);
  s.character.flags.qd_page = 19; s.character.flags.qd_ending = 'half';
  expect(can('arc_qd_zhou')).toBe(false);
  expect(can('arc_qd_han')).toBe(true);
});

it('test_qd_arcs_每段五幕_有中段分岔_id可被事件查回', () => {
  for (const d of listArcDefs().filter(d => d.id.startsWith('arc_qd_'))) {
    expect(d.beats).toHaveLength(5);
    expect(d.severAtBeats).toEqual([2]);
    expect(/^arc_[a-z_]+$/.test(d.id)).toBe(true);
  }
});

it('test_qd_bonds_每條情誼都對應真實甲乙選項', () => {
  for (const [page, bonds] of Object.entries(QD_CHOICE_BONDS)) {
    const choice = sceneChoice(Number(page), '');
    expect(chapterOne[Number(page)]).toBeTruthy();
    for (const k of Object.keys(bonds)) expect(choice?.[k as '甲' | '乙']).toBeTruthy();
  }
});
