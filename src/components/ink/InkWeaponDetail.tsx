import { useLayoutEffect, useRef, useState } from 'react';
import { inkCountTo, inkPopIn, motionReduced } from '../../ui/inkMotion';
import type { LifeGameState } from '@interfaces/lifeEngine';
import type { GearDef } from '@data/equipment/catalog';
import { displayGearName } from '@data/equipment/affixes';
import { useLifeStore } from '../../store/lifeStore';
import { weaponDetailView } from '../../ui/weaponDetail';
import { equipmentArtUrl } from '../../ui/personEquipment';
import { gearShine } from '../../ui/gearShine';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkResultCard } from './InkEventBattle';

const IRON_ICON = 'icons/quench-iron-48.webp';

/** 數字由舊值（初開由零）滾到新值；hold 時停喺舊值，放手先滾；升咗就成行朱砂一閃 */
function RollValue({ text, hold }: { text: string; hold: boolean }) {
  const parts = text.split(/(\d[\d,]*)/);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const shown = useRef<number[] | null>(null);
  useLayoutEffect(() => {
    if (hold) return;
    const nums = parts.filter((_, i) => i % 2 === 1).map((n) => Number(n.replace(/,/g, '')));
    const prev = shown.current;
    const anims = nums.map((to, k) => {
      const el = refs.current[k];
      const comma = /,/.test(parts[k * 2 + 1] ?? '') || to >= 1000;
      const fmt = (n: number) => comma ? Math.round(n).toLocaleString('zh-Hant') : String(Math.round(n));
      return inkCountTo(el, prev?.[k] ?? 0, to, fmt, prev ? 420 : 360);
    });
    if (prev && nums.some((n, k) => n > (prev[k] ?? 0)) && !motionReduced()) {
      const row = refs.current[0]?.closest('li');
      row?.classList.remove('is-flash'); void row?.offsetWidth; row?.classList.add('is-flash');
    }
    shown.current = nums;
    return () => { for (const a of anims) a?.pause(); };
  }, [text, hold]);
  return <span>{parts.map((p, i) => i % 2 === 1
    ? <span key={i} className="ink-roll" ref={(el) => { refs.current[(i - 1) / 2] = el; }} />
    : p)}</span>;
}

/**
 * 兵器詳情（換裝彈窗內）：淬鍊星、宜用、評分、傷害區間、出手、詞條；淬鍊同拆解。
 * 只讀狀態；改動經 store 指令，結果用統一結果卡。
 */
export function InkWeaponDetail({ state, def, busy }: { state: LifeGameState; def: GearDef; busy: boolean }) {
  const v = weaponDetailView(state, def);
  const refine = useLifeStore((s) => s.refineWeapon);
  const dismantle = useLifeStore((s) => s.dismantleWeapon);
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState<{ title: string; seal: string; deltas: string[]; story: string; fx?: string } | null>(null);
  const gate = useRef(false);
  const hold = !!result;
  const shownStars = useRef(v.stars), [newStar, setNewStar] = useState(-1);
  useLayoutEffect(() => {
    if (hold) return;
    if (v.stars > shownStars.current && !motionReduced()) setNewStar(v.stars - 1); else setNewStar(-1);
    shownStars.current = v.stars;
  }, [v.stars, hold]);
  const stars = hold ? shownStars.current : v.stars;
  const lines = useRef<HTMLUListElement>(null), affixes = useRef<HTMLUListElement>(null);
  // 數值行逐行墨入（減少動態時唔播）
  useLayoutEffect(() => {
    const els = [...(lines.current?.children ?? []), ...(affixes.current?.children ?? [])];
    const reveal = inkPopIn(els as HTMLElement[], { step: 45, y: 4 });
    return () => { reveal?.revert(); };
  }, [def.id]);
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
    setResult({ title: r.success ? `淬鍊成功 · ${r.after} 星` : '淬鍊未成', seal: '淬', deltas, story, fx: r.success ? 'spark' : 'ash' });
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
        <h3 className={`ink-weapon-name is-${def.rarity}`} data-text={displayGearName(def)}>{displayGearName(def)}</h3>
        <p>{v.rarity} · {v.kind}</p>
      </div>
    </header>
    <ul className="ink-weapon-lines is-meta" ref={lines}>
      <li><span>［淬鍊］</span><span className="ink-weapon-stars" aria-label={`${v.stars} 星`}>
        {Array.from({ length: v.maxStars }, (_, i) => <i key={i} className={`${i < stars ? 'is-on' : ''}${i === newStar ? ' is-new' : ''}`}><img width="15" height="15" alt="" src={inkArtUrl(i<stars?'art/seals/refine-star-on.webp':'art/seals/refine-star-off.webp')} /></i>)}
      </span></li>
      {v.signature && <li><span>宜用</span><span>{v.signature.label}{v.signature.active ? '' : '（未配）'}</span></li>}
      <li className="is-score"><span>兵器評分</span><RollValue text={v.score.toLocaleString('zh-Hant')} hold={hold} /></li>
    </ul>
    <ul className="ink-weapon-lines" ref={affixes}>
      {v.main.map((m) => <li key={m.label}><span>{m.label}</span><RollValue text={m.value} hold={hold} /></li>)}
      {v.affixes.filter((a) => a.kind === 'base').map((a) => <li key={a.label}><span>{a.label}</span><RollValue text={a.value} hold={hold} /></li>)}
      {v.affixes.filter((a) => a.kind === 'sig' || a.kind === 'magic').map((a) => <li key={a.kind + a.label} className={`is-bonus${a.off ? ' is-off' : ''}`}><span>{a.label}</span><span>{a.value}</span></li>)}
    </ul>
    {v.affixes.some((a) => a.kind === 'legendary') && <ul className="ink-weapon-lines is-fx">
      {v.affixes.filter((a) => a.kind === 'legendary').map((a) => <li key={a.tag}><span className="ink-weapon-fx-name">{a.tag}</span>：{a.label}{a.value ? `（${a.value}機率）` : ''}</li>)}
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
    {result && <InkResultCard title={result.title} seal={result.seal} deltas={result.deltas} story={<>{result.fx && <span className="refine-weapon">
        <img width="72" height="72" alt="" src={equipmentArtUrl(def)}/>
        {!motionReduced() && <img className="refine-flash" alt="" src={inkArtUrl('art/forge/refine-'+result.fx+'-sheet.webp')} onLoad={e=>e.currentTarget.classList.add('ready')}/>}
      </span>}{result.story}</>} onClose={() => setResult(null)} />}
  </article>;
}
