import { afterEach, describe, expect, it, vi } from 'vitest';
import { showModalStable } from '../src/ui/stableModal';

/** 模擬 iOS：showModal 會捲動背後頁面同捲動容器 */
function setup() {
  const box = { scrollTop: 120, scrollLeft: 0 };
  const win = { scrollX: 0, scrollY: 40, scrollTo: vi.fn((x: number, y: number) => { win.scrollX = x; win.scrollY = y; }) };
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', { body: { querySelectorAll: () => [box] } });
  vi.stubGlobal('requestAnimationFrame', (cb: () => void) => { cb(); return 1; });
  const dialog = {
    tabIndex: 0, autofocus: false,
    hasAttribute: () => false,
    showModal: vi.fn(() => { box.scrollTop = 260; win.scrollY = 95; }),
    focus: vi.fn(),
  };
  return { box, win, dialog };
}

describe('原位打開彈窗（2026-11-29）', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('test_stable_modal_restores_page_and_container_scroll', () => {
    // Arrange
    const { box, win, dialog } = setup();
    // Act
    showModalStable(dialog as unknown as HTMLDialogElement);
    // Assert：背後頁面同捲動容器回到原位
    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(box.scrollTop).toBe(120);
    expect(win.scrollY).toBe(40);
  });

  it('test_stable_modal_focuses_dialog_without_scrolling', () => {
    // Arrange
    const { dialog } = setup();
    // Act
    showModalStable(dialog as unknown as HTMLDialogElement);
    // Assert：焦點落彈窗本身，唔跳去第一個按鈕
    expect(dialog.autofocus).toBe(true);
    expect(dialog.tabIndex).toBe(-1);
    expect(dialog.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
});
