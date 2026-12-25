import { InkJianghuComicScene } from './InkJianghuComicScene';
import { useLayoutEffect } from 'react';
import { inkSurfaceIn } from '../../ui/inkMotion';
import { useRef, useState, type CSSProperties } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { getSkillDef, skillKindLabel, skillLabel } from '@data/skills/catalog';
import {
  GACHA_COST_PER_PULL,
  GACHA_ART_RATE,
  GACHA_PAGES_PER_PULL,
  GACHA_WISH_PITY,
  PAGES_PER_EXCHANGE,
} from '@data/redesign/testParams';
import { VOLUME_COUNT, hasVolumes, volumeLabel } from '@data/skills/volumes';
import { collectionVolumes } from '@core/life/volumes';
import { gachaBaseOdds } from '@core/life/gachaOdds';
import { equippedMartialArts } from '@core/life/martialLoadout';
import { activeSchoolGachaPool, schoolGachaPools } from '@core/life/schoolGachaPools';
import { primarySchoolOfSkill, SCHOOLS } from '@data/redesign/schools';
import { BANNERS, bannerState, spendableJade, wishPool, type BannerId } from '@core/life/gacha';
import { useAncestryStore } from '../../store/ancestryStore';
import { useLifeStore } from '../../store/lifeStore';
import { playInkTap } from '../../audio/inkAudio';
import type { HighlightConfig } from '../../fx/highlight';
import { InkIcon } from './InkIcon';
import { gachaHighlight } from '../../fx/highlight/fromGame';
import { SCHOOL_ICONS, InkSkillSchools } from './InkSchoolTabs';
import { GachaSheet, InkGachaReveal } from './InkGachaReveal';
import { InkGachaCollection } from './InkGachaCollection';
import './gachaCodex.css';
import './gacha-ux.css';

type Props = { state: LifeGameState; onEquipRequest: (id: string) => void };

const BANNER_IDS: BannerId[] = ['jianghu', 'zhenben'];
/**
 * 秘笈閣：玉石（免費／付費測試額度分開記帳）、兩個卡池、心願保底、
 * 家族秘笈收藏（升階／轉書頁／學習）、書頁兌換（design/agreed-design-2026-10.md §3.1、§3.2）。
 * 放喺「江湖」分頁；抽卡結果用線裝秘笈啟封（HighlightFx codex），玩法結算沿用現行核心。
 */
export function InkGachaPanel({ state, onEquipRequest }: Props) {
  const meta = useAncestryStore((s) => s.meta);
  const lastPull = useAncestryStore((s) => s.lastPull);
  const lastPullSource = useAncestryStore((s) => s.lastPullSource);
  const gachaPull = useAncestryStore((s) => s.gachaPull);
  const setWish = useAncestryStore((s) => s.setWish);
  const selectPool = useAncestryStore((s) => s.selectSchoolPool);
  // meta 改咗（領完）會重新 render；跨日要重開秘笈閣先刷新，夠用
  const combatBusy = useLifeStore((s) => Boolean(s.state?.pendingCombat || s.combatReplay));
  const [banner, setBanner] = useState<BannerId>('jianghu');
  const [view, setView] = useState<'draw' | 'shelf'>('draw');
  const [fx, setFx] = useState<HighlightConfig | null>(null);
  const [sheet, setSheet] = useState<'info' | 'catalog' | 'wish' | 'results' | 'school' | 'pack' | null>(null);
  const surfaceRef=useRef<HTMLElement>(null);
  useLayoutEffect(()=>inkSurfaceIn(surfaceRef.current),[view,banner]);
  const pullGate = useRef(false);
  const closeFx = () => { setFx(null); pullGate.current = false; };

  const jade = meta.jade ?? { free: 0, paidTest: 0 };
  const b = bannerState(structuredClone(meta), banner);
  const pool = activeSchoolGachaPool(meta, banner);
  const odds = gachaBaseOdds(meta, banner);
  const percent = (rate: number) => `${Number((rate * 100).toFixed(3))}%`;
  const school = SCHOOLS.find(school => school.id === pool.school)!;
  const schoolPacks = schoolGachaPools(banner, pool.school);
  const resultPool = lastPullSource ? schoolGachaPools(lastPullSource.banner).find(p => p.id === lastPullSource.poolId) : undefined;
  const canPay = (n: number) => spendableJade(meta, banner) >= GACHA_COST_PER_PULL * n;
  const manuals = meta.manuals ?? {};
  /** 收藏狀態：外功按卷數，其他按有冇 */
  const ownLine = (id: string) => {
    if (!manuals[id]) return { got: false, text: '未得', pct: 0 };
    if (!hasVolumes(id)) return { got: true, text: '已得', pct: 0 };
    const n = collectionVolumes(meta, id).length;
    return { got: true, text: `已得 ${n}／${VOLUME_COUNT}卷`, pct: n / VOLUME_COUNT * 100 };
  };
  const ownedCount = (ids: readonly string[]) => ids.filter(id => manuals[id]).length;
  const schoolArts = (id: typeof pool.school) => [...new Set(schoolGachaPools(banner, id).flatMap(p => p.arts))];
  const kindSeal = (id: string) => { const k = getSkillDef(id)!.kind; return k === 'external' ? '外' : k === 'internal' ? '內' : '輕'; };
  const artTile = (id: string) => {
    const def = getSkillDef(id)!, own = ownLine(id), cross = primarySchoolOfSkill(def) !== pool.school;
    return <li key={id} className="ink-codex-art-tile" data-premium={def.premium ? '1' : undefined} data-kind={def.kind}>
      <span className="ink-codex-kind-seal" aria-label={skillKindLabel(def.kind)}>{kindSeal(id)}</span>
      <strong>{skillLabel(id)}</strong>
      <small className={own.got ? 'is-got' : undefined}>{own.text}{def.premium ? ' · 珍本' : ''}</small>
      {own.pct > 0 && <i className="ink-codex-art-bar" style={{ '--own': `${own.pct}%` } as CSSProperties} aria-hidden />}
      {cross && <InkSkillSchools id={id} />}
    </li>;
  };
  const equippedArts = equippedMartialArts(state.character);
  const canEquip = state.phase === 'playing' && state.character.alive && !combatBusy;

  // 結果只導向人物武學頁；玩家指定欄位之後先學習及裝備。
  const equipControl = (id: string, ready = true, className = '') => {
    if (!getSkillDef(id)) return null;
    const equipped = equippedArts.includes(id);
    return <div className={`ink-pull-equip ${className}`}>
      <span className="ink-pull-replaces">{equipped ? '已裝備，可前往調整' : '前往人物頁選擇裝備欄位'}</span>
      <button type="button" className="ink-btn ink-btn--quiet ink-pull-equip-btn"
        disabled={!canEquip || !ready || !manuals[id]}
        aria-label={`馬上裝備：${skillLabel(id)}`} onClick={() => { closeFx(); onEquipRequest(id); playInkTap(); }}>馬上裝備</button>
    </div>;
  };

  const doPull = (n: number) => {
    if (pullGate.current || combatBusy || state.phase !== 'playing' || !state.character.alive) return;
    pullGate.current = true;
    const res = gachaPull(banner, n);
    if (!res) { pullGate.current = false; return; }
    playInkTap();
    const cfg = gachaHighlight(res, skillLabel, id => {
      const def = getSkillDef(id), flow = SCHOOLS.find(s => s.id === primarySchoolOfSkill(def));
      return `${skillKindLabel(def!.kind)} · ${flow?.name ?? ''} · ${def?.flavor ?? ''}`;
    }, useAncestryStore.getState().meta.jade ?? jade);
    if (cfg) setFx(cfg); else pullGate.current = false;
  };

  return (
    <section ref={surfaceRef} id="ink-gacha" className={`ink-panel ink-gacha ink-codex-page is-${banner}`} aria-label="秘笈閣">
      <header className="ink-codex-heading">
        <div><small>藏天下武學</small><h3>{view === 'shelf' ? '秘笈藏本' : '秘笈閣'}</h3></div>
        <div className="ink-codex-heading-actions">
          <button type="button" onClick={() => setSheet('info')} aria-label="卡池詳情">池規</button>
          <button type="button" onClick={() => setView(view === 'shelf' ? 'draw' : 'shelf')} aria-pressed={view === 'shelf'}>{view === 'shelf' ? '返回抽取' : <>秘笈收藏 <b>{Object.keys(manuals).length}</b></>}<small>書頁 {(meta.pages ?? 0).toLocaleString('zh-Hant')}頁</small></button>
        </div>
      </header>
      <div className="ink-codex-wallet" aria-label="玉石餘額">
        <span><InkIcon name="jade" size={18} />免費 <b>{jade.free.toLocaleString('zh-Hant')}</b></span>
        {jade.paidTest > 0 && <span><InkIcon name="jade-paid" size={18} />舊額度 <b>{jade.paidTest.toLocaleString('zh-Hant')}</b></span>}
      </div>
      {view === 'draw' && <div className="ink-codex-draw">
        <div className="ink-codex-banners" role="tablist" aria-label="卡池">
          {BANNER_IDS.map(id => <button key={id} type="button" role="tab" aria-selected={banner === id} onClick={() => setBanner(id)}>
            <strong>{BANNERS[id].name}</strong><small>{id === 'jianghu' ? '江湖武學' : '珍本奇功'}</small>
          </button>)}
        </div>
        <div className="ink-codex-volume">
          <button className="ink-codex-school-picker" type="button" aria-label="選擇抽卡流派" onClick={() => setSheet('school')}><span>{school.name}</span><span aria-hidden="true">⌄</span></button>
          {schoolPacks.length > 1 ? <button className="ink-codex-pack-picker" type="button" aria-label="選擇流派小冊" onClick={() => setSheet('pack')}>第{pool.part}冊 ⌄</button> : <span>第{pool.part}冊</span>}
          <button type="button" onClick={() => setSheet('catalog')}>本冊 {pool.arts.length} 門 ›</button>
        </div>
        <div className="ink-codex-theatre">
          <div className="ink-codex-poem" aria-hidden><span>外功分七卷</span><span>跨派可配搭</span></div>
          <InkJianghuComicScene kind="library" premium={banner === 'zhenben'} />
          <span className="ink-codex-edition">{banner === 'zhenben' ? '珍本藏卷' : '江湖藏卷'}<small>第{pool.part}冊 · {pool.arts.length}門</small></span>
          <span className="ink-codex-theatre-note">{school.focus}</span>
        </div>
        <button type="button" className={`ink-codex-wish${b.wish ? ' has-wish' : ''}`} onClick={() => setSheet('wish')} aria-label={`心願：${b.wish ? skillLabel(b.wish) : '未選擇'}`}>
          <span className="ink-codex-wish-seal">願</span>
          <span><small>心願武學</small><strong>{b.wish ? skillLabel(b.wish) : '選擇一門心願武學'} ›</strong></span>
          <span className="ink-codex-pity"><b>{b.sinceWish}<small>／{GACHA_WISH_PITY}</small></b><small>{b.wish ? `再抽${Math.max(0, GACHA_WISH_PITY - b.sinceWish)}次必出` : '選定後套用保底'}</small></span>
          <i className="ink-codex-pity-track" style={{ '--pity': `${Math.min(100,b.sinceWish/GACHA_WISH_PITY*100)}%` } as CSSProperties} aria-hidden />
        </button>
        <p className="ink-codex-probability">一般抽取：武學 {GACHA_ART_RATE*100}% · 書頁 {(1-GACHA_ART_RATE)*100}%（{GACHA_PAGES_PER_PULL}頁）</p>
        <div className="ink-codex-pulls">
          {[1,10].map(n => <button key={n} type="button" aria-describedby="ink-codex-availability" disabled={!canPay(n) || !!fx || combatBusy} onClick={() => doPull(n)}>
            <span>{n === 1 ? '抽一次' : '抽十次'}</span><small><InkIcon name={banner === 'zhenben' ? 'jade-paid' : 'jade'} size={18} />{GACHA_COST_PER_PULL*n} 玉石</small>
          </button>)}
        </div>
        <p id="ink-codex-availability" className="ink-codex-availability" role="status">{combatBusy ? '交手結束後可抽取' : !canPay(1) ? `單抽尚欠 ${(GACHA_COST_PER_PULL - spendableJade(meta, banner)).toLocaleString('zh-Hant')} 玉石` : !canPay(10) ? `十連尚欠 ${(GACHA_COST_PER_PULL * 10 - spendableJade(meta, banner)).toLocaleString('zh-Hant')} 玉石` : ''}</p>
        <p className="ink-codex-fineprint">{banner === 'jianghu' ? '本池不產出珍本' : '可出珍本奇功'}</p>
        {lastPull?.length ? <button type="button" className="ink-codex-last" onClick={() => setSheet('results')}>上次抽取 {lastPull.length} 份 · 查看結果 ›</button> : null}
      </div>}
      {view === 'shelf' && <InkGachaCollection state={state} onDraw={() => setView('draw')}/>}
      {sheet && <GachaSheet title={sheet === 'info' ? '卡池詳情' : sheet === 'catalog' ? '本冊可得武學' : sheet === 'wish' ? '心願祈福' : sheet === 'school' ? '六派藏卷' : sheet === 'pack' ? '選擇流派小冊' : '上次入藏'} onClose={() => setSheet(null)}>
        {sheet === 'info' && <>
          {BANNER_IDS.map(id => <p key={id}><b>{BANNERS[id].name}</b>：{BANNERS[id].blurb}</p>)}
          <p>每抽 {GACHA_COST_PER_PULL} 玉石；設定心願後 {GACHA_WISH_PITY} 抽內必出心願。外功分七卷，抽中外功時出一卷。</p>
          <p>非保底抽取：{GACHA_ART_RATE*100}%武學、{(1-GACHA_ART_RATE)*100}%書頁；每份書頁＋{GACHA_PAGES_PER_PULL}頁，抽中後直接入帳。抽到書頁同樣推進心願保底，第{GACHA_WISH_PITY}抽必出已設定的心願。</p>
          <p>書頁即秘笈碎片，累積{PAGES_PER_EXCHANGE}頁可到秘笈收藏兌換一般江湖武學，不能兌換珍本。十連按十抽依次結算；未觸及心願保底時，不保證獲得武學。</p>
          <div className="ink-codex-odds" aria-label="本冊實際機率">
            <p><b>目前選擇：{BANNERS[banner].name} · 第{pool.part}冊</b></p>
            <p>未觸發保底時，每抽武學 {percent(odds.art)}、書頁 {percent(odds.pages)}。</p>
            {banner === 'zhenben' && <p>其中珍本武學為每抽 {percent(odds.premium)}；此數值已計入目前心願設定。</p>}
            <p>{b.wish ? `心願「${skillLabel(b.wish)}」為每抽 ${percent(odds.wish)}。` : '尚未設定心願，不會觸發心願保底。'}</p>
            <p>心願保底保證指定武學，不保證新卷；外功每次隨機獲得一卷。十連沒有額外折扣或獨立保證。</p>
          </div>
          <p>更換流派／小冊保留保底；心願不在新冊時須重新選擇。武學可跨派裝備。</p>
        </>}
        {sheet === 'school' && <><div className="ink-codex-school-grid" role="group" aria-label="抽卡流派">{SCHOOLS.map(sc => {
          const arts = schoolArts(sc.id), on = sc.id === pool.school;
          return <button type="button" key={sc.id} aria-pressed={on} aria-label={`選${sc.name}流派`} onClick={() => { selectPool(banner, schoolGachaPools(banner, sc.id)[0]!.id); setSheet(null); }}>
            {on && <span className="ink-codex-current">目前</span>}
            <InkIcon name={SCHOOL_ICONS[sc.id]} size={52} label="" /><strong>{sc.name}</strong><small>{sc.focus}</small><small className="ink-codex-own">已得 {ownedCount(arts)}／{arts.length}</small>
          </button>;
        })}</div><p className="ink-codex-sheet-foot">只決定抽卡範圍；裝備可以跨派配搭。</p></>}
        {sheet === 'pack' && <><p className="ink-codex-sheet-foot">{school.name} · 換冊保留保底；心願不在新冊要重選。</p><div className="ink-codex-pack-rows">{[...schoolPacks].sort((a, b) => a.part - b.part).map(pack => {
          const on = pack.id === pool.id;
          return <button type="button" key={pack.id} aria-pressed={on} aria-label={`第${pack.part}冊`} onClick={() => { selectPool(banner, pack.id); setSheet(null); }}>
            <span className="ink-codex-pack-seal">第{pack.part}<br />冊</span>
            <span><strong>{pack.arts.length}門武學</strong><small>已得 {ownedCount(pack.arts)} · {pack.arts.slice(0, 4).map(skillLabel).join('、')}{pack.arts.length > 4 ? '……' : ''}</small></span>
            {on ? <span className="ink-codex-current-text">目前</span> : <span className="ink-codex-pack-go">換此冊</span>}
          </button>;
        })}</div></>}
        {sheet === 'catalog' && <>
          <div className="ink-codex-catalog-head"><InkIcon name={SCHOOL_ICONS[pool.school]} size={40} label="" /><span><strong>{school.name} · 第{pool.part}冊</strong><small>{school.blurb} · {pool.arts.length}門 · 已得 {ownedCount(pool.arts)}門</small></span></div>
          {(() => {
            const ext = pool.arts.filter(id => getSkillDef(id)?.kind === 'external'), rest = pool.arts.filter(id => getSkillDef(id)?.kind !== 'external');
            return <>
              {ext.length > 0 && <><h4 className="ink-codex-catalog-sub">外功</h4><ul className="ink-codex-art-grid">{ext.map(artTile)}</ul></>}
              {rest.length > 0 && <><h4 className="ink-codex-catalog-sub">內功・輕功</h4><ul className="ink-codex-art-grid">{rest.map(artTile)}</ul></>}
            </>;
          })()}
        </>}
        {sheet === 'wish' && <><p>選擇本冊心願；現有保底進度保留。</p><div className="ink-codex-wish-options">{wishPool(banner,meta).map(id => <button key={id} type="button" data-premium={getSkillDef(id)?.premium ? '1' : undefined} aria-pressed={b.wish === id} onClick={() => { setWish(banner,id); setSheet(null); }}><strong>{skillLabel(id)}</strong><small>{skillKindLabel(getSkillDef(id)!.kind)}</small></button>)}</div></>}
        {sheet === 'results' && <>
          <p aria-label="抽取結果來源">上次抽取：{resultPool ? `${SCHOOLS.find(s => s.id === resultPool.school)?.name} · ${BANNERS[resultPool.banner].name} 第${resultPool.part}冊` : '秘笈入藏'}{resultPool && resultPool.id !== pool.id ? '（目前已切換小冊）' : ''}</p>
          <ul className="ink-pull-results" aria-label="抽卡結果">{lastPull?.map((r,i) => r.kind === 'pages'
            ? <li key={`pages-${i}`} className="ink-pull-card" data-reward-kind="pages"><strong className="ink-pull-name">書頁 ×{r.pages}</strong><span>秘笈碎片 · 已入帳{r.pages}頁</span><p>到秘笈收藏累積{PAGES_PER_EXCHANGE}頁可兌換一般江湖武學。</p></li>
            : <li key={`${r.id}-${i}`} className={`ink-pull-card${r.isPremium ? ' is-premium' : ''}${r.isWish ? ' is-wish' : ''}`} data-reward-kind="art">
              <strong className="ink-pull-name">{r.vol ? volumeLabel(r.id,r.vol) : skillLabel(r.id)}</strong><InkSkillSchools id={r.id} /><span>{skillKindLabel(getSkillDef(r.id)!.kind)} · {r.isPremium ? '珍本' : '江湖'} · {r.isNew ? '新得' : '重複'}{r.isWish ? ' · 心願' : ''}</span>{equipControl(r.id)}
            </li>)}</ul>
        </>}
      </GachaSheet>}
      {fx && <InkGachaReveal config={fx} onDone={closeFx} renderAction={(card,ready) => {
        const result = lastPull?.[fx.rewards.findIndex(reward => reward.id === card.id)];
        if (!result) return null;
        if (result.kind === 'pages') return <div className="ink-pull-equip ink-pull-equip--reveal">
          <span className="ink-pull-replaces">書頁已入帳 · {PAGES_PER_EXCHANGE}頁可換一般江湖武學</span>
          <button type="button" className="ink-btn ink-btn--quiet ink-pull-equip-btn" disabled={!ready}
            onClick={() => { closeFx(); setView('shelf'); }}>查看書頁兌換</button>
        </div>;
        return equipControl(result.id,ready,'ink-pull-equip--reveal');
      }} />}
    </section>
  );
}
