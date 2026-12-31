import { expect, it } from 'vitest';
import { weekStatus, type Week } from '../src/cloud/firstWeek';

it('allows catch-up but locks early and expired rewards', () => {
  const w = { day: 3, taken: [1], best: [1,10,2,1], targets: [1,10,3,1] } as Week;
  expect([1,2,3,4].map(day=>weekStatus(w,day))).toEqual(['taken','ready','todo','locked']);
  expect(weekStatus({...w,day:8},2)).toBe('locked');
});

import { readFileSync } from 'node:fs';
import { creditWeekPacks, packText, type WeekPack } from '../core/life/weekPacks';
import { createNewLife } from '../core/life/gameState';

it('credits all seven server packs once, including before and after a save reload',()=>{
  const sql=readFileSync('supabase/migrations/20261231110000_week_jade.sql','utf8');
  const packs=JSON.parse(sql.split("constant jsonb := '")[1].split("';")[0]) as WeekPack[];
  const state=createNewLife({seed:123});
  const money=state.character.money, energy=state.court?.energy;
  expect(packs).toHaveLength(7);
  expect(packs.map(p=>p.免費玉石)).toEqual([300,400,500,600,700,900,1200]);
  for(const pack of packs) expect(packText(pack).length).toBeGreaterThanOrEqual(3);
  expect(creditWeekPacks(state,'id',[1,1],packs)).toBe(1);
  const initial=state.court!.energy-100;
  if(energy!==undefined) expect(initial).toBe(energy);
  const loaded=JSON.parse(JSON.stringify(state));
  const days=[1,2,3,4,5,6,7];
  expect(creditWeekPacks(loaded,'id',days,packs)).toBe(6);
  expect(creditWeekPacks(loaded,'id',days,packs)).toBe(0);
  expect(loaded.character.money).toBe(money);
  expect(loaded.character.quenchIron).toBe(16);
  expect(loaded.character.forgeTables).toMatchObject({fine:1,rare:1,epic:1});
  expect(loaded.court).toMatchObject({energy:initial+500,pages:1000,cores:5,plans:3});
});
