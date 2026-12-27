import { useState } from 'react';
import type { LifeGameState, WuxiaAttribute } from '@interfaces/lifeEngine';
import { wuxiaAttributeKeys, wuxiaAttributeLabels } from '@interfaces/lifeEngine';
import { REBIRTH_CULTIVATION_STEP, REBIRTH_FOE_ATK_STEP, REBIRTH_FOE_HP_STEP, REBIRTH_REWARD_STEP, REBIRTH_TALENT_POINTS, REBIRTH_TALENT_STEP } from '@data/redesign/rebirthParams';
import { rebirthCount, rebirthTalent, type TalentPlan } from '@core/life/rebirth';
import { useLifeStore } from '../../store/lifeStore';
import { GachaSheet } from './InkGachaReveal';
import './rebirth.css';

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** 轉世：先列清楚帶走同重來，分配天賦，再確認一次先執行。 */
export function InkRebirth({ state, onClose }: { state: LifeGameState; onClose: () => void }) {
  const c = state.character;
  const [plan, setPlan] = useState<TalentPlan>({});
  const [confirm, setConfirm] = useState(false);
  const used = Object.values(plan).reduce<number>((n, v) => n + (v ?? 0), 0), left = REBIRTH_TALENT_POINTS - used;
  const change = (k: WuxiaAttribute, d: number) => { setConfirm(false); setPlan(p => ({ ...p, [k]: Math.max(0, (p[k] ?? 0) + d) })); };
  const go = () => {
    if (left) return;
    if (!confirm) { setConfirm(true); return; }
    if (useLifeStore.getState().rebirth(plan)) onClose();
  };
  return <GachaSheet title="轉世" onClose={onClose} footer={<div className="ink-rebirth-foot">
    <p role="status">{left ? `尚餘 ${left} 點天賦未分配` : confirm ? '轉世之後，今世境界與裝備不能取回。' : '天賦已分配'}</p>
    <button type="button" className="ink-btn ink-btn--primary" data-ink-weight="firm" disabled={left > 0} onClick={go}>{confirm ? '確認轉世' : `踏入第 ${rebirthCount(c) + 2} 世`}</button>
  </div>}>
    <dl className="ink-rebirth-list">
      <div><dt>帶走</dt><dd>武學、冊數、熟練、書頁、玉石、翡翠、時裝、稱號、幫會、門派與故事</dd></div>
      <div><dt>重來</dt><dd>境界、演武關數、氣血、內力、屬性、銀兩、裝備、鍛造台與淬鐵</dd></div>
      <div><dt>來世</dt><dd>修為快 {pct(REBIRTH_CULTIVATION_STEP)}，演武獎勵多 {pct(REBIRTH_REWARD_STEP)}，演武敵人氣血多 {pct(REBIRTH_FOE_HP_STEP)}、攻擊多 {pct(REBIRTH_FOE_ATK_STEP)}；逐世疊加</dd></div>
    </dl>
    <h4>天賦</h4>
    <p>每點令來世初始屬性多 {REBIRTH_TALENT_STEP}，以後每一世都有。</p>
    <ul className="ink-rebirth-talents">{wuxiaAttributeKeys.map(k => {
      const n = plan[k] ?? 0, label = wuxiaAttributeLabels[k];
      return <li key={k}><strong>{label}</strong><span>＋{(rebirthTalent(c, k) + n) * REBIRTH_TALENT_STEP}</span>
        <button type="button" aria-label={`${label}減一點`} disabled={!n} onClick={() => change(k, -1)}>－</button>
        <button type="button" aria-label={`${label}加一點`} disabled={!left} onClick={() => change(k, 1)}>＋</button></li>;
    })}</ul>
  </GachaSheet>;
}
