import { useState, type ReactNode } from 'react';
import { InkPersonSheet } from './InkPersonSheet';

/**
 * 代替頁內 <details> 展開（違反「打開唔可以推郁其他嘢」規則，見 .claude/rules/no-layout-shift.md）：
 * 撳一下開底部冊頁彈窗，背後版面完全唔郁。
 */
export function InkPopupDetails({ label, title, className = '', children }: {
  /** 按鈕上顯示嘅字 */
  label: ReactNode;
  /** 彈窗標題 */
  title: string;
  className?: string;
  /** 內容；畀函數就可以喺入面叫 close() 收起 */
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return <>
    <button type="button" className={`ink-popup-details ${className}`} aria-haspopup="dialog" onClick={() => setOpen(true)}>{label} ›</button>
    {open && <InkPersonSheet title={title} onClose={close}>
      <div className="ink-popup-details-body">{typeof children === 'function' ? children(close) : children}</div>
    </InkPersonSheet>}
  </>;
}
