import type { WeekControl } from './FirstWeek';
import { InkRebirth } from './InkRebirth';
import { chapterDue } from '@core/life/qiandeng';
import { yanmenDue } from '@core/life/yanmen';
import { useEffect, useState } from 'react';
import { InkChapter } from './InkChapter';
import { InkAccountTasks } from './InkAccountTasks';
import { useAncestryStore } from '../../store/ancestryStore';
import { createPortal } from 'react-dom';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { nearGoals } from '@core/life/nearGoals';
import { currentGoal, type GoalAction } from '@core/life/goals';
import { newbieGuide } from '@core/life/newbieGuide';
import { useLifeStore } from '../../store/lifeStore';
import { InkNewbieGuide } from './InkNewbieGuide';
import { useOnceCoach } from '../../ui/useOnceCoach';
import { effectiveCultivationRate } from '@core/life/cultivation';
import { formatSparNumber, sparSavedStage, sparStageClearXp, sparStageRewardFor } from '@core/life/sparDuel';
import { InkBrushBar } from './InkBrush';
import { InkIcon } from './InkIcon';
import { InkModal } from './InkModal';
import { idleSilverCap, idleSilverPending, idleSilverPerHour } from '@core/life/idleHarvest';

type Props = {
  week?: WeekControl;
  state: LifeGameState;
  onAction: (action: GoalAction) => void;
  /** 撳「收成」 */
  onHarvest: () => void;
  busy?: boolean;
  guideBlocked?: boolean;
  section?: 'task' | 'harvest';
};

/**
 * 主畫面「當前目標」＋「掛機收益」（design/agreed-design-2026-10.md §5）。
 * 收益放喺演武台上方；目標喺演武台下方，詳情可展開。
 */
export function InkHomeGoals({ week, state, onAction, onHarvest, busy, section, guideBlocked }: Props) {
  const [story, setStory] = useState(false);
  const schedule = useLifeStore(s => s.scheduleChapter);
  const [rebirthOpen, setRebirthOpen] = useState(false);
  const [tasksOpen,setTasksOpen]=useState(false);
  // 任務詳情一律用彈窗，唔可以喺任務欄內展開推郁演武台（.claude/rules/no-layout-shift.md）
  const [detailOpen, setDetailOpen] = useState(false);
  const act = (a: GoalAction) => { setDetailOpen(false); if (a === 'story') { schedule(); setStory(true); } else if (a === 'rebirth') setRebirthOpen(true); else onAction(a); };
  const check=useAncestryStore(s=>s.checkMilestones);
  const goal = currentGoal(state);
  const guide = newbieGuide(state);
  const showGuide = useOnceCoach(state, section === 'task' && !story && !guideBlocked && guide ? guide.step === 'trial' ? 'trial' : guide.step === 'equip' ? 'equip_home' : 'ready' : null);
  const due = section === 'task' && !busy && !story && !tasksOpen && !rebirthOpen && !detailOpen && !guideBlocked && !showGuide && (chapterDue(state) || yanmenDue(state));
  useEffect(() => {
    if (!due) return;
    const timer = window.setInterval(() => {
      if (document.hidden || document.querySelector('dialog[open], [aria-modal="true"]')) return;
      schedule();
      setStory(true);
    }, 650);
    return () => window.clearInterval(timer);
  }, [due, schedule, state.seed]);
  const dismiss = useLifeStore(s => s.dismissCoach);
  const rate = effectiveCultivationRate(state);
  const stage = sparSavedStage(state);
  const reward = sparStageRewardFor(state, stage);
  const near = detailOpen && goal.id !== 'newbie_trial' && goal.id !== 'newbie_equip' ? nearGoals(state, stage) : [];
  const pending = Math.floor(idleSilverPending(state));
  const cap = idleSilverCap(state);
  const pct = goal.progress ? Math.min(100, (goal.progress.cur / Math.max(1, goal.progress.max)) * 100) : 0;
  const content = (
    <section className="ink-home-goals" aria-label="當前目標與掛機收益">
      {section === 'task' && showGuide && guide && <InkNewbieGuide key={guide.step} scene={guide.step} home title={guide.title} onDismiss={dismiss}
        action={goal.action && guide.step !== 'ready' ? <button type="button" aria-label={goal.action === 'equip' ? '指引：前往人物' : '指引：應戰'} onClick={() => act(goal.action!)}>{goal.action === 'equip' ? '前往人物' : goal.actionLabel}</button> : undefined}>{guide.body}</InkNewbieGuide>}
      {section !== 'harvest' && <div className="ink-goal ink-task-bar" aria-label="任務欄">
        <button type="button" className="qd-open" aria-label={Number(state.character.flags.qd_page ?? 0) >= 19 ? '主線 · 雁門雪' : '主線 · 一柄不值錢的刀'} disabled={busy} onClick={() => {schedule();setStory(true);}}>
          <InkIcon name="scroll" size={44} label="主線" className="ink-task-icon" />
        </button>
        <div className="ink-task-main">
          <button type="button" className="ink-task-details" aria-haspopup="dialog" aria-label={`任務詳情：${goal.title}`} onClick={() => setDetailOpen(true)}>
              <span className="ink-task-heading">
                <span className="ink-goal-kicker">{goal.kicker}</span>
                <span className="ink-goal-title">{goal.title}</span>
                {goal.progress && (
                  <span className="ink-goal-progress">
                    <InkBrushBar pct={pct} tone="ink" />
                    <span>{goal.progress.cur.toLocaleString('zh-Hant')} / {goal.progress.max.toLocaleString('zh-Hant')}</span>
                  </span>
                )}
              </span>
              <span className="ink-task-chevron" aria-hidden>⌃</span>
          </button>
        </div>
        <button type="button" className="ink-goal-btn wy-daily-trigger" data-gift={week?.available || undefined} disabled={busy} onClick={()=>{check();setTasksOpen(true);}}>日常</button>
        {goal.action && (
          <button type="button" className="ink-goal-btn" disabled={busy}
            onClick={() => act(goal.action!)}>
            {goal.action === 'equip' ? '前往人物' : goal.actionLabel}
          </button>
        )}
      </div>}
      {detailOpen && createPortal(<InkModal className="ink-task-modal" aria-label="任務詳情" onDismiss={() => setDetailOpen(false)}>
        <div className="ink-modal-card ink-task-popover">
          <small className="ink-goal-kicker">{goal.kicker}</small>
          <p className="ink-task-full-title">{goal.title}</p>
          <p className="ink-goal-detail">{goal.detail}</p>
          {near.length > 0 && <ul className="ink-near-goals">{near.map(line => <li key={line}>{line}</li>)}</ul>}
          <footer>
            <button type="button" className="ink-goal-btn" onClick={() => setDetailOpen(false)}>關閉</button>
            {goal.action && <button type="button" className="ink-goal-btn" disabled={busy} onClick={() => act(goal.action!)}>{goal.action === 'equip' ? '前往人物' : goal.actionLabel}</button>}
          </footer>
        </div>
      </InkModal>, document.body)}
      {story && <InkChapter state={state} close={() => setStory(false)} onAction={onAction} />}
      {rebirthOpen && <InkRebirth state={state} onClose={() => setRebirthOpen(false)} />}
      {tasksOpen && <InkAccountTasks week={week} state={state} onClose={()=>setTasksOpen(false)} />}
      {section !== 'task' && <div className="ink-idle-row">
        <dl className="ink-idle">
          <div>
            <dt><InkIcon name="censer" size={18} />掛機修為</dt>
            <dd>＋{Math.round(rate * 3600).toLocaleString('zh-Hant')}／時</dd>
          </div>
          <div>
            <dt><InkIcon name="silver" size={18} />掛機銀兩</dt>
            <dd>＋{idleSilverPerHour(state).toFixed(1)}／時</dd>
          </div>
          <div>
            <dt><InkIcon name="swords" size={18} />演武每關</dt>
            <dd>
              <span>銀＋{reward.silver}</span><span>修＋{formatSparNumber(sparStageClearXp(state, stage))}</span>
            </dd>
          </div>
        </dl>
        <button
          type="button"
          className={`ink-harvest${pending >= cap ? ' is-full' : ''}`}
          disabled={busy || pending < 1}
          onClick={onHarvest}
          aria-label={`收成銀兩 ${pending}`}
        >
          <span className="ink-harvest-label">收成</span>
          <span className="ink-harvest-num">
            {pending.toLocaleString('zh-Hant')}
          </span>
        </button>
      </div>}
    </section>
  );
  return section === 'task'
    ? createPortal(<div className="ink-home-focus ink-task-dock">{content}</div>, document.body)
    : content;
}
