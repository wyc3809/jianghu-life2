/**
 * 徹底禁止網頁縮放（2026-12-20 玩家要求：唔可以似網頁咁收縮／放大）。
 * - iOS Safari 唔理 user-scalable=no，所以要攔 gesturestart／gesturechange（兩指捏）
 * - 多指 touchmove 一律唔畀縮放
 * - 雙擊放大由 CSS touch-action: manipulation 處理
 * - 輸入框字細過 16px 會令 iOS 自動放大，由 CSS 統一 16px 處理（styles.css）
 */
export function installNoZoom(): () => void {
  if (typeof document === 'undefined') return () => {};
  const stop = (e: Event) => e.preventDefault();
  const multi = (e: TouchEvent) => { if (e.touches.length > 1) e.preventDefault(); };
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('gesturechange', stop, { passive: false });
  document.addEventListener('gestureend', stop, { passive: false });
  document.addEventListener('touchmove', multi, { passive: false });
  return () => {
    document.removeEventListener('gesturestart', stop);
    document.removeEventListener('gesturechange', stop);
    document.removeEventListener('gestureend', stop);
    document.removeEventListener('touchmove', multi);
  };
}
