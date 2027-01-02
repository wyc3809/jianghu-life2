/**
 * 外功互打勝率：同一個角色、各用一門外功，走真人對戰（華山論劍）同一套回合制，逐對打。
 * 用法：npx vite-node scripts/balance/artDuel.mts <存檔.json>
 */
import fs from 'fs';
import { migrateLifeState } from '../../core/life/gameState';
import { recomputeCapBonuses } from '../../core/life/equipment';
import { snapshotContestantFromLife } from '../../core/life/huashan';
import { simulateContestDuel } from '../../core/life/duelSim';
import { ART_ROSTER } from '../../data/redesign/artRoster';
import { getSkillDef } from '../../data/skills/catalog';
const base = migrateLifeState(JSON.parse(fs.readFileSync(process.argv[2]!, 'utf8')));
const ids = Object.keys(ART_ROSTER).filter((id) => getSkillDef(id)!.kind === 'external');
const snap = (id: string) => {
  const s = structuredClone(base), c = s.character;
  if (!c.skills.includes(id)) c.skills.push(id);
  c.skillRanks = Object.fromEntries(c.skills.map((k) => [k, 3])); c.manualStars = {}; c.artBreaks = {};
  c.volumes = { [id]: [1, 2, 3, 4, 5, 6, 7] }; c.equippedArts = [id, null, null, null, null];
  c.supportArts = { internal: null, qinggong: null }; recomputeCapBonuses(c);
  delete (c as { combatLoadout?: unknown }).combatLoadout;
  return { ...snapshotContestantFromLife(s), id };
};
const all = Object.fromEntries(ids.map((id) => [id, snap(id)])), win: Record<string, number[]> = {};
if (process.env.DEBUG) for (const id of ['art_river_fist', 'pr_star_fall']) console.log(JSON.stringify(all[id]), simulateContestDuel({ a: all[id]!, b: all.sl_weituo!, seed: 1, title: '' }).log.slice(0, 20));
const N = 12; let turns = 0, games = 0, first = 0;
for (const a of ids) for (const b of ids) if (a < b) for (let k = 0; k < N; k++) {
  const flip = k % 2, r = simulateContestDuel({ a: flip ? all[b]! : all[a]!, b: flip ? all[a]! : all[b]!, seed: k * 977 + 5, title: '' });
  const ga = ART_ROSTER[a]!.grade, gb = ART_ROSTER[b]!.grade, w = r.winnerId === a ? 1 : 0; games++; if ((r.winnerId === a) === !flip) first++; turns += r.replay.rounds.length;
  if (ga === gb) { (win[a] ??= []).push(w); (win[b] ??= []).push(1 - w); }
  (win['>' + a] ??= []).push(w); (win['>' + b] ??= []).push(1 - w);
}
const avg = (x: number[] = []) => (100 * x.reduce((p, q) => p + q, 0) / Math.max(1, x.length)).toFixed(0);
for (const g of ['silver', 'gold', 'jade', 'diamond']) for (const id of ids) if (ART_ROSTER[id]!.grade === g) console.log(g.padEnd(8), getSkillDef(id)!.name.padEnd(6, '　'), '同品', avg(win[id]).padStart(3) + '%', '全部', avg(win['>' + id]).padStart(3) + '%');
console.log('平均回合', (turns / games).toFixed(1), '先手勝率', (100 * first / games).toFixed(0) + '%');
