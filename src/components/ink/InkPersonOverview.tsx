import type { UpgradeHints } from './InkPowerPreview';
import { useEffect, useRef, useState } from 'react';
import { tapTarget } from '../../ui/tapTarget';
import { hpView } from '@core/life/hpView';
import { inkCourtyardLeaves } from '../../ui/inkMotion';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkForgeScreen } from './InkForgeScreen';
import { forgeTableTotal } from '@core/life/forge';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { getGearDef } from '@data/equipment/catalog';
import { displayGearName } from '@data/equipment/affixes';
import { canAttemptBreakthrough, currentCultivationTier } from '@core/life/cultivation';
import { combatRating } from '@core/life/combatRating';
import { jianghuRank, JIANGHU_RANK_START } from '@core/life/jianghuRank';
import { EQUIPMENT_SLOTS, EQUIPMENT_LABEL, equipmentArtUrl } from '../../ui/personEquipment';
import { InkBadge } from './InkBadge';
import { InkBrushBar, clampPct } from './InkBrush';
import { InkIcon } from './InkIcon';
import type { InkIconKey } from '../../ui/inkIcons';
import { InkNatureMark } from './InkNatureMark';
import { InkEquipmentPicker } from './InkEquipmentPicker';
import { InkPersonSheet } from './InkPersonSheet';
import { newbieGuide } from '@core/life/newbieGuide';
import { useLifeStore } from '../../store/lifeStore';
import { InkNewbieGuide } from './InkNewbieGuide';
import { useOnceCoach } from '../../ui/useOnceCoach';
import type { PersonView } from './InkPersonPanel';
import './person-screen.css';
import { AppearanceCanvas, AppearanceBadge, InkAppearancePicker } from './InkAppearance';
import { appearanceOf } from '@interfaces/appearance';

function CourtyardLeaves({ near = false }: { near?: boolean }) {
  const layer = useRef<HTMLSpanElement>(null);
  useEffect(() => inkCourtyardLeaves(layer.current, near), [near]);
  return <span ref={layer} aria-hidden="true" className={near ? 'person-leaves is-near' : 'person-leaves'}>
    {Array.from({ length: near ? 3 : 6 }, (_, i) =>
      <img key={i} src={inkArtUrl('art/fx/leaf.webp')} alt="" draggable={false} />)}
  </span>;
}

/** 人物與三類裝備同頁，數值直讀現行配搭；更多只收納次級資料。 */
export function InkPersonOverview({ baseState, upgrades, state, preset, busy, onPreset, onEquip, onView, onBack, onStats, onBest, onOpenBoard }: {
  baseState: LifeGameState; upgrades: UpgradeHints; state: LifeGameState; preset: 'normal' | 'duel'; busy: boolean; onPreset: (preset: 'normal' | 'duel') => void;
  onEquip: (id: string) => boolean; onView: (view: PersonView) => void; onBack: () => void; onStats: () => void; onBest: () => void; onOpenBoard?: () => void;
}) {
  const c = state.character, rank = jianghuRank(state);
  const [slot, setSlot] = useState<(typeof EQUIPMENT_SLOTS)[number] | null>(null), [more, setMore] = useState(false);
  const [notice, setNotice] = useState('');
  const [appearanceOpen,setAppearanceOpen]=useState(false);
  const [forgeOpen,setForgeOpen]=useState(false);
  const forgeCount=forgeTableTotal(state);
  const setAppearance=useLifeStore(s=>s.setAppearance);
  const guide = preset === 'normal' ? newbieGuide(state) : null;
  const showGuide = useOnceCoach(state, guide && guide.step !== 'trial' ? guide.step === 'equip' ? 'equip_person' : 'ready' : null);
  const dismiss = useLifeStore(s => s.dismissCoach);
  useEffect(() => {if(!notice)return;const timer=window.setTimeout(()=>setNotice(''),2400);return()=>window.clearTimeout(timer);},[notice]);
  // 2026-12-25：人物詳情改菱形器物牌（同主畫面入口一致），下面細字寫現況
  const entries: { view: PersonView; label: string; icon: InkIconKey; note?: string }[] = [
    {view:'titles',label:'稱號',icon:'banner'}, {view:'overview',label:'修行詳情',icon:'censer'},
    {view:'cultivation',label:'境界修行',icon:'qi',note:currentCultivationTier(state).name}, {view:'combat',label:'戰力詳解',icon:'swords'},
    {view:'attrs',label:'身世身法',icon:'hat'}, {view:'gear',label:'裝備詞綴',icon:'pouch'},
    {view:'people',label:'人際',icon:'tea',note:`${Object.keys(state.npcs ?? {}).length} 人`}, {view:'achievements',label:'成就',icon:'tablet'}, {view:'roots',label:'江湖根腳',icon:'house'},
  ];
  return <section className="ink-person-overview" aria-label="人物與裝備">
    <header className="ink-person-top"><button type="button" aria-label="返回鎮居" onClick={onBack}>返回鎮居</button><h2>人物</h2><span /></header>
    <div className="ink-person-identity"><div><div className="ink-person-name"><h3>{c.name}</h3><span {...tapTarget(() => onView('attrs'), '心性，查看身世與身法')}><InkNatureMark character={c}/></span></div><p {...tapTarget(() => onView('cultivation'), `境界 ${currentCultivationTier(state).name}，查看境界修行`)}>{currentCultivationTier(state).name}</p></div></div>
    <div className="ink-person-summary"><div {...tapTarget(() => onView('combat'), `總戰力 ${combatRating(state).toLocaleString('zh-Hant')}，查看戰力詳解`)}><span>總戰力</span><strong>{combatRating(state).toLocaleString('zh-Hant')}</strong></div><div {...(onOpenBoard ? tapTarget(onOpenBoard, '江湖排名，查看江湖榜') : {})}><span>江湖排名</span><strong>{rank >= JIANGHU_RANK_START ? '未列名' : rank.toLocaleString('zh-Hant')}</strong></div></div>
    {showGuide && guide && guide.step !== 'trial' && <InkNewbieGuide key={guide.step} scene={guide.step} title={guide.title} onDismiss={dismiss}
      action={guide.step === 'ready' ? <button type="button" onClick={onBack}>返回鎮居</button> : undefined}>
      {guide.step === 'equip' ? '點左側武器欄，選擇兵器查看比較。' : guide.body}
    </InkNewbieGuide>}
    <div className="ink-person-stage">
      <CourtyardLeaves />
      <AppearanceCanvas className="ink-person-figure" appearance={appearanceOf(c)} pose="idle" label="自然站姿的人物造型"/>
      <CourtyardLeaves near />
      {EQUIPMENT_SLOTS.map(kind => {
        const id = c.equipment?.[kind], def = id ? getGearDef(id) : null;
        return <button type="button" key={kind} data-power-up={upgrades.gear.has(kind) || undefined} data-guide-target={showGuide && guide?.step === 'equip' && kind === 'weapon'} className={`ink-person-gear-slot ink-person-gear-slot--${kind}${def ? '' : ' is-empty'}`} aria-label={`更換${EQUIPMENT_LABEL[kind]}`} aria-describedby={`person-gear-${kind}`} onClick={() => setSlot(kind)}>
          <InkBadge gearRarity={def?.rarity} src={equipmentArtUrl(def, kind)} size={66} tone="brown" /><strong>{EQUIPMENT_LABEL[kind]}</strong><small id={`person-gear-${kind}`} title={def ? displayGearName(def) : '空置'}>{def ? displayGearName(def) : '空置'}</small>
        </button>;
      })}
      {notice && <p className="ink-person-status" role="status">{notice}</p>}
    </div>
    <footer className="ink-person-footer">
    <div className="ink-person-vitals">{[{label:'氣血',now:hpView(c.health,c),max:hpView(c.maxHealth,c),icon:'blood' as const,tone:'cinnabar' as const},{label:'內力',now:hpView(c.qi??0,c),max:hpView(c.maxQi??0,c),icon:'qi' as const,tone:'blue' as const}].map(v => <div key={v.label}><span><InkIcon name={v.icon} size={20}/>{v.label}</span><b>{Math.round(v.now).toLocaleString('zh-Hant')}／{v.max.toLocaleString('zh-Hant')}</b><InkBrushBar pct={clampPct(v.now,v.max)} tone={v.tone}/></div>)}</div>
    <div className="ink-person-presets" role="tablist" aria-label="配搭方案">{(['normal','duel'] as const).map(kind => <button key={kind} type="button" role="tab" aria-selected={preset === kind} onClick={() => {onPreset(kind);setNotice('');}}>{kind === 'normal' ? '普通配搭' : '對戰配搭'}</button>)}</div>
    <div className="ink-person-actions"><button type="button" data-power-up={upgrades.arts.size > 0 || undefined} onClick={() => onView('skills')}><InkIcon name="scroll" size={32}/>武學</button><button type="button" disabled={busy} onClick={()=>setAppearanceOpen(true)}><AppearanceBadge character={c} size={32}/>造型</button><button type="button" className="ink-person-forge" disabled={busy} aria-label={`鍛造台，現有 ${forgeCount} 台`} onClick={()=>setForgeOpen(true)}><img src={inkArtUrl('art/forge/table-common.webp')} alt="" width={32} height={32}/>鍛造{forgeCount>0&&<b className="ink-person-forge-count">{forgeCount}</b>}</button><button type="button" data-power-up={canAttemptBreakthrough(state) || undefined} onClick={() => setMore(true)}><InkIcon name="pouch" size={32}/>更多</button></div>
    </footer>
    {forgeOpen&&<InkForgeScreen onClose={()=>setForgeOpen(false)}/>}
    {appearanceOpen&&<InkAppearancePicker appearance={appearanceOf(c)} sectId={c.sectId} sectStanding={c.sectStanding} flags={c.flags} busy={busy} onConfirm={setAppearance} onClose={()=>setAppearanceOpen(false)}/>}
    {slot && <InkEquipmentPicker key={`${preset}:${slot}`} state={state} baseState={baseState} upgrades={upgrades} slot={slot} preset={preset} busy={busy} onEquip={id => { const ok=onEquip(id); if(ok)setNotice(`${preset==='normal'?'普通':'對戰'}配搭已更新。`); return ok; }} onClose={() => setSlot(null)}/>}
    {more && <InkPersonSheet title="人物詳情" onClose={() => setMore(false)}><nav className="ink-person-more ink-person-tiles" aria-label="人物更多功能">{entries.map(entry => <button type="button" key={entry.view} data-power-up={entry.view === 'cultivation' && canAttemptBreakthrough(state) || undefined} onClick={() => {setMore(false);onView(entry.view);}}><InkIcon name={entry.icon} size={66} label={entry.label}/>{entry.note && <small>{entry.note}</small>}</button>)}<button type="button" onClick={() => {setMore(false);onStats();}}><InkIcon name="book" size={66} label="人物誌"/></button><button type="button" disabled={busy} onClick={() => {onBest();setMore(false);}}><InkIcon name="scroll" size={66} label="整裝"/></button></nav></InkPersonSheet>}
  </section>;
}
