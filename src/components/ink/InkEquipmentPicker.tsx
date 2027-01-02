import { InkPowerPreview, type UpgradeHints } from './InkPowerPreview';
import { gearRating, presetRating } from '@core/life/loadoutPreview';
import { InkGrade } from './InkGrade';
import { gearShine } from '../../ui/gearShine';
import { hpScale } from '@core/life/hpView';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { GRADES, GRADE_LABEL, gearGrade, type Grade } from '@data/redesign/grades';
import { getGearDef, rarityLabel, type GearDef, type GearSlot } from '@data/equipment/catalog';
import { displayGearName, listGearAffixes, formatAffixDisplay } from '@data/equipment/affixes';
import { EQUIPMENT_LABEL, equipmentArtUrl, equipmentCandidates, equipmentPiecePower, equipmentStatRows, type EquipmentSort } from '../../ui/personEquipment';
import { inkArtUrl } from '../../ui/inkAssets';
import { inkPopIn } from '../../ui/inkMotion';
import { InkPersonSheet } from './InkPersonSheet';
import { InkWeaponDetail } from './InkWeaponDetail';
import { starterStep } from '@core/life/starterGuide';
import { NEWBIE_TRIAL } from '@data/redesign/newbie';
import { InkStarterGuide } from './InkStarterGuide';

/** 揀選只預覽；確認才交回既有換裝指令，不派獎、不消耗或改動另一套配搭。 */
export function InkEquipmentPicker({ baseState, upgrades, state, slot, preset, busy, onEquip, onClose }: {
  baseState: LifeGameState; upgrades: UpgradeHints; state: LifeGameState; slot: GearSlot; preset: 'normal' | 'duel'; busy: boolean; onEquip: (id: string) => boolean; onClose: () => void;
}) {
  const c = state.character, currentId = c.equipment?.[slot];
  const guiding = preset === 'normal' && slot === 'weapon' && starterStep(state) === 'equip';
  const [selectedId, setSelectedId] = useState<string | null>(currentId ?? null);
  const [rarity, setRarity] = useState<Grade | 'all'>('all');
  const [sort, setSort] = useState<EquipmentSort>('power');
  const [chooser, setChooser] = useState<'rarity' | 'sort' | null>(null);
  const [details, setDetails] = useState(false);
  const [detailTarget,setDetailTarget]=useState<'current'|'selected'>('selected');
  const [error, setError] = useState('');
  const [weaponSheet, setWeaponSheet] = useState<string | null>(null);
  const weaponDef = weaponSheet ? getGearDef(weaponSheet) : undefined;
  const gate = useRef(false), grid = useRef<HTMLDivElement>(null);
  const candidates = useMemo(() => equipmentCandidates(c, slot, rarity, sort), [c, slot, rarity, sort]);
  const current = currentId ? getGearDef(currentId) : null;
  const selected = selectedId && c.gear.includes(selectedId) ? getGearDef(selectedId) : null;
  const valid = Boolean(selected && selected.slot === slot);
  const changed = valid && selectedId !== currentId;
  const beforeRating = presetRating(baseState,preset);
  const afterRating = changed && selectedId ? gearRating(baseState,selectedId,preset) : undefined;
  const rows = equipmentStatRows(current, selected, hpScale(c), c);

  const comparison = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const changedValues = comparison.current?.querySelectorAll('[data-changed]');
    const reveal = inkPopIn(changedValues, { step: 38, y: 3 });
    return () => { reveal?.revert(); };
  }, [selectedId, currentId]);
  const chooseFilter = (value: string) => {
    if (chooser === 'rarity') setRarity(value as Grade | 'all'); else setSort(value as EquipmentSort);
    setChooser(null); setDetails(false); grid.current?.scrollTo({ top: 0 });
  };
  const compareColumn = (def: GearDef | null | undefined, candidate: boolean) => <div className="ink-equipment-column">
    <h3>{candidate ? '選中裝備' : '目前裝備'} {def && <InkGrade grade={gearGrade(def.rarity)} />}</h3>
    <div className="ink-equipment-column-body">
      {def ? <img key={def.id} ref={gearShine} data-gear-shine={def.rarity} src={equipmentArtUrl(def)} alt="" width="72" height="72" /> : null}
      <div className="ink-equipment-column-values">
        <button type="button" className="ink-equipment-name" disabled={!def} title={def ? displayGearName(def) : undefined}
          aria-label={candidate ? '查看選中裝備詳情' : '查看目前裝備詳情'} onClick={() => {if(def?.slot==='weapon'){setWeaponSheet(def.id);return;}setDetailTarget(candidate?'selected':'current');setDetails(true);setChooser(null);grid.current?.scrollTo({top:0});}}>
          {def ? displayGearName(def) : candidate ? '尚未選擇' : '空置'}
        </button>
      </div>
    </div>
  </div>;
  return <InkPersonSheet title={`更換${EQUIPMENT_LABEL[slot]}`} onClose={onClose} className="ink-equipment-picker">
    <InkStarterGuide state={state} hint={guiding ? 'equip_picker' : null}
      target={selectedId === NEWBIE_TRIAL.rewardGearId ? '.ink-equipment-picker [data-guide="equip"]' : `.ink-equipment-picker [data-gear-id="${NEWBIE_TRIAL.rewardGearId}"]`}>
      {selectedId === NEWBIE_TRIAL.rewardGearId ? '攻擊比舊劍高，按「換上」。' : '選這把刀。'}
    </InkStarterGuide>
    <p className="ink-equipment-context ink-visually-hidden">{preset === 'normal' ? '普通配搭' : '對戰配搭'}，符合條件 {candidates.length} 件。點選下方裝備名稱可檢視完整屬性與詞綴。</p>
    <div className="ink-equipment-filters">
      <button type="button" aria-expanded={chooser === 'rarity'} onClick={() => {setDetails(false);setChooser(chooser === 'rarity' ? null : 'rarity');}}>{rarity === 'all' ? '全部品階' : `${GRADE_LABEL[rarity]}品`}<img src={inkArtUrl('art/parchment-ui/icon-caret.webp')} alt="" width="12" height="8" /></button>
      <button type="button" aria-expanded={chooser === 'sort'} onClick={() => {setDetails(false);setChooser(chooser === 'sort' ? null : 'sort');}}>{sort === 'power' ? '戰力優先' : sort === 'rarity' ? '品階優先' : '名稱排序'}<img src={inkArtUrl('art/parchment-ui/icon-caret.webp')} alt="" width="12" height="8" /></button>
    </div>
    <div className="ink-equipment-bag" ref={grid} role="region" aria-label="候選裝備">
      {chooser ? <div className="ink-equipment-options" aria-label={chooser === 'rarity' ? '品階篩選' : '裝備排序'}>
        {(chooser === 'rarity' ? [{ id: 'all', label: '全部品階' }, ...GRADES.map(id => ({ id, label: `${GRADE_LABEL[id]}品` }))] : [{ id: 'power', label: '戰力優先' }, { id: 'rarity', label: '品階優先' }, { id: 'name', label: '名稱排序' }]).map(item => <button type="button" key={item.id} aria-pressed={(chooser === 'rarity' ? rarity : sort) === item.id} onClick={() => chooseFilter(item.id)}>{item.label}</button>)}
      </div> : details ? <div className="ink-equipment-affixes">
        <button type="button" onClick={() => setDetails(false)}>返回裝備列表</button>
        {((detailTarget==='current'?[current,selected]:[selected,current]).filter((def,index,all): def is GearDef => Boolean(def && all.findIndex(d=>d?.id===def.id)===index))).map(def => <article key={def.id}>
          <img key={def.id} className="ink-equipment-detail-art" ref={gearShine} data-gear-shine={def.rarity} src={equipmentArtUrl(def)} alt={`${displayGearName(def)}立繪`} width="128" height="128" />
          <h3>{displayGearName(def)}</h3><p>{rarityLabel[def.rarity]} · 裝備評分 {equipmentPiecePower(c,def)}</p><p>{def.description}</p><ul>{listGearAffixes(def).map((line,i)=><li key={i}>{formatAffixDisplay(line)}</li>)}</ul>
        </article>)}

      </div> : <>
        <div className="ink-equipment-grid">
          {candidates.map(def => <button type="button" key={def.id} className={`ink-equipment-item is-${def.rarity}`} data-power-up={upgrades.gear.get(slot)?.has(def.id) || undefined} data-gear-id={def.id} data-guide-target={guiding && def.id === NEWBIE_TRIAL.rewardGearId}
            aria-label={`預覽${displayGearName(def)}，${rarityLabel[def.rarity]}，裝備評分${equipmentPiecePower(c,def)}${currentId === def.id ? '，目前已裝備' : ''}`} aria-pressed={selectedId === def.id} onClick={() => { setSelectedId(def.id); setDetails(false); }}>
            <img key={def.id} ref={gearShine} data-gear-shine={def.rarity} src={equipmentArtUrl(def)} alt="" width="96" height="72" /><strong>{displayGearName(def)}</strong><span><InkGrade grade={gearGrade(def.rarity)} /> 評分 <b>{equipmentPiecePower(c,def)}</b></span>
          </button>)}
        </div>
        {!candidates.length && <p className="ink-equipment-empty">尚未持有符合條件的{EQUIPMENT_LABEL[slot]}。</p>}
      </>}
    </div>
    <InkPowerPreview before={beforeRating} after={afterRating} />
    <section className="ink-equipment-compare" aria-label="換裝比較">
      {compareColumn(current, false)}
      <img className="ink-equipment-arrow" src={inkArtUrl('art/parchment-ui/icon-arrow.webp')} alt="" width="34" height="34" />
      {compareColumn(selected, true)}
      {/* 2026-12-25：唔用四欄表格，每行直接寫「舊 → 新」同升跌色 */}
      {rows.length > 0 && <ul className="ink-equipment-stat-rows" aria-label="裝備屬性比較" ref={comparison}>
        {rows.map(({ label, before, after, delta }) => <li key={label}>
          <span className="ink-equipment-stat-name">{label}</span>
          <span className="ink-equipment-stat-flow">
            {selected && delta !== 0 ? <>{before}<i aria-hidden>→</i><b data-direction={delta > 0 ? 'up' : 'down'} data-changed>{after}</b><em data-direction={delta > 0 ? 'up' : 'down'}>{delta > 0 ? '▲' : '▼'}{Math.abs(delta)}</em></> : <b>{selected ? after : before}</b>}
          </span>
        </li>)}
      </ul>}
    </section>
    {weaponDef && <InkPersonSheet title="兵器詳情" onClose={() => setWeaponSheet(null)} className="ink-weapon-sheet">
      <InkWeaponDetail state={state} def={weaponDef} busy={busy} />
    </InkPersonSheet>}
    {error && <p className="ink-equipment-error" role="alert">{error}</p>}
    <button type="button" className="ink-equipment-confirm" data-guide="equip" disabled={busy || !changed} onClick={() => {
      if (gate.current || busy || !changed || !selectedId || !c.gear.includes(selectedId) || getGearDef(selectedId)?.slot !== slot) return;
      gate.current = true;
      if(onEquip(selectedId))onClose();else {gate.current=false;setError('未能更換裝備，請於交手結束後重試。');}
    }}>{selectedId === currentId && valid ? '目前已裝備' : '換上'}</button>
  </InkPersonSheet>;
}
