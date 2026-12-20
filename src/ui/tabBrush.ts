import { inkTabSlide } from './inkMotion';

const ROW = '[role="tablist"],.guild-tabs,.live-tabs,.ink-school-tabs';
const SELECTED = '[aria-selected="true"],[aria-pressed="true"]';

/** 每列只保留一筆，跟隨分頁內容捲動。只觀察結構同選中狀態，動畫本身不會觸發量度。 */
export function installTabBrush() {
  if (typeof MutationObserver === 'undefined' || typeof ResizeObserver === 'undefined') return () => {};
  const rows = new Map<HTMLElement, () => void>();
  function mount(row: HTMLElement) {
    if (rows.has(row)) return;
    const line = document.createElement('span');
    line.className = 'ink-tab-brush';
    line.setAttribute('aria-hidden','true');
    if (getComputedStyle(row).position === 'static') row.classList.add('ink-tab-anchor');
    row.appendChild(line);
    let tween: ReturnType<typeof inkTabSlide> = null;
    let active: HTMLElement | null = null;
    function update() {
      const next = row.querySelector<HTMLElement>(SELECTED);
      if (!next || !next.offsetWidth) { line.hidden=true; return; }
      const width = Math.round(next.offsetWidth*.84);
      const x = next.offsetLeft + (next.offsetWidth-width)/2;
      const y = next.offsetTop + next.offsetHeight - 5;
      const snap = !active || active===next || line.hidden;
      if (active!==next) {
        if (active) resize.unobserve(active);
        resize.observe(next);
      }
      line.hidden=false;
      tween?.cancel();
      tween=inkTabSlide(line,x,y,width,snap);
      active=next;
    }
    const resize = new ResizeObserver(() => { if (!tween || tween.completed) update(); });
    const changed = new MutationObserver(update);
    changed.observe(row,{subtree:true,attributes:true,attributeFilter:['aria-selected','aria-pressed']});
    rows.set(row,()=>{resize.disconnect();changed.disconnect();tween?.cancel();line.remove();row.classList.remove('ink-tab-anchor');});
    resize.observe(row);
    update();
  }
  const scan = (node: Element | Document) => {
    if (node instanceof HTMLElement && node.matches(ROW)) mount(node);
    node.querySelectorAll<HTMLElement>(ROW).forEach(mount);
  };
  const observer = new MutationObserver(records => {
    for (const [row,dispose] of rows) if (!row.isConnected) { dispose(); rows.delete(row); }
    for (const record of records) for (const node of record.addedNodes) {
      if (node instanceof HTMLElement && (node.childElementCount || node.matches(ROW))) scan(node);
    }
  });
  scan(document);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  return () => { observer.disconnect(); rows.forEach(dispose=>dispose()); rows.clear(); };
}
