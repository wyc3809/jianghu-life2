import { useState } from 'react';
import type { Drill } from '@data/redesign/practiceGames';
import { DrillMenu, PracticeGame } from './InkPracticeGames';
import { isPaidPractice, practiceUsedToday, practiceQuotaFor, practiceRemaining, practiceSilverCost } from '@core/life/practiceQuota';
import { usePracticeJuice } from './usePracticeJuice';
import { martialSlots, supportMartialSlots } from '@core/life/martialLoadout';
import { getSkillDef } from '@data/skills/catalog';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { PRACTICE_ACTIONS, SECT_INNER_ACTIONS, ART_DEFS, practiceBlockReason, sectDonateCost, type PracticeAction, type PracticeActionId } from '@core/life/actions';
import { artProficiency, ART_MASTERY_THRESHOLD, nextArtMilestone } from '@core/life/arts';
import type { InkAiAssetId } from '../../ui/inkAiCatalog';
import { inkArtUrl } from '../../ui/inkAssets';
import { motifBadgeIconUrl } from '../../ui/inkIcons';
import { InkBadge } from './InkBadge';
import { InkBrushBar } from './InkBrush';
import { InkSectPicker } from './InkSectPicker';
import { InkSectStatus } from './InkSectStatus';

export type PracticeView = 'main' | 'sect' | 'arts';

const PRACTICE_ICON: Partial<Record<PracticeActionId, InkAiAssetId>> = {
  train_martial: 'motif-sword',
  train_internal: 'motif-scroll',
  drink_wine: 'motif-wine-banner',
  seek_child: 'motif-lantern',
  designate_heir: 'motif-jade',
};

/** 有價錢嘅項目顯示實際費用（審計 B4） */
function actionHint(act: PracticeAction, state: LifeGameState): string {
  const c = state.character;
  const blocked=practiceBlockReason(state,act.id);
  if(blocked)return blocked;
  if (act.id === 'sect_donate') {
    return `費銀${sectDonateCost(c)}兩，門派貢獻＋20；每日一次`;
  }
  const focused = act.id === 'train_martial' ? martialSlots(c).find((id) => id !== null)
    : act.id === 'train_internal' ? supportMartialSlots(c).internal
    : act.id === 'train_qinggong' ? supportMartialSlots(c).qinggong : null;
  const skill = focused && getSkillDef(focused);
  return skill ? `主練「${skill.name}」` : act.hint;
}

/** 付費修煉嘅今次價錢（2026-12-26） */
function costOf(act: PracticeActionId, state: LifeGameState): number | null {
  const q = practiceQuotaFor(act);
  return q && isPaidPractice(q) ? practiceSilverCost(state, q) : null;
}

function RowIcon({ icon }: { icon?: InkAiAssetId }) {
  return <InkBadge src={motifBadgeIconUrl(icon)} size={42} />;
}

type Props = {
  state: LifeGameState;
  view: PracticeView;
  onView: (v: PracticeView) => void;
  busy: boolean;
  onPractice: (actionId: PracticeActionId, opts?: { sectId?: string; artId?: string; insight?: boolean }) => void;
};

type Juice = ReturnType<typeof usePracticeJuice>;

const trainingActions = PRACTICE_ACTIONS.filter(({ id }) => id.startsWith('train_') || id === 'temper_body');
const leisureActions = PRACTICE_ACTIONS.filter(action => !trainingActions.includes(action));

function PracticeRows({ actions, state, busy, onPractice, juice }: Pick<Props, 'state' | 'busy' | 'onPractice'> & { actions: PracticeAction[]; juice: Juice }) {
  return <div className="ink-practice-lines">
    {actions.map(act => {
      const hint = actionHint(act, state);
      const cost = costOf(act.id, state);
      return (
        <button key={act.id} data-power-up={!busy && practiceUsedToday(state, 'training') === 0 && practiceQuotaFor(act.id) === 'training' && !practiceBlockReason(state,act.id) || undefined} type="button" className="ink-practice-choice"
          aria-label={`${act.label}：${hint}${cost ? `，${cost}兩` : ''}`}
          data-ink-juice={cost ? '' : undefined}
          disabled={busy || Boolean(practiceBlockReason(state, act.id))}
          onPointerDown={cost ? juice.onPointerDown : undefined}
          onClick={(e) => (cost ? juice.tap(act.id, e.currentTarget) : onPractice(act.id))}>
          <RowIcon icon={PRACTICE_ICON[act.id]} />
          <span className="ink-practice-btn-text"><strong>{act.label}</strong><span>{hint}</span></span>
          {cost !== null && <span className="ink-practice-cost"><b>{cost.toLocaleString('zh-Hant')}</b>兩</span>}
        </button>
      );
    })}
  </div>;
}

/** 共用拜師同門務。江湖地圖同修煉用同一套條件、操作同職位資料。 */
export function InkSectMembership({ state, busy, onPractice, onAffiliationChange }: Pick<Props, 'state' | 'busy' | 'onPractice'> & {
  onAffiliationChange?: () => void;
}) {
  const sectId = state.character.sectId;
  const sect = sectId ? state.sects[sectId] : null;
  return !sect ? (
    <InkSectPicker state={state} busy={busy} onPractice={onPractice} onAffiliationChange={onAffiliationChange} />
  ) : (
    <>
      <InkSectStatus state={state} />
      <h4 className="ink-sect-sub">門務<small>今日餘 {practiceRemaining(state, 'sect')} 次</small></h4>
      <div className="ink-practice-grid">
        {SECT_INNER_ACTIONS.map((act) => (
          <button
            key={act.id}
            type="button"
            className="ink-practice-btn"
            disabled={busy || Boolean(practiceBlockReason(state,act.id))}
            onClick={() => {
              onPractice(act.id);
            }}
          >
            <strong>{act.label}</strong>
            <span>{actionHint(act, state)}</span>
          </button>
        ))}
        <button
          type="button"
          className="ink-practice-btn"
          disabled={busy}
          onClick={() => {
            onPractice('sect_leave');
            onAffiliationChange?.();
          }}
        >
          <strong>離開門派</strong>
          <span>割席而去，山門內外兩不相干</span>
        </button>
      </div>
    </>
  );
}

export function InkPracticePanel({ state, view, onView, busy, onPractice }: Props) {
  const c = state.character;
  const sect = c.sectId ? state.sects[c.sectId] : null;
  const juice = usePracticeJuice(onPractice);
  const [quick,setQuick]=useState(false);
  const [game,setGame]=useState<Drill|null>(null);
  const action=trainingActions.find(a=>a.id===game);

  return (
    <section key="practice" ref={juice.cardRef} className="ink-panel ink-practice ink-tab-pane">
      {juice.combo > 1 && <div className="ink-practice-combo" aria-live="polite" key={juice.combo}>×{juice.combo}<small>連練</small></div>}
      {view === 'main' && (
        <>
          <div className="ink-practice-title" style={{ backgroundImage: `url(${inkArtUrl('ai/banners/banner-courtyard.webp')})` }}>
            <h3>修煉</h3>
            <div className="ink-practice-quota">
              <p>銀兩 <strong>{c.money.toLocaleString('zh-Hant')}</strong> 兩</p>
            </div>
          </div>
          <section className="ink-practice-group ink-practice-group--training" aria-label="武學與體魄">
            <div className="drill-tabs">
              <button disabled={busy} aria-pressed={!quick} onClick={()=>setQuick(false)}>四季試煉</button>
              <button disabled={busy} aria-pressed={quick} onClick={()=>setQuick(true)}>快速連練</button>
            </div>
            {quick?<PracticeRows actions={trainingActions} state={state} busy={busy} onPractice={onPractice} juice={juice} />:<DrillMenu busy={busy} open={setGame}/>}
            {game&&action&&<PracticeGame id={game} label={action.label} cost={practiceSilverCost(state,'training')}
              hint={actionHint(action,state)} blocked={busy?'請稍候':practiceBlockReason(state,game)}
              exit={()=>setGame(null)} settle={el=>{juice.tap(game,el);setGame(null);}}/>}
          </section>
          <div className="ink-practice-links">
            <button type="button" className="ink-practice-choice" aria-label="門派" disabled={busy} onClick={() => onView('sect')}>
              <RowIcon icon="motif-mountain-gate" />
              <span className="ink-practice-btn-text"><strong>門派</strong><span>{sect ? sect.name : '擇門拜師'}</span></span>
            </button>
            <button type="button" className="ink-practice-choice" aria-label="修習雅藝" disabled={busy} onClick={() => onView('arts')}>
              <RowIcon icon="motif-scroll" />
              <span className="ink-practice-btn-text"><strong>修習雅藝</strong><span>琴棋書畫、佛道邪學 · 熟練可悟武功</span></span>
            </button>
          </div>
          <section className="ink-practice-group" aria-label="閒暇">
            <h4>閒暇</h4>
            <PracticeRows actions={leisureActions} state={state} busy={busy} onPractice={onPractice} juice={juice} />
          </section>
        </>
      )}

      {view === 'sect' && (
        <>
          {/* 2026-12-25：同其他子頁一致，菱形返回掣＋置中大標題 */}
          <header className="ink-subpage-head">
            <button type="button" className="ink-jianghu-back" onClick={() => onView('main')}>返回修煉</button>
            <h3>{sect ? sect.name : '擇門拜師'}</h3>
          </header>
          <InkSectMembership state={state} busy={busy} onPractice={onPractice} onAffiliationChange={() => onView('main')} />
        </>
      )}

      {view === 'arts' && (
        <>
          {/* 2026-12-25：同其他子頁一致，菱形返回掣＋置中大標題 */}
          <header className="ink-subpage-head">
            <button type="button" className="ink-jianghu-back" onClick={() => onView('main')}>返回修煉</button>
            <h3>修習雅藝</h3>
          </header>
          <p className="ink-note">每次 {practiceSilverCost(state, 'arts').toLocaleString('zh-Hant')} 兩 · 銀兩 {c.money.toLocaleString('zh-Hant')} 兩</p>
          <div className="ink-practice-grid">
            {ART_DEFS.map((a) => (
              <button
                key={a.id}
                type="button"
                className="ink-practice-btn ink-art-study"
                data-ink-juice=""
                disabled={busy || Boolean(practiceBlockReason(state, 'study_art', { artId: a.id }))}
                onPointerDown={juice.onPointerDown}
                onClick={(e) => juice.tap('study_art', e.currentTarget, { artId: a.id })}
              >
                <span className="ink-art-study-copy"><strong>{a.name}</strong><span>{a.hint}</span></span>
                {/* 2026-12-25：熟練度改筆刷進度條，滿咗寫已悟 */}
                <span className="ink-art-study-proficiency">
                  {/* 2026-12-26：唔寫上限；進度條只計到下一個里程碑 */}
                  {(() => { const n = artProficiency(state, a.id), next = nextArtMilestone(n);
                    return <>
                      <InkBrushBar pct={next ? ((n - next.from) / (next.at - next.from)) * 100 : 100} tone={n >= ART_MASTERY_THRESHOLD ? 'cinnabar' : 'ink'} />
                      <small>熟練 {n.toLocaleString('zh-Hant')}{n >= ART_MASTERY_THRESHOLD ? ' · 已悟' : ''}</small>
                    </>; })()}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

    </section>
  );
}
