import { expect, it } from 'vitest';
import { weekStatus, type Week } from '../src/cloud/firstWeek';

it('allows catch-up but locks early and expired rewards', () => {
  const w = { day: 3, taken: [1], best: [1,10,2,1], targets: [1,10,3,1] } as Week;
  expect([1,2,3,4].map(day=>weekStatus(w,day))).toEqual(['taken','ready','todo','locked']);
  expect(weekStatus({...w,day:8},2)).toBe('locked');
});
