/** 全頁共用，連掛喺 body 嘅對話框都涵蓋。唔攔 touch / pointer，保留捲動同拉卡。 */
export function installGameSelectionGuard() {
  let composing: Element | null = null;
  const prevent = (event: Event) => event.preventDefault();

  function collapseSelection() {
    if (composing && composing === document.activeElement) return;
    const field = document.activeElement;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      // WebKit 可忽略輸入欄嘅 user-select。只收回選區，保留游標同鍵盤。
      const start = field.selectionStart;
      const end = field.selectionEnd;
      if (start !== null && end !== null && start !== end) {
        const caret = field.selectionDirection === 'backward' ? start : end;
        field.setSelectionRange(caret, caret);
      }
    }
    const selection = document.getSelection();
    if (selection && !selection.isCollapsed) selection.removeAllRanges();
  }

  // 組字期間轉頁卸載輸入欄，瀏覽器未必會送出 compositionend。
  document.addEventListener('focusin', () => { composing = null; }, true);
  document.addEventListener('compositionstart', () => { composing = document.activeElement; }, true);
  document.addEventListener('compositionend', () => {
    composing = null;
    collapseSelection();
  }, true);
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a' && !event.isComposing) {
      event.preventDefault();
    }
  }, true);
  document.addEventListener('selectstart', prevent, true);
  document.addEventListener('dragstart', prevent, true);
  document.addEventListener('contextmenu', prevent, true);
  document.addEventListener('select', collapseSelection, true);
  document.addEventListener('selectionchange', collapseSelection, true);
}
