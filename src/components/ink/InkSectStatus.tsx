import { useState } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { sectProgressView } from '@core/life/sectStanding';
import { sectEmblemPath } from '@data/redesign/sectEmblems';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkBrushBar } from './InkBrush';
import { InkPersonSheet } from './InkPersonSheet';

const ART_STATE_LABEL = { learned: '已學', secret: '秘傳', askable: '可請長老傳授', locked: '' } as const;

/**
 * 已入門派嘅狀態區（2026-12-25 改版，取代一行行文字）：
 * 門派徽＋地位印＋八級菱形、貢獻筆刷進度同下一級境界要求、本派武學傳承階梯；規則收入「傳承規則」彈窗。
 */
export function InkSectStatus({ state }: { state: LifeGameState }) {
  const v = sectProgressView(state);
  const [rules, setRules] = useState(false);
  const sectId = state.character.sectId;
  if (!v || !sectId) return null;
  return <>
    <section className="ink-sect-hero" aria-label="門中地位">
      <img src={inkArtUrl(sectEmblemPath(sectId))} alt="" width="64" height="64" />
      <div className="ink-sect-hero-main">
        <span className="ink-sect-rank-seal">{v.standingName}</span>
        <span className="ink-sect-rank-pips" aria-label={`第 ${v.standing + 1}／${v.maxStanding + 1} 級`}>
          {Array.from({ length: v.maxStanding + 1 }, (_, i) => <i key={i} data-on={i <= v.standing || undefined} />)}
        </span>
        <small>同門加成 · 本派武學威力＋{v.bonusPct}%</small>
      </div>
    </section>
    <p className="ink-sect-trait">{v.trait}</p>
    <section className="ink-sect-contrib" aria-label="晉升">
      {v.nextName ? <>
        <div className="ink-sect-contrib-row"><span>門派貢獻</span><b>{v.contrib}／{v.needContrib}</b></div>
        <InkBrushBar pct={(Math.min(v.contrib, v.needContrib) / Math.max(1, v.needContrib)) * 100} tone={v.ready ? 'cinnabar' : 'jade'} />
        <div className="ink-sect-contrib-row"><span>升{v.nextName}</span><i data-ok={v.tierOk || undefined}>第 {v.needTier} 境 {v.tierOk ? '✓' : '✗'}</i></div>
        {v.ready && <p className="ink-sect-ready">可挑戰晉升考核</p>}
      </> : <p className="ink-sect-ready">你已是掌門</p>}
    </section>
    <h4 className="ink-sect-sub">本派武學<button type="button" className="ink-sect-rules-open" onClick={() => setRules(true)}>傳承規則 ›</button></h4>
    <ol className="ink-sect-arts">
      {v.arts.map((a) => <li key={a.name} data-state={a.state}>
        <small>{a.rankName}</small>
        <strong>{a.name}</strong>
        <em>{a.state === 'locked' ? `升至${a.rankName}傳授` : ART_STATE_LABEL[a.state]}</em>
      </li>)}
    </ol>
    {rules && <InkPersonSheet title="傳承規則" onClose={() => setRules(false)} className="ink-sect-rules-sheet">
      <ul className="ink-sect-rules">
        <li>門務、比武、捐獻累積門派貢獻。</li>
        <li>貢獻同境界夠，可挑戰晉升考核，得勝即晉升。</li>
        <li>每次晉升送本派外功卷，升到掌門七卷齊全。</li>
        <li>長老、掌門各得一門秘傳，威力大增。</li>
        <li>其餘卷可在秘笈閣抽取，或用書頁兌換。</li>
      </ul>
    </InkPersonSheet>}
  </>;
}
