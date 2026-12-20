import {expect,it} from 'vitest';
import {SharedWorldService,type SharedWorld,type SharedRepository,type WorldReceipt} from '../core/online/sharedWorld';
import {createNewLife} from '../core/life/gameState';
import type {OnlineBattle,OnlineSnapshot} from '../interfaces/online';
const ids=[1,2,3].map(n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`),client='10000000-0000-4000-8000-000000000001';
const req=(n:number)=>`20000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
function fixture(){
 let state:SharedWorld={revision:0,payload:{world:{version:1,revision:0,players:{},battles:[]},presence:{}}},now=100000,counter=0;
 const receipts=new Map<string,WorldReceipt>(),battles=new Map<string,OnlineBattle>();
 const profiles=Object.fromEntries(ids.map((id,i)=>[id,createNewLife({seed:42+i,name:['測甲','測乙','測丙'][i],skipCoach:true}).character]));
 profiles[ids[0]].martial=5000;profiles[ids[1]].martial=1;
 // 山道（野外）要境界一；測試人物先升到境界二
 for(const id of ids)profiles[id].cultivation={...profiles[id].cultivation,tier:2};
 const repo:SharedRepository={profile:async id=>structuredClone(profiles[id]??null),load:async()=>structuredClone(state),receipt:async(u,r)=>structuredClone(receipts.get(u+r)??null),history:async u=>structuredClone([...battles.values()].filter(b=>b.attacker===u||b.defender===u)),confirmed:async u=>[...receipts.values()].filter(r=>r.user_id===u).map(r=>r.request_id),save:async(next,expected,updates,receipt)=>{if(state.revision!==expected)return false;state=structuredClone(next);updates.forEach(b=>battles.set(b.id,structuredClone(b)));if(receipt)receipts.set(receipt.user_id+receipt.request_id,structuredClone(receipt));return true;}};
 const service=new SharedWorldService(repo,()=>now,()=>({seed:42,battleId:`30000000-0000-4000-8000-${String(++counter).padStart(12,'0')}`}));
 const call=(i:number,action:string,data:unknown={})=>service.execute(ids[i],{action,clientId:client,data});
 const join=async(i:number)=>call(i,'liveEnter',{name:profiles[ids[i]].name});
 let rq=900;
 /** 入同遊再去山道（野外，可開紅） */
 const wild=async(i:number)=>{await join(i);await call(i,'room',{requestId:req(++rq),room:'road'});return call(i,'red',{requestId:req(++rq),enabled:true});};
 return {call,join,wild,profiles,battles,receipts,state:()=>state,advance:(ms:number)=>{now+=ms;},setNow:(n:number)=>{now=n;}};
}
import { applySeasonPoints, ensureSeason, seasonDelta, seasonKey, seasonTierIndex } from '../core/online/season';
import { REVENGE_WINDOW_MS, SEASON_DROP_TIERS, SEASON_REVENGE_MUL, SEASON_TIERS } from '../data/redesign/seasonParams';
import type { OnlinePlayer } from '../interfaces/online';

const player = (points: number, key: string): OnlinePlayer => ({ id: 'p', season: { key, points, best: seasonTierIndex(points) }, jadeEarnedTotal: 0 } as unknown as OnlinePlayer);

it('test_season_tiers_and_delta_formula', () => {
  expect(seasonTierIndex(0)).toBe(0);expect(seasonTierIndex(299)).toBe(0);expect(seasonTierIndex(300)).toBe(1);expect(seasonTierIndex(9999)).toBe(5);
  expect(seasonDelta(2, 3, true)).toBe(35);
  expect(seasonDelta(2, 3, true, true)).toBe(Math.round(35 * SEASON_REVENGE_MUL));
  expect(seasonDelta(3, 1, false)).toBe(-26);
  expect(seasonDelta(5, 0, true)).toBe(15);
  expect(seasonDelta(0, 5, true)).toBe(50);
  expect(seasonDelta(0, 0, false)).toBe(-10);
  expect(seasonDelta(5, 0, false)).toBe(-35);
});

it('test_season_points_never_below_zero_and_track_best', () => {
  const p = player(5, '2026-11');
  expect(applySeasonPoints(p, -10)).toBe(-5);expect(p.season!.points).toBe(0);
  applySeasonPoints(p, 1300);expect(p.season!.best).toBe(3);applySeasonPoints(p, -800);expect(p.season!.best).toBe(3);
});

it('test_season_rollover_pays_best_tier_and_drops_two_tiers', () => {
  const p = player(1900, '2026-10');p.season!.best = 4;
  const now = Date.UTC(2026, 10, 15, 4);
  expect(seasonKey(now)).toBe('2026-11');
  expect(ensureSeason(p, now)).toBe(true);
  expect(p.season).toEqual({ key: '2026-11', points: SEASON_TIERS[4 - SEASON_DROP_TIERS]!.min, best: 4 - SEASON_DROP_TIERS });
  expect(p.jadeEarnedTotal).toBe(SEASON_TIERS[4]!.jade);
  expect(p.seasonRewards).toEqual([{ key: '2026-10', tier: 4, jade: SEASON_TIERS[4]!.jade, table: SEASON_TIERS[4]!.table }]);
  expect(ensureSeason(p, now)).toBe(false);
});

it('test_season_battle_settle_moves_points_and_records_enemy', async () => {
  const f = fixture();await f.wild(0);await f.wild(1);
  await f.call(0, 'attack', { requestId: req(1), target: ids[1] });
  const b = [...f.battles.values()][0]!;f.setNow(b.endsAt);
  const s1 = await f.call(1, 'world') as OnlineSnapshot;
  const settled = s1.battles[0]!;
  expect(settled.seasonDelta?.[ids[0]]).toBeGreaterThan(0);
  expect(settled.seasonDelta?.[ids[1]]).toBe(0); // 最低段 0 分輸唔扣到負
  expect(s1.me.enemies?.[0]).toMatchObject({ id: ids[0], used: false, until: b.endsAt + REVENGE_WINDOW_MS });
  const s0 = await f.call(0, 'world') as OnlineSnapshot;
  expect(s0.me.season?.points).toBe(settled.seasonDelta?.[ids[0]]);
  expect(s0.peers.find((p) => p.id === ids[0])?.seasonTier).toBe(0);
});

it('test_revenge_ignores_room_protection_and_online_once_only', async () => {
  const f = fixture();await f.wild(0);await f.wild(1);
  await f.call(0, 'attack', { requestId: req(1), target: ids[1] });
  const b = [...f.battles.values()][0]!;f.setNow(b.endsAt);await f.call(1, 'world');
  // 攻方離開野外去安全頻道、仲有戰敗保護嘅話照樣可以復仇
  await f.call(0, 'room', { requestId: req(2), room: 'qiandeng' });
  f.state().payload.world.players[ids[0]]!.protectedUntil = b.endsAt + 999_999;
  await f.call(1, 'revenge', { requestId: req(3), target: ids[0] });
  const rb = [...f.battles.values()].at(-1)!;
  expect(rb.revenge).toBe(true);expect(rb.attacker).toBe(ids[1]);
  f.setNow(rb.endsAt);
  await expect(f.call(1, 'revenge', { requestId: req(4), target: ids[0] })).rejects.toMatchObject({ status: 409 });
  // 非仇敵唔可以
  await expect(f.call(1, 'revenge', { requestId: req(5), target: ids[2] })).rejects.toMatchObject({ status: 409 });
});

it('test_revenge_expires_after_window', async () => {
  const f = fixture();await f.wild(0);await f.wild(1);
  await f.call(0, 'attack', { requestId: req(1), target: ids[1] });
  const b = [...f.battles.values()][0]!;f.setNow(b.endsAt + REVENGE_WINDOW_MS + 1);
  await f.join(1);
  await expect(f.call(1, 'revenge', { requestId: req(2), target: ids[0] })).rejects.toMatchObject({ status: 409 });
});

it('test_season_board_orders_points_and_reports_my_rank', async () => {
  const f = fixture();await f.wild(0);await f.wild(1);await f.wild(2);
  const w = f.state().payload.world.players;
  const s0 = await f.call(0, 'world') as OnlineSnapshot;const key = s0.seasonBoard!.key;
  w[ids[0]]!.season = { key, points: 900, best: 2 };w[ids[1]]!.season = { key, points: 1500, best: 3 };w[ids[2]]!.season = { key, points: 0, best: 0 }; // 本季未有分唔上榜
  const s = await f.call(0, 'world') as OnlineSnapshot;
  expect(s.seasonBoard!.top.map((t) => t.id)).toEqual([ids[1], ids[0]]);
  expect(s.seasonBoard!.myRank).toBe(2);
});
