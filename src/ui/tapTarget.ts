import type { KeyboardEvent } from 'react';

/**
 * 顯示緊資料嘅位置一撳就直入相關頁面（2026-12-20 玩家：例如人物頁「江湖排名」要直接去江湖榜）。
 * 唔改原本元素（保留排版同 CSS 選擇器），只加按鈕行為同鍵盤操作。
 */
export function tapTarget(onActivate: () => void, label: string) {
  return {
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': label,
    'data-tap-link': true,
    onClick: onActivate,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onActivate(); }
    },
  };
}
