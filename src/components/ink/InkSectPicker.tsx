import { useState } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { SECT_DEFS, practiceBlockReason, type PracticeActionId } from '@core/life/actions';
import { natureGateChecks } from '@core/life/nature';
import { sectEmblemPath } from '@data/redesign/sectEmblems';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkPersonSheet } from './InkPersonSheet';

type Props = {
  state: LifeGameState;
  busy: boolean;
  onPractice: (id: PracticeActionId, opts?: { sectId?: string }) => void;
  onAffiliationChange?: () => void;
};

/**
 * 擇門拜師（2026-12-25 改門派卡）：每派一張卡，門派徽、一句門風、心性要求 ✓✗ 小牌；
 * 唔合嘅淡化蓋「未合」印。撳卡彈出詳情（唔喺頁內展開），喺詳情先拜師。
 */
export function InkSectPicker({ state, busy, onPractice, onAffiliationChange }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const detail = SECT_DEFS.find((s) => s.id === open);
  const reason = detail ? practiceBlockReason(state, 'join_sect', { sectId: detail.id }) : null;
  return <>
    <div className="ink-sect-cards">
      {SECT_DEFS.map((s) => {
        const blocked = Boolean(practiceBlockReason(state, 'join_sect', { sectId: s.id }));
        const checks = natureGateChecks(state.character, s.natureGate);
        return <button key={s.id} type="button" className="ink-sect-card" data-off={blocked || undefined} aria-label={`${s.name}${blocked ? '（未合）' : ''}`} onClick={() => setOpen(s.id)}>
          {blocked && <span className="ink-sect-card-stamp" aria-hidden>未合</span>}
          <img src={inkArtUrl(sectEmblemPath(s.id))} alt="" width="52" height="52" />
          <strong>{s.name}</strong>
          <small>{s.hint}</small>
          {checks.length > 0 && <span className="ink-sect-card-chips">{checks.map((c) => <i key={c.key + c.need} data-ok={c.ok || undefined}>{c.label} {c.need} {c.ok ? '✓' : '✗'}</i>)}</span>}
        </button>;
      })}
    </div>
    {detail && <InkPersonSheet title={detail.name} onClose={() => setOpen(null)} className="ink-sect-sheet">
      <div className="ink-sect-detail">
        <img className="ink-sect-detail-emblem" src={inkArtUrl(sectEmblemPath(detail.id))} alt="" width="88" height="88" />
        <p className="ink-sect-detail-hint">{detail.hint}</p>
        {detail.trait && <p className="ink-sect-detail-trait">{detail.trait}</p>}
        <span className="ink-sect-card-chips">{natureGateChecks(state.character, detail.natureGate).map((c) => <i key={c.key + c.need} data-ok={c.ok || undefined}>{c.label} {c.need} {c.ok ? '✓' : '✗'}</i>)}</span>
        {reason && <p className="ink-sect-detail-reason">{reason}</p>}
        <button type="button" className="ink-btn ink-btn--primary" disabled={busy || Boolean(reason)} onClick={() => { onPractice('join_sect', { sectId: detail.id }); setOpen(null); onAffiliationChange?.(); }}>拜入{detail.name}</button>
      </div>
    </InkPersonSheet>}
  </>;
}
