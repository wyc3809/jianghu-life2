import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { gateNeeds, gateTip } from '@core/life/sparGateAdvice';
import { useLifeStore } from '../../store/lifeStore';
import { playInkDefeat, playInkVictory } from '../../audio/inkAudio';
import { resultLines } from '../../ui/resultLines';
import { InkBattleResult } from './InkBattleBookends';
import { goStronger } from './InkBattleFlow';

const pct = (v: number) => Math.max(1, Math.round(v * 100));

export interface GateLoss { stage: number; name: string; hpLeft: number; best: number | null }
export interface GateWin { stage: number; name: string; silver: number; xp: number; jade: number; iron: number; table: string | null }

/** 關主敗退結果：首領餘下氣血、同上次比較、建議水平同下一步（統一結果卡）。 */
export function InkGateLoss({ loss, onClose }: { loss: GateLoss; onClose: () => void }) {
  const state = useLifeStore((s) => s.state);
  useEffect(() => playInkDefeat(), []);
  if (!state) return null;
  const needs = gateNeeds(state, loss.stage), left = pct(loss.hpLeft);
  const compare = loss.best === null ? '' : left < pct(loss.best) ? `比上次多削了${pct(loss.best) - left}%。` : `最好一次打到剩${pct(loss.best)}%。`;
  return createPortal(<InkBattleResult won={false} heading={`第 ${loss.stage} 關 · ${loss.name}`}
    story={`${loss.name}還剩${left}%氣血。${compare}`}
    lines={needs.map((n) => ({ label: n.label, value: n.ok ? '已足' : `需 ${n.need}`, tone: n.ok ? 'gain' as const : 'loss' as const }))}
    tip={gateTip(needs)} onTip={(kind) => { onClose(); goStronger(kind); }} onClose={onClose} />, document.body);
}

/** 關主擊破：列出真正派咗嘅獎勵（統一結果卡）。 */
export function InkGateWin({ win, onClose }: { win: GateWin; onClose: () => void }) {
  useEffect(() => playInkVictory(), []);
  const lines = resultLines([
    `銀兩 +${win.silver}`, `修為 +${Math.round(win.xp)}`,
    ...(win.jade ? [`玉石 +${win.jade}`] : []), ...(win.iron ? [`淬鐵 +${win.iron}`] : []),
    ...(win.table ? [`鍛造台：${win.table.replace(/^獲得|鍛造台。$/g, '')}`] : []),
  ]);
  return createPortal(<InkBattleResult won heading={`第 ${win.stage} 關 · ${win.name}`}
    story={`${win.name}敗在你手下，讓開了去路。`} lines={lines} sweep onClose={onClose} />, document.body);
}
