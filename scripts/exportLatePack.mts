/** 將中後期過月事件輸出成易讀稿：npx vite-node scripts/exportLatePack.mts > production/review/過月事件-第一批.md */
import { LATE_PACK_EVENTS } from '../data/events/latePack';
import { CULTIVATION_TIERS } from '../core/life/cultivation';
import type { GameEffect } from '../interfaces/lifeEngine';
const L: Record<string, string> = { money: '銀兩', health: '氣血', maxHealth: '氣血上限', maxQi: '內力上限', martial: '武學', reputation: '名望' };
const A: Record<string, string> = { genGu: '根骨', wuXing: '悟性', fuYuan: '福緣', meiLi: '魅力', danShi: '膽識', xia: '俠', xie: '邪', kuang: '狂', e: '惡' };
const n = (v: number) => (v > 0 ? `＋${v}` : `－${-v}`);
const fx = (f: GameEffect) => 'amount' in f && L[f.type] ? [`${L[f.type]}${n(f.amount as number)}`] : f.type === 'attr' || f.type === 'nature' ? Object.entries(f.delta).map(([k, v]) => `${A[k]}${n(v as number)}`) : f.type === 'condition' ? ['內傷'] : [];
let i = 0, tier = -1;
console.log('# 過月事件 · 第一批（20 件）\n\n要改邊句，直接話我知編號同新句子就得。\n');
for (const e of LATE_PACK_EVENTS) {
  const t = e.requirements!.minTier!;
  if (t !== tier) { tier = t; console.log(`\n## ${CULTIVATION_TIERS[t]!.name}起出現\n`); }
  console.log(`### ${++i}. ${e.title}\n\n${e.body}\n`);
  for (const c of e.choices) {
    console.log(`- **${c.text}**`);
    const sum = c.outcomes.reduce((a, o) => a + (o.weight ?? 1), 0);
    for (const o of c.outcomes) console.log(`  - ${c.outcomes.length > 1 ? `（${Math.round((o.weight ?? 1) / sum * 100)}%）` : ''}${o.effects.flatMap((f) => (f.type === 'narrate' ? [f.text] : [])).join('')}${(() => { const d = o.effects.flatMap(fx); return d.length ? `〔${d.join('、')}〕` : ''; })()}`);
  }
  console.log('');
}
