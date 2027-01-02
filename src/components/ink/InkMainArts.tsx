import { artGrade, GRADE_LABEL } from '@data/redesign/grades';
import { schoolSignature, topSchool, type SchoolSignature } from '@core/life/signature';
import { schoolName } from '@core/life/schoolCounter';
import { SCHOOLS } from '@data/redesign/schools';
import { SIGNATURES, SIGNATURE_FULL, SIGNATURE_MIN } from '@data/redesign/signatureParams';
import { powerLabel, type UpgradeHints } from './InkPowerPreview';
import { InkArtTraits, artGist } from './InkArtTraits';
import { useState } from 'react';
import { hpView } from '@core/life/hpView';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { getSkillDef, skillLabel } from '@data/skills/catalog';
import { getGearDef } from '@data/equipment/catalog';
import { describeSchoolBonus, schoolTally } from '@core/life/schools';
import { martialSlots, supportMartialSlots, INTERNAL_ART_SLOT, QINGGONG_ART_SLOT } from '@core/life/martialLoadout';
import { ownedVolumes } from '@core/life/volumes';
import { internalQiRegen } from '@core/life/martialTurn';
import { NATURAL_QI_REGEN_RATIO } from '@data/redesign/martialEconomyParams';
import { codexCoverUrl } from '../../fx/highlight/codexAppearance';
import { InkPersonSheet } from './InkPersonSheet';
import { scrollStyle } from '../../fx/highlight/scrollPlan';
import { inkArtUrl } from '../../ui/inkAssets';
import { artVolumeMoves } from '@data/skills/volumes';
import './martial-collection.css';

const portrait = (id:string|null) => inkArtUrl('art/gacha/reveal/'+(id ? scrollStyle(id) : 'mountains')+'.webp');
import { rankName } from '@core/life/martialRanks';
import './martial-screen.css';

/** 合勢而家實際效果一句 */
const signatureLine=(s:SchoolSignature)=>`${s.def.gain}。儲滿${s.def.need}勢，${s.def.effect}：傷害為儲勢期間的${Math.round(s.share*100)}%${s.heal?`，回復${Number((s.heal*100).toFixed(1))}%氣血`:''}${s.ward?`，護體${Number((s.ward*100).toFixed(1))}%氣血`:''}。`;

type Props = { onRules?: () => void; upgrades: UpgradeHints; state: LifeGameState; selected: string | null; busy: boolean; onCancel: () => void; onChoose: (slot: number) => void };

/** 配搭固定一屏；點欄位先比較確認，長說明與加成放於冊頁。 */
export function InkMainArts({ onRules, upgrades, state, selected, busy, onCancel, onChoose }: Props) {
  const c=state.character, slots=martialSlots(c), support=supportMartialSlots(c), regen=internalQiRegen(c);
  const [sheet,setSheet]=useState<'recovery'|'synergy'|'details'|null>(null);
  const active=schoolTally(c).filter(t=>t.level!=='none');
  const signature=schoolSignature(c), top=topSchool(c);
  const chosen=selected?getSkillDef(selected):null;
  const amount=(v:number)=>Number(v.toFixed(2)).toLocaleString('zh-Hant');
  const ids=[...slots,support.internal,support.qinggong];
  const [focus,setFocus]=useState(()=>Math.max(0,ids.findIndex(Boolean)));
  const current=ids[focus]??null, skill=current?getSkillDef(current):null;
  const external=focus<INTERNAL_ART_SLOT;
  const learnt=current?ownedVolumes(c,current):[];
  const kindLabel=external?'外功':focus===INTERNAL_ART_SLOT?'內功':'身法';
  const slotCard=(id:string|null,index:number)=>{
    const outer=index<INTERNAL_ART_SLOT;
    const label=outer?'外功欄位'+(index+1):index===INTERNAL_ART_SLOT?'內功':'身法';
    const kind=outer?'external':index===INTERNAL_ART_SLOT?'internal':'qinggong';
    const name=id?skillLabel(id):'未裝備';
    const volumes=id&&outer?ownedVolumes(c,id):[];
    const activeSlot=!chosen&&focus===index;
    return <li key={index} className="ink-martial-slot" data-martial-slot={index}>
      <button type="button" aria-pressed={activeSlot} aria-label={label+' · '+name+(outer&&id?' · 已得'+volumes.length+'卷':'')}
        data-power-up={(chosen?upgrades.arts.get(index)?.has(selected!):upgrades.arts.has(index))||undefined}
        disabled={busy||!!chosen&&chosen.kind!==kind}
        onClick={()=>{setFocus(index);if(chosen||!id)onChoose(index);}}>
        {outer ? id ? <>
          <span className="folio-cover" style={{backgroundImage:'url('+codexCoverUrl(!!getSkillDef(id)?.premium)+')'}}>
            <img src={portrait(id)} alt=""/><b style={{fontSize:`min(15px,calc(78px / ${Math.max(5,name.length)}))`}}>{name}</b>
          </span>
          <span className="folio-pips" aria-hidden>{Array.from({length:7},(_,i)=><i key={i} data-owned={volumes.includes(i+1)}/>)}</span>
        </> : <span className="folio-empty">＋<small>外功{'一二三四五'[index]}</small></span>
        : <><span className="folio-medallion" style={{backgroundImage:'url('+portrait(id)+')'}}/><span><small>{label}</small><b>{id?name:'＋ 裝入'}</b></span></>}
      </button>
    </li>;
  };
  return <section className="folio" aria-label="武學裝備">
    <div className="folio-art"><img key={current} src={portrait(current)} alt=""/></div>
    {chosen&&<div className="ink-martial-selection" role="status"><span>為「{chosen.name}」選擇欄位</span><button type="button" onClick={onCancel}>取消</button></div>}
    <ol className="folio-books" aria-label="五門外功">{slots.map(slotCard)}</ol>
    {!chosen&&<div className="folio-info" aria-live="polite">
      <span><b>{current?skillLabel(current):kindLabel+'未裝備'}</b><small>{current?GRADE_LABEL[artGrade(current)]+'品 · '+(external?'已得 '+learnt.length+' / 7 卷':rankName(c.skillRanks[current]??0)):'選擇武學裝入欄位'}</small></span>
      {current&&<span><b>{powerLabel(upgrades.contributions.get(focus)??0)}</b><small>{artGist(current)}</small></span>}
    </div>}
    <ul className="folio-support" aria-label="內功與身法獨立欄位">
      {slotCard(support.internal,INTERNAL_ART_SLOT)}{slotCard(support.qinggong,QINGGONG_ART_SLOT)}
    </ul>
    <div className="folio-links">
      {onRules&&<button type="button" onClick={onRules}>規則 ›</button>}
      <button type="button" aria-label="查看耗內與回內" onClick={()=>setSheet('recovery')}>耗內與回內 ›</button>
      <button type="button" onClick={()=>setSheet('synergy')}>{signature?`合勢 · ${signature.def.name}${signature.count}門`:'配搭加成 · '+active.length+'項'} ›</button>
    </div>
    {!chosen&&<div className="folio-actions">
      <button type="button" disabled={busy} onClick={()=>onChoose(focus)}>{current?'更換':'裝入'}</button>
      <button type="button" disabled={!current||busy} onClick={()=>setSheet('details')}>{external?'查看七卷':'武學詳情'}</button>
    </div>}
    {sheet==='details'&&current&&<InkPersonSheet title={skillLabel(current)} onClose={()=>setSheet(null)} className="ink-martial-info-sheet">
      <div className="ink-martial-info-body"><p>{skill?.flavor}</p>
        <InkArtTraits id={current} character={c}/>{external&&<p>每次起手耗內 {hpView(skill?.move?.qiCost??0,c)}</p>}{external&&artVolumeMoves(current).map((move,i)=><div className="folio-volume" key={i}><span>卷{'一二三四五六七'[i]}</span><b>{move.name}</b><span>{learnt.includes(i+1)?'已得':'未得'}</span></div>)}
      </div>
    </InkPersonSheet>}
    {sheet&&sheet!=='details'&&<InkPersonSheet title={sheet==='recovery'?'耗內與回內':'配搭加成'} onClose={()=>setSheet(null)} className="ink-martial-info-sheet">
      <div className="ink-martial-info-body">{sheet==='recovery'?<>
        <h3>整門連招</h3><p>外功各欄戰力按該門出力佔全套多少計算，內功與身法按卸下前後的差額計算。每回合輪替一門外功，只扣該門一次起手內力，已學卷次依序連出。收齊七卷亦不加耗內；演武台不耗內。</p>
        <h3>每回合回內</h3><p>自然回內 {amount(NATURAL_QI_REGEN_RATIO*100)}%，按本場內力上限計算。</p><p>已配內功另回：{regen.flat>0?`${amount(hpView(regen.flat, c))}點`:regen.percent>0?`${amount(regen.percent*100)}%`:'尚無加成'}。固定回內與百分比回內均按現行內功、熟練及藏本升階計算。</p>
        <p>所有外功均無法使出時，調息回復30%內力。開戰後更改配搭，於下一場生效。</p>
      </>:<><h3>合勢{signature?` · ${schoolName(signature.school)}${signature.count}門`:''}</h3>
        {signature&&<p>{signatureLine(signature)}</p>}
        <p>{signature?signature.count>=SIGNATURE_FULL?'六門已滿，威力最高。':`再裝一門${schoolName(signature.school)}武學，威力更高，六門最高。`:`演武台上，同派武學滿${SIGNATURE_MIN}門便有合勢。${top?`現時最多是${schoolName(top.school)}，${top.count}門。`:''}`}</p>
        {!signature&&<ul>{SCHOOLS.map(s=><li key={s.id}><h3>{s.name} · {SIGNATURES[s.id].name}</h3><p>{SIGNATURES[s.id].gain}，儲滿{SIGNATURES[s.id].need}勢：{SIGNATURES[s.id].effect}。</p></li>)}</ul>}
        <h3>流派加成</h3><p>同派兩門小成、三門大成；同派裝備可計一門。用於江湖交手及多人對戰。</p>{active.length?<ul>{active.map(t=><li key={t.school.id}><h3>{t.school.name} · {t.level==='major'?'大成':'小成'}</h3><p>{describeSchoolBonus(t.level==='major'?t.school.major:t.school.minor)}{t.gear?`（含裝備「${getGearDef(t.gear)?.name??''}」）`:''}</p></li>)}</ul>:<p>目前尚無同派加成。</p>}</>}</div>
    </InkPersonSheet>}
  </section>;
}
