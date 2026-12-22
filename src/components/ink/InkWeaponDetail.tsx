import { useRef, useState } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import type { GearDef } from '@data/equipment/catalog';
import { displayGearName } from '@data/equipment/affixes';
import { useLifeStore } from '../../store/lifeStore';
import { weaponDetailView } from '../../ui/weaponDetail';
import { equipmentArtUrl } from '../../ui/personEquipment';
import { gearShine } from '../../ui/gearShine';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkResultCard } from './InkEventBattle';

const IRON_ICON = 'art/forge/blank-ingot.webp';

/**
 * 兵器詳情（換裝彈窗內）：淬鍊星、宜用、評分、傷害區間、出手、詞條；淬鍊同拆解。
 * 只讀狀態；改動經 store 指令，結果用統一結果卡。
 */
export function InkWeaponDetail({ state, def, busy }: { state: LifeGameState; def: GearDef; busy: boolean }) {
  const v = weaponDetailView(state, def);
  const refine = useLifeStore((s) => s.refineWeapon);
  const dismantle = useLifeStore((s) => s.dismantleWeapon);
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState<{ title: string; seal: string; deltas: string[]; story: string } | null>(null);
  const gate = useRef(false);
  const run = (fn: () => void) => { if (gate.current || busy) return; gate.current = true; try { fn(); } finally { gate.current = false; } };

  const doRefine = () => run(() => {
    const r = refine(def.id);
    if (!r.ok) return;
    const deltas = [`銀兩－${r.silver}`, `淬鐵－${r.iron}`, ...(r.after !== r.before ? [`淬鍊${r.after! > r.before! ? '＋' : '－'}1`] : [])];
    const story = r.success
      ? `爐火正旺，${v.name}在錘下又緊了一分，刃上多了一道暗紋。`
      : r.after! < r.before!
        ? `火候一偏，${v.name}的刃紋裂開一道，淬鍊退了一層。`
        : `火候未到，${v.name}紋絲未動，所費的材料已化作爐灰。`;
    setResult({ title: r.success ? `淬鍊成功 · ${r.after} 星` : '淬鍊未成', seal: '淬', deltas, story });
  });
  const doDismantle = () => run(() => {
    if (!confirm) { setConfirm(true); return; }
    setConfirm(false);
    const r = dismantle(def.id);
    if (!r.ok) return;
    setResult({
      title: `拆解 · ${v.name}`, seal: '淬',
      deltas: [`淬鐵＋${r.iron}`, ...(r.silver ? [`銀兩＋${r.silver}`] : [])],
      story: `${v.name}回爐熔開，取出一塊淬鐵。`,
    });
  });

  return <article className="ink-weapon-detail">
    <div className="ink-weapon-scroll">
    <header className="ink-weapon-head">
      <img ref={gearShine} data-gear-shine={def.rarity} src={equipmentArtUrl(def)} alt={`${displayGearName(def)}立繪`} width="72" height="72" />
      <div>
        <h3 className={`is-${def.rarity}`}>{displayGearName(def)}</h3>
        <p>{v.rarity} · {v.kind}</p>
        <p className="ink-weapon-stars" aria-label={`淬鍊 ${v.stars} 星，上限 ${v.maxStars} 星`}>
          {Array.from({ length: v.maxStars }, (_, i) => <span key={i} className={i < v.stars ? 'is-on' : ''}>★</span>)}
        </p>
      </div>
    </header>
    <dl className="ink-weapon-meta">
      {v.signature && <div><dt>宜用</dt><dd>{v.signature.label}{v.signature.active ? '' : '（未配）'}</dd></div>}
      <div><dt>兵器評分</dt><dd className="ink-stat-number">{v.score.toLocaleString('zh-Hant')}</dd></div>
    </dl>
    <ul className="ink-weapon-lines">
      {v.main.map((m) => <li key={m.label}><span>{m.label}</span><b className="ink-stat-number">{m.value}</b></li>)}
    </ul>
    {v.affixes.length > 0 && <ul className="ink-weapon-lines is-affix">
      {v.affixes.map((a) => <li key={a}>{a}</li>)}
    </ul>}
    <p className="ink-weapon-desc">{v.description}</p>
    </div>
    <div className="ink-weapon-actions">
      <p className="ink-weapon-iron"><img src={inkArtUrl(IRON_ICON)} alt="" width="20" height="20" />淬鐵 <b>{v.ironOwned}</b></p>
      {v.refine
        ? <button type="button" className="ink-weapon-refine" disabled={busy || !!v.refine.blocked} onClick={doRefine}>
            淬鍊 · 銀兩 {v.refine.silver.toLocaleString('zh-Hant')} · 淬鐵 {v.refine.iron} · 成功 {Math.round(v.refine.chance * 100)}%
          </button>
        : <button type="button" className="ink-weapon-refine" disabled>已淬至極</button>}
      {v.refine?.dropOnFail && <p className="ink-weapon-warn">此層失手會退一星。</p>}
      {v.refine?.blocked && v.refine.blocked !== '已淬至極' && <p className="ink-weapon-warn">{v.refine.blocked}</p>}
      <button type="button" className="ink-weapon-dismantle" disabled={busy || !!v.dismantle.blocked} onClick={doDismantle}>
        {v.dismantle.blocked ?? (confirm ? `確定拆解，得淬鐵 ${v.dismantle.iron}` : `拆解 · 得淬鐵 ${v.dismantle.iron}`)}
      </button>
    </div>
    {result && <InkResultCard title={result.title} seal={result.seal} deltas={result.deltas} story={result.story} onClose={() => setResult(null)} />}
  </article>;
}
