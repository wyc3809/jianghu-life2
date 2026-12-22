import { expect, it } from 'vitest';
import { ART_BRUSH } from '../src/fx/art/brushScore';
import { revealInk, strokeDirection } from '../src/fx/art/inkStroke';
import { MartialIdentityFx } from '../src/fx/art/identityFx';

it('draws rain down, ridges up, fists forward and frost diagonally', () => {
  expect(strokeDirection('fall')).toBe(Math.PI / 2);
  expect(strokeDirection('erupt')).toBe(-Math.PI / 2);
  expect(strokeDirection('surge')).toBe(0);
  expect(strokeDirection('frost')).toBe(-Math.PI / 4);
});

it('unfolds the moon blade in a curved stroke and releases clipping at full reach', () => {
  const arcs: number[] = [];
  let clips = 0;
  const ctx = { beginPath() {}, moveTo() {}, arc(_x:number, _y:number, _r:number, a:number, b:number) {
    arcs.push(b - a);
  }, clip() { clips++; } } as unknown as CanvasRenderingContext2D;
  for (const t of [.25, .5, 1]) revealInk(ctx, ART_BRUSH.art_moon_sword!, 100, t);
  expect(clips).toBe(2);
  expect(arcs).toEqual([-Math.PI / 2, -Math.PI]);
});

it('places one delayed wash behind a mirrored three-stroke attack without extra impacts', () => {
  const fx = new MartialIdentityFx();
  let mirrors = 0, images = 0;
  const ctx = { globalAlpha: 1, save() {}, restore() {}, translate() {}, rotate() {}, beginPath() {},
    moveTo() {}, lineTo() {}, clip() {}, scale(x:number) { if (x === -1) mirrors++; },
    drawImage() { images++; } } as unknown as CanvasRenderingContext2D;
  fx.impact({artId:'art_river_fist', textures:{signature:{} as HTMLImageElement}, hero:{x:180,y:90},
    target:{x:70,y:90}, height:86, premium:false, damage:1, crit:false, killed:false, support:false, quiet:false});
  fx.step(.02);
  fx.draw(ctx, true);
  expect(images).toBe(0);
  fx.step(.08);
  fx.draw(ctx, true);
  expect([images, mirrors, fx.count]).toEqual([1, 1, 3]);
});
