import {it,expect,describe} from 'vitest';
import {createNewLife,migrateLifeState} from '../core/life/gameState';
import {lifeGameStateSchema} from '../interfaces/lifeEngine';
import {capacity,interval,accrueCourt,courtAction,courtGift,level,newCourt,price,quote,stage} from '../core/life/trainingCourt';
import {currentCultivationTier,cultivationReserveCap} from '../core/life/cultivation';
import {mineDepth,upgrades} from '../data/redesign/court';
const time=Date.UTC(2026,11,30,19,59,59);
function start(){
 const s=createNewLife(4521);
 s.pending=null;s.pendingCombat=null;s.character.money=3000;
 return s;
}
describe('修煉場',()=>{
 it('test_修煉場_舊檔首次擊打及每三擊三種獎勵',()=>{
  const s=start();
  expect(s.court).toBeUndefined();
  for(let hit=0;hit<3;hit++)courtAction(s,{type:'tap'},time);
  expect(s.court!.hits).toEqual([1,1,1]);
  const saved=migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s))));
  expect(saved.court).toEqual(s.court);
  saved.court!.energy=0;
  courtAction(saved,{type:'tap'},time+59999);
  expect(saved.court!.hits).toEqual([1,1,1]);
  courtAction(saved,{type:'tap'},time+60000);
  expect(saved.court!.hits.reduce((a,b)=>a+b,0)).toBe(4);
 });
 it('test_修煉場_分段定價和批量購買不透支',()=>{
  const s=start(),c=s.court=newCourt(time);
  for(const [n,r] of [[24,1.05],[25,1.08],[49,1.08],[50,1.1],[99,1.1],[100,1.12]])
   expect(price(100,n)/price(100,n-1)).toBeCloseTo(r,2);
  const q=quote(c,0,0,Infinity,s.character.money);
  courtAction(s,{type:'buy',site:0,slot:0,batch:Infinity},time);
  expect(s.character.money).toBe(3000-q.silver);
  expect(level(c,0,0)).toBe(q.count);
  expect(quote(c,0,0,1,s.character.money).ok).toBe(false);
  const money=s.character.money;
  courtAction(s,{type:'buy',site:0,slot:5,batch:1},time);
  expect(s.character.money).toBe(money);
  expect(upgrades).toHaveLength(22);
 });
 it('test_修煉場_弟子不扣精力離線有上限且不追溯',()=>{
  const s=start(),c=s.court=newCourt(time);
  c.cores=3;c.plans=3;c.pages=100;
  courtAction(s,{type:'buy',site:1,slot:5,batch:1},time);
  const money=s.character.money;
  for(let n=1;n<=200;n++)accrueCourt(s,time+3000*n);
  expect(s.character.money).toBeGreaterThan(money);
  expect(c.energy).toBe(300);
  const hour=3600000;
  accrueCourt(s,time+hour,true);
  expect(c.offline).toEqual([0,0,0]);
  courtAction(s,{type:'buy',site:1,slot:8,batch:1},time+hour);
  accrueCourt(s,time+26*hour,true);
  expect(c.offline[1]).toBe(12);
  accrueCourt(s,time+26*hour,true);
  expect(c.offline[1]).toBe(12);
  expect(c.drops).toEqual({});
 });
 it('test_修煉場_修為已滿改派其他資源及每日核心',()=>{
  const s=start(),c=s.court=newCourt(time);
  s.character.cultivation.xp=currentCultivationTier(s).cap;
  s.character.cultivation.reserve=cultivationReserveCap(s);
  for(let j=0;j<3;j++)courtAction(s,{type:'tap'},time);
  expect(c.hits[0]).toBe(0);
  expect(c.hits[1]+c.hits[2]).toBe(3);
  courtGift(s,'奇遇',time);courtGift(s,'奇遇',time);
  expect(c.cores).toBe(1);
  courtGift(s,'奇遇',time+1000);
  expect(c.cores).toBe(2);
  expect([0,5000,20000,50000,100000].map(stage)).toEqual([0,1,2,3,4]);
 });
 it('test_修煉場_特殊獎勵獨立封頂及殘卷參悟',()=>{
  const s=start(),c=s.court=newCourt(time);
  c.energy=3000;c.levels['15']=20;
  for(let i=0;i<3000;i++)courtAction(s,{type:'tap'},time+i*110);
  expect(c.drops.jade??0).toBeLessThanOrEqual(5);
  expect(c.drops.plan??0).toBeLessThanOrEqual(1);
  expect(c.drops.premium??0).toBeLessThanOrEqual(1);
  const before=c.pages,n=s.character.skills.length;
  courtAction(s,{type:'study',site:2},time+400000);
  expect(c.pages).toBe(before-1000);
  expect(s.character.skills.length).toBe(n+1);
  expect(lifeGameStateSchema.safeParse(s).success).toBe(true);
 });
});

it('test_修煉場_批量升級同逐級升級同價且全局共用',()=>{
 const s=start(),c=s.court=newCourt(time);
 c.pages=3000;
 const q=quote(c,0,15,10,s.character.money);
 expect(q.ok).toBe(true);
 for(let k=0;k<10;k++)courtAction(s,{type:'buy',site:2,slot:15,batch:1},time);
 expect(level(c,1,15)).toBe(10);
 expect(c.pages).toBe(3000-q.scroll);
 expect(s.character.money).toBe(3000-q.silver);
});
it('test_修煉場_每日參悟限制與換日',()=>{
 const s=start(),c=s.court=newCourt(time);
 c.pages=3000;
 for(let j=0;j<2;j++)courtAction(s,{type:'study',site:2},time);
 expect(c.pages).toBe(2000);
 courtAction(s,{type:'study',site:2},time+1000);
 expect(c.pages).toBe(1000);
});

it('test_木人樁_合計舊場次進化並保留各項弟子',()=>{
 const s=start(),c=s.court=newCourt(time);
 c.hits=[100,4900,14999];
 c.levels={'105':1,'205':2,'305':3};
 c.fraction=[.2,.3,.4];
 const saved=migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s))));
 const hit=courtAction(saved,{type:'tap'},time);
 expect(hit.extra).toContain('進化 · 玄鐵鎬');
 expect(saved.court!.levels).toEqual(c.levels);
 expect(saved.court!.fraction).toEqual(c.fraction);
 expect(saved.court!.hits.reduce((a,b)=>a+b,0)).toBe(20000);
});

it('test_礦山_每百擊掘進跨區且讀檔不重領',()=>{
 for(const [j,n] of [0,1000,3000,6000,10000,20000,50000].entries()){
  expect(mineDepth(n)).toEqual({floor:n/100+1,zone:j,progress:0});
  if(n)expect(mineDepth(n-1).zone).toBe(j-1);
 }
 const s=start(),c=s.court=newCourt(time);
 c.hits=[300,300,399];c.energy=0;
 expect(courtAction(s,{type:'tap'},time).chest).toBeUndefined();
 c.energy=1;
 const chest=courtAction(s,{type:'tap'},time).chest!;
 expect(chest).toMatch(/銀兩 \+\d+ · 殘卷 \+\d+/);
 expect(s.character.money).toBeGreaterThanOrEqual(3010);
 expect(c.pages).toBeGreaterThanOrEqual(5);
 expect(c.history[0]).toContain(chest);
 const saved=migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s))));
 expect(courtAction(saved,{type:'tap'},time+90000).chest).toBeUndefined();
 expect(saved.court!.history.filter(h=>h.includes(chest))).toHaveLength(1);
});

it('test_礦芯_限時單次主獎加成及跨層餘額',()=>{
 const s=start(),c=s.court=newCourt(time);
 c.hits=[32,32,34];
 c.vein={slot:1,id:98,until:time+1500};
 const normal=structuredClone(s);
 const ordinary=courtAction(normal,{type:'tap'},time);
 const hit=courtAction(s,{type:'tap',veinId:98},time);
 expect(hit.multiplier).toBeGreaterThanOrEqual(3);
 expect(hit.multiplier).toBeLessThanOrEqual(10);
 const value=(text:string)=>Number(text.split('+')[1].replaceAll(',',''));
 expect(value(hit.text)).toBe(value(ordinary.text)*hit.multiplier!);
 expect(c.hits).toEqual(normal.court!.hits);
 expect(hit.chest).toBeTruthy();
 expect(c.bonusDepth).toBe(3);
 expect(mineDepth(99+c.bonusDepth!).progress).toBe(2);
 const saved=migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s))));
 expect(saved.court!.bonusDepth).toBe(3);
 const next=courtAction(saved,{type:'tap',veinId:98},time+50);
 expect(next.chest).toBeUndefined();
 expect(next.multiplier).toBe(1);
});
it('test_礦芯_失效及未命中不得加成',()=>{
 const s=start();
 for(let j=0;j<3;j++)courtAction(s,{type:'tap'},time);
 const id=s.court!.vein!.id;
 expect(courtAction(s,{type:'tap',veinId:id+1},time+40).multiplier).toBe(1);
 expect(courtAction(s,{type:'tap',veinId:id},time+1500).multiplier).toBe(1);
 expect(s.court!.bonusDepth).toBeUndefined();
});

it('test_礦山_初始精力與五小時離線回滿',()=>{
 const s=start(),c=s.court=newCourt(time);
 expect([c.energy,capacity(c),interval(c)]).toEqual([300,300,60000]);
 c.energy=0;
 accrueCourt(s,time+18000000-1,true);
 expect(c.energy).toBe(299);
 accrueCourt(s,time+18000000,true);
 expect(c.energy).toBe(300);
});
it('test_礦山_批量升級保留回復比例及滿級上限',()=>{
 const s=start(),c=s.court=newCourt(time);
 s.character.money=1000000;c.pages=100000;c.cores=100;
 c.energy=10;c.regen=30000;
 for(const slot of [15,16])courtAction(s,{type:'buy',site:0,slot,batch:Infinity},time);
 expect([capacity(c),interval(c),c.regen]).toEqual([1300,30000,15000]);
 accrueCourt(s,time+15000);
 expect(c.energy).toBe(11);
});
it('test_礦山_超額精力讀檔與升級不扣減且不儲存回復時間',()=>{
 const s=start(),c=s.court=newCourt(time);
 c.energy=1000;c.pages=100;
 const saved=migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s))));
 const old=saved.court!;
 accrueCourt(saved,time+86400000,true);
 expect(old.energy).toBe(1000);
 courtAction(saved,{type:'buy',site:0,slot:15,batch:1},time+86400000);
 expect([old.energy,capacity(old)]).toEqual([1000,350]);
 courtAction(saved,{type:'tap'},time+86401000);
 expect(old.energy).toBe(999);
 old.energy=349;
 accrueCourt(saved,time+86460999);
 expect(old.energy).toBe(349);
 accrueCourt(saved,time+86461000);
 expect(old.energy).toBe(350);
});
it('test_礦山_弱點跨首層必送核心且第二層不重領',()=>{
 const s=start(),c=s.court=newCourt(time);
 c.hits=[32,32,34];c.vein={id:98,slot:0,until:time+1500};c.drops.core=4;
 const first=courtAction(s,{type:'tap',veinId:98},time);
 expect(first.chest).toContain('機關核心 +1');
 expect(c.cores).toBe(1);
 const saved=migrateLifeState(lifeGameStateSchema.parse(JSON.parse(JSON.stringify(s))));
 saved.court!.hits=[66,65,65];
 expect(courtAction(saved,{type:'tap'},time).chest).not.toContain('機關核心');
 expect(saved.court!.cores).toBe(1);
});
