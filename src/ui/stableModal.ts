/**
 * 原位打開原生彈窗（2026-11-29 玩家回報：人物詳情彈出時背後圖示向上彈一彈）。
 *
 * iOS Safari 嘅 showModal() 會自動聚焦彈窗入面第一個按鈕，並將佢捲入視窗，
 * 令背後頁面同捲動容器移位（第 90 項要求彈窗唔可以郁背後版面）。
 * 做法：打開前記低所有捲動位置；聚焦彈窗本身（唔捲動）；打開後即刻同下一幀各還原一次。
 * 唔改彈窗內容、鍵盤操作同關閉行為。
 */
export function showModalStable(dialog: HTMLDialogElement): void {
  const saved = captureScroll();
  if (!dialog.hasAttribute('tabindex')) dialog.tabIndex = -1;
  // 有 autofocus 嘅彈窗本身會攞焦點，唔會跳去第一個按鈕（亦唔會出紅色聚焦框）
  dialog.autofocus = true;
  dialog.showModal();
  dialog.focus({ preventScroll: true });
  restoreScroll(saved);
  if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(() => restoreScroll(saved));
}

type Saved = { x: number; y: number; boxes: [Element, number, number][] };

function captureScroll(): Saved {
  const boxes: [Element, number, number][] = [];
  for (const el of Array.from(document.body.querySelectorAll('*'))) {
    if (el.scrollTop || el.scrollLeft) boxes.push([el, el.scrollTop, el.scrollLeft]);
  }
  return { x: window.scrollX, y: window.scrollY, boxes };
}

function restoreScroll(s: Saved): void {
  if (window.scrollX !== s.x || window.scrollY !== s.y) window.scrollTo(s.x, s.y);
  for (const [el, top, left] of s.boxes) {
    if (el.scrollTop !== top) el.scrollTop = top;
    if (el.scrollLeft !== left) el.scrollLeft = left;
  }
}
