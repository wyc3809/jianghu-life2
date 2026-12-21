import { expect, it } from 'vitest';
import { resultCounter } from '../src/ui/resultSweep';

it('結算由零起，保留正負號、千位、小數同百分比', () => {
  const count = resultCounter('−12,345.60%')!;
  expect(count(0)).toBe('−0.00%');
  expect(count(.5)).toBe('−6,172.80%');
  expect(count(1)).toBe('−12,345.60%');
  expect(resultCounter('+10')!(.5)).toBe('+5');
  expect(resultCounter('＋1234')!(1)).toBe('＋1234');
});

it('裝備、卷次、零值及不安全整數直接顯示', () => {
  for (const s of ['墨雨劍','卷七','↑','+0','+9007199254740992']) expect(resultCounter(s)).toBeNull();
});
