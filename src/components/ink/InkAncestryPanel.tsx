import { inkSurfaceIn } from '../../ui/inkMotion';
/**
 * 祖祠：花祖蔭點（天賦加點、家傳武學）。規則見 design/gdd/ancestral-merit.md。
 */
import { FAMILY_MILESTONES } from '@data/ancestry/milestones';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { wuxiaAttributeKeys, wuxiaAttributeLabels } from '@interfaces/lifeEngine';
import { talentCost } from '@core/life/ancestry';
import { ART_UNLOCK_COST, SECOND_SLOT_COST, TALENT_MAX_LEVEL, TALENT_STEP } from '@data/ancestry/tuning';
import { getSkillDef } from '@data/skills/catalog';
import { useAncestryStore } from '../../store/ancestryStore';
import { showModalStable } from '../../ui/stableModal';

export function InkAncestryPanel({ onClose }: { onClose: () => void }) {
  const meta = useAncestryStore((s) => s.meta);
  const buyTalent = useAncestryStore((s) => s.buyTalent);
  const unlockArt = useAncestryStore((s) => s.unlockArt);
  const buySecondSlot = useAncestryStore((s) => s.buySecondSlot);
  const toggleFamilyArt = useAncestryStore((s) => s.toggleFamilyArt);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef=useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog=dialogRef.current!,previous=document.activeElement as HTMLElement|null;
    showModalStable(dialog);
    const stopMotion=inkSurfaceIn(dialog.querySelector<HTMLElement>('.ink-modal-card'),'sheet');closeRef.current?.focus({preventScroll:true});
    return ()=>{stopMotion();dialog.close();previous?.focus({preventScroll:true});};
  }, []);

  const arts = meta.artsSeen.map((id) => ({ id, def: getSkillDef(id) })).filter((a) => a.def);

  return createPortal(
    <dialog ref={dialogRef} className="ink-modal" aria-label="祖祠" onCancel={event=>{event.preventDefault();onClose();}} onClick={onClose}>
      <div className="ink-modal-card ink-ancestry" onClick={(e) => e.stopPropagation()}>
        <header className="ink-ancestry-head">
          <div className="ink-settings-head">
            <h3>祖祠</h3>
            <button ref={closeRef} type="button" autoFocus className="ink-icon-btn" aria-label="關閉祖祠" onClick={onClose}>
              <img src={`${import.meta.env.BASE_URL}ink/art/parchment-ui/icon-close.webp`} alt="" width="22" height="22" />收起
            </button>
          </div>
          <p className="ink-ancestry-points">
            祖蔭 <b>{meta.points}</b> 點
            <span>
              歷 {meta.lives} 世 · 共得 {meta.earnedTotal}
            </span>
          </p>
        </header>

        <div className="ink-ancestry-content">
        <section aria-label="天賦加點">
          <p className="ink-ancestry-label">天賦 · 每級開局＋{TALENT_STEP}</p>
          {wuxiaAttributeKeys.map((k) => {
            const lv = meta.talents[k] ?? 0;
            const maxed = lv >= TALENT_MAX_LEVEL;
            const cost = talentCost(lv);
            return (
              <div key={k} className="ink-ancestry-row">
                <span className="ink-ancestry-name">{wuxiaAttributeLabels[k]}</span>
                <span className="ink-ancestry-pips" aria-label={`${lv}／${TALENT_MAX_LEVEL} 級`}>
                  {Array.from({ length: TALENT_MAX_LEVEL }, (_, i) => (
                    <i key={i} className={i < lv ? 'is-on' : undefined} />
                  ))}
                </span>
                <span className="ink-ancestry-bonus">{lv ? `＋${lv * TALENT_STEP}` : ''}</span>
                <button
                  type="button"
                  className="ink-btn ink-btn--quiet ink-ancestry-buy"
                  disabled={maxed || meta.points < cost}
                  onClick={() => buyTalent(k)}
                >
                  {maxed ? '已滿' : `加 · ${cost}`}
                </button>
              </div>
            );
          })}
        </section>

        <section aria-label="家傳武學">
          <p className="ink-ancestry-label">
            家傳武學 · 已選 {meta.familyArts.length}／{meta.familySlots}
            {meta.familySlots < 2 && (
              <button
                type="button"
                className="ink-btn ink-btn--quiet ink-ancestry-slot"
                disabled={meta.points < SECOND_SLOT_COST}
                onClick={() => buySecondSlot()}
              >
                解鎖第二欄 · {SECOND_SLOT_COST}
              </button>
            )}
          </p>
          {arts.length === 0 ? (
            <p className="ink-note">武學譜尚無記錄。本世所學會在身故後記入譜中，後世可解鎖傳承。</p>
          ) : (
            arts.map(({ id, def }) => {
              const unlocked = meta.unlockedArts.includes(id);
              const chosen = meta.familyArts.includes(id);
              return (
                <div key={id} className={`ink-ancestry-row${chosen ? ' is-chosen' : ''}`}>
                  <span className="ink-ancestry-name ink-ancestry-art">{def!.name}</span>
                  {unlocked ? (
                    <button
                      type="button"
                      className={`ink-btn ${chosen ? 'ink-btn--primary' : 'ink-btn--quiet'} ink-ancestry-buy`}
                      aria-pressed={chosen}
                      disabled={!chosen && meta.familyArts.length >= meta.familySlots}
                      onClick={() => toggleFamilyArt(id)}
                    >
                      {chosen ? '家傳中' : '定為家傳'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="ink-btn ink-btn--quiet ink-ancestry-buy"
                      disabled={meta.points < ART_UNLOCK_COST}
                      onClick={() => unlockArt(id)}
                    >
                      解鎖 · {ART_UNLOCK_COST}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </section>

        <section aria-label="家族里程碑">
          <p className="ink-ancestry-label">
            家族里程碑 · 首次達成得祖蔭（{(meta.milestones ?? []).length}／{FAMILY_MILESTONES.length}）
          </p>
          {FAMILY_MILESTONES.map((m) => {
            const done = (meta.milestones ?? []).includes(m.id);
            return (
              <div key={m.id} className={`ink-ancestry-row ink-milestone${done ? ' is-done' : ''}`}>
                <span className="ink-ancestry-name">{m.label}</span>
                <span className="ink-milestone-hint">{m.hint}</span>
                <span className="ink-ancestry-bonus">{done ? '已領' : `＋${m.merit}`}</span>
              </div>
            );
          })}
        </section>

        <p className="ink-note ink-note--center">祖蔭跨代保留，後世開局時自動生效。</p>
        </div>
        <button type="button" className="ink-btn ink-btn--ghost" onClick={onClose}>
          關閉
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
