/**
 * 校準關卡首領氣血（data/redesign/gateParams.ts SPAR_GATE_HP）。
 * 先行（每個種子）：SEED=<n> PROFILE=normal REFINE=1 POOL=zhenben DUMP_PATH=<dir>/<n> DUMP_DAY=1,4,8,14,20,25,30,35,40,45,50,55,60 npx vite-node scripts/balance/pacingSim.mts
 * 再行：DIR=<dir> SEEDS=42,7,99 npx vite-node scripts/balance/gateSolve.mts，將結果貼入參數檔，重覆兩三次至穩定。
 */
import fs from 'node:fs';
import { migrateLifeState } from '../../core/life/gameState';
import { SparDuel, sparHeroStats, sparRand, sparStageFoes } from '../../core/life/sparDuel';
import { SPAR_GATE_ATK_SHARE, SPAR_GATE_HP, SPAR_GATE_TARGET_DAYS } from '../../data/redesign/gateParams';
import type { LifeGameState } from '../../interfaces/lifeEngine';

const TARGET = Number(process.env.WIN ?? 0.17), RUNS = 60;
function win(s: LifeGameState, stage: number, k: number): number {
  const cur = SPAR_GATE_HP[stage / 20 - 1]!, curAtk = 1 + (cur - 1) * SPAR_GATE_ATK_SHARE, atk = 1 + (k - 1) * SPAR_GATE_ATK_SHARE;
  const foes = sparStageFoes(stage).map((f, i, a) => i < a.length - 1 ? f : { ...f, maxHp: Math.round(f.maxHp / cur * k), atk: Math.round(f.atk / curAtk * atk) });
  const hero = sparHeroStats(s);
  let won = 0;
  for (let n = 0; n < RUNS; n++) {
    const d = new SparDuel(hero, stage, sparRand(n * 7919 + 3, stage), foes);
    for (let t = 0; t < 3000; t++) {
      if (d.rounds.phase === 'hero') {
        if (d.skipStunnedHero()) continue;
        const m = d.rounds.beginMove(s.character)!; d.rounds.commitHeroMove();
        if (d.heroStrike(m.power, m.move, m.artId).killed && d.advance().stageCleared) { won++; break; }
      } else {
        if (d.skipStunnedFoe()) { d.rounds.commitFoeMove(); if (d.foeHp <= 0 && d.advance().stageCleared) { won++; break; } continue; }
        d.rounds.commitFoeMove();
        const h = d.foeStrike();
        if (h.heroDown) break;
        if (h.foeKilled && d.advance().stageCleared) { won++; break; }
      }
    }
  }
  return won / RUNS;
}
const seeds = (process.env.SEEDS ?? '42').split(',');
const out = SPAR_GATE_TARGET_DAYS.map((day, i) => {
  const ks = seeds.map((seed) => {
    const s = migrateLifeState(JSON.parse(fs.readFileSync(`${process.env.DIR}/${seed}-normal-${day}.json`, 'utf8')) as LifeGameState);
    let lo = 1, hi = 40;
    for (let n = 0; n < 12; n++) { const mid = Math.sqrt(lo * hi); if (win(s, (i + 1) * 20, mid) > TARGET) lo = mid; else hi = mid; }
    return Math.sqrt(lo * hi);
  });
  console.error((i + 1) * 20, 'day', day, ks.map((k) => k.toFixed(2)).join(' '));
  return Math.round(ks.reduce((a, b) => a * b, 1) ** (1 / ks.length) * 100) / 100;
});
console.log(`[${out.join(', ')}]`);
