import { PRACTICE_DAILY_LIMITS, practiceRemaining } from '@core/life/practiceQuota';
import { martialSlots, supportMartialSlots } from '@core/life/martialLoadout';
import { getSkillDef } from '@data/skills/catalog';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { PRACTICE_ACTIONS, SECT_INNER_ACTIONS, ART_DEFS, practiceBlockReason, sectDonateCost, type PracticeAction, type PracticeActionId } from '@core/life/actions';
import { describeSectProgress } from '@core/life/sectStanding';
import { artProficiency, ART_MASTERY_THRESHOLD } from '@core/life/arts';
import type { InkAiAssetId } from '../../ui/inkAiCatalog';
import { inkArtUrl } from '../../ui/inkAssets';
import { motifBadgeIconUrl } from '../../ui/inkIcons';
import { InkBadge } from './InkBadge';
import { InkBrushBar } from './InkBrush';
import { InkSectPicker } from './InkSectPicker';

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
    <InkSectPicker state={state} busy={busy} onPractice={onPractice} onAffiliationChange={onAffiliationChange} />
  ) : (
    <>
      <p className="ink-note">今日門務餘 {practiceRemaining(state, 'sect')}／{PRACTICE_DAILY_LIMITS.sect} 次</p>
      <p className="ink-note">門務、比武、捐獻可累積門派貢獻；貢獻與境界足夠，即可挑戰晉升考核，得勝後晉升並獲本派武學卷。</p>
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
              <span className="ink-practice-btn-text"><strong>修習雅藝</strong><span>琴棋書畫、佛道邪學 · 熟練可悟武功</span></span>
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
          <p className="ink-note">今日雅藝餘 {practiceRemaining(state, 'arts')}／{PRACTICE_DAILY_LIMITS.arts} 次</p>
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
                {/* 2026-12-25：熟練度改筆刷進度條，滿咗寫已悟 */}
                <span className="ink-art-study-proficiency">
                  <InkBrushBar pct={(Math.min(artProficiency(state, a.id), ART_MASTERY_THRESHOLD) / ART_MASTERY_THRESHOLD) * 100} tone={artProficiency(state, a.id) >= ART_MASTERY_THRESHOLD ? 'cinnabar' : 'ink'} />
                  <small>{artProficiency(state, a.id) >= ART_MASTERY_THRESHOLD ? '已悟' : `${artProficiency(state, a.id)}／${ART_MASTERY_THRESHOLD}`}</small>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

    </section>
  );
}
