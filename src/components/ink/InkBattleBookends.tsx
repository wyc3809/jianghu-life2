/**
 * 手遊式戰鬥包裝（2026-11-29 第 104 項第一期，見 design/gdd/multiplayer-season.md §3.1）：
 * 開打前「對陣頁」、打完「結算頁」。純演出：只顯示已結算嘅結果同伺服器真係派咗嘅獎勵，唔做假寶箱。
 */
import { useLayoutEffect, useEffect, useRef, type ReactNode } from 'react';
import type { CharacterAppearance } from '@interfaces/appearance';
import { BATTLE_VS_MS } from '@data/redesign/battleBookendParams';
import type { StrengthTip } from '@core/life/battleCompare';
import { InkModal } from './InkModal';
import { AppearanceCanvas } from './InkAppearance';
import { sweepResults } from '../../ui/resultSweep';
import { useSkipJsAnimation } from '../../hooks/useStillMode';
import { motionReduced } from '../../ui/inkMotion';
import { inkArtUrl } from '../../ui/inkAssets';
import './battle-bookends.css';

const fmt = (n: number) => Math.round(n).toLocaleString('zh-Hant');

export interface VsSide {
  worldBoss?: boolean;
  name: string;
  /** 漫畫頭像（真人角色） */
  appearance?: CharacterAppearance;
  /** 冇造型（首領／NPC）就用剪影圖 */
  imageSrc?: string;
  rating?: number | null;
  /** 名下細字（例如名次、首領名號） */
  caption?: string;
}

function VsPortrait({ side, foe }: { side: VsSide; foe?: boolean }) {
  return (
    <div className={`ink-vs-side${side.worldBoss ? ' is-mythic' : ''}${foe ? ' is-foe' : ''}`}>
      <span className="ink-vs-portrait" aria-hidden="true">
        <img className="ink-vs-frame" src={inkArtUrl('art/badges/slate.webp')} alt="" />
        {side.appearance
          ? <AppearanceCanvas appearance={side.appearance} mode="portrait" />
          : side.imageSrc ? <img className="ink-vs-figure" src={side.imageSrc} alt="" draggable={false} /> : null}
      </span>
      <strong>{side.name}</strong>
      {side.caption && <small>{side.caption}</small>}
      {side.rating != null && <span className="ink-vs-rating">戰力 <b>{fmt(side.rating)}</b></span>}
    </div>
  );
}

/**
 * 對陣頁：雙方頭像、名、戰力，中間朱砂「對」印。
 * 自動 durationMs 後完；撳任何位置略過；減少動態直接略過。
 */
export function InkVsIntro({ title, left, right, durationMs = BATTLE_VS_MS, onDone }: {
  title: string; left: VsSide; right: VsSide; durationMs?: number; onDone: () => void;
}) {
  const done = useRef(onDone);
  done.current = onDone;
  const skip = motionReduced() || durationMs <= 0;
  useEffect(() => {
    if (skip) { done.current(); return; }
    const t = window.setTimeout(() => done.current(), durationMs);
    return () => window.clearTimeout(t);
  }, [skip, durationMs]);
  if (skip) return null;
  return (
    <InkModal className="ink-modal ink-vs" aria-label={`${title}：${left.name} 對 ${right.name}`} onDismiss={() => done.current()} onClick={() => done.current()}>
      <div className="ink-vs-card">
        <p className="ink-vs-title">{title}</p>
        <div className="ink-vs-row">
          <VsPortrait side={left} />
          <span className="ink-vs-seal" aria-hidden="true">對</span>
          <VsPortrait side={right} foe />
        </div>
        <p className="ink-vs-hint">輕觸略過</p>
      </div>
    </InkModal>
  );
}

export interface ResultLine {
  label: string;
  value: string;
  /** 行首圖示（可無） */
  icon?: string;
  /** gain＝朱砂（得到）、loss＝淡墨（失去）、plain */
  tone?: 'gain' | 'loss' | 'plain';
}

const TIP_TEXT: Record<StrengthTip['kind'], { title: string; body: string; go?: string }> = {
  forge: { title: '兵器不及對手', body: '攻擊落後，可往鍛造台打造兵器，或換上更好的兵器。', go: '前往人物' },
  realm: { title: '根基不及對手', body: '氣血落後，突破境界可大幅增長氣血。', go: '前往修煉' },
  martial: { title: '武學未精', body: '武學卷數落後，多參悟武學、湊齊各卷再戰。', go: '前往人物' },
  retry: { title: '勝負一線', body: '雙方實力相近，這一戰只差少許運氣，不妨再戰。' },
};

/**
 * 結算頁：勝負、星級、獎勵（只列真實派發）、戰力對比、輸咗嘅變強建議。
 * stars 唔傳就唔顯示星級（例如世界首領改用論功段）。
 */
export function InkBattleResult({ won, heading, stars, lines, ratings, tip, onTip, extra, onClose, seal, story, sweep = false }: {
  sweep?: boolean;
  won: boolean | null;
  /** 印字；唔傳就按勝負（勝／敗／畢）。事件、修煉等用「定、修、武、晉、裝」 */
  seal?: string;
  /** 劇情：放喺數值行之前（2026-12-20 統一結果卡：印＋標題 → 劇情 → 數值行 → 收下） */
  story?: ReactNode;
  heading: string;
  stars?: 0 | 1 | 2 | 3;
  lines: ResultLine[];
  ratings?: { mine: number | null; theirs: number | null; theirLabel: string };
  tip?: StrengthTip | null;
  onTip?: (kind: StrengthTip['kind']) => void;
  extra?: ReactNode;
  onClose: () => void;
}) {
  const list = useRef<HTMLUListElement>(null);
  const skipMotion = useSkipJsAnimation();
  const sweepKey = sweep ? JSON.stringify(lines.map(l => [l.label,l.value])) : '';
  useLayoutEffect(() => {
    if (list.current && sweepKey && !skipMotion && !motionReduced() && !document.hidden) {
      return sweepResults(list.current);
    }
  }, [sweepKey, skipMotion]);
  const t = tip ? TIP_TEXT[tip.kind] : null;
  const r = ratings && ratings.mine != null && ratings.theirs != null ? ratings : null;
  const share = r ? r.mine! / Math.max(1, r.mine! + r.theirs!) : 0;
  return (
    <InkModal className="ink-modal ink-battle-result" aria-label={`戰果：${heading}`} onDismiss={onClose}>
      <div className={`ink-modal-card ink-bres-card${won === false ? ' is-lost' : ''}`}>
        <p className="ink-bres-seal" aria-hidden="true">{seal ?? (won === null ? '畢' : won ? '勝' : '敗')}</p>
        <h3 className="ink-bres-heading">{heading}</h3>
        {stars !== undefined && (
          <p className="ink-bres-stars" aria-label={`${stars} 星`}>
            {[0, 1, 2].map((i) => <span key={i} className={i < stars ? 'is-on' : ''} style={{ animationDelay: `${0.25 + i * 0.18}s` }}>★</span>)}
          </p>
        )}
        {/* 中間內容自己捲：卡片唔捲，宣紙框同「收下」一直喺畫面（2026-12-20 玩家截圖：捲動後出框） */}
        <div className="ink-bres-scroll">
        {story && <div className="ink-bres-story">{story}</div>}
        {lines.length > 0 && (
          <ul ref={list} className="ink-bres-lines" data-cinnabar={sweep || undefined}>
            {lines.map((l, i) => (
              <li key={`${l.label}-${i}`} className={`is-${l.tone ?? 'plain'}`} style={sweep ? undefined : { animationDelay: `${0.5 + i * 0.12}s` }}>
                <span className="ink-bres-line-name">{l.icon && <img src={l.icon} alt="" width={24} height={24} />}{l.label}</span>
                <b>{sweep ? <>
                  <span className="ink-bres-final">{l.value}</span>
                  <span data-roll={l.value} aria-hidden="true">{l.value}</span>
                </> : l.value}</b>
              </li>
            ))}
          </ul>
        )}
        {r && (
          <div className="ink-bres-power" aria-label={`戰力 ${fmt(r.mine!)} 對 ${fmt(r.theirs!)}`}>
            <p><span>我方 {fmt(r.mine!)}</span><span>{r.theirLabel} {fmt(r.theirs!)}</span></p>
            <div className="ink-bres-power-bar"><i style={{ width: `${(share * 100).toFixed(1)}%` }} /></div>
          </div>
        )}
        {extra}
        {t && (
          <div className="ink-bres-tip">
            <strong>{t.title}</strong>
            <p>{t.body}</p>
            {t.go && onTip && <button type="button" className="ink-btn ink-bres-go" onClick={() => onTip(tip!.kind)}>{t.go}</button>}
          </div>
        )}
        </div>
        <button type="button" className="ink-btn ink-btn--ack ink-bres-close" onClick={onClose}>收下</button>
      </div>
    </InkModal>
  );
}
