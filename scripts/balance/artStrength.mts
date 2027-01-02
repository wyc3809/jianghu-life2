/**
 * 三十六門武學強弱：同一個角色、只用一門外功（內功輕功配長河拳），
 * 求首領加強到幾多先至五成勝率（氣血 ×λ、攻擊 ×√λ，強度＝λ^1.5＝等於傷害多幾多倍）。
 * 基準：冇特色嘅長河拳（威力 1.8）約五回合分勝負＝1。TUNE=1 印出達標所需威力。
 * 用法：npx vite-node scripts/balance/artStrength.mts <存檔.json> [冊數=7]
 */
import fs from 'fs';
import { migrateLifeState } from '../../core/life/gameState';
import { SparDuel, sparHeroStats, sparRand, sparStageFoes } from '../../core/life/sparDuel';
import { recomputeCapBonuses } from '../../core/life/equipment';
import { combatRating } from '../../core/life/combatRating';
import { ART_ROSTER } from '../../data/redesign/artRoster';
import { getSkillDef } from '../../data/skills/catalog';
import { artTraits } from '../../data/skills/artTraits';
const base = migrateLifeState(JSON.parse(fs.readFileSync(process.argv[2]!, 'utf8')));
const vols = Array.from({ length: Number(process.argv[3] ?? 7) }, (_, i) => i + 1);
const template = sparStageFoes(100).at(-1)!;
function hero(ext: string, support?: string) {
  const s = structuredClone(base), c = s.character;
  for (const id of [ext, support]) if (id && !c.skills.includes(id)) c.skills.push(id);
  c.skillRanks = {}; c.manualStars = {}; c.artBreaks = {}; c.sectId = null as never;
  for (const id of c.skills) c.skillRanks[id] = 3;
  c.volumes = { [ext]: vols };
  c.equippedArts = [ext, null, null, null, null];
  const kind = support && getSkillDef(support)!.kind;
  c.supportArts = { internal: kind === 'internal' ? support! : null, qinggong: kind === 'qinggong' ? support! : null };
  recomputeCapBonuses(c);
  return s;
}
const ref = sparHeroStats(hero('art_river_fist'));
const foeAtk = ref.maxHp / 5 / (1 - ref.guard);
const refHp = Number(process.env.REFHP ?? 0) || ref.atk * 60;
function winRate(s: ReturnType<typeof hero>, lam: number, scale = 1, n = 24) {
  const hp = refHp * lam;
  const st = sparHeroStats(s); let w = 0;
  for (let k = 0; k < n; k++) {
    const d = new SparDuel(st, 100, sparRand(k * 7919 + 13, 100), [{ ...template, maxHp: hp, atk: foeAtk * Math.sqrt(lam), trait: undefined, weakness: undefined, school: undefined } as never]);
    for (let t = 0; t < 3000; t++) {
      if (d.rounds.phase === 'hero') {
        if (d.skipStunnedHero()) continue;
        const m = d.rounds.beginMove(s.character); if (!m || !d.rounds.commitHeroMove()) break;
        if (d.heroStrike(m.power * scale, m.move, m.artId).killed) { w++; break; }
      } else {
        if (d.skipStunnedFoe()) { d.rounds.commitFoeMove(); if (d.foeHp <= 0) { w++; break; } continue; }
        d.rounds.commitFoeMove(); const h = d.foeStrike(); if (h.heroDown) break; if (h.foeKilled) { w++; break; }
      }
    }
  }
  return w / n;
}
function solve(s: ReturnType<typeof hero>, scale = 1) {
  let lo = 0.02, hi = 60;
  for (let i = 0; i < 11; i++) { const m = Math.sqrt(lo * hi); if (winRate(s, m, scale) >= 0.5) lo = m; else hi = m; }
  return Math.sqrt(lo * hi) ** 1.5;
}
const only = process.env.GRADE;
const want = { silver: 1, gold: 1.5, jade: 2.4, diamond: 4 };
const river = getSkillDef('art_river_fist')!.move!, had = river.pierce, POWER = river.power;
delete river.pierce; river.power = 1.8;
const neutral = solve(hero('art_river_fist'));
if (process.env.BASE) console.log('基準', neutral.toFixed(3));
river.pierce = had; river.power = POWER;
const only2 = process.env.KIND;
for (const g of ['silver', 'gold', 'jade', 'diamond'] as const) { if (only && only !== g) continue;
  for (const [id, e] of Object.entries(ART_ROSTER)) { if (e.grade !== g) continue;
    const d = getSkillDef(id)!, ext = d.kind === 'external'; if (only2 && (only2 === 'external') !== ext) continue;
    const s = ext ? hero(id) : hero('art_river_fist', id), v = solve(s) / neutral;
    let tuned = '';
    if (ext && process.env.TUNE) { let k = 1, x = v; const goal = want[g] * 1.25; for (let i = 0; i < 4 && Math.abs(x / goal - 1) > 0.03; i++) { k *= goal / x; k = Math.min(4, Math.max(.2, k)); x = solve(s, k) / neutral; } tuned = `威力 ${(d.move!.power * k).toFixed(2)}（現 ${d.move!.power}）→ ${x.toFixed(2)}`; }
    console.log(g.slice(0, 4).padEnd(5), d.kind.slice(0, 4), id.padEnd(16), d.name.padEnd(6, '　'), v.toFixed(2).padStart(6), ext ? `目標 ${(want[g] * 1.25).toFixed(2)}` : '', tuned, artTraits(d).map((t) => t.name).join('、')); } }
