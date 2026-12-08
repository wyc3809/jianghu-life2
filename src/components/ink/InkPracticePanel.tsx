import { PRACTICE_DAILY_LIMITS, PRACTICE_RESET_LABEL, practiceRemaining } from '@core/life/practiceQuota';
import { martialSlots, supportMartialSlots } from '@core/life/martialLoadout';
import { getSkillDef } from '@data/skills/catalog';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { PRACTICE_ACTIONS, SECT_INNER_ACTIONS, SECT_DEFS, ART_DEFS, practiceBlockReason, sectDonateCost, type PracticeAction, type PracticeActionId } from '@core/life/actions';
import { natureGateHint } from '@core/life/nature';
import { describeSectProgress } from '@core/life/sectStanding';
import { artProficiency, ART_MASTERY_THRESHOLD } from '@core/life/arts';
import type { InkAiAssetId } from '../../ui/inkAiCatalog';
import { inkArtUrl } from '../../ui/inkAssets';
import { motifBadgeIconUrl } from '../../ui/inkIcons';
import { InkBadge } from './InkBadge';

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
    return `費銀${sectDonateCost(c)}兩，必得晉升；每日一次`;
  }
  const focused = act.id === 'train_martial' ? martialSlots(c).find((id) => id !== null)
    : act.id === 'train_internal' ? supportMartialSlots(c).internal
    : act.id === 'train_qinggong' ? supportMartialSlots(c).qinggong : null;
  const skill = focused && getSkillDef(focused);
  return skill ? `主練「${skill.name}」` : act.hint;
}

function RowIcon({ icon }: { icon?: InkAiAssetId }) {
  return <InkBadge src={motifBadgeIconUrl(icon)} size={42} />;
}

type Props = {
  state: LifeGameState;
  view: PracticeView;
  onView: (v: PracticeView) => void;
  busy: boolean;
  onPractice: (actionId: PracticeActionId, opts?: { sectId?: string; artId?: string }) => void;
};

const trainingActions = PRACTICE_ACTIONS.filter(({ id }) => id.startsWith('train_') || id === 'temper_body');
const leisureActions = PRACTICE_ACTIONS.filter(action => !trainingActions.includes(action));

function PracticeRows({ actions, state, busy, onPractice }: Pick<Props, 'state' | 'busy' | 'onPractice'> & { actions: PracticeAction[] }) {
  return <div className="ink-practice-lines">
    {actions.map(act => {
      const hint = actionHint(act, state);
      return (
        <button key={act.id} type="button" className="ink-practice-choice"
          aria-label={`${act.label}：${hint}`}
          disabled={busy || Boolean(practiceBlockReason(state, act.id))}
          onClick={() => onPractice(act.id)}>
          <RowIcon icon={PRACTICE_ICON[act.id]} />
          <span className="ink-practice-btn-text"><strong>{act.label}</strong><span>{hint}</span></span>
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
    <>
      <p className="ink-note">各門派有不同的入門條件，符合條件後可拜師。</p>
      <div className="ink-practice-grid">
        {SECT_DEFS.map(s => {
          const reason = practiceBlockReason(state, 'join_sect', { sectId: s.id });
          const gate = natureGateHint(s.natureGate);
          return <button
            key={s.id}
            type="button"
            className="ink-practice-btn"
            disabled={busy || Boolean(reason)}
            onClick={() => {
              onPractice('join_sect', { sectId: s.id });
              onAffiliationChange?.();
            }}
          >
            <strong>{s.name}</strong>
            <span>{reason ?? [s.hint, gate].filter(Boolean).join(' · ')}</span>
          </button>;
        })}
      </div>
    </>
  ) : (
    <>
      <p className="ink-note">今日門務餘 {practiceRemaining(state, 'sect')}／{PRACTICE_DAILY_LIMITS.sect} 次 · {PRACTICE_RESET_LABEL}重置</p>
      <p className="ink-note">完成門派差事、比武或靜修可提升門派地位，逐步解鎖四套門派武學。</p>
      <ul className="ink-skill-list ink-sect-progress">
        {describeSectProgress(state).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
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
  const practiceLeft = practiceRemaining(state, 'training');

  return (
    <section key="practice" className="ink-panel ink-practice ink-tab-pane">
      {view === 'main' && (
        <>
          <div className="ink-practice-title" style={{ backgroundImage: `url(${inkArtUrl('ai/banners/banner-courtyard.webp')})` }}>
            <h3>修煉</h3>
            <div className="ink-practice-quota">
              <p>今日習武餘 <strong>{practiceLeft}／{PRACTICE_DAILY_LIMITS.training}</strong> 次</p>
              <small>{PRACTICE_RESET_LABEL}重置</small>
              <div className="ink-practice-marks" aria-hidden="true">
                {[0, 1, 2].map(index => <i key={index} className={index < practiceLeft ? 'is-full' : undefined} />)}
              </div>
            </div>
          </div>
          <section className="ink-practice-group ink-practice-group--training" aria-label="武學與體魄">
            <h4>武學與體魄</h4>
            <PracticeRows actions={trainingActions} state={state} busy={busy} onPractice={onPractice} />
          </section>
          <div className="ink-practice-links">
            <button type="button" className="ink-practice-choice" aria-label="門派" disabled={busy} onClick={() => onView('sect')}>
              <RowIcon icon="motif-mountain-gate" />
              <span className="ink-practice-btn-text"><strong>門派</strong><span>{sect ? sect.name : '擇門拜師'}</span></span>
            </button>
            <button type="button" className="ink-practice-choice" aria-label="修習雅藝" disabled={busy} onClick={() => onView('arts')}>
              <RowIcon icon="motif-scroll" />
              <span className="ink-practice-btn-text"><strong>修習雅藝</strong><span>琴棋書畫、佛道邪學</span></span>
            </button>
          </div>
          <section className="ink-practice-group" aria-label="閒暇">
            <h4>閒暇 <small>今日餘 {practiceRemaining(state, 'leisure')}／{PRACTICE_DAILY_LIMITS.leisure}</small></h4>
            <PracticeRows actions={leisureActions} state={state} busy={busy} onPractice={onPractice} />
          </section>
        </>
      )}

      {view === 'sect' && (
        <>
          <div className="ink-sect-head">
            <h3>{sect ? sect.name : '擇門拜師'}</h3>
            <button type="button" className="ink-btn ink-btn--quiet" onClick={() => onView('main')}>
              返回
            </button>
          </div>
          <InkSectMembership state={state} busy={busy} onPractice={onPractice} onAffiliationChange={() => onView('main')} />
        </>
      )}

      {view === 'arts' && (
        <>
          <div className="ink-sect-head">
            <h3>修習雅藝</h3>
            <button type="button" className="ink-btn ink-btn--quiet" onClick={() => onView('main')}>
              返回
            </button>
          </div>
          <p className="ink-note">今日雅藝餘 {practiceRemaining(state, 'arts')}／{PRACTICE_DAILY_LIMITS.arts} 次 · {PRACTICE_RESET_LABEL}重置</p>
          <p className="ink-note">
            琴棋書畫、佛道邪學可提供不同加成；熟練度達 {ART_MASTERY_THRESHOLD} 可悟對應武功。
          </p>
          <div className="ink-practice-grid">
            {ART_DEFS.map((a) => (
              <button
                key={a.id}
                type="button"
                className="ink-practice-btn ink-art-study"
                disabled={busy || Boolean(practiceBlockReason(state, 'study_art', { artId: a.id }))}
                onClick={() => {
                  onPractice('study_art', { artId: a.id });
                }}
              >
                <span className="ink-art-study-copy"><strong>{a.name}</strong><span>{a.hint}</span></span>
                <span className="ink-art-study-proficiency"><small>熟練度</small><b className="ink-stat-number">{artProficiency(state, a.id)}</b></span>
              </button>
            ))}
          </div>
        </>
      )}

    </section>
  );
}
