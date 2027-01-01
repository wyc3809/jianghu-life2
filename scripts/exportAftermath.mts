/** 將餘波連載輸出成易讀稿：npx vite-node scripts/exportAftermath.mts [起始編號] [終止編號] > production/review/雙章餘波-第二批.md */
import { AFTERMATH_THREADS, type AftermathContext, type AftermathGain } from '../data/story/aftermath';
import { NPC_NAME } from './lib/aftermathNames.mts';
const A: Record<string, string> = { genGu: '根骨', wuXing: '悟性', fuYuan: '福緣', meiLi: '魅力', danShi: '膽識', xia: '俠', xie: '邪', kuang: '狂', e: '惡' };
const L: [keyof AftermathGain, string][] = [['money', '銀兩'], ['hp', '氣血'], ['maxHp', '氣血上限'], ['maxQi', '內力上限'], ['martial', '武學'], ['rep', '名望']];
const sign = (n: number) => (n > 0 ? '增' : '減');
const gain = (g?: AftermathGain) => !g ? '' : `〔${[...L.filter(([k]) => g[k]).map(([k, n]) => n + sign(g[k] as number)), ...Object.keys({ ...g.attr, ...g.nature }).map((k) => `${A[k]}增`), ...(g.bond ? [`${NPC_NAME[g.bond[0]]}記得你「${g.bond[2]}」`] : [])].join('、')}〕`;
/** 列出同一段文字喺唔同結局、之前選擇下嘅版本 */
function versions(t: string | ((x: AftermathContext) => string), after: string, n: number): string[] {
  if (typeof t === 'string') return [t];
  const m = new Map<string, Set<string>>(), YM = { clear: '第二章「昭雪」', half: '第二章「半雪」', buried: '第二章「雪埋」' } as const;
  const base: AftermathContext = { picks: 'a'.repeat(n), qd: 'sharp', ym: after === 'ym' ? 'clear' : undefined, sharedBun: true };
  const add = (x: AftermathContext, why: string) => { const s = t(x); if (!m.has(s)) m.set(s, new Set()); m.get(s)!.add(why); };
  add(base, '預設');
  for (const ym of ['clear', 'half', 'buried'] as const) add({ ...base, ym }, YM[ym]);
  for (let i = 0; i < n; i++) for (const p of ['b', 'c']) add({ ...base, picks: base.picks.slice(0, i) + p + base.picks.slice(i + 1) }, `第${i + 1}幕揀第${p === 'b' ? 2 : 3}項`);
  add({ ...base, sharedBun: false }, '開卷回憶：同枱食過飯');
  return [...m].map(([s, w]) => `${w.has('預設') ? '' : `（${[...w].join('／')}）`}${s}`);
}
const [from, to] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? AFTERMATH_THREADS.length)], shown = AFTERMATH_THREADS.slice(from - 1, to);
console.log(`# 雙章餘波 · 第 ${from} 至 ${to} 條（${shown.reduce((n, t) => n + t.scenes.length, 0)} 幕）\n\n要改邊句，話我知編號（例如 2-3）同新句子就得。括號入面係唔同結局或者之前選擇先會見到嘅版本。`);
AFTERMATH_THREADS.forEach((t, i) => {
  if (i < from - 1 || i >= to) return;
  console.log(`\n## ${i + 1}. ${t.name}（讀完第${t.after === 'qd' ? '一' : '二'}章後）\n`);
  t.scenes.forEach((s, n) => {
    console.log(`### ${i + 1}-${n + 1} ${s.title}\n\n${versions(s.body, t.after, n).join('\n\n')}\n`);
    for (const c of s.choices) { console.log(`- **${c.text}** ${gain(c.gain)}`); for (const v of versions(c.result, t.after, n)) console.log(`  - ${v}`); }
    console.log('');
  });
});
