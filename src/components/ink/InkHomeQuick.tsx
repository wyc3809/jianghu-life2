import { wildBagLikelyFull } from '../../cloud/online';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { GACHA_COST_PER_PULL } from '@data/redesign/testParams';
import { encounterRoute } from '@core/life/encounters';
import { entranceLock, entranceNew } from '@core/life/starterGuide';
import { useAncestryStore } from '../../store/ancestryStore';
import type { InkIconKey } from '../../ui/inkIcons';
import { InkIcon } from './InkIcon';

export type QuickTarget = 'gacha' | 'encounter' | 'live' | 'huashan' | 'skills';

type Props = {
  state: LifeGameState;
  onlineAvailable?: boolean;
  artUpgrade?: boolean;
  onOpen: (target: QuickTarget) => void;
};

type Entry = { lock?: string | null; id: QuickTarget; icon: InkIconKey; label: string; badge?: string | boolean; dim?: boolean };

/**
 * 主畫面功能入口（菱形器物牌章，紅點＝有嘢做）。
 * 只係捷徑：秘笈閣／論劍喺「江湖」分頁、武學喺「人物」分頁、同遊直接進多人江湖。
 */
export function InkHomeQuick({ state, artUpgrade, onOpen, onlineAvailable=true }: Props) {
  const meta = useAncestryStore((s) => s.meta);
  const jade = (meta.jade?.free ?? 0) + (meta.jade?.paidTest ?? 0);
  const e = meta.encounter;
  const route = e?.active ? encounterRoute(e.active.tpl, e.active.route) : undefined;
  const encDone = Boolean(e?.active && route && e.active.progress >= route.target);
  const entries: Entry[] = [
    { id: 'gacha', icon: 'book', label: '秘笈閣', badge: jade >= GACHA_COST_PER_PULL },
    {
      id: 'encounter',
      icon: 'pouch',
      label: '奇遇',
      badge: e?.offer ? '新' : encDone ? '領' : false,
      dim: !e?.offer && !e?.active,
    },
    { id: 'huashan', icon: 'swords', label: '論劍' },
    { id: 'skills', icon: 'scroll', label: '武學', badge: artUpgrade },
    { id: 'live', icon: 'fan', label: '同遊江湖', dim:!onlineAvailable, badge: onlineAvailable && wildBagLikelyFull() ? '滿' : false },
  ];
  for (const x of entries) {
    x.lock = entranceLock(state, x.id);
    if (x.lock) { x.dim = true; x.badge = false; }
    else if (!x.badge && entranceNew(state, x.id)) x.badge = '新';
  }
  return (
    <nav className="ink-quick" aria-label="功能入口">
      {entries.map((x) => (
        <button
          key={x.id}
          type="button"
          className={`ink-quick-btn${x.dim ? ' is-dim' : ''}`}
          disabled={x.id==='live'&&!onlineAvailable}
          onClick={() => onOpen(x.id)}
          aria-label={x.lock ? `${x.label}，${x.lock}` : x.label}
        >
          <InkIcon name={x.icon} size={66} label={x.label} className="ink-quick-icon" />
          {x.badge && <i className={`ink-quick-badge${typeof x.badge === 'string' ? ' has-text' : ''}`}>{typeof x.badge === 'string' ? x.badge : ''}</i>}
        </button>
      ))}
    </nav>
  );
}
