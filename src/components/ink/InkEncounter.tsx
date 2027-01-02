import { artGrade, GRADE_LABEL } from '@data/redesign/grades';
import { useState } from 'react';
import { EncounterPortrait, InkEncounterShow } from './InkEncounterShow';
import { InkModal } from './InkModal';
import { createPortal } from 'react-dom';
import { getSkillDef, skillKindLabel, skillLabel } from '@data/skills/catalog';
import { volumeLabel } from '@data/skills/volumes';
import { TRIAL_LABEL, ENCOUNTER_OFFER_HOURS } from '@data/redesign/encounters';
import { encounterRoute, encounterTemplate, encounterTimeLeft, formatTimeLeft } from '@core/life/encounters';
import { useAncestryStore } from '../../store/ancestryStore';
import { sealUrlForText } from '../../ui/inkAssets';

/**
 * 在線奇遇彈窗（design/agreed-design-2026-10.md §3.3）：
 *   彈出 → 揀第一個決定（開始計 1–3 日）；或者領取收穫結果。
 */
export function InkEncounterModal({ onLearn }: { onLearn: (id: string) => void }) {
  const meta = useAncestryStore((s) => s.meta);
  const reward = useAncestryStore((s) => s.encounterReward);
  const choose = useAncestryStore((s) => s.chooseEncounter);
  const dismiss = useAncestryStore((s) => s.dismissEncounter);
  const setOpen = useAncestryStore((s) => s.setEncounterOpen);
  const clearReward = useAncestryStore((s) => s.clearEncounterReward);
  const e = meta.encounter;
  const seal = sealUrlForText('緣');
  const close = () => {
    clearReward();
    setOpen(false);
  };

  const [seen, setSeen] = useState('');
  const at = reward ? e?.last?.at : e?.offer?.at;
  const key = String(at) + (reward ?? '');
  if (at != null && seen !== key) {
    return createPortal(<InkEncounterShow key={key} at={at} id={reward ?? undefined} done={() => setSeen(key)}/>, document.body);
  }

  if (reward) {
    const def = getSkillDef(reward);
    return createPortal(
      <InkModal className="enc-show enc-receipt" aria-label="奇遇收穫" onDismiss={close} onClick={close}>
        <div className="enc-prize" onClick={(ev) => ev.stopPropagation()}>
          <EncounterPortrait id={reward}/>
          <div className="enc-summary">
          <p className="ink-enc-kicker">奇遇 · 收穫</p>
          <h3 className="ink-enc-title">
            「{meta.encounter?.last?.vol ? volumeLabel(reward, meta.encounter.last.vol) : skillLabel(reward)}」
          </h3>
          <p className="ink-enc-meta">
            {def ? `${GRADE_LABEL[artGrade(def.id)]}品武學 · ` : ''}{def ? skillKindLabel(def.kind) : ''}
          </p>
          <p className="ink-enc-story">{def?.flavor}</p>
          <p className="ink-note">已收入秘笈收藏，可到秘笈閣查看。</p>
          <button type="button" className="enc-pocket" onClick={close}>收入囊中</button>
          <button type="button" className="enc-learn" onClick={() => { onLearn(reward); close(); }}>立即學習 ›</button>
          </div>
        </div>
      </InkModal>,
      document.body,
    );
  }

  const tpl = encounterTemplate(e?.offer?.tpl);
  if (!e?.offer || !tpl) return null;
  return createPortal(
    <InkModal className="ink-modal ink-enc" aria-label={`奇遇：${tpl.title}`} onDismiss={() => setOpen(false)} onClick={() => setOpen(false)}>
      <div className="ink-modal-card ink-enc-card" onClick={(ev) => ev.stopPropagation()}>
        {seal && <img className="ink-enc-seal" src={seal} alt="" draggable={false} />}
        <p className="ink-enc-kicker">奇遇</p>
        <h3 className="ink-enc-title">{tpl.title}</h3>
        <p className="ink-enc-story">{tpl.story}</p>
        <ul className="ink-enc-routes">
          {tpl.routes.map((r) => (
            <li key={r.id}>
              <button type="button" className="ink-enc-route" onClick={() => choose(r.id)}>
                <span className="ink-enc-route-label">{r.label}</span>
                <span className="ink-enc-route-trial">
                  {r.trialName}：{TRIAL_LABEL[r.trial].verb} {r.target} {TRIAL_LABEL[r.trial].unit} · 限 {r.days} 日
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="ink-enc-note">
          選定路線後開始計時，離線期間仍會計時；逾期無法領取獎勵。尚未選擇時，奇遇將於 {ENCOUNTER_OFFER_HOURS} 小時後結束（剩餘 {formatTimeLeft(encounterTimeLeft(meta, Date.now()))}）。
        </p>
        <div className="ink-enc-actions">
          <button type="button" className="ink-enc-btn" onClick={() => setOpen(false)}>
            稍後選擇
          </button>
          <button type="button" className="ink-enc-btn is-quiet" onClick={dismiss}>
            放棄奇遇
          </button>
        </div>
      </div>
    </InkModal>,
    document.body,
  );
}

/** 主畫面奇遇卡：未揀／進行中（進度＋剩餘時間）／可領取收穫 */
export function InkEncounterCard() {
  const meta = useAncestryStore((s) => s.meta);
  const setOpen = useAncestryStore((s) => s.setEncounterOpen);
  const claim = useAncestryStore((s) => s.claimEncounter);
  const e = meta.encounter;
  const now = Date.now();
  if (e?.offer) {
    const tpl = encounterTemplate(e.offer.tpl);
    return (
      <button type="button" className="ink-enc-strip is-offer" onClick={() => setOpen(true)}>
        <span className="ink-enc-strip-kicker">奇遇</span>
        <span className="ink-enc-strip-title">{tpl?.title} · 待選擇</span>
        <span className="ink-enc-strip-time">剩 {formatTimeLeft(encounterTimeLeft(meta, now))}</span>
      </button>
    );
  }
  if (!e?.active) return null;
  const tpl = encounterTemplate(e.active.tpl);
  const route = encounterRoute(e.active.tpl, e.active.route);
  if (!tpl || !route) return null;
  const done = e.active.progress >= route.target;
  const pct = Math.min(100, (e.active.progress / route.target) * 100);
  return (
    <div className={`ink-enc-strip${done ? ' is-done' : ''}`}>
      <div className="ink-enc-strip-main">
        <span className="ink-enc-strip-kicker">奇遇 · {route.trialName}</span>
        <span className="ink-enc-strip-title">
          {tpl.title}：{TRIAL_LABEL[route.trial].verb} {e.active.progress}／{route.target} {TRIAL_LABEL[route.trial].unit}
        </span>
        <span className="ink-enc-strip-bar" style={{ ['--fill' as string]: `${pct}%` }} />
        <span className="ink-enc-strip-time">{done ? '考驗完成！' : `限期剩 ${formatTimeLeft(encounterTimeLeft(meta, now))}`}</span>
      </div>
      {done && (
        <button type="button" className="ink-enc-claim" onClick={() => claim()}>
          領取收穫
        </button>
      )}
    </div>
  );
}
