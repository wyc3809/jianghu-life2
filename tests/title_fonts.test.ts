import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** 封面漏一個字就會拉起 1.3 MB 整套字體，所以改字要重跑 scripts/art/build_title_font_subset.py */
it('封面字體子集包含封面所有字', () => {
  const css = readFileSync('src/assets/fonts/title-fonts.css', 'utf8');
  const sets = [...css.matchAll(/unicode-range:([^;]+);/g)].map(m => new Set(m[1]!.split(',').map(x => parseInt(x.slice(2), 16))));
  expect(sets).toHaveLength(2);
  const full = ['src/components/ink/parchment-ui.css', 'src/styles.css'].map(f => /unicode-range: ([^;]+);/.exec(readFileSync(f, 'utf8'))![1]!
    .split(',').map(x => x.slice(2).split('-').map(h => parseInt(h, 16))));
  const text = ['InkStartScreen', 'InkOpening', 'TitleTools'].map(f => readFileSync(`src/components/ink/${f}.tsx`, 'utf8')).join('')
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  const missing = [...new Set(text)].filter(c => c >= ' ').filter(c => sets.some((set, i) => {
    const p = c.codePointAt(0)!;
    return !set.has(p) && full[i]!.some(([a, b = a]) => p >= a! && p <= b!);
  }));
  expect(missing).toEqual([]);
});
