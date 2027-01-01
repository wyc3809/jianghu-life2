import type { ReactNode } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { combatRatingBreakdown, combatRatingTier } from '@core/life/combatRating';
import { hasVolumes, VOLUME_COUNT } from '@data/skills/volumes';
import { ownedVolumes } from '@core/life/volumes';
import { hpBy } from '@core/life/hpView';
import { sparHeroBreakdown, sparSavedStage } from '@core/life/sparDuel';
import { jianghuRank, JIANGHU_RANK_START } from '@core/life/jianghuRank';
import { jianghuPrestige } from '@core/life/jianghuPrestige';
import { calculateProgress } from '@core/life/progression';
import { rebirthCultivationMult } from '@core/life/rebirth';
import { breakthroughChance, calculateCultivationRate, canAttemptBreakthrough, cultivationProgressPercent,
  cultivationReserve, cultivationReserveCap, currentCultivationTier, effectiveCultivationRate,
  isMinorBreakthrough, martialCap, martialCapForLevel, nextCultivationLevel, tierFloorRate } from '@core/life/cultivation';
import { COMBAT_RATING_TIERS, TEST_BREAKTHROUGH_FAIL_XP_LOSS } from '@data/redesign/testParams';
import { inkArtUrl } from '../../ui/inkAssets';
import type { PersonView } from './InkPersonPanel';
import type { UpgradeHints } from './InkPowerPreview';
import { InkBrushBar, clampPct } from './InkBrush';
import { InkInjuryCard } from './InkInjuryCard';
import './person-ledger.css';

type Props = {
  state: LifeGameState; view: PersonView; preset:'normal'|'duel'; busy:boolean; upgrades: UpgradeHints;
  onBreakthrough:()=>void; onStats:()=>void; onView:(view:PersonView)=>void;
};
const titles: Partial<Record<PersonView,string>> = {overview:'修行詳情',cultivation:'境界修行',combat:'戰力詳解'};
export const ledgerTitle = (view:PersonView) => titles[view];
const num=(n:number)=>Math.round(n).toLocaleString('zh-Hant');
const pct=(n:number)=>Number((n*100).toFixed(1))+'%';
function duration(seconds:number) {
  const mins=Math.ceil(seconds/60);
  if (seconds<60) return '不足一分鐘';
  if (mins<60) return mins+' 分鐘';
  return Math.floor(mins/60)+' 小時'+(mins%60?' '+mins%60+' 分鐘':'');
}
function Banner({art,tag,title,children}:{art:string;tag:string;title:string;children:ReactNode}) {
  return <div className="ledger-banner">
    <img alt="" src={inkArtUrl('art/'+art+'.webp')}/>
    <small>{tag}</small><strong className={art==='gacha/reveal/edge'?'ledger-number':undefined}>{title}</strong><span>{children}</span>
  </div>;
}
function Row({label,children}:{label:string;children:ReactNode}) {
  return <div className="ledger-row"><span>{label}</span><b>{children}</b></div>;
}
function Meter({label,value,percent}:{label:string;value:string;percent:number}) {
  return <div className="ledger-meter" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100}
    aria-valuenow={percent} aria-valuetext={value}>
    <Row label={label}>{value}</Row><InkBrushBar pct={percent} tone="jade"/>
  </div>;
}
function Progress({state,onView,onStats}:Props) {
  const c=state.character, cap=martialCap(state), sect=calculateProgress(state).sect;
  const tier=currentCultivationTier(state);
  const books=[...new Set(c.skills)].filter(hasVolumes).map(id=>ownedVolumes(c,id).length);
  const totalVolumes=books.reduce((total,n)=>total+n,0);
  return <>
    <Banner art="person/seated-hero" tag={c.name} title={tier.name}>
      {c.martial>=cap?'武學已達本境上限':'武學尚可提升 '+num(cap-c.martial)+' 點'}
    </Banner>
    <Meter label="武學根基" value={num(c.martial)+' ／ '+num(cap)} percent={clampPct(c.martial,cap)}/>
    <div className="ledger-facts">
      <Row label="根骨">{c.attributes.genGu}</Row><Row label="悟性">{c.attributes.wuXing}</Row>
      <Row label="名望">{num(c.reputation)}</Row><Row label="銀兩">{num(c.money)}</Row>
    </div>
    {sect&&<Meter label={state.sects[c.sectId!]?.name??'門派地位'} value={sect.label+(sect.nextLabel?' → '+sect.nextLabel:'')} percent={sect.percent}/>}
    <div className="ledger-sub">武學收藏</div>
    <Meter label="外功卷數" value={num(totalVolumes)+' ／ '+num(books.length*VOLUME_COUNT)}
      percent={clampPct(totalVolumes,books.length*VOLUME_COUNT)}/>
    <Row label="已習外功">{books.length} 門 · 齊卷 {books.filter(n=>n===VOLUME_COUNT).length} 門</Row>
    <InkInjuryCard character={c}/>
    <button className="ledger-go" onClick={()=>onView('cultivation')} data-power-up={canAttemptBreakthrough(state)||undefined}>
      {canAttemptBreakthrough(state)?'修為已滿 · 前往突破':'查看境界修行'}
    </button>
    <details><summary>江湖履歷</summary>
      <div className="ledger-nav"><button onClick={()=>onView('people')}>人際 ›</button>
        <button onClick={()=>onView('roots')}>師承與專精 ›</button><button onClick={onStats}>人物誌 ›</button></div>
    </details>
  </>;
}
function Cultivation({state,busy,onBreakthrough}:Props) {
  const c=state.character, tier=currentCultivationTier(state), next=nextCultivationLevel(state);
  const rate=calculateCultivationRate(state), effective=effectiveCultivationRate(state);
  const xp=Math.floor(c.cultivation.xp), left=Math.max(0,tier.cap-xp);
  const reserve=cultivationReserve(state), limit=cultivationReserveCap(state);
  const minor=isMinorBreakthrough(state), rebirth=rebirthCultivationMult(c);
  const injury=rate.base+rate.fromMartial+rate.fromSkills+rate.fromGear+rate.fromSect-rate.total;
  const sources:[string,number][]=[['基礎吐納',rate.base],['武學根基',rate.fromMartial],['已學功法',rate.fromSkills],
    ['門派加成',rate.fromSect],['裝備加成',rate.fromGear],['傷勢影響',-injury],['閉關保底補足',Math.max(0,tierFloorRate(tier)-rate.total)]];
  return <>
    <Banner art="jianghu/season-ascent" tag={next?'當前境界':'已至巔峰'} title={tier.name}>
      {next?(minor?'下一段 · ':'下一境 · ')+next.name:'修行圓滿'}
    </Banner>
    {next?<><Meter label="修為" value={num(xp)+' ／ '+num(tier.cap)} percent={cultivationProgressPercent(state)}/>
      <div className="ledger-hint">{left>0?<>尚欠 <b>{num(left)}</b> · 吐納約需 {duration(left/effective)}</>:
        reserve>=limit?'修為與儲備已滿，突破後可繼續累積。':'修為已滿，多出部分轉入儲備。'}</div>
      <Row label="儲備修為">{num(Math.floor(reserve))} ／ {num(limit)}</Row>
      <Row label="突破後武學上限">{num(martialCap(state))} → {num(martialCapForLevel(next))}</Row>
      <Row label={minor?'小突破':'突破成功率'}>{minor?'必定成功':pct(breakthroughChance(state))}</Row>
      {!minor&&<p>根骨 {c.attributes.genGu} · 悟性 {c.attributes.wuXing}。若失手，扣 {num(tier.cap*TEST_BREAKTHROUGH_FAIL_XP_LOSS)} 修為及部分氣血、內力。儲備保留。</p>}
      {left===0&&<button className="ledger-go" disabled={busy||!canAttemptBreakthrough(state)} onClick={onBreakthrough}>閉關突破</button>}
    </>:<Row label="修為">{num(xp)}</Row>}
    <details><summary>吐納速率 <b>{effective.toFixed(2)}／秒</b></summary>
      {sources.filter(([,n])=>Math.abs(n)>=.005).map(([key,n])=><Row key={key} label={key}>{n.toFixed(2)}</Row>)}
      {rebirth!==1&&<Row label="轉生倍率">×{rebirth.toFixed(2)}</Row>}
      <p>只計自然吐納，演武與奇遇所得另計。</p>
    </details>
  </>;
}
function Combat({state,preset,upgrades,onView}:Props) {
  const parts=combatRatingBreakdown(state), rating=parts.total;
  const tier=COMBAT_RATING_TIERS.find(t=>t.min>rating);
  const s=sparHeroBreakdown(state), stats=s.stats, rank=jianghuRank(state);
  const rows:[string,number][]=[['攻勢',parts.offense],['生存',parts.survival],['回復',parts.recovery],['內力',parts.qi]];
  const sum=rows.reduce((n,[,v])=>n+v,0);
  return <>
    <Banner art="gacha/reveal/edge" tag={(preset==='normal'?'普通':'對戰')+'配搭 · '+combatRatingTier(rating)} title={num(rating)}>
      {tier?'距「'+tier.label+'」尚差 '+num(tier.min-rating):'已達最高戰力評級'}
    </Banner>
    <div className="ledger-facts">
      <Row label="演武氣血">{num(hpBy(stats.maxHp,s.scale))}</Row><Row label="攻擊">{num(stats.atk)}</Row>
      <Row label="暴擊率">{pct(stats.critRate)}</Row><Row label="暴擊傷害">×{Number(stats.critMul.toFixed(2))}</Row>
      <Row label="吸血">{pct(stats.lifesteal)}</Row><Row label="減傷">{pct(stats.guard)}</Row>
    </div>
    <div className="ledger-nav">
      <button data-power-up={upgrades.gear.size>0||undefined} onClick={()=>onView('gear')}>{upgrades.gear.size?upgrades.gear.size+' 個部位可提升':'裝備與詞綴'} ›</button>
      <button data-power-up={upgrades.arts.size>0||undefined} onClick={()=>onView('skills')}>{upgrades.arts.size?upgrades.arts.size+' 個武學欄可提升':'武學配搭'} ›</button>
    </div>
    <div className="ledger-sub">戰力佔比</div>
    {rows.map(([label,value])=><div className="ledger-share" key={label}><span>{label}</span>
      <InkBrushBar pct={clampPct(value,sum)} tone="jade"/><b>{pct(value/(sum||1))}</b></div>)}
    <details><summary>屬性來源</summary>
      <Row label={currentCultivationTier(state).name}>氣血、攻擊 ×{s.scale.toFixed(2)}</Row>
      <Row label="基礎攻擊">{num(s.atk.base)}</Row><Row label="武學攻擊">+{num(s.atk.fromMartial)}</Row>
      <Row label="裝備攻擊">+{num(s.atk.fromWeapon)}</Row>
      <Row label="根基氣血">{num(stats.maxHp)}</Row>
      <Row label="裝備防禦">{num(s.gearDefense)}</Row><Row label="減傷上限">{pct(s.guard.cap)}</Row>
      <Row label="基礎暴擊">{pct(s.crit.base)}</Row><Row label="膽識與悟性">{pct(s.crit.fromDanShi+s.crit.fromWuXing)}</Row>
      <Row label="兵器與裝備暴擊">{pct(s.crit.fromWeapon+s.crit.fromGear)}</Row>
      <Row label="暴擊上限">{pct(s.crit.cap)}</Row>
      {s.lifesteal.skillNames.length>0&&<Row label="吸血武學">{s.lifesteal.skillNames.join('、')}</Row>}
      {s.heal.skillNames.length>0&&<Row label="回血武學">{s.heal.skillNames.join('、')}</Row>}
      <Row label="武學吸血">{pct(s.lifesteal.fromSkills)}</Row><Row label="裝備吸血">{pct(s.lifesteal.fromGear)}</Row>
      <Row label="擊倒回血">{pct(stats.killHeal)}</Row>
      <p>攻擊來源以境界及配搭加成前計。威望與排名不計入戰力。</p>
      <Row label="演武台">第 {sparSavedStage(state)} 關</Row>
      <Row label="江湖排名">{rank>=JIANGHU_RANK_START?'未列名':num(rank)}</Row><Row label="威望">{num(jianghuPrestige(state))}</Row>
    </details>
  </>;
}
export function PersonLedger(props:Props) {
  return <div className="person-ledger">{props.view==='overview'?<Progress {...props}/>:props.view==='combat'?<Combat {...props}/>:<Cultivation {...props}/>}</div>;
}
