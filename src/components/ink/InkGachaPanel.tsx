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
import { BANNERS, bannerState, spendableJade, pullCostSplit, wishPool, type BannerId } from '@core/life/gacha';
import { useAncestryStore } from '../../store/ancestryStore';
import { useLifeStore } from '../../store/lifeStore';
import { playInkTap } from '../../audio/inkAudio';
import type { HighlightConfig } from '../../fx/highlight';
import { InkIcon } from './InkIcon';
import { gachaHighlight } from '../../fx/highlight/fromGame';
import { InkSkillSchools } from './InkSchoolTabs';
import { InkSchoolEmblem, QinglingBannerMotion, schoolBannerUrl } from './InkSchoolEmblem';
import { InkArtTraits, InkSchoolCounter } from './InkArtTraits';
import { InkArtRow } from './InkArtList';
import { InkGrade, gradeTextClass } from './InkGrade';
import { artGrade, GRADE_LABEL } from '@data/redesign/grades';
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
  const [sheet, setSheet] = useState<'info' | 'catalog' | 'wish' | 'results' | 'school' | 'art' | null>(null);
  const [artId, setArtId] = useState('');
  const [kindTab, setKindTab] = useState<'all' | 'external' | 'internal' | 'qinggong'>('all');
  const [back, setBack] = useState<'catalog' | 'wish' | null>(null);
  const openArt = (id: string, from: 'catalog' | 'wish') => { setArtId(id); setBack(from); setSheet('art'); };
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
  const resultPool = lastPullSource ? schoolGachaPools(lastPullSource.banner).find(p => p.id === lastPullSource.poolId) : undefined;
  const canPay = (n: number) => spendableJade(meta, banner) >= GACHA_COST_PER_PULL * n;
  const manuals = meta.manuals ?? {};
  const ownedCount = (ids: readonly string[]) => ids.filter(id => manuals[id]).length;
  const schoolArts = (id: typeof pool.school) => [...new Set(schoolGachaPools(banner, id).flatMap(p => p.arts))];
  const wishIds = wishPool(banner, meta);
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
      <div className="ink-codex-wallet" aria-label="玉石及翡翠餘額">
        <span><InkIcon name="jade" size={18} />玉石 <b>{jade.free.toLocaleString('zh-Hant')}</b></span>
        <span><InkIcon name="jade-paid" size={18} />翡翠 <b>{jade.paidTest.toLocaleString('zh-Hant')}</b></span>
      </div>
      {view === 'draw' && <div className="ink-codex-draw">
        <div className="ink-codex-banners" role="tablist" aria-label="卡池">
          {BANNER_IDS.map(id => <button key={id} type="button" role="tab" aria-selected={banner === id} onClick={() => setBanner(id)}>
            <strong>{BANNERS[id].name}</strong><small>{id === 'jianghu' ? '銀・金' : '玉・鑽'}</small>
          </button>)}
        </div>
        <div className="ink-codex-volume">
          <button className="ink-codex-school-picker" type="button" aria-label="選擇抽卡流派" onClick={() => setSheet('school')}><InkSchoolEmblem school={school.id} size={28} /><span>{school.name}</span><span aria-hidden="true">⌄</span></button>
          <button type="button" onClick={() => setSheet('catalog')}>本派 {pool.arts.length} 門 ›</button>
        </div>
        <div className="ink-codex-theatre">
          <div className="ink-codex-poem" aria-hidden><span>外功分七卷</span><span>跨派可配搭</span></div>
          <InkJianghuComicScene kind="library" premium={banner === 'zhenben'} />
          <span className="ink-codex-edition">{banner === 'zhenben' ? '珍本藏卷' : '江湖藏卷'}<small>{school.name} · {pool.arts.length}門</small></span>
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
            <span>{n === 1 ? '抽一次' : '抽十次'}</span><small>{(({ jade: j, feicui: f }) => <>{j > 0 && <><InkIcon name="jade" size={18} />{j} 玉石</>}{f > 0 && <><InkIcon name="jade-paid" size={18} />{f} 翡翠</>}</>)(pullCostSplit(meta, banner, n))}</small>
          </button>)}
        </div>
        <p id="ink-codex-availability" className="ink-codex-availability" role="status">{combatBusy ? '交手結束後可抽取' : !canPay(1) ? `單抽尚欠 ${(GACHA_COST_PER_PULL - spendableJade(meta, banner)).toLocaleString('zh-Hant')} 玉石` : !canPay(10) ? `十連尚欠 ${(GACHA_COST_PER_PULL * 10 - spendableJade(meta, banner)).toLocaleString('zh-Hant')} 玉石` : ''}</p>
        <p className="ink-codex-fineprint">{banner === 'jianghu' ? '只出銀、金武學' : '只出玉、鑽武學'}</p>
        {lastPull?.length ? <button type="button" className="ink-codex-last" onClick={() => setSheet('results')}>上次抽取 {lastPull.length} 份 · 查看結果 ›</button> : null}
      </div>}
      {view === 'shelf' && <InkGachaCollection state={state} onDraw={() => setView('draw')}/>}
      {sheet && <GachaSheet title={sheet === 'info' ? '卡池詳情' : sheet === 'catalog' ? '本派可得武學' : sheet === 'wish' ? '心願祈福' : sheet === 'school' ? '三派藏卷' : sheet === 'art' ? '武學詳情' : '上次入藏'} onClose={() => setSheet(sheet === 'art' && back ? back : null)}>
        {sheet === 'info' && <>
          {BANNER_IDS.map(id => <p key={id}><b>{BANNERS[id].name}</b>：{BANNERS[id].blurb}</p>)}
          <p>每抽 {GACHA_COST_PER_PULL} 玉石，翡翠一枚抵玉石一枚；設定心願後 {GACHA_WISH_PITY} 抽內必出心願。外功分七卷，抽中外功時出一卷。</p>
          <p>非保底抽取：{GACHA_ART_RATE*100}%武學、{(1-GACHA_ART_RATE)*100}%書頁；每份書頁＋{GACHA_PAGES_PER_PULL}頁，抽中後直接入帳。抽到書頁同樣推進心願保底，第{GACHA_WISH_PITY}抽必出已設定的心願。</p>
          <p>書頁即秘笈碎片，累積{PAGES_PER_EXCHANGE}頁可到秘笈收藏兌換銀、金武學，不能兌換玉、鑽。十連按十抽依次結算；未觸及心願保底時，不保證獲得武學。</p>
          <div className="ink-codex-odds" aria-label="本派實際機率">
            <p><b>目前選擇：{BANNERS[banner].name} · {school.name}</b></p>
            <p>未觸發保底時，每抽武學 {percent(odds.art)}、書頁 {percent(odds.pages)}。</p>
            <p>其中{banner === 'jianghu' ? '金' : '鑽'}品每抽 {percent(odds.rare)}、{banner === 'jianghu' ? '銀' : '玉'}品每抽 {percent(odds.common)}；已計入目前心願設定。</p>
            <p>{b.wish ? `心願「${skillLabel(b.wish)}」為每抽 ${percent(odds.wish)}。` : '尚未設定心願，不會觸發心願保底。'}</p>
            <p>心願保底保證指定武學，不保證新卷；外功每次隨機獲得一卷。十連沒有額外折扣或獨立保證。</p>
          </div>
          <p>更換流派保留保底；心願不在新流派時須重新選擇。武學可跨派裝備。</p>
        </>}
        {sheet === 'school' && <><div className="ink-codex-school-grid" role="group" aria-label="抽卡流派">{SCHOOLS.map(sc => {
          const arts = schoolArts(sc.id), on = sc.id === pool.school;
          return <button type="button" key={sc.id} aria-pressed={on} aria-label={`選${sc.name}流派`} style={{ backgroundImage: `url(${schoolBannerUrl(sc.id)})` }} onClick={() => { selectPool(banner, schoolGachaPools(banner, sc.id)[0]!.id); setSheet(null); }}>
            {sc.id === 'qingling' && <QinglingBannerMotion />}
            {on && <span className="ink-codex-current">目前</span>}
            <InkSchoolEmblem school={sc.id} size={52} /><strong>{sc.name}</strong><small>{sc.focus}</small><small className="ink-codex-own">已得 {ownedCount(arts)}／{arts.length}</small>
          </button>;
        })}</div><InkSchoolCounter school={pool.school} /><p className="ink-codex-sheet-foot">只決定抽卡範圍；裝備可以跨派配搭。</p></>}
        {sheet === 'catalog' && <>
          <p className="ink-codex-sheet-foot ink-art-meta">{school.name} · {pool.arts.length}門 · 已得 {ownedCount(pool.arts)}</p>
          <div className="ink-art-tabs" role="tablist" aria-label="武學類別">{([['all', '全部'], ['external', '外功'], ['internal', '內功'], ['qinggong', '輕功']] as const).map(([k, label]) =>
            <button key={k} type="button" role="tab" aria-selected={kindTab === k} onClick={() => setKindTab(k)}>{label}</button>)}</div>
          {(() => {
            const of = (kind: string) => pool.arts.filter(id => getSkillDef(id)?.kind === kind);
            const groups: [string, string[]][] = kindTab === 'all'
              ? [['外功', of('external')], ['內功・輕功', [...of('internal'), ...of('qinggong')]]]
              : [[kindTab === 'external' ? '外功' : kindTab === 'internal' ? '內功' : '輕功', of(kindTab)]];
            return groups.filter(([, ids]) => ids.length).map(([label, ids]) => <section key={label}>
              <h4 className="ink-codex-catalog-sub">{label} <small>{ids.length}門</small></h4>
              <ul className="ink-art-list">{ids.map(id => <InkArtRow key={id} id={id} meta={meta} onClick={() => openArt(id, 'catalog')} />)}</ul>
            </section>);
          })()}
          {kindTab !== 'all' && !pool.arts.some(id => getSkillDef(id)?.kind === kindTab) && <p className="ink-codex-sheet-foot">本派沒有此類武學。</p>}
        </>}
        {sheet === 'art' && artId && (() => {
          const def = getSkillDef(artId)!, grade = artGrade(artId), vols = hasVolumes(artId) ? collectionVolumes(meta, artId) : [];
          const flow = SCHOOLS.find(sc => sc.id === primarySchoolOfSkill(def));
          return <div className="ink-art-detail">
            <h3 className={gradeTextClass(grade)}>{skillLabel(artId)} <InkGrade grade={grade} /></h3>
            <p className="ink-art-detail-sub">{skillKindLabel(def.kind)} · {flow?.name ?? '江湖'} · {GRADE_LABEL[grade]}品{manuals[artId] ? ' · 已入藏' : ''}</p>
            {def.flavor && <p>{def.flavor}</p>}
            <InkArtTraits id={artId} character={state.character} />
            {hasVolumes(artId) && <><h4 className="ink-codex-catalog-sub">七卷 <small>已得 {vols.length}</small></h4>
              <div className="ink-art-vols">{Array.from({ length: VOLUME_COUNT }, (_, i) => <span key={i} data-on={vols.includes(i + 1) || undefined}>{['一', '二', '三', '四', '五', '六', '七'][i]}</span>)}</div></>}
            <div className="ink-hs-actions">
              {wishIds.includes(artId) && <button type="button" className="ink-btn ink-btn--primary" disabled={b.wish === artId} onClick={() => { setWish(banner, artId); setSheet(back); }}>{b.wish === artId ? '已設心願' : '設為心願'}</button>}
              {manuals[artId] && <button type="button" className="ink-btn" disabled={!canEquip} onClick={() => { setSheet(null); onEquipRequest(artId); playInkTap(); }}>前往人物頁裝備</button>}
            </div>
          </div>;
        })()}
        {sheet === 'wish' && <><p className="ink-codex-sheet-foot ink-art-meta">{GACHA_WISH_PITY} 抽內必出心願 · 保底進度保留</p><ul className="ink-art-list">{wishIds.map(id => <InkArtRow key={id} id={id} meta={meta} selected={b.wish === id} onClick={() => openArt(id, 'wish')}
          action={<button type="button" className={`ink-art-action${b.wish === id ? ' is-on' : ''}`} disabled={b.wish === id} onClick={() => { setWish(banner, id); setSheet(null); }}>{b.wish === id ? '已設心願' : '設為心願'}</button>} />)}</ul></>}
        {sheet === 'results' && <>
          <p aria-label="抽取結果來源">上次抽取：{resultPool ? `${SCHOOLS.find(s => s.id === resultPool.school)?.name} · ${BANNERS[resultPool.banner].name}` : '秘笈入藏'}{resultPool && resultPool.id !== pool.id ? '（目前已切換流派）' : ''}</p>
          <ul className="ink-pull-results" aria-label="抽卡結果">{lastPull?.map((r,i) => r.kind === 'pages'
            ? <li key={`pages-${i}`} className="ink-pull-card" data-reward-kind="pages"><strong className="ink-pull-name">書頁 ×{r.pages}</strong><span>秘笈碎片 · 已入帳{r.pages}頁</span><p>到秘笈收藏累積{PAGES_PER_EXCHANGE}頁可兌換銀、金武學。</p></li>
            : <li key={`${r.id}-${i}`} className={`ink-pull-card${r.isPremium ? ' is-premium' : ''}${r.isWish ? ' is-wish' : ''}`} data-reward-kind="art">
              <strong className="ink-pull-name">{r.vol ? volumeLabel(r.id,r.vol) : skillLabel(r.id)}</strong><InkSkillSchools id={r.id} /><span>{skillKindLabel(getSkillDef(r.id)!.kind)} · {GRADE_LABEL[artGrade(r.id)]}品 · {r.isNew ? '新得' : '重複'}{r.isWish ? ' · 心願' : ''}</span>{equipControl(r.id)}
            </li>)}</ul>
        </>}
      </GachaSheet>}
      {fx && <InkGachaReveal config={fx} onDone={closeFx} renderAction={(card,ready) => {
        const result = lastPull?.[fx.rewards.findIndex(reward => reward.id === card.id)];
        if (!result) return null;
        if (result.kind === 'pages') return <div className="ink-pull-equip ink-pull-equip--reveal">
          <span className="ink-pull-replaces">書頁已入帳 · {PAGES_PER_EXCHANGE}頁可換銀、金武學</span>
          <button type="button" className="ink-btn ink-btn--quiet ink-pull-equip-btn" disabled={!ready}
            onClick={() => { closeFx(); setView('shelf'); }}>查看書頁兌換</button>
        </div>;
        return equipControl(result.id,ready,'ink-pull-equip--reveal');
      }} />}
    </section>
  );
}
