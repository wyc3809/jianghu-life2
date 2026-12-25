import { useState } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { SECT_DEFS, type PracticeActionId } from '@core/life/actions';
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
 * 擇門拜師（2026-12-25 改門派卡）：每派一張卡，門派徽、一句門風；心性要求唔顯示（玩家定：留懸念）。
 * 撳卡彈出詳情（唔喺頁內展開），喺詳情先拜師。
 */
export function InkSectPicker({ busy, onPractice }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const detail = SECT_DEFS.find((s) => s.id === open);
  return <>
    <div className="ink-sect-cards">
      {SECT_DEFS.map((s) => {
        // 2026-12-25 玩家定：卡面唔顯示心性要求同合唔合，撳入去先知
        return <button key={s.id} type="button" className="ink-sect-card" aria-label={s.name} onClick={() => setOpen(s.id)}>
          <img src={inkArtUrl(sectEmblemPath(s.id))} alt="" width="52" height="52" />
          <strong>{s.name}</strong>
          <small>{s.hint}</small>
        </button>;
      })}
    </div>
    {detail && <InkPersonSheet title={detail.name} onClose={() => setOpen(null)} className="ink-sect-sheet">
      <div className="ink-sect-detail">
        <img className="ink-sect-detail-emblem" src={inkArtUrl(sectEmblemPath(detail.id))} alt="" width="88" height="88" />
        <p className="ink-sect-detail-hint">{detail.hint}</p>
        {detail.trait && <p className="ink-sect-detail-trait">{detail.trait}</p>}
        {/* 唔預先寫明收唔收：撳拜入先知（被拒會出結果字句） */}
        <button type="button" className="ink-btn ink-btn--primary" disabled={busy} onClick={() => { onPractice('join_sect', { sectId: detail.id }); setOpen(null); }}>拜入{detail.name}</button>
      </div>
    </InkPersonSheet>}
  </>;
}
