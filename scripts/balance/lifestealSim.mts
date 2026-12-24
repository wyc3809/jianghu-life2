/** 吸血模擬：吸血率 rate 嘅人物打演武台首領，量「吸血回血 ÷ 受傷」。用法：vite-node scripts/balance/lifestealSim.mts */
import { createNewLife } from '../../core/life/gameState';
import { SparDuel, sparHeroStats, sparRand, sparStageFoes } from '../../core/life/sparDuel';

const RATE = Number(process.env.RATE ?? 0.2);
function hero(tier: number) {
  const s = createNewLife({ seed: 7, skipCoach: true });
  const c = s.character;
  for (let t = 1; t <= tier; t++) { c.martial += 6 + t * 2; c.maxHealth += 16 + t * 5; }
  c.health = c.maxHealth; c.cultivation = { tier, xp: 0, reserve: 0 };
  return { ...sparHeroStats(s), lifesteal: RATE, gearLifesteal: RATE };
}
const rows: string[] = [];
let sumR = 0, n = 0;
for (const [tier, stage] of [[2, 10], [4, 30], [6, 60], [9, 120], [12, 180]]) {
  let healed = 0, taken = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const h = hero(tier);
    const boss = sparStageFoes(stage).at(-1)!;
    const d = new SparDuel(h, stage, sparRand(seed, stage), [{ ...boss, maxHp: boss.maxHp * 4 }]);
    let acc = 0;
    for (let t = 0; t < 400 && d.heroHp > 0 && d.foeHp > 0; t++) {
      const r = d.heroStrike(); healed += r.heal;
      acc += 1 / 1.6;
      while (acc >= 1 && d.heroHp > 0) { acc--; const before = d.heroHp; const f = d.foeStrike(); taken += Math.max(0, before - d.heroHp); void f; }
    }
  }
  const ratio = healed / Math.max(1, taken); sumR += ratio; n++;
  rows.push(`第${tier}境 第${stage}關首領：吸血回 ${healed} ／ 受傷 ${taken} ＝ ${(ratio * 100).toFixed(1)}%`);
}
console.log(`吸血率 ${RATE}\n` + rows.join('\n') + `\n平均 ${(sumR / n * 100).toFixed(1)}%`);
