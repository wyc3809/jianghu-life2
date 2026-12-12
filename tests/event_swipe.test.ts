import { expect, it } from 'vitest';
import { resolveSwipeRelease } from '../src/ui/eventSwipe';

it('test_event_swipe_取消或疲勞_越過門檻亦不落選', () => {
  for (const dx of [-105, 105]) {
    expect(resolveSwipeRelease('pointercancel', false, dx, 1)).toBeNull();
    expect(resolveSwipeRelease('pointerup', true, dx, 1)).toBeNull();
  }
});

it('test_event_swipe_正常放手_保留方向及短掃門檻', () => {
  expect(resolveSwipeRelease('pointerup', false, -90, 300)).toBe('left');
  expect(resolveSwipeRelease('pointerup', false, 55, 5)).toBe('right');
  expect(resolveSwipeRelease('pointerup', false, 55, 300)).toBeNull();
  expect(resolveSwipeRelease('pointerup', false, 40, 1)).toBeNull();
});
