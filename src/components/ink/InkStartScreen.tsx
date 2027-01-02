import { TitleTools } from "./TitleTools";
import { useEffect, useState, useCallback, useSyncExternalStore } from 'react';
import { loadPercent, watchLoad } from '../../gameFiles';
import { InkBrushBar } from './InkBrush';
import { InkOpening, shouldPlayOpening } from './InkOpening';
import { prepareOpeningAudio } from "../../audio/inkAudio";
import type { Game } from '../../App';
import { inkArtUrl } from '../../ui/inkAssets';

/** 已確認青綠暖金漫畫晨景作開卷封面；不放人物立繪，黑金題字保留語義標題。 */
export function InkStartScreen({ game, failed }: { game: Game | null; failed?: boolean }) {
  const [slot, setSlot] = useState<'checking' | 'empty' | 'saved' | 'error'>('checking');
  const [hint, setHint] = useState('');
  const [opening, setOpening] = useState(shouldPlayOpening);
  const percent = useSyncExternalStore(watchLoad, loadPercent);
  const closeOpening = useCallback(() => setOpening(false), []);
  useEffect(() => { if (failed) setSlot('error'); }, [failed]);
  useEffect(() => {
    if (!game) return;
    const { inspectSlot } = game;
    let active = true;
    let check = 0;
    async function refresh() {
      const ticket = ++check;
      setSlot('checking');
      try {
        const save = await inspectSlot();
        if (!active || ticket !== check) return;
        setHint(save?.state.phase === 'summary' ? '一生總結' : save?.state.character.name ?? '');
        setSlot(save ? 'saved' : 'empty');
      } catch {
        if (active && ticket === check) setSlot('error');
      }
    }
    void refresh();
    window.addEventListener('focus', refresh);
    return () => { active = false; window.removeEventListener('focus', refresh); };
  }, [game]);

  const proceed = async () => {
    if (slot === 'error') return window.location.reload();
    if (slot === 'checking' || !game) return;
    setSlot('checking');
    try {
      if (slot === 'saved') {
        if (!await game.continueLife()) setSlot('error');
        return;
      }
      const save = await game.inspectSlot();
      if (!save) return game.beginLife();
      setHint(save.state.character.name);
      setSlot('saved');
    } catch { setSlot('error'); }
  };
  return (
    <>
    <div className="scroll-shell ink-enter ink-start" inert={opening}>
      <div className="ink-start-bg" aria-hidden>
        <img src={inkArtUrl('art/theme/town-manhua.webp')} alt="" decoding="async" />
        <img className="wy-morning" src={inkArtUrl("art/fx/mist.webp")} alt="" />
      </div>
      <header className="ink-hero">
        <p className="ink-eyebrow">卷一 · 風起千燈</p>
        <h1 className="ink-brand">
          <button type="button" className="wy-replay" aria-label="江湖未央，重播片頭" onClick={() => { prepareOpeningAudio(); setOpening(true); }}>
          <img src={inkArtUrl('art/theme/weiyang-gold.webp')} alt="江湖未央" width="1080" height="376" />
          </button>
        </h1>
        <p className="ink-tagline">人有歸期，江湖未央。</p>
      </header>

      <div className="ink-start-keyart">
        <section className="ink-verse" aria-label="卷首"><p>少年起於千燈鎮</p></section>
      </div>

      <div className="ink-cta-stack">
        <button type="button" className={`ink-btn ink-btn--primary${slot === 'checking' ? ' is-loading' : ''}`}
          disabled={slot === 'checking'} onClick={() => void proceed()}>
          {slot === 'checking' ? (game ? '查閱存檔中…' : `正在展卷…${percent === null ? '' : ` ${percent}%`}`) : slot === 'saved' ? '續寫前緣' : slot === 'error' ? '重新讀取' : '開卷'}
          {slot === 'checking' && !game && percent !== null && <InkBrushBar pct={percent} tone="cinnabar" className="ink-start-load" />}
          {slot === 'saved' && hint && <span className="ink-btn-sub">{hint}</span>}
          {slot === 'error' && <span className="ink-btn-sub">{failed ? '未能載入遊戲，請檢查網絡' : '未能確認存檔，請稍後再試'}</span>}
        </button>
        {game ? <game.TitleServices /> : <TitleTools />}
        {/* 開發工具：事件一覽／編輯器／定種子只喺開發版顯示 */}
        {import.meta.env.DEV && (
          <a className="ink-btn ink-btn--quiet" href={`${import.meta.env.BASE_URL}events.html`}>
            事件一覽 · 可分享下載
          </a>
        )}
        {import.meta.env.DEV && (
          <button
            type="button"
            className="ink-btn ink-btn--quiet"
            onClick={() => {
              window.location.hash = 'editor';
            }}
          >
            手機改內容 · 事件／裝備／結果
          </button>
        )}
        {import.meta.env.DEV && slot === 'empty' && game && (
          <button
            type="button"
            className="ink-btn ink-btn--quiet"
            onClick={() => {
              void game.seedLife();
            }}
          >
            定種子 · 除錯
          </button>
        )}
      </div>
    </div>
    {opening && <InkOpening onDone={closeOpening} />}
    </>
  );
}
