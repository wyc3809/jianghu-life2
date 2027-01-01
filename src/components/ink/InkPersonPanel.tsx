import { hpView } from '@core/life/hpView';
import { gearRating } from '@core/life/loadoutPreview';
import { InkPowerPreview, useUpgradeHints } from './InkPowerPreview';
import { InkGrade } from './InkGrade';
import { artGrade, GRADE_LABEL } from '@data/redesign/grades';
import { PERSON_MARTIAL_LIBRARY_OPEN } from '@data/redesign/launchFlags';
import { PersonLedger, ledgerTitle } from './PersonLedger';
import { InkTitleCollection } from './InkTitleCollection';
import { InkPersonOverview } from './InkPersonOverview';
import { GEAR_SLOTS } from '@data/equipment/catalog';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkPersonNativeContext } from './InkPersonSheet';
import { InkTapCard } from './InkTapCard';
import { characterForPreset, type PresetKind } from '@core/life/loadoutPresets';
import { combatRating } from '@core/life/combatRating';
import { InkMainArts } from './InkMainArts';
import { InkMartialPicker } from './InkMartialPicker';
import { InkMartialVolumes } from './InkMartialDetails';
import { codexCoverUrl } from '../../fx/highlight/codexAppearance';
import { equippedMartialArts, INTERNAL_ART_SLOT, QINGGONG_ART_SLOT } from '@core/life/martialLoadout';
import { useAncestryStore } from '../../store/ancestryStore';
import { InkArtTraits } from './InkArtTraits';
import { SCHOOLS, schoolOfGear, primarySchoolOfSkill, type SchoolId } from '@data/redesign/schools';
import { InkSkillSchools } from './InkSchoolTabs';
import { InkPersonSchoolTabs as InkSchoolTabs } from './InkPersonSchoolTabs';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLifeStore } from '../../store/lifeStore';
import { inkCountTo, inkPopIn, inkSurfaceIn } from '../../ui/inkMotion';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { getGearDef, WEAPON_KIND_LABEL } from '@data/equipment/catalog';
import {
  RARITY_SHORT,
  SLOT_LABEL,
  displayGearName,
  formatAffixDisplay,
  gearTitleBits,
  listGearAffixes,
  summarizeAffixTotals,
} from '@data/equipment/affixes';
import { gearTotals, sumGearCombatBonuses } from '@core/life/equipment';
import { MOVE_STANCE_LABEL, resolveMoveStance } from '@core/life/moveStance';
import { skillDisplay } from '@core/life/flavor';
import { rankName, skillAdvanceHint, skillAdvancePercent } from '@core/life/martialRanks';
import { getSkillDef, skillKindLabel } from '@data/skills/catalog';
import { playerEvasionPercent } from '@core/life/jianghuHints';
import { listWeaponMasteries } from '@core/life/weaponMastery';
import { careerLabel, getCareer } from '@core/life/careers';
import { formatFragmentProgress } from '@core/life/manualFragments';
import { getMasterName } from '@core/life/bonds';
import { listChildNames } from '@core/life/family';
import { achievementProgress, listAchievementStatus } from '@core/life/achievements';
import { allTitles } from '@core/life/titles';
import { MANUAL_STAR_BONUS } from '@data/redesign/testParams';
import { InkStatsPanel } from './InkStatsPanel';
export type PersonView =
  | 'main'
  | 'overview'
  | 'attrs'
  | 'skills'
  | 'gear'
  | 'people'
  | 'roots'
  | 'titles'
  | 'achievements'
  | 'cultivation'
  | 'combat';

type Props = {
  state: LifeGameState;
  view: PersonView;
  onView: (v: PersonView) => void;
  /** 江湖排名直入江湖榜 */
  onOpenBoard?: () => void;
  busy: boolean;
  onEquip: (id: string, preset?: PresetKind) => void;
  onBack: () => void;
  onEquipBest: (preset: PresetKind) => void;
  onBreakthrough: () => void;
  initialPreset?: PresetKind;
  requestedArt?: string | null;
  onRequestHandled?: () => void;
  onSetMartialSlot: (slot: number, id: string | null, preset?: PresetKind) => boolean;
};


export function InkPersonPanel({
  state,
  view,
  onView,
  onOpenBoard,
  busy,
  onEquip,
  onBack,
  onEquipBest,
  onBreakthrough,
  requestedArt,
  initialPreset,
  onRequestHandled,
  onSetMartialSlot,
}: Props) {
  const [martialView, setMartialView] = useState<'loadout' | 'library' | 'rules'>('loadout');
  const [preset, setPreset] = useState<PresetKind>(initialPreset ?? 'normal');
  const collection = useAncestryStore(s => s.meta);
  const upgrades = useUpgradeHints(state, collection, preset);
  const displayState = preset === 'duel' && (view === 'main' || view === 'combat' || view === 'skills' || view === 'gear') ? { ...state, character: characterForPreset(state.character, 'duel') } : state;
  const [previewGearId, setPreviewGearId] = useState<string | null>(null);
  const [showStatsScroll, setShowStatsScroll] = useState(false);
  const [skillSchool, setSkillSchool] = useState<SchoolId | 'all'>('all');
  const [selectedArt, setSelectedArt] = useState<string | null>(requestedArt ?? null);
  const [equipNotice, setEquipNotice] = useState('');
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);
  const manuals = collection.manuals;
  useEffect(() => {
    if (!requestedArt) return;
    setPreset('normal'); setMartialView('loadout'); setSelectedArt(requestedArt); setSkillSchool('all'); setEquipNotice('');
    const body = paneRef.current?.closest<HTMLElement>('.ink-play-body');
    const loadout = paneRef.current?.querySelector('.ink-loadout');
    if (body && loadout) body.scrollTop += loadout.getBoundingClientRect().top - body.getBoundingClientRect().top;
    onRequestHandled?.();
  }, [requestedArt, onRequestHandled]);
  const selectArt = (id: string) => {
    setSelectedArt(id); setMartialView('loadout'); setEquipNotice('');
  };
  const equipArt = (slot: number, id: string | null) => {
    if (onSetMartialSlot(slot, id, preset)) {
      const label = slot === INTERNAL_ART_SLOT ? '內功欄位' : slot === QINGGONG_ART_SLOT ? '身法欄位' : `外功欄位${slot + 1}`;
      setEquipNotice(id ? `已裝備「${getSkillDef(id)?.name ?? id}」至${label}。` : `已卸下${label}的武學。`);
      setSelectedArt(null);
      setPickerSlot(null);
      return true;
    }
    setEquipNotice('未能調整裝備，請在戰鬥結束後重試。');
    return false;
  };
  // anime.js：入頁時列表／格仔錯開落筆出場；戰力數字由 0 滾到現值
  const paneRef = useRef<HTMLElement | null>(null);
  const detailBodyRef=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>inkSurfaceIn(detailBodyRef.current),[view,preset,martialView,skillSchool]);
  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    pane.closest<HTMLElement>('.ink-play-body')?.scrollTo({top:0});
    inkPopIn(
      pane.querySelectorAll('.ink-bitlife-row, .ink-combat-grid > div, .ink-delta-row, .ink-ach-list > li'),
      { step: 32, y: 10 },
    );
    pane.querySelectorAll<HTMLElement>('[data-count]').forEach((el, i) => {
      const to = Number(el.dataset.count);
      const kind = el.dataset.fmt;
      const fmt = (n: number) =>
        kind === 'pct' ? `${(n * 100).toFixed(1).replace(/\.0$/, '')}%` : Math.round(n).toLocaleString('en-US');
      setTimeout(() => inkCountTo(el, 0, to, fmt, 820), 60 + i * 50);
    });
  }, [view]);
  const c = displayState.character;
  const mainArtIds = equippedMartialArts(c);
  const availableArts = [...new Set([...c.skills, ...Object.keys(manuals ?? {})])].filter(id => getSkillDef(id));
  const lover = c.loverId ? state.npcs[c.loverId] : null;
  const sect = c.sectId ? state.sects[c.sectId] : null;
  const gearIds = c.gear ?? [];
  const equipment = c.equipment ?? { weapon: null, armor: null, accessory: null };
  const gearStatTotals = gearTotals(c);
  const gearFxTotals = sumGearCombatBonuses(c);
  const achProgress = achievementProgress(state);
  const nicknames = allTitles(state).map((t) => t.label);
  const title=ledgerTitle(view);
  if (view === 'main') {
    return <InkPersonNativeContext.Provider value={true}>
      <InkPersonOverview baseState={state} upgrades={upgrades} state={displayState} preset={preset} busy={busy} onPreset={setPreset}
        onEquip={id => {onEquip(id,preset);const next=useLifeStore.getState().state;const def=getGearDef(id);return Boolean(next && def && characterForPreset(next.character,preset).equipment[def.slot]===id);}} onView={onView} onBack={onBack}
        onOpenBoard={onOpenBoard} />

    </InkPersonNativeContext.Provider>;
  }

  return (
    <InkPersonNativeContext.Provider value={true}>
    <section className={`ink-panel ink-attrs ink-tab-pane ink-tap-screen${view === 'skills' ? ' ink-martial-screen' : ''}`} data-martial-view={martialView} aria-label="人物詳情" ref={paneRef}>
      {title ? <header className="ledger-top">
        <button type="button" onClick={()=>onView('main')}><img src={inkArtUrl('art/parchment-ui/icon-back.webp')} alt="" width="28" height="28"/>返回人物</button>
        <h2>{title}</h2>
      </header> : view === 'skills' ? <header className="ink-martial-page-title"><button type="button" aria-label="返回人物" onClick={() => onView('main')}><img src={inkArtUrl('art/parchment-ui/icon-back.webp')} alt="" width="32" height="32"/>返回人物</button><h2>武學</h2><span className="ink-martial-rating">戰力<b>{combatRating(displayState).toLocaleString('zh-Hant')}</b></span></header> : <button
        type="button"
        className="ink-btn ink-btn--quiet ink-person-back"
        onClick={() => {
          setPreviewGearId(null);
          onView('main');
        }}
      >
        ← 返回人物
      </button>}

      {(view === 'skills' || view === 'gear') && <div className="ink-preset-select">
        <div className="ink-preset-tabs" role="tablist" aria-label="配搭方案">{(['normal','duel'] as const).map(kind =>
          <button type="button" key={kind} role="tab" aria-selected={preset === kind} className={view==='skills'?'folio-tab':'ink-btn ink-btn--quiet'} onClick={() => { setPreset(kind); setSelectedArt(null); setPickerSlot(null); setPreviewGearId(null); setEquipNotice(''); }}>{kind === 'normal' ? '普通配搭' : '對戰配搭'}</button>)}</div>
        <p className="ink-note">{preset === 'normal' ? '演武台、江湖交手使用。' : '華山、多人挑戰及離線防守使用。'}</p>
      </div>}

      {view === 'skills' && (martialView!=='loadout'||PERSON_MARTIAL_LIBRARY_OPEN) && <div className="ink-tap-segments" role="tablist" aria-label="武學內容">
        {([['loadout','配搭'],...(PERSON_MARTIAL_LIBRARY_OPEN?[['library','收藏'] as const]:[]),['rules','規則']] as const).map(([id,label])=><button key={id} type="button" role="tab" aria-selected={martialView===id} className="ink-btn ink-btn--quiet" onClick={()=>{setMartialView(id);setSelectedArt(null);}}>{label}</button>)}
      </div>}
      <div className="ink-person-detail-body" ref={detailBodyRef} key={`${view}:${preset}:${martialView}:${skillSchool}`}>
      {view === 'titles' && <InkTitleCollection state={state} busy={busy} />}
      {title && <PersonLedger view={view} state={displayState} upgrades={upgrades} preset={preset} busy={busy} onBreakthrough={onBreakthrough} onView={onView} onStats={()=>setShowStatsScroll(true)}/>}
      {showStatsScroll && <InkStatsPanel state={displayState} onClose={()=>setShowStatsScroll(false)}/>}
      {view === 'attrs' && (
        <>
          <h3>身世與身法</h3>
          <p className="ink-note">
            閃避約 {playerEvasionPercent(state)}%
          </p>
          <p className="ink-note">
            籍貫 · {c.birthplace || '千燈鎮'} · 所在 {c.location || '千燈鎮'}
          </p>
        </>
      )}

      {view === 'skills' && (
        <>
          {equipNotice && <p className="ink-note ink-loadout-notice" role="status">{equipNotice}</p>}
          {martialView === 'loadout' && <InkMainArts onRules={PERSON_MARTIAL_LIBRARY_OPEN?undefined:()=>{setMartialView('rules');setSelectedArt(null);}} upgrades={upgrades} state={displayState} selected={selectedArt} busy={busy} onCancel={() => setSelectedArt(null)} onChoose={setPickerSlot} />}
          {pickerSlot !== null && <InkMartialPicker key={`${preset}:${pickerSlot}`} state={displayState} baseState={state} upgrades={upgrades} collection={collection} slot={pickerSlot} preset={preset} busy={busy} initialSelection={selectedArt}
            onEquip={id => equipArt(pickerSlot, id)} onClose={() => setPickerSlot(null)} />}
          {martialView === 'rules' && <div className="ink-loadout-rules"><h4>出招與內力</h4>
            <p>演武台不耗內。其他交手每門外功起手扣一次內力，已學卷次依序連出。</p>
            <h4>調息回內</h4><p>每回合自然回內1%，另加內功回復。內力不足以使出任何外功時，調息回復30%。</p>
            <h4>養成與換招</h4><p>藏本升階保留在帳戶；熟練靠本代實戰及修煉累積。交手中更改配搭，下一場生效。</p>
          </div>}
          {martialView === 'library' && <>
          <InkSchoolTabs value={skillSchool} onChange={setSkillSchool} allowAll label="武學流派分類" />
          {skillSchool !== 'all' && !availableArts.some(id => primarySchoolOfSkill(getSkillDef(id)) === skillSchool) && <p className="ink-note">此流派尚無可用武學。</p>}
          {listWeaponMasteries(state).length > 0 && (
            <p className="ink-note">
              兵刃專精 ·{' '}
              {listWeaponMasteries(state)
                .map((m) => `${m.label}${m.level}境`)
                .join(' · ')}
            </p>
          )}
          {availableArts.length === 0 ? (
            <p className="ink-note">尚未習武。</p>
          ) : (
            <ul className="ink-skill-cards">
              {availableArts.filter(id => skillSchool === 'all' || primarySchoolOfSkill(getSkillDef(id)) === skillSchool).map((id) => {
                const def = getSkillDef(id);
                const kind = def?.kind ?? 'external';
                const stance = def?.move ? resolveMoveStance(def.move) : null;
                const advancePct = skillAdvancePercent(c, id);
                const isMain = mainArtIds.includes(id);
                return (
                  <InkTapCard key={id} title={def?.name ?? id} leading={<img className="ink-martial-library-cover" src={codexCoverUrl(def?.premium === true)} alt="" width="36" height="54"/>} subtitle={`${GRADE_LABEL[artGrade(id)]}品 · ${skillKindLabel(kind)} · ${isMain ? '已裝備' : c.skills.includes(id) ? '已習得' : '收藏待習得'}`} detailClassName={`ink-skill-card ink-skill-card--${kind}`} closeOnAction>
                    <div className="ink-skill-card-head">
                      <strong>{c.skills.includes(id) ? skillDisplay(c, id) : def?.name ?? id}</strong>
                      <span className="ink-skill-badge">{skillKindLabel(kind)}</span>
                      <InkGrade grade={artGrade(id)} />
                      {isMain ? <span className="ink-main-badge">已裝備</span> : !c.skills.includes(id) ? <span className="ink-main-badge">收藏 · 待習得</span> : null}
                      {stance ? (
                        <span className={`ink-stance-seal ink-stance-seal--${stance}`}>
                          {MOVE_STANCE_LABEL[stance]}
                        </span>
                      ) : null}
                    </div>
                    {def?.move ? (
                      <p className="ink-skill-move">
                        戰招「{def.move.name}」
                        {stance ? ` · ${MOVE_STANCE_LABEL[stance]}` : ''}
                        {def.move.qiCost > 0 ? ` · 整套耗內${hpView(def.move.qiCost, c)}` : ' · 無耗'}
                        {def.move.power > 0 ? ` · 威×${def.move.power.toFixed(1)}` : ''}
                      </p>
                    ) : null}
                    <InkMartialVolumes character={c} collection={collection} id={id}/>
                    <p className="ink-note">藏本 {manuals?.[id]?.stars ?? 0} 階{(manuals?.[id]?.stars ?? 0) > 0 ? ` · 效果＋${Math.round((manuals?.[id]?.stars ?? 0) * MANUAL_STAR_BONUS * 100)}%` : ''}</p>
                    <InkArtTraits id={id} character={c} />
                    <div className="ink-skill-school-row">
                      <span className="ink-main-slot-tags">
                        <InkSkillSchools id={id} related />
                      </span>
                      {!isMain && (
                        <button
                          type="button"
                          className="ink-btn ink-btn--quiet ink-main-set"
                          disabled={busy}
                          aria-label={`選擇裝備：${getSkillDef(id)?.name ?? id}`}
                          onClick={() => selectArt(id)}
                        >
                          選擇裝備
                        </button>
                      )}
                    </div>
                    {!c.skills.includes(id) ? <p className="ink-note ink-skill-progress">尚未習得，選定裝備欄位後開始修煉。</p> : advancePct === null ? (
                      <p className="ink-note ink-skill-progress">{skillAdvanceHint(c, id)}</p>
                    ) : (
                      <div
                        className={`ink-skill-advance-bar${advancePct >= 85 ? ' ink-skill-advance-bar--close' : ''}`}
                      >
                        <div className="ink-skill-advance-track">
                          <div
                            className="ink-skill-advance-fill"
                            style={{ ['--pct' as string]: `${advancePct}%` }}
                          />
                        </div>
                        <span className="ink-skill-advance-label">
                          距「{rankName((c.skillRanks?.[id] ?? 0) + 1)}」 {advancePct}%
                        </span>
                      </div>
                    )}
                  </InkTapCard>
                );
              })}
            </ul>
          )}
          {formatFragmentProgress(state).length > 0 && (
            <>
              <h3 className="ink-subhead">殘譜</h3>
              <ul className="ink-delta-board ink-playability-board">
                {formatFragmentProgress(state).map((line) => (
                  <li key={line} className="ink-delta-row ink-delta-row--flat">
                    <span className="ink-delta-row-text">{line}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          </>}
        </>
      )}

      {view === 'gear' && (
        <>
          <h3>裝備</h3>
          <p className="ink-note ink-gear-totals">
            <span className="ink-gear-power">總戰力 {combatRating(displayState).toLocaleString('zh-Hant')}</span>
            {(() => {
              const bits = summarizeAffixTotals({ ...gearStatTotals, ...gearFxTotals });
              return bits.length ? ` · ${bits.join(' · ')}` : '';
            })()}
          </p>
          <div className="ink-gear-slots" aria-label="已披掛">
            {GEAR_SLOTS.map((slot) => {
              const id = equipment[slot];
              const def = id ? getGearDef(id) : null;
              const affixes = def ? listGearAffixes(def) : [];
              return (
                <div
                  key={slot}
                  className={`ink-gear-slot${def ? ` ink-gear-slot--${def.rarity}` : ' ink-gear-slot--empty'}`}
                >
                  <span className="ink-gear-slot-label">{SLOT_LABEL[slot]}</span>
                  {def ? (
                    <>
                      <strong className={`ink-gear-name ink-rarity-${def.rarity}`}>
                        {displayGearName(def)}
                      </strong>
                      <span className="ink-gear-meta">
                        {RARITY_SHORT[def.rarity]}
                        {def.weaponKind ? ` · ${WEAPON_KIND_LABEL[def.weaponKind]}` : ''}
                      </span>
                      <ul className="ink-affix-list ink-affix-list--compact">
                        {affixes.slice(0, 3).map((line) => (
                          <li key={`${line.tier}-${line.text}`} className={`ink-affix ink-affix--${line.tier}`}>
                            {formatAffixDisplay(line)}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <span className="ink-gear-empty">空</span>
                  )}
                </div>
              );
            })}
          </div>
          {gearIds.length === 0 ? (
            <p className="ink-note">行囊尚空。</p>
          ) : (
            <ul className="ink-gear-cards">
              {gearIds.map((id) => {
                const def = getGearDef(id);
                if (!def) return null;
                const equipped = equipment[def.slot] === id;
                const preview = previewGearId === id ? gearRating(state, id, preset) : null;
                const affixes = listGearAffixes(def);
                return (
                  <InkTapCard key={id} title={displayGearName(def)} subtitle={`${SLOT_LABEL[def.slot]} · ${RARITY_SHORT[def.rarity]}${equipped?' · 已裝備':''}`} detailClassName={`ink-gear-card ink-gear-card--${def.rarity}`}>
                    <div className="ink-gear-card-head">
                      <strong className={`ink-gear-name ink-rarity-${def.rarity}`}>
                        {displayGearName(def)}
                      </strong>
                      <span className={`ink-rarity-tag ink-rarity-${def.rarity}`}>
                        {RARITY_SHORT[def.rarity]}
                      </span>
                      {equipped ? <span className="ink-gear-on-tag">披中</span> : null}
                      {(() => {
                        const sid = schoolOfGear(def);
                        return sid ? (
                          <i className={`ink-school-tag ink-school-tag--${sid}`}>
                            {SCHOOLS.find((x) => x.id === sid)?.name}
                          </i>
                        ) : null;
                      })()}
                    </div>
                    <p className="ink-gear-meta">
                      {gearTitleBits(def)} · {SLOT_LABEL[def.slot]}
                    </p>
                    <ul className="ink-affix-list">
                      {affixes.map((line) => (
                        <li
                          key={`${line.tier}-${line.name ?? ''}-${line.text}`}
                          className={`ink-affix ink-affix--${line.tier}`}
                        >
                          {formatAffixDisplay(line)}
                        </li>
                      ))}
                    </ul>
                    <p className="ink-gear-desc">{def.description}</p>
                    <div className="ink-gear-actions">
                      {!equipped && (
                        <button
                          type="button"
                          className="ink-btn ink-btn--quiet"
                          disabled={busy}
                          onClick={() => {
                            setPreviewGearId(previewGearId === id ? null : id);
                          }}
                        >
                          {previewGearId === id ? '收起' : '對比'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="ink-btn ink-btn--quiet"
                        disabled={busy || equipped}
                        onClick={() => {
                          setPreviewGearId(null);
                          onEquip(id, preset);
                        }}
                      >
                        {equipped ? '披中' : '披上'}
                      </button>
                    </div>
                    {preview !== null && !equipped && <InkPowerPreview before={combatRating(displayState)} after={preview} />}
                  </InkTapCard>
                );
              })}
            </ul>
          )}
          <button type="button" className="ink-btn ink-btn--quiet" disabled={busy} onClick={() => onEquipBest(preset)}>
            整裝披掛
          </button>
        </>
      )}

      {view === 'people' && (
        <>
          <h3>人際</h3>
          {lover ? <p className="ink-note">眷屬 · {lover.name}</p> : <p className="ink-note">尚未有眷屬。</p>}
          <p className="ink-note">
            子女 · {c.childrenCount ?? 0}
            {listChildNames(state).length ? `（${listChildNames(state).join('、')}）` : ''}

          </p>



        </>
      )}

      {view === 'achievements' && (
        <>
          <h3>成就</h3>
          <p className="ink-note">
            已錄 {achProgress.unlocked}/{achProgress.total}
            {nicknames.length ? ` · 綽號：${nicknames.join('、')}` : ''}
          </p>
          <ul className="ink-ach-list" aria-label="成就清單">
            {listAchievementStatus(state).map((a) => (
              <li
                key={a.id}
                className={`ink-ach-row${a.unlocked ? ' ink-ach-row--on' : ' ink-ach-row--off'}`}
              >
                <strong>{a.unlocked ? a.label : '？？'}</strong>
                <span>{a.unlocked ? '已記入卷首' : a.hint}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {view === 'roots' && (
        <>
          <h3>江湖根腳</h3>
          <p className="ink-note">
            行當 · {careerLabel(state)}
            {getCareer(state) ? `（月利約${getCareer(state)!.income}兩）` : ''}
          </p>
          <p className="ink-note">
            {getMasterName(state)
              ? `業師「${getMasterName(state)}」${c.flags.master_severed ? '（已斷）' : ''}`
              : '尚未拜師'}
            {c.flags.lover_dual_done ? ' · 俠侶相守' : ''}
            {c.flags.lover_severed ? ' · 舊情已斷' : ''}
          </p>
          {sect ? <p className="ink-note">門派 · {sect.name}</p> : <p className="ink-note">尚未入派</p>}
          {listWeaponMasteries(state).length > 0 && (
            <p className="ink-note">
              兵刃專精 ·{' '}
              {listWeaponMasteries(state)
                .map((m) => `${m.label}${m.level}境`)
                .join(' · ')}
            </p>
          )}
          {formatFragmentProgress(state).length > 0 && (
            <>
              <h3 className="ink-subhead">殘譜進度</h3>
              <ul className="ink-delta-board ink-playability-board">
                {formatFragmentProgress(state).map((line) => (
                  <li key={line} className="ink-delta-row ink-delta-row--flat">
                    <span className="ink-delta-row-text">{line}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
      </div>
    </section>
    </InkPersonNativeContext.Provider>
  );
}
