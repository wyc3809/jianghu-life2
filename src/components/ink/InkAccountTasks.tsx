import { useState } from 'react';
import { WeekPanel, type WeekControl } from './FirstWeek';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { DAILY_TASKS, GROWTH_GUIDES, dailyProgress } from '@core/life/accountEconomy';
import { DAILY_TASK_JADE, DAILY_TASK_LIMIT, GUIDE_MAJOR_JADE, GUIDE_STEP_JADE } from '@data/redesign/martialEconomyParams';
import { useAncestryStore } from '../../store/ancestryStore';
import { GachaSheet } from './InkGachaReveal';
import { InkBrushBar } from './InkBrush';
import { InkIcon } from './InkIcon';

/** 玉石獎勵小牌：圖示＋數，唔寫「免費玉石」等說明字 */
function JadeReward({ n }: { n: number }) {
  return <span className="ink-task-reward"><InkIcon name="jade" size={18} />{n}</span>;
}

/**
 * 日常及成長引導（2026-12-25 改任務卡：每張卡一個主掣，進度用筆刷條，唔再用表單式「選擇／領取」兩個掣）。
 * 主頁只保留一個入口。
 */
export function InkAccountTasks({ week, state, onClose }: { week?: WeekControl; state: LifeGameState; onClose: () => void }) {
  const [opening,setOpening]=useState(!!week?.available);
  const meta = useAncestryStore((s) => s.meta), select = useAncestryStore((s) => s.selectDaily), claim = useAncestryStore((s) => s.claimDaily), guide = useAncestryStore((s) => s.claimGuide);
  const e = meta.economy, d = e?.daily;
  const picked = d?.selected.length ?? 0, claimed = d?.claimed.length ?? 0;
  return <GachaSheet title="日常與成長" onClose={onClose}>
    {week?.show && <nav className="wy-week-tabs" aria-label="任務分類">
      <button aria-pressed={!opening} onClick={()=>setOpening(false)}>日常與成長</button>
      <button aria-pressed={opening} data-gift={week.available || undefined} onClick={()=>setOpening(true)}>七日之約</button>
    </nav>}
    {week?.show && opening ? <WeekPanel event={week}/> : <>
    <div className="ink-task-head">
      <h4>江湖日常</h4>
      <span className="ink-task-pips" aria-label={`已領 ${claimed}／${DAILY_TASK_LIMIT}`}>
        {Array.from({ length: DAILY_TASK_LIMIT }, (_, i) => <i key={i} data-on={i < claimed || undefined} />)}
      </span>
      <span className="ink-task-hint">{picked < DAILY_TASK_LIMIT ? `可接 ${DAILY_TASK_LIMIT - picked} 項` : '今日差事已接滿'}</span>
    </div>
    <ul className="ink-task-cards">{DAILY_TASKS.map((t) => {
      const progress = Math.min(t.target, dailyProgress(e, t.id)), selected = Boolean(d?.selected.includes(t.id)), done = Boolean(d?.claimed.includes(t.id));
      const ready = selected && !done && progress >= t.target;
      const full = !selected && picked >= DAILY_TASK_LIMIT;
      const state = done ? 'done' : ready ? 'ready' : selected ? 'active' : full ? 'locked' : 'open';
      return <li key={t.id} className="ink-task-card" data-state={state}>
        <div className="ink-task-body">
          <strong>{t.name}</strong>
          <small>{t.detail}</small>
          {selected && !done && <div className="ink-task-progress"><InkBrushBar pct={(progress / t.target) * 100} tone={ready ? 'cinnabar' : 'jade'} /><span>{progress}／{t.target}</span></div>}
        </div>
        <JadeReward n={DAILY_TASK_JADE} />
        {done ? <span className="ink-task-seal" aria-label="已領">領</span>
          : ready ? <button className="ink-btn ink-btn--primary ink-task-act" type="button" onClick={() => claim(t.id)}>領取</button>
          : selected ? <span className="ink-task-status">進行中</span>
          : <button className="ink-btn ink-task-act" type="button" disabled={full} onClick={() => select(t.id)}>{full ? '已滿' : '接下'}</button>}
      </li>;
    })}</ul>
    <div className="ink-task-head"><h4>成長引導</h4><span className="ink-task-hint">首次完成另得</span></div>
    <ul className="ink-task-cards">{GROWTH_GUIDES.map((g) => {
      const done = Boolean(e?.guides.includes(g.id)), ready = g.done(state);
      return <li key={g.id} className="ink-task-card" data-state={done ? 'done' : ready ? 'ready' : 'open'}>
        <div className="ink-task-body"><strong>{g.name}</strong><small>{g.detail}</small></div>
        <JadeReward n={g.major ? GUIDE_MAJOR_JADE : GUIDE_STEP_JADE} />
        {done ? <span className="ink-task-seal" aria-label="已領">領</span>
          : ready ? <button className="ink-btn ink-btn--primary ink-task-act" type="button" onClick={() => guide(g.id)}>領取</button>
          : <span className="ink-task-status is-muted">未完成</span>}
      </li>;
    })}</ul>
    </>}
  </GachaSheet>;
}
