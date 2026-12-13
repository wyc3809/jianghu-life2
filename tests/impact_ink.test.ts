import { expect, it } from 'vitest';
import { paintContact, paintMark, type InkMark } from '../src/spar/impactInk';

// 比較 Canvas 筆觸指令，唔依賴機器字型或者像素抗鋸齒。
function trace(draw: (ctx: CanvasRenderingContext2D) => void) {
  const commands: unknown[] = [];
  const ctx = new Proxy({ globalAlpha: 1 }, {
    get: (target, key) => Reflect.get(target, key) ?? ((...args: unknown[]) => commands.push([key, ...args])),
  }) as CanvasRenderingContext2D;
  draw(ctx);
  return commands;
}

it('test_impact_ink_動態有變化而減少動態固定_完結唔留殘影', () => {
  const kinds: InkMark['kind'][] = ['stagger', 'bleed', 'venom', 'break', 'drain'];
  for (const kind of kinds) {
    const frame = (age: number, quiet: boolean) => trace(c => paintMark(c, { kind, age, dur: .6 }, 160, 200, 96, quiet));
    expect(frame(.1, false)).not.toEqual(frame(.4, false));
    expect(frame(.1, true)).toEqual(frame(.4, true));
    expect(frame(.1, true).length).toBeGreaterThan(0);
    expect(frame(.6, false)).toEqual([]);
  }
});

it('test_impact_ink_輕重格擋同毒發_軌跡各異', () => {
  const contact = (strength: number, guard: boolean) => trace(c => paintContact(c, .25, strength, guard));
  expect(contact(.44, false)).not.toEqual(contact(1, false));
  expect(contact(1, false)).not.toEqual(contact(1, true));
  const venom = (stacks: number) => trace(c => paintMark(c, { kind: 'venom', stacks, age: .2, dur: .84 }, 150, 220, 94, false));
  expect(venom(5).length).toBeGreaterThan(venom(4).length);
});
