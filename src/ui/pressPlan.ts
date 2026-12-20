export type PressKind = 'stationary' | 'disabled' | 'firm' | 'normal' | 'small';

export function pressPlan(info: {
  stationary?: boolean; disabled?: boolean; primary?: boolean; small?: boolean;
  label?: string; reduced?: boolean;
}) {
  const kind: PressKind = info.stationary ? 'stationary' : info.disabled ? 'disabled'
    : info.primary || /^(確認|抽取|出手|應戰|單抽|十連抽)/u.test(info.label?.trim() ?? '') ? 'firm'
    : info.small ? 'small' : 'normal';
  const moving = !info.reduced && kind !== 'stationary';
  return {
    kind,
    scale: moving && kind === 'firm' ? .9 : moving && kind === 'normal' ? .92 : 1,
    dot: moving && kind !== 'disabled',
    shake: moving && kind === 'disabled',
    tone: kind === 'firm' ? 'firm' as const : 'light' as const,
  };
}
