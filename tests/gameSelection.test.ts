import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { installGameSelectionGuard } from '../src/ui/gameSelection';

class Field {
  selectionStart = 1;
  selectionEnd = 3;
  selectionDirection = 'forward';
  setSelectionRange = vi.fn();
}

const field = new Field();
const clear = vi.fn();
beforeEach(() => {
  const doc = Object.assign(new EventTarget(), {
    activeElement: field,
    getSelection: () => ({ isCollapsed: false, removeAllRanges: clear }),
  });
  vi.stubGlobal('document', doc);
  vi.stubGlobal('HTMLInputElement', Field);
  installGameSelectionGuard();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it('阻止選取、原生拖拉同長按選單，保留觸控、點擊同捲動', () => {
  const allowed = (name: string) => document.dispatchEvent(new Event(name, { cancelable: true }));
  for (const type of ['selectstart', 'contextmenu', 'dragstart']) expect(allowed(type)).toBe(false);
  for (const type of ['touchstart', 'pointermove', 'click', 'wheel', 'input']) expect(allowed(type)).toBe(true);
});

it('截住兩種全選快捷鍵，保留一般打字', () => {
  const key = (ctrlKey: boolean, metaKey: boolean) => document.dispatchEvent(
    Object.assign(new Event('keydown', { cancelable: true }), { key: 'a', ctrlKey, metaKey }),
  );
  expect(key(true, false)).toBe(false);
  expect(key(false, true)).toBe(false);
  expect(key(false, false)).toBe(true);
});

it('中文組字完成先收回選區，保留游標', () => {
  document.dispatchEvent(new Event('compositionstart'));
  document.dispatchEvent(new Event('selectionchange'));
  expect(field.setSelectionRange).not.toHaveBeenCalled();
  document.dispatchEvent(new Event('compositionend'));
  expect(field.setSelectionRange).toHaveBeenCalledWith(3, 3);
  expect(clear).toHaveBeenCalledOnce();
});

it('組字時切換畫面亦唔會令下一頁恢復選取', () => {
  document.dispatchEvent(new Event('compositionstart'));
  document.dispatchEvent(new Event('focusin'));
  document.dispatchEvent(new Event('selectionchange'));
  expect(clear).toHaveBeenCalledOnce();
});
