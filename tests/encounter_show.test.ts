import { expect, it } from 'vitest';
import { marble, omen } from '../src/fx/highlight/encounterShow';

it('keeps the same entrance for an offer across reopening',()=>{
  const times=Array.from({length:300},(_,i)=>1800000000000+i);
  expect(new Set(times.map(omen)).size).toBe(4);
  expect(times.map(omen)).toEqual(times.map(omen));
});

it('brings all seven marbles to different positions inside the channel before auto reveal',()=>{
  const row=Array.from({length:7},(_,i)=>marble(i,2.4));
  expect(new Set(row.map(p=>p.y)).size).toBe(7);
  expect(marble(6,0).visible).toBe(false);
  row.forEach((p,i)=>{
    expect(p.visible && p.x>p.size && p.x+p.size<512 && p.y<810).toBe(true);
    expect(marble(i,2.59)).toEqual(p);
  });
});
