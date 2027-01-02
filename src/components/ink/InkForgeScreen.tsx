import { gearGrade, gradeRank } from '@data/redesign/grades';
import { playInkAnvil, playInkGrade } from '../../audio/inkAudio';
import { createPortal } from 'react-dom';
import { InkModal } from './InkModal';
import { GearPowerPreview } from './InkPowerPreview';
import { gearShine } from '../../ui/gearShine';
/**
 * 鍛造台（2026-11-28，設計見 design/gdd/forge-system.md）。
 *
 * 流程：揀台 → 揀部位（兵器再揀種類）→ 揀火候 → 開爐。
 * 結果由 store.forgeStart 一次過計好並存檔，呢度只係逐敲播放 forgeLast 紀錄；
 * 中途收起再開，未睇完嘅紀錄會由頭重播，唔會重抽。
 * 素材：public/ink/art/forge/*（Codex 出圖，座標見 production/qa/evidence/redesign/forge-art/README.md）。
 * 動畫經 animejs（同 src/ui/inkMotion.ts 一樣受減少動態設定控制），全部可以跳過。
 */
import { animate } from 'animejs';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import {
  GEAR_SLOT_META,
  RARITY_COLOR_CLASS,
  WEAPON_KIND_LABEL,
  getGearDef,
  type GearDef,
  type GearRarity,
  type GearSlot,
  type WeaponKind,
} from '@data/equipment/catalog';
import {
  FORGE_HEAT,
  FORGE_RARITIES,
  FORGE_RARITY_NAME,
  FORGE_STRIKES,
  FORGE_UPGRADE_CHANCE,
  type ForgeHeat,
} from '@data/redesign/forgeParams';
import {
  canMergeForgeTables,
  forgeBlockReason,
  forgeCost,
  forgeTableCount,
  isForgedEquipped,
  forgeEquipmentLines,
  pendingReforge,
  reforgeCost,
  meltRefund,
  type ForgeFailReason,
} from '@core/life/forge';
import { formatGearCombatLine, formatGearSpecialLine, formatGearStatLine } from '@data/equipment/catalog';
import { useLifeStore } from '../../store/lifeStore';
import { inkArtUrl } from '../../ui/inkAssets';
import { inkCountTo, inkPopIn, inkShake, inkStamp, motionReduced } from '../../ui/inkMotion';
import { equipmentArtUrl, equipmentResult } from '../../ui/personEquipment';
import { InkEquipmentResultStats } from './InkEquipmentResultStats';
import { InkPersonSheet } from './InkPersonSheet';
import './forge-screen.css';

type View = 'pick' | 'strike' | 'done' | 'bag';

const BLOCK_TEXT: Record<ForgeFailReason, string> = {
  no_table: '尚無此等鍛造台。',
  no_money: '銀兩不足。',
  bag_full: '行囊已滿，請先熔煉。',
  not_playing: '此刻不宜開爐。',
  bad_request: '請重新選擇。',
};

const RARITY_SHORT: Record<GearRarity, string> = { common: '凡', fine: '良', rare: '珍', epic: '絕', mythic: '曠', divine: '神' };
const WEAPON_KINDS = Object.keys(WEAPON_KIND_LABEL) as WeaponKind[];
const HEATS = Object.keys(FORGE_HEAT) as ForgeHeat[];
const forgeArt = (name: string) => inkArtUrl(`art/forge/${name}.webp`);

/** 一件裝備全部數值文字 */
function gearLines(def: GearDef): string[] {
  return [formatGearStatLine(def), formatGearCombatLine(def), formatGearSpecialLine(def)].filter(Boolean);
}

export function InkForgeScreen({ onClose }: { onClose: () => void }) {
  const state = useLifeStore((s) => s.state);
  if (!state) return null;
  return <ForgeBody state={state} onClose={onClose} />;
}

function ForgeBody({ state, onClose }: { state: LifeGameState; onClose: () => void }) {
  const c = state.character;
  const last = c.forgeLast ?? null;
  const [view, setView] = useState<View>(() => (last && !last.seen ? 'strike' : 'pick'));
  const owned = FORGE_RARITIES.filter((r) => forgeTableCount(state, r) > 0);
  const [table, setTable] = useState<GearRarity | null>(owned[0] ?? null);
  const [slot, setSlot] = useState<GearSlot>('weapon');
  const [kind, setKind] = useState<WeaponKind>(() => getGearDef(c.equipment.weapon ?? '')?.weaponKind ?? 'sword');
  const [heat, setHeat] = useState<ForgeHeat>('gentle');
  const [notice, setNotice] = useState('');

  const req = table ? { tableRarity: table, slot, weaponKind: slot === 'weapon' ? kind : undefined, heat } : null;
  const blocked = req ? forgeBlockReason(state, req) : 'no_table';

  const merge = () => {
    const made = table && useLifeStore.getState().forgeMerge(table);
    if (!made) return;
    setNotice('');
    setTable(made);
  };

  const start = () => {
    if (!req || blocked) return;
    const r = useLifeStore.getState().forgeStart(req);
    if (!r.ok) { setNotice(BLOCK_TEXT[r.reason ?? 'bad_request']); return; }
    setNotice('');
    setView('strike');
  };

  return (
    <InkPersonSheet title="鍛造台" onClose={onClose} className="ink-forge-sheet">
      {view === 'pick' && (
        <div className="ink-forge-pick">
          <div className="ink-forge-prep" data-heat={heat} aria-hidden="true"
            style={{ backgroundImage: `url(${forgeArt('scene')})` }}>
            <div className="ink-forge-prep-ember" key={heat}>
              <img src={forgeArt('ember')} alt="" />
              <img src={forgeArt('ember')} alt="" />
              <img src={forgeArt('ember')} alt="" />
            </div>
            {table && (
              <div className="ink-forge-prep-table">
                <img key={table} src={forgeArt(`table-${table}`)} alt="" width={44} height={44} />
                <strong>{FORGE_RARITY_NAME[table]} · {FORGE_HEAT[heat].name}</strong>
              </div>
            )}
          </div>
          <div className="ink-forge-options">
            <section aria-label="鍛造台">
              <h3 className="ink-forge-pick-title">選台
                <button type="button" className="ink-forge-merge" disabled={!table || !canMergeForgeTables(state, table)} onClick={merge}>三張合一</button>
              </h3>
              <div className="ink-forge-tables" role="radiogroup" aria-label="選擇鍛造台">
                {FORGE_RARITIES.map((r) => {
                  const n = forgeTableCount(state, r);
                  return (
                    <button key={r} type="button" role="radio" aria-checked={table === r} disabled={n <= 0}
                      className={`ink-forge-table ink-forge-table--${r}`} onClick={() => setTable(r)}>
                      <img src={forgeArt(`table-${r}`)} alt="" width={64} height={64} draggable={false} />
                      <span className="ink-forge-table-caption">
                        <strong>{FORGE_RARITY_NAME[r]}</strong>
                        <small>×{n}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
            <section aria-label="部位">
              <h3>部位</h3>
              <div className="ink-forge-chips" role="radiogroup" aria-label="選擇部位">
                {GEAR_SLOT_META.map((s) => (
                  <button key={s.id} type="button" role="radio" aria-checked={slot === s.id} onClick={() => setSlot(s.id)}>
                    <img src={equipmentArtUrl(undefined, s.id)} alt="" width={24} height={24} />
                    {s.label}
                  </button>
                ))}
              </div>
              {slot === 'weapon' && (
                <div className="ink-forge-chips ink-forge-chips--kind" role="radiogroup" aria-label="兵器種類">
                  {WEAPON_KINDS.map((k) => (
                    <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}>{WEAPON_KIND_LABEL[k]}</button>
                  ))}
                </div>
              )}
            </section>
            <section aria-label="火候">
              <h3>火候</h3>
              <div className="ink-forge-heats" role="radiogroup" aria-label="選擇火候">
                {HEATS.map((h) => {
                  const cost = table ? forgeCost(state, table, h) : 0;
                  const chance = Math.round((FORGE_UPGRADE_CHANCE + FORGE_HEAT[h].upgradeBonus) * 100);
                  return (
                    <button key={h} type="button" role="radio" aria-checked={heat === h} disabled={!table || c.money < cost} onClick={() => setHeat(h)}>
                      <strong>{FORGE_HEAT[h].name}</strong>
                      <span>銀兩 {cost.toLocaleString('zh-Hant')}</span>
                      <small>每敲升品 {chance}%</small>
                    </button>
                  );
                })}
              </div>
            </section>
            <p className="ink-forge-hint">
              {table ? `${FORGE_RARITY_NAME[table]}鍛造台敲 ${FORGE_STRIKES[table]} 下起，升品之後順延。` : '奇遇、境界大突破、演武首領同擊敗強敵，都有機會得到鍛造台。'}
            </p>
          </div>
          <div className="ink-forge-pick-foot">
            <p className="ink-forge-wallet">現有銀兩 <strong>{c.money.toLocaleString('zh-Hant')}</strong></p>
            {(notice || (table && blocked)) && <p className="ink-forge-notice" role="status">{notice || BLOCK_TEXT[blocked!]}</p>}
            <div className="ink-forge-actions">
              <button type="button" className="ink-forge-bag-link" onClick={() => setView('bag')}>
                行囊（{c.forgedGear?.length ?? 0}）
              </button>
              <button type="button" className="ink-forge-go" disabled={Boolean(blocked)} onClick={start}>開爐鍛造</button>
            </div>
          </div>
        </div>
      )}
      {view === 'strike' && last && <ForgeStrike key={last.itemId} state={state} onDone={() => setView('done')} />}
      {view === 'done' && last && <ForgeDone state={state} onAgain={() => setView('pick')} onClose={onClose} />}
      {view === 'bag' && <ForgeBag state={state} onBack={() => setView('pick')} />}
    </InkPersonSheet>
  );
}

/** 六級裝備品 → 四級揭曉聲（銀、金、玉、鑽） */
const rarityLevel = (r: GearRarity) => gradeRank(gearGrade(r)) as 0 | 1 | 2 | 3;
/** 先見剪影、後見真容：品階越高停得越耐（毫秒） */
const REVEAL_MS: Partial<Record<GearRarity, number>> = { rare: 1080, epic: 1500, mythic: 1900, divine: 2400 };

/** 逐敲播放：撳鐵砧敲一下揭一條；升品時墨環爆開 */
function ForgeStrike({ state, onDone }: { state: LifeGameState; onDone: () => void }) {
  const rec = state.character.forgeLast!;
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const stageRef = useRef<HTMLButtonElement>(null);
  const hammerRef = useRef<HTMLImageElement>(null);
  const ingotRef = useRef<HTMLImageElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLImageElement>(null);
  const rarityRef = useRef<HTMLSpanElement>(null);
  const linesRef = useRef<HTMLOListElement>(null);
  const total = rec.strikes.length;
  const shown = step > 0 ? rec.strikes[step - 1]! : null;
  const rarity = (shown?.rarity ?? rec.tableRarity) as GearRarity;
  // 只顯示現時品階嘅敲數，唔好預先洩露會唔會升品
  const shownTotal = step >= total ? total : FORGE_STRIKES[rarity];

  const finish = () => {
    useLifeStore.getState().forgeMarkSeen();
    onDone();
  };

  // 新一條數值落筆出場；升品時題字蓋印
  useEffect(() => {
    if (!step) return;
    const items = linesRef.current?.querySelectorAll('li');
    if (items?.length) inkPopIn(items[items.length - 1]!, { y: 14 });
    if (rec.strikes[step - 1]?.upgraded) inkStamp(rarityRef.current);
  }, [step, rec.strikes]);

  const strike = () => {
    if (busy) return;
    if (step >= total) { finish(); return; }
    const next = rec.strikes[step]!;
    if (motionReduced()) { playInkAnvil(step); setStep(step + 1); return; }
    setBusy(true);
    // 鎚由右上揮落，撞正鐵胚即刻反彈
    animate(hammerRef.current!, {
      keyframes: [
        { translateX: '20%', translateY: '2%', rotate: 34, duration: 0 },
        { translateX: '0%', translateY: '0%', rotate: 0, duration: 150, ease: 'inQuad' },
        { translateX: '20%', translateY: '2%', rotate: 34, duration: 260, ease: 'outQuad' },
      ],
    });
    window.setTimeout(() => {
      inkShake(ingotRef.current, 3, 220);
      if (next.upgraded) playInkGrade(rarityLevel(next.rarity as GearRarity)); else playInkAnvil(step);
      playSparks(sparkRef.current);
      if (next.upgraded && burstRef.current) {
        burstRef.current.src = forgeArt(`burst-${next.rarity}`);
        animate(burstRef.current, {
          keyframes: [
            { scale: 0.35, opacity: 1, duration: 0 },
            { scale: 1.15, opacity: 1, duration: 420, ease: 'outBack(1.6)' },
            { scale: 1.45, opacity: 0, duration: 700, ease: 'inQuad' },
          ],
        });
        inkShake(stageRef.current, 6, 380);
      }
      setStep(step + 1);
      window.setTimeout(() => setBusy(false), next.upgraded ? 520 : 120);
    }, 150);
  };

  return (
    <div className="ink-forge-strike">
      <div className="ink-forge-scene">
      <div className="ink-forge-canvas" style={{ backgroundImage: `url(${forgeArt('scene')})` }}>
      <div className="ink-forge-panel" aria-live="polite">
        <p className="ink-forge-progress">第 {Math.min(step, total)}／{shownTotal} 敲</p>
        <span ref={rarityRef} className={`ink-forge-rarity ${RARITY_COLOR_CLASS[rarity]}`}>{FORGE_RARITY_NAME[rarity]}</span>
        <ol ref={linesRef} className="ink-forge-lines">
          {(shown?.lines ?? []).map((line, i) => <li key={`${i}-${line}`}>{line}</li>)}
        </ol>
        {step === 0 && <p className="ink-forge-tap">點擊鐵砧落鎚</p>}
      </div>
      <button ref={stageRef} type="button" className="ink-forge-stage" aria-label={step >= total ? '完成鍛造' : `落鎚（第 ${step + 1} 敲）`} onClick={strike}>
        <img ref={burstRef} className="ink-forge-burst" src={forgeArt(`burst-${rarity}`)} alt="" draggable={false} />
        <img ref={ingotRef} className="ink-forge-ingot" src={forgeArt('blank-ingot')} alt="" draggable={false} />
        <div ref={sparkRef} className="ink-forge-sparks" style={{ backgroundImage: `url(${forgeArt('sparks-sheet')})` }} />
        <img ref={hammerRef} className="ink-forge-hammer" src={forgeArt('hammer')} alt="" draggable={false} />
        {step >= total && <span className="ink-forge-stage-done">爐火已熄，點擊取出</span>}
      </button>
      </div>
      </div>
      <div className="ink-forge-actions">
        <button type="button" onClick={finish}>跳過</button>
      </div>
    </div>
  );
}

/** 火花圖集：8 格逐格播 */
function playSparks(el: HTMLDivElement | null) {
  if (!el) return;
  const o = { f: 0 };
  el.style.opacity = '1';
  animate(o, {
    f: 7.99,
    duration: 420,
    ease: 'linear',
    onUpdate: () => { el.style.backgroundPositionX = `${(Math.floor(o.f) / 7) * 100}%`; },
    onComplete: () => { el.style.opacity = '0'; el.style.backgroundPositionX = '0%'; },
  });
}

/** 以成品原圖做遮罩，暖光只沿器物輪廓掃過；場景同數值欄固定。 */
function ForgeReveal({ def }: { def: GearDef }) {
  const art = equipmentArtUrl(def, def.slot);
  const [ready, setReady] = useState(false);
  // 剪影轉亮嗰刻先響
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => playInkGrade(rarityLevel(def.rarity)), motionReduced() ? 0 : (REVEAL_MS[def.rarity] ?? 1080) * 0.35);
    return () => window.clearTimeout(t);
  }, [ready, def.rarity]);
  const style = {
    '--forge-piece': `url("${art}")`,
    '--forge-reveal-scene': `url("${forgeArt('scene')}")`,
    '--forge-reveal-ms': `${REVEAL_MS[def.rarity] ?? 1080}ms`,
  } as CSSProperties;
  return (
    <div className={`ink-forge-reveal${ready ? ' is-ready' : ''}`} data-slot={def.slot} data-kind={def.weaponKind} data-rarity={def.rarity} style={style} aria-hidden="true">
      <div className="ink-forge-reveal-piece">
        <img className="ink-forge-reveal-halo" src={forgeArt(`burst-${def.rarity}`)} alt="" draggable={false} />
        <img className="ink-forge-reveal-art" src={art} onLoad={() => setReady(true)} alt="" width={160} height={160} draggable={false} />
        <div className="ink-forge-reveal-gold" />
      </div>
    </div>
  );
}

/** 完成：成品、全部數值、戰力比較；裝備／收入行囊／熔煉 */
function ForgeDone({ state, onAgain, onClose }: { state: LifeGameState; onAgain: () => void; onClose: () => void }) {
  const c = state.character;
  const rec = c.forgeLast!;
  const def = getGearDef(rec.itemId);
  const scoreRef = useRef<HTMLElement>(null);
  const [notice, setNotice] = useState('');
  const finalLines = rec.strikes.at(-1)?.lines;
  const savedLines = finalLines?.length ? [...finalLines, ...(rec.special ? [rec.special] : [])] : undefined;
  const result = def ? equipmentResult(c, def, savedLines) : null;
  const power = result?.power ?? 0;
  const nameRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    inkStamp(nameRef.current);
    inkCountTo(scoreRef.current, 0, power, (n) => Math.round(n).toLocaleString('zh-Hant'));
  }, [power]);

  if (!def || !result) {
    return <div className="ink-forge-done"><p>此件已熔煉。</p><div className="ink-forge-actions"><button type="button" onClick={onAgain}>再鍛一件</button></div></div>;
  }
  const equipped = isForgedEquipped(state, def.id);
  const reveal = FORGE_RARITIES.indexOf(def.rarity) >= FORGE_RARITIES.indexOf('rare');
  return (
    <div className="ink-forge-done">
      <div className="ink-forge-result" data-reveal={reveal || undefined} style={reveal ? { '--forge-reveal-ms': `${REVEAL_MS[def.rarity] ?? 1080}ms` } as CSSProperties : undefined}>
        {!reveal && <img src={forgeArt(`burst-${def.rarity}`)} alt="" className="ink-forge-result-ring" draggable={false} />}
        <p className={`ink-forge-rarity ${RARITY_COLOR_CLASS[def.rarity]}`}>{RARITY_SHORT[def.rarity]}品 · {result.slotLabel}</p>
        <h3 ref={nameRef} className={RARITY_COLOR_CLASS[def.rarity]}>{def.name}</h3>
        {reveal ? <ForgeReveal key={def.id} def={def} /> : (
          <img key={def.id} className="ink-forge-result-icon" ref={gearShine} data-gear-shine={def.rarity} src={equipmentArtUrl(def, def.slot)} alt="" width={96} height={96} draggable={false} />
        )}
        <GearPowerPreview state={state} id={def.id} />
        <InkEquipmentResultStats result={result} scoreRef={scoreRef} />
      </div>
      {notice && <p className="ink-forge-notice" role="status">{notice}</p>}
      <div className="ink-forge-actions ink-forge-actions--three">
        <button type="button" disabled={equipped} onClick={() => { useLifeStore.getState().equipOwned(def.id); setNotice(`已裝備「${def.name}」。`); }}>{equipped ? '已裝備' : '裝備'}</button>
        <button type="button" disabled={equipped} onClick={() => {
          const r = useLifeStore.getState().meltForged(def.id);
          setNotice(r.ok ? `熔回銀兩 ${r.refund.toLocaleString('zh-Hant')}。` : '未能熔煉。');
        }}>熔煉（＋{meltRefund(state, def.id).toLocaleString('zh-Hant')}）</button>
        <button type="button" onClick={forgeTableTotalOf(state) > 0 ? onAgain : onClose}>{forgeTableTotalOf(state) > 0 ? '再鍛一件' : '收入行囊'}</button>
      </div>
    </div>
  );
}

function forgeTableTotalOf(state: LifeGameState): number {
  return FORGE_RARITIES.reduce((n, r) => n + forgeTableCount(state, r), 0);
}

/** 行囊：打造品一覽，可熔煉 */
function ForgeBag({ state, onBack }: { state: LifeGameState; onBack: () => void }) {
  const items = (state.character.forgedGear ?? []).map((g) => getGearDef(g.id)).filter((d): d is GearDef => Boolean(d));
  const [notice, setNotice] = useState('');
  const next = pendingReforge(state), old = next && getGearDef(next.id), money = state.character.money;
  const choose = (take: boolean) => { useLifeStore.getState().resolveReforge(take); setNotice(take ? '已換上新詞條。' : '已保留原樣。'); };
  return (
    <div className="ink-forge-bag">
      {next && old && createPortal(<InkModal className="ink-modal ink-reforge" aria-label="重鍊結果">
        <div className="ink-modal-card ink-reforge-card">
          <h3>重鍊 · {old.name}</h3>
          <div className="ink-reforge-compare">
            <section aria-label="原樣"><h4>原樣</h4><ul>{forgeEquipmentLines(old).map((l) => <li key={l}>{l}</li>)}</ul></section>
            <section aria-label="新詞條"><h4>新詞條</h4><ul>{forgeEquipmentLines(next).map((l) => <li key={l}>{l}</li>)}</ul></section>
          </div>
          <footer>
            <button type="button" className="ink-btn" onClick={() => choose(false)}>保留原樣</button>
            <button type="button" className="ink-btn ink-btn--primary" data-ink-weight="firm" onClick={() => choose(true)}>換上新詞</button>
          </footer>
        </div>
      </InkModal>, document.body)}
      <p className="ink-forge-hint">打造所得 {items.length} 件。重鍊重擲全部數值，品階不變，可選擇保留原樣。熔煉退回所付銀兩四成，已裝備者須先卸下。</p>
      {notice && <p className="ink-forge-notice" role="status">{notice}</p>}
      <ul>
        {items.map((d) => {
          const equipped = isForgedEquipped(state, d.id);
          return (
            <li key={d.id}>
              <div>
                <strong className={RARITY_COLOR_CLASS[d.rarity]}>{d.name}</strong>
                <small>{RARITY_SHORT[d.rarity]}品 · {GEAR_SLOT_META.find((s) => s.id === d.slot)?.label}{equipped ? ' · 已裝備' : ''}</small>
                <small>{gearLines(d).join('；')}</small>
              </div>
              <button type="button" disabled={Boolean(next) || money < reforgeCost(state, d.id)} onClick={() => { setNotice(''); useLifeStore.getState().reforge(d.id); }}>重鍊<small>{reforgeCost(state, d.id).toLocaleString('zh-Hant')}兩</small></button>
              <button type="button" disabled={equipped} onClick={() => {
                const r = useLifeStore.getState().meltForged(d.id);
                setNotice(r.ok ? `「${d.name}」熔回銀兩 ${r.refund.toLocaleString('zh-Hant')}。` : '未能熔煉。');
              }}>熔煉</button>
            </li>
          );
        })}
        {!items.length && <li className="is-empty">尚未打造任何裝備。</li>}
      </ul>
      <div className="ink-forge-actions"><button type="button" onClick={onBack}>返回鍛造台</button></div>
    </div>
  );
}
