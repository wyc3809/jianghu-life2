import { inkSurfaceIn } from '../../ui/inkMotion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { APP_VERSION_LABEL } from '../../version';
import { haptic, hapticsSupported, isHapticsEnabled, setHapticsEnabled } from '../../ui/haptics';
import { InkCloudSection } from './InkCloudSection';
import { getAudioMix, setAudioMix, playInkTap, type AudioMix } from '../../audio/inkAudio';
import { InkPrivacyNote } from './InkPrivacyNote';
import { setStepsEnabled, stepsEnabled } from '../../telemetry/collector';
import { showModalStable } from '../../ui/stableModal';
import { BGM_CREDITS } from '@data/redesign/bgmParams';

type Props = {
  mailCount?: number;
  onMail?: () => void;
  open: boolean;
  onClose: () => void;
  /** 混音設定改咗（遙測用） */
  onAudioChange?: (mix: AudioMix) => void;
  onReviewGuide?: () => void;
};

type Channel = 'music' | 'sfx';

/** 一條聲道：名、開關、音量拉桿（0–100） */
function AudioChannelRow({
  label,
  hint,
  on,
  level,
  onToggle,
  onLevel,
}: {
  label: string;
  hint?: string;
  on: boolean;
  level: number;
  onToggle: () => void;
  onLevel: (v: number) => void;
}) {
  return (
    <div className={`ink-audio-row${on ? '' : ' is-off'}`}>
      <div className="ink-audio-row-head">
        <div>
          <span className="ink-audio-row-label">{label}</span>
          {hint && <p className="ink-audio-row-hint">{hint}</p>}
        </div>
        <button
          type="button"
          className={`ink-audio-switch${on ? ' is-on' : ''}`}
          aria-pressed={on}
          aria-label={`${label}${on ? '開' : '關'}`}
          onClick={onToggle}
        >
          {on ? '開' : '關'}
        </button>
      </div>
      <div className="ink-audio-row-slider">
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={level}
          disabled={!on}
          aria-label={`${label}音量`}
          onChange={(e) => onLevel(Number(e.target.value))}
          style={{ ['--vol' as string]: `${level}%` }}
        />
        <span className="ink-audio-row-num">{level}</span>
      </div>
    </div>
  );
}

export function InkSettingsPanel({
  open,
  onClose,
  onAudioChange,
  onReviewGuide, mailCount, onMail,
}: Props) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [hapticsOn, setHapticsOn] = useState(isHapticsEnabled);
  const [mix, setMix] = useState<AudioMix>(getAudioMix);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [stepsOn, setStepsOn] = useState(stepsEnabled);
  const update = (patch: Partial<AudioMix>, ch: Channel) => {
    const next = setAudioMix(patch);
    setMix(next);
    onAudioChange?.(next);
    if (ch === 'sfx') playInkTap();
  };

  useEffect(() => {
    if (!open) return;
    const dialog=dialogRef.current!;
    const previous=document.activeElement as HTMLElement|null;
    showModalStable(dialog);
    const stopMotion=inkSurfaceIn(dialog.querySelector<HTMLElement>('.ink-modal-card'),'sheet');
    closeRef.current?.focus();
    return () => { stopMotion(); dialog.close(); previous?.focus({preventScroll:true}); };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      className="ink-modal ink-settings-dialog"
      aria-modal="true"
      aria-label="設定"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ink-modal-card ink-settings-card">
        <header className="ink-settings-head">
          <h3>設定</h3>
          <button
            ref={closeRef}
            type="button"
            className="ink-icon-btn"
            onClick={onClose}
            title="關閉"
            aria-label="關閉設定"
          >
            <img src={`${import.meta.env.BASE_URL}ink/art/parchment-ui/icon-close.webp`} alt="" width="22" height="22" />收起
          </button>
        </header>

        <div className="ink-settings-content">
        {onMail && <button type="button" className="wy-mail-entry" onClick={onMail}>
          飛鴿傳書 {mailCount ? <b>{mailCount}</b> : null}　›
        </button>}
        <section className="ink-settings-block" aria-label="聲音">
          <p className="ink-settings-label">聲音</p>
          <AudioChannelRow
            label="音樂"
            on={mix.musicOn}
            level={mix.musicLevel}
            onToggle={() => update({ musicOn: !mix.musicOn }, 'music')}
            onLevel={(v) => update({ musicLevel: v }, 'music')}
          />
          <AudioChannelRow
            label="音效"
            on={mix.sfxOn}
            level={mix.sfxLevel}
            onToggle={() => update({ sfxOn: !mix.sfxOn }, 'sfx')}
            onLevel={(v) => update({ sfxLevel: v }, 'sfx')}
          />
          <button type="button" className="ink-btn ink-btn--quiet ink-settings-credits-open" onClick={() => setCreditsOpen(true)}>音樂鳴謝 ›</button>
        </section>

        {hapticsSupported() && (
          <section className="ink-settings-block" aria-label="震動">
            <p className="ink-settings-label">震動</p>
            <button
              type="button"
              className={`ink-settings-toggle${hapticsOn ? ' is-on' : ''}`}
              aria-pressed={hapticsOn}
              onClick={() => {
                const next = !hapticsOn;
                setHapticsEnabled(next);
                setHapticsOn(next);
                if (next) haptic('medium');
              }}
            >
              {hapticsOn ? '震動開 · 點此關閉' : '震動關 · 點此開啟'}
            </button>
          </section>
        )}

        <section className="ink-settings-block" aria-label="操作指引">
          <p className="ink-settings-label">操作指引</p>
          <p className="ink-settings-note">試煉獲得兵器後，進入人物點選武器欄，先比較再換上。武學亦由人物頁選擇欄位裝配。</p>
          {onReviewGuide && <button type="button" className="ink-btn ink-btn--quiet" onClick={onReviewGuide}>顯示目前提示</button>}
        </section>
        {(import.meta.env.DEV || import.meta.env.VITE_CHARACTER_RIG_LAB === '1') && <section className="ink-settings-block" aria-label="動畫內測"><button className="ink-btn ink-btn--quiet" onClick={()=>location.assign(`${import.meta.env.BASE_URL}?spine-lab=1`)}>角色動畫驗收</button></section>}
        <section className="ink-settings-block" aria-label="私隱">
          <p className="ink-settings-label">私隱</p>
          <button
            type="button"
            className={`ink-settings-toggle${stepsOn ? ' is-on' : ''}`}
            aria-pressed={stepsOn}
            onClick={() => { setStepsEnabled(!stepsOn); setStepsOn(!stepsOn); }}
          >
            {stepsOn ? '傳送遊玩步驟與錯誤 · 點此關閉' : '不傳送遊玩步驟與錯誤 · 點此開啟'}
          </button>
          <button type="button" className="ink-btn ink-btn--quiet ink-settings-credits-open" onClick={() => setPrivacyOpen(true)}>私隱說明 ›</button>
        </section>
        <InkCloudSection />
        </div>

        <footer className="ink-settings-foot">
          <p className="ink-settings-version" title={APP_VERSION_LABEL}>
            {APP_VERSION_LABEL}
          </p>
          <p className="ink-settings-note">江湖未央 · Early Access</p>
        </footer>
        {privacyOpen && (
          <section className="ink-settings-credits-sheet" role="dialog" aria-label="私隱說明">
            <header className="ink-settings-head">
              <h3>私隱說明</h3>
              <button type="button" className="ink-icon-btn" onClick={() => setPrivacyOpen(false)} aria-label="收起私隱說明">
                <img src={`${import.meta.env.BASE_URL}ink/art/parchment-ui/icon-close.webp`} alt="" width="22" height="22" />收起
              </button>
            </header>
            <InkPrivacyNote />
          </section>
        )}
        {creditsOpen && (
          <section className="ink-settings-credits-sheet" role="dialog" aria-label="音樂鳴謝">
            <header className="ink-settings-head">
              <h3>音樂鳴謝</h3>
              <button type="button" className="ink-icon-btn" onClick={() => setCreditsOpen(false)} aria-label="收起音樂鳴謝">
                <img src={`${import.meta.env.BASE_URL}ink/art/parchment-ui/icon-close.webp`} alt="" width="22" height="22" />收起
              </button>
            </header>
            <ul>{BGM_CREDITS.map((c) => <li key={c.scene}><strong>{c.title}</strong><span>{c.author} · {c.license}</span></li>)}</ul>
            <p>曲目來自 OpenGameArt，均未改動旋律，只調整音量及首尾淡入淡出。</p>
          </section>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
