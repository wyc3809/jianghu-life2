import { createPortal } from 'react-dom';
import { gateNeeds, gateTip } from '@core/life/sparGateAdvice';
import { useLifeStore } from '../../store/lifeStore';
import { InkBattleResult } from './InkBattleBookends';
import { goStronger } from './InkBattleFlow';

/** 關主敗退結果：首領餘下氣血、建議水平同下一步（統一結果卡）。 */
export function InkGateLoss({ loss, onClose }: { loss: { stage: number; name: string; hpLeft: number }; onClose: () => void }) {
  const state = useLifeStore((s) => s.state);
  if (!state) return null;
  const needs = gateNeeds(state, loss.stage);
  return createPortal(<InkBattleResult won={false} heading={`第 ${loss.stage} 關 · ${loss.name}`}
    story={`${loss.name}還剩${Math.max(1, Math.round(loss.hpLeft * 100))}%氣血。過此關的人，大多已有以下修為。`}
    lines={needs.map((n) => ({ label: n.label, value: n.ok ? '已足' : `需 ${n.need}`, tone: n.ok ? 'gain' as const : 'loss' as const }))}
    tip={gateTip(needs)} onTip={(kind) => { onClose(); goStronger(kind); }} onClose={onClose} />, document.body);
}
