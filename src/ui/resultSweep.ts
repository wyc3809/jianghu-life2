/** 數值行共用同一個時計。保留原來正負號、千分位同小數位，非數值字句唔改。 */
export function resultCounter(value: string) {
  const match = /^([+＋−－-])((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)(%|％)?$/.exec(value);
  if (!match) return null;
  const [, sign, amount, unit = ''] = match;
  const digits = amount!.split('.')[1]?.length ?? 0;
  const target = Number(amount!.replace(/[,.]/g, ''));
  if (!Number.isSafeInteger(target) || digits > 12 || target === 0) return null;
  return (progress: number) => {
    if (progress >= 1) return value;
    const raw = String(Math.floor(target * Math.max(0, progress))).padStart(digits + 1, '0');
    const whole = digits ? raw.slice(0, -digits) : raw;
    const formatted = amount!.includes(',') ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : whole;
    return sign + formatted + (digits ? '.' + raw.slice(-digits) : '') + unit;
  };
}

export function sweepResults(list: HTMLUListElement) {
  const counters = Array.from(list.querySelectorAll<HTMLElement>('[data-roll]')).map(node => ({
    node, format: resultCounter(node.dataset.roll!),
  }));
  const start = performance.now();
  let frame = 0;
  function draw(timestamp?: number) {
    const now = timestamp === undefined ? start : performance.now();
    const t = Math.min(1, Math.max(0, (now - start) / 288));
    const progress = t * (2 - t);
    list.style.setProperty('--result-edge', (114 * progress) + '%');
    for (const { node, format } of counters) {
      if (format) node.textContent = format(progress);
    }
    if (t < 1) frame = requestAnimationFrame(draw);
    else finish();
  }
  function finish() {
    cancelAnimationFrame(frame);
    list.style.removeProperty('--result-edge');
    list.removeAttribute('data-sweeping');
  }
  list.setAttribute('data-sweeping', '');
  draw();
  return finish;
}
