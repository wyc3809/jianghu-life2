/**
 * 處置敵人（2026-12-20 統一戰鬥畫面）：用同結算頁一樣嘅卷軸彈窗，代替舊式交手面板。
 * 只顯示選項，處置由核心 resolveCombatDisposition 決定。
 */
import type { LifeGameState, PendingCombat } from '@interfaces/lifeEngine';
import type { CombatFoeDisposition } from '@core/life/combat';
import { dominantNature } from '@core/life/nature';
import { createPortal } from 'react-dom';
import { useBgmScene } from '../../audio/bgm';
import { InkModal } from './InkModal';
import './battle-bookends.css';

export function InkFoeDisposition({ state, combat, onResolve }: {
  state: LifeGameState; combat: PendingCombat; onResolve: (d: CombatFoeDisposition) => void;
}) {
  useBgmScene('combat');
  const dominant = dominantNature(state.character);
  const options: [CombatFoeDisposition, string, string, string][] = [
    ['kill', '殺', '殺死', `得修為，「惡」上升${dominant === 'xia' ? ' · 有違俠心' : ''}`],
    ['release', '放', '放走', `饒他一命${dominant === 'e' ? ' · 心性有變' : ''}`],
    ['stun', '暈', '擊暈', '點穴留命，戰利品或減少'],
    ...(combat.foeSurrendered ? [['cripple', '廢', '廢武功', '留其性命，斷其武脈'] as [CombatFoeDisposition, string, string, string]] : []),
  ];
  return createPortal(
    <InkModal className="ink-modal ink-battle-result ink-foe-fate" aria-label={`處置 ${combat.foe.name}`}>
      <div className="ink-modal-card ink-bres-card">
        <p className="ink-bres-seal" aria-hidden="true">勝</p>
        <h3 className="ink-bres-heading">處置{combat.foe.name}</h3>
        <p className="ink-foe-fate-note">
          {combat.foeSurrendered ? '對方求饒，如何處置？' : '勝負已分，如何處置？'}
        </p>
        <ul className="ink-bres-scroll ink-foe-fate-list">
          {options.map(([id, mark, label, hint], i) => (
            <li key={id} style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
              <button type="button" className="ink-foe-fate-btn" onClick={() => onResolve(id)}>
                <span className="ink-foe-fate-mark" aria-hidden="true">{mark}</span>
                <span className="ink-foe-fate-text"><b>{label}</b><small>{hint}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </InkModal>,
    document.body,
  );
}
