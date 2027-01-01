import { artBreakProgress, artBreaks } from '@core/life/artBreak';
import { ART_BREAK_BONUS } from '@data/redesign/gateParams';
import { useRef, useState } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { getSkillDef, skillKindLabel, skillLabel } from '@data/skills/catalog';
import { VOLUME_COUNT, hasVolumes, volumeLabel } from '@data/skills/volumes';
import { PAGES_PER_DUPLICATE, PAGES_PER_EXCHANGE, TEST_SILVER_SINKS } from '@data/redesign/testParams';
import { SCHOOLS, primarySchoolOfSkill, type SchoolId } from '@data/redesign/schools';
import { FREE_POOL, manualUpgradeCost, manualUpgradeSilver, pageIronLeft, silverPagesLeft } from '@core/life/gacha';
import { MANUAL_STAR_PAGE_COSTS, MANUAL_STAR_SILVER_COSTS, PAGES_TO_IRON } from '@data/redesign/martialEconomyParams';
import { PAGES_TO_PROFICIENCY } from '@data/redesign/growthCaps';
import { rankName, skillAdvancePercent } from '@core/life/martialRanks';
import { canStudyWithPages } from '@core/life/pagePractice';
import { artGrade, gradeRank } from '@data/redesign/grades';
import { collectionVolumes } from '@core/life/volumes';
import { useAncestryStore } from '../../store/ancestryStore';
import { InkArtRow, ArtOwnStatus } from './InkArtList';
import { InkIcon } from './InkIcon';
import { InkSchoolTabs, InkSkillSchools } from './InkSchoolTabs';
import { InkMartialDetails } from './InkMartialDetails';
import { GachaSheet } from './InkGachaReveal';
import './martial-screen.css';

const BREAK_NUMERALS = ['', '一', '二', '三', '四', '五'];

/** 家藏先看藏本；兌換、規則及養成分開點入，預覽不扣資源。 */
export function InkGachaCollection({ state, onDraw }: { state: LifeGameState; onDraw: () => void }) {
  const meta = useAncestryStore(s => s.meta);
  const exchange = useAncestryStore(s => s.exchangePages);
  const buySilverPages = useAncestryStore(s => s.buySilverPages);
  const buyPageIron = useAncestryStore(s => s.buyPageIron);
  const upgrade = useAncestryStore(s => s.upgradeManual);
  const pulp = useAncestryStore(s => s.pulpManual);
  const learn = useAncestryStore(s => s.learnManual);
  const breakOne = useAncestryStore(s => s.breakArt);
  const study = useAncestryStore(s => s.studyManual);
  const [sheet, setSheet] = useState<'exchange' | 'rules' | 'filter' | 'detail' | null>(null);
  const [school, setSchool] = useState<SchoolId | 'all'>('all');
  const [detail, setDetail] = useState('');
  const [swap, setSwap] = useState('');
  const [volume, setVolume] = useState(0);
  const [choosing, setChoosing] = useState(false);
  const [receipt, setReceipt] = useState('');
  const submit = useRef(false);
  const manuals = meta.manuals ?? {};
  const pages = meta.pages ?? 0;
  const shelf = Object.entries(manuals).sort(([a], [b]) => gradeRank(artGrade(b)) - gradeRank(artGrade(a)) || skillLabel(a).localeCompare(skillLabel(b), 'zh-Hant'));
  const visible = shelf.filter(([id]) => school === 'all' || primarySchoolOfSkill(getSkillDef(id)) === school);
  const swapOptions = FREE_POOL.filter(id => hasVolumes(id) ? collectionVolumes(meta, id).length < VOLUME_COUNT : !manuals[id]);
  const missing = Array.from({ length: VOLUME_COUNT }, (_, i) => i + 1).filter(v => !collectionVolumes(meta, swap).includes(v));
  const canExchange = swapOptions.includes(swap) && (!hasVolumes(swap) || missing.includes(volume)) && pages >= PAGES_PER_EXCHANGE;
  const silverLeft = silverPagesLeft(meta, Date.now());
  const book = manuals[detail];
  const upgradeCost = manualUpgradeCost(meta, detail);
  const upgradeSilver = manualUpgradeSilver(meta, detail);
  const breaking = artBreakProgress(meta, detail);
  const ironLeft = pageIronLeft(meta, Date.now());
  const money = state.character.money;
  const openExchange = () => { setSwap(''); setVolume(0); setChoosing(false); setReceipt(''); submit.current = false; setSheet('exchange'); };
  const confirmExchange = () => {
    if (submit.current || !canExchange) return;
    submit.current = true;
    const label = hasVolumes(swap) ? volumeLabel(swap, volume) : skillLabel(swap);
    exchange(swap, hasVolumes(swap) ? volume : undefined);
    // 核心為唯一結算來源；只有真入藏才顯示收據，不假裝發獎成功。
    if (useAncestryStore.getState().meta !== meta && (hasVolumes(swap) ? collectionVolumes(useAncestryStore.getState().meta, swap).includes(volume) : Boolean(useAncestryStore.getState().meta.manuals?.[swap]))) {
      setReceipt(`${label}已入藏`); setSwap(''); setVolume(0);
    } else { submit.current = false; }
  };
  return <div className="ink-codex-collection">
    <div className="ink-codex-collection-tools">
      <button type="button" onClick={openExchange}><InkIcon name="scroll" size={28}/><span><strong>書頁兌換</strong><small>{pages.toLocaleString('zh-Hant')} 頁 · 每次 {PAGES_PER_EXCHANGE} 頁</small></span><span aria-hidden="true">›</span></button>
      <button type="button" onClick={() => setSheet('rules')}><InkIcon name="fan" size={24}/><span>入藏說明</span></button>
    </div>
    <div className="ink-codex-collection-heading"><strong>秘笈藏本 <b>{visible.length}</b></strong><button type="button" onClick={() => setSheet('filter')}>流派：{school === 'all' ? '全部' : SCHOOLS.find(s => s.id === school)?.name} ⌄</button></div>
    <div className="ink-codex-collection-list">
      {visible.length ? <ul className="ink-art-list ink-codex-library-list">{visible.map(([id, entry]) =>
        <InkArtRow key={id} id={id} meta={meta} onClick={() => { setDetail(id); setSheet('detail'); }}
          extra={<span className="ink-art-shelf"><ArtOwnStatus id={id} meta={meta} /><small>{entry.stars}階{state.character.skills.includes(id) ? ' · 已學' : ''}</small></span>} />
      )}</ul> : <div className="ink-codex-empty"><InkIcon name="scroll" size={48}/><h4>{shelf.length ? '此流派尚無藏本' : '尚無秘笈藏本'}</h4><p>抽取所得與書頁兌換的秘笈，均在此保留。</p><button type="button" className="ink-btn" onClick={shelf.length ? () => setSchool('all') : onDraw}>{shelf.length ? '查看全部藏本' : '返回抽取'}</button></div>}
    </div>
    {sheet === 'filter' && <GachaSheet title="收藏流派" onClose={() => setSheet(null)}><InkSchoolTabs value={school} allowAll label="收藏流派分類" onChange={id => { setSchool(id); setSheet(null); }}/></GachaSheet>}
    {sheet === 'rules' && <GachaSheet title="入藏說明" onClose={() => setSheet(null)}>
      <h4>卷次與收藏</h4><p>外功分七卷，一卷為一招。已獲秘笈保留在收藏中；收藏卷次與目前已學卷次分開顯示。</p>
      <h4>書頁與重複</h4><p>重複秘笈自動轉為 {PAGES_PER_DUPLICATE} 書頁。書頁可兌換銀、金武學，亦可在藏本詳情研習已學武學，增進熟練；與人物頁指定武學的殘譜分開計算。舊存檔保留的重複本，可在藏本詳情轉頁。</p>
      <h4>武學突破</h4><p>玉、鑽外功集齊七卷後，再得的重複冊會儲起，用來突破，最多五重，每重威力增加{Math.round(ART_BREAK_BONUS * 100)}%。</p>
      <h4>藏本升階</h4><p>依次消耗{MANUAL_STAR_PAGE_COSTS.join('／')}書頁，第四、五階另需{MANUAL_STAR_SILVER_COSTS.filter(n => n > 0).map(n => n.toLocaleString('zh-Hant')).join('／')}兩銀；每階效果增加10%。</p>
    </GachaSheet>}
    {sheet === 'detail' && book && <GachaSheet title={skillLabel(detail)} onClose={() => setSheet(null)} footer={<div className="ink-codex-manual-actions">
      {!state.character.skills.includes(detail) && <button type="button" className="ink-btn ink-btn--primary" onClick={() => learn(detail)}>學習</button>}
      <button type="button" className="ink-btn" disabled={upgradeCost === null || pages < (upgradeCost ?? Infinity) || money < upgradeSilver} onClick={() => upgrade(detail)}>{upgradeCost === null ? '藏本已滿階' : `升階 · ${upgradeCost}頁${upgradeSilver ? `＋${upgradeSilver.toLocaleString('zh-Hant')}兩` : ''}`}</button>
      {breaking && <button type="button" className="ink-btn" disabled={breaking.have < breaking.need} onClick={() => breakOne(detail)}>突破 · {breaking.need}冊</button>}
      {canStudyWithPages(state, detail) && <button type="button" className="ink-btn" disabled={pages < PAGES_TO_PROFICIENCY.pages} onClick={() => study(detail)}>研習 · {PAGES_TO_PROFICIENCY.pages}頁</button>}
      <button type="button" className="ink-btn" disabled={book.copies < 1} onClick={() => pulp(detail)}>舊重複本轉頁{book.copies ? ` · ${book.copies}本` : ''}</button>
      <p role="status">現有書頁 {pages.toLocaleString('zh-Hant')} 頁{breaking ? ` · 重複冊 ${breaking.have}` : ''}{canStudyWithPages(state, detail) ? ` · ${rankName(state.character.skillRanks[detail] ?? 0)} ${skillAdvancePercent(state.character, detail) ?? 0}%` : ''}{artBreaks(meta, detail) ? ` · 已突破${BREAK_NUMERALS[artBreaks(meta, detail)]}重` : ''}{upgradeCost !== null && pages < upgradeCost ? ` · 尚欠 ${upgradeCost - pages} 頁升階` : ''}{upgradeCost !== null && money < upgradeSilver ? ` · 尚欠 ${(upgradeSilver - money).toLocaleString('zh-Hant')} 兩` : ''}</p>
    </div>}><InkSkillSchools id={detail}/><InkMartialDetails character={state.character} collection={meta} id={detail}/></GachaSheet>}
    {sheet === 'exchange' && <GachaSheet title={choosing ? '選擇兌換武學' : '書頁兌換'} onClose={() => setSheet(null)} footer={!choosing && <div className="ink-codex-exchange-confirm">
      <p role="status">{receipt || (!swap ? '先選擇武學，再確認兌換。' : pages < PAGES_PER_EXCHANGE ? `尚欠 ${PAGES_PER_EXCHANGE - pages} 書頁` : `本次使用 ${PAGES_PER_EXCHANGE} 書頁`)}</p>
      <button type="button" className="ink-btn ink-btn--primary" disabled={!canExchange || Boolean(receipt)} onClick={confirmExchange}>確認兌換</button>
    </div>}>
      {choosing ? <><button type="button" className="ink-btn" onClick={() => setChoosing(false)}>返回書頁兌換</button><p>只列尚未集齊的銀、金武學。</p><div className="ink-codex-exchange-options">{swapOptions.map(id => <button type="button" key={id} data-exchange-art={id} aria-pressed={swap === id} onClick={() => { setSwap(id); setVolume(Array.from({ length: VOLUME_COUNT }, (_, i) => i + 1).find(v => !collectionVolumes(meta, id).includes(v)) ?? 0); setChoosing(false); setReceipt(''); submit.current = false; }}><strong>{skillLabel(id)}</strong><small>{skillKindLabel(getSkillDef(id)!.kind)}{hasVolumes(id) ? ` · 已得 ${collectionVolumes(meta, id).length}／7卷` : ' · 整門兌換'}</small></button>)}</div>{!swapOptions.length && <p>銀、金武學已全數入藏。</p>}</> : <>
        <p className="ink-codex-resource">現有書頁 <strong>{pages.toLocaleString('zh-Hant')}</strong> · 每次 {PAGES_PER_EXCHANGE} 頁</p>
        <button type="button" className="ink-codex-exchange-choose" onClick={() => { setChoosing(true); setReceipt(''); }}>選擇兌換武學 <strong>{swap ? skillLabel(swap) : '尚未選擇'} ›</strong></button>
        {hasVolumes(swap) && <div className="ink-codex-exchange-volumes" role="group" aria-label="選擇兌換卷次">{Array.from({ length: VOLUME_COUNT }, (_, i) => i + 1).map(v => <button type="button" key={v} disabled={!missing.includes(v)} aria-pressed={volume === v} onClick={() => setVolume(v)}>{volumeLabel(swap, v)}<small>{missing.includes(v) ? volume === v ? '已選擇' : '未得' : '已入藏'}</small></button>)}</div>}
        <p>每次自選一卷未持有的外功；內功及身法按整門兌換。已收錄的卷不會重複扣頁。</p>
        <section className="ink-codex-silver"><h4>銀兩換書頁</h4><p>今世銀兩 {state.character.money.toLocaleString('zh-Hant')} 兩 · 今日餘 {silverLeft} 次</p><button type="button" className="ink-btn" disabled={silverLeft <= 0 || state.character.money < TEST_SILVER_SINKS.pagesSilverCost} onClick={buySilverPages}>{silverLeft <= 0 ? '今日已換完' : `${TEST_SILVER_SINKS.pagesSilverCost}兩換${TEST_SILVER_SINKS.pagesPerExchange}頁`}</button>{silverLeft > 0 && state.character.money < TEST_SILVER_SINKS.pagesSilverCost && <small>尚欠 {TEST_SILVER_SINKS.pagesSilverCost - state.character.money} 兩</small>}</section>
        <section className="ink-codex-silver"><h4>書頁換淬鐵</h4><p>淬鐵 {state.character.quenchIron ?? 0} · 今日餘 {ironLeft} 次</p><button type="button" className="ink-btn" disabled={ironLeft <= 0 || pages < PAGES_TO_IRON.pages} onClick={buyPageIron}>{ironLeft <= 0 ? '今日已換完' : `${PAGES_TO_IRON.pages}頁換${PAGES_TO_IRON.iron}淬鐵`}</button>{ironLeft > 0 && pages < PAGES_TO_IRON.pages && <small>尚欠 {PAGES_TO_IRON.pages - pages} 頁</small>}</section>
      </>}
    </GachaSheet>}
  </div>;
}
