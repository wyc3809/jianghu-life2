/**
 * 世界首領（2026-11-28；核心見 core/life/worldBoss.ts，全服見 core/online/worldBoss.ts）。
 * 有雲端身份而且伺服器已部署 jianghu-world-boss，就用全服血池；否則自動單機挑戰。
 * 兩種模式共用每日三次同每週論功。
 */
import { useEffect, useRef, useState } from 'react';
import type { CombatReplay, LifeGameState } from '@interfaces/lifeEngine';
import { FOE_TRAITS } from '@data/foes/traits';
import { WORLD_BOSS_TIERS } from '@data/redesign/worldBossParams';
import { FORGE_RARITY_NAME } from '@data/redesign/forgeParams';
import { worldBossReplay, worldBossRewardText, worldBossStatus, type WorldBossLogEntry } from '@core/life/worldBoss';
import type { WorldBossOverview } from '@core/online/worldBoss';
import { SPAR_BACKGROUNDS } from '../../spar/rig';
import { useLifeStore } from '../../store/lifeStore';
import { worldBossOverview, worldBossSharedChallenge } from '../../cloud/worldBoss';
import { inkArtUrl } from '../../ui/inkAssets';
import { bossSilhouetteUrl } from '../../ui/inkSilhouettes';
import { inkCountTo, inkShake, inkStamp, motionReduced } from '../../ui/inkMotion';
import { InkAutoBattleView } from './InkAutoBattleView';
import './world-boss.css';

const pct = (r: number) => `${(Math.round(r * 1000) / 10).toFixed(1)}%`;
const fmt = (n: number) => Math.round(n).toLocaleString('zh-Hant');

function countdown(ms: number): string {
  const h = Math.max(0, Math.floor(ms / 3600_000));
  return h >= 24 ? `${Math.floor(h / 24)} 日 ${h % 24} 時` : `${h} 時`;
}

interface Shown {
  damage: number;
  ratio: number;
  strikes: number[];
  heroDown: boolean;
  newBest: boolean;
  shared: boolean;
  /** 對打重播所需（舊伺服器冇就退回跳字） */
  log?: WorldBossLogEntry[];
  heroMaxHp?: number;
  bossHp?: number;
  week: number;
}

export function InkWorldBossPanel({ state }: { state: LifeGameState }) {
  const live = worldBossStatus(state);
  // 跳字期間沿用挑戰前嘅數字，揭曉先更新，免得提早洩露結果
  const [frozen, setFrozen] = useState<typeof live | null>(null);
  const status = frozen ?? live;
  const boss = status.boss;
  const trait = FOE_TRAITS[boss.trait];
  const backdrop = SPAR_BACKGROUNDS[boss.bg] ?? SPAR_BACKGROUNDS.valley!;
  const [shared, setShared] = useState<WorldBossOverview | null | 'loading'>('loading');
  const [notice, setNotice] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<Shown | null>(null);
  const [pops, setPops] = useState<{ id: number; n: number }[]>([]);
  // 2026-11-29 演武動作：用演武引擎重播真實擊數；播完（或跳過）先揭曉
  const [replay, setReplay] = useState<{ replay: CombatReplay; result: Shown } | null>(null);
  const bossRef = useRef<HTMLImageElement>(null);
  const totalRef = useRef<HTMLElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);

  // 換週先派上週獎勵；再問全服戰況
  useEffect(() => {
    const lines = useLifeStore.getState().worldBossClaim();
    if (lines.length) setNotice(lines);
    let alive = true;
    worldBossOverview()
      .then((o) => {
        if (!alive) return;
        setShared(o);
        if (o?.defeated && o.me.total > 0) useLifeStore.getState().worldBossSharedWin();
      })
      .catch(() => alive && setShared(null));
    return () => { alive = false; timers.current.forEach(clearTimeout); };
  }, []);

  // 結果卡出場：傷害由零數上去，新高蓋印
  useEffect(() => {
    if (!shown) return;
    inkCountTo(totalRef.current, 0, shown.damage, fmt, 600);
    if (shown.newBest) inkStamp(stampRef.current, 500);
  }, [shown]);

  const play = (r: Shown) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (motionReduced()) { setPops([]); setShown(r); setFrozen(null); return; }
    setShown(null);
    if (r.log?.length && r.heroMaxHp && r.bossHp) {
      setReplay({ replay: worldBossReplay({ log: r.log, heroMaxHp: r.heroMaxHp, bossHp: r.bossHp, heroDown: r.heroDown }, r.week, state.character.name), result: r });
      return;
    }
    const list = r.strikes.slice(0, 16);
    list.forEach((n, i) => {
      timers.current.push(window.setTimeout(() => {
        setPops((p) => [...p.slice(-5), { id: i, n }]);
        if (i % 3 === 0) inkShake(bossRef.current, 5, 200);
      }, i * 110));
    });
    timers.current.push(window.setTimeout(() => { setPops([]); setShown(r); setFrozen(null); }, list.length * 110 + 120));
  };

  const challenge = async () => {
    if (busy || live.triesLeft <= 0) return;
    setBusy(true);
    setFrozen(live);
    try {
      const online = shared && shared !== 'loading' ? await worldBossSharedChallenge().catch((e: Error) => { setNotice([e.message]); return undefined; }) : null;
      if (online === undefined) { setFrozen(null); return; }
      const store = useLifeStore.getState();
      if (online) {
        const r = store.worldBossChallenge({ ratio: online.ratio, sharedWin: online.sharedWin });
        setShared(online.overview);
        if (r.ok) play({ damage: online.damage, ratio: online.ratio, strikes: online.strikes, heroDown: online.heroDown, newBest: r.newBest, shared: true, log: online.log, heroMaxHp: online.heroMaxHp, bossHp: online.bossHp, week: online.overview.week });
        else setFrozen(null);
      } else {
        const r = store.worldBossChallenge();
        if (!r.ok) { setFrozen(null); setNotice([r.reason === 'no_tries' ? '今日挑戰次數已用完，明日再來。' : '此刻不宜出戰。']); return; }
        if (r.result) play({ damage: r.result.damage, ratio: r.ratio, strikes: r.result.strikes, heroDown: r.result.heroDown, newBest: r.newBest, shared: false, log: r.result.log, heroMaxHp: r.result.heroMaxHp, bossHp: r.result.bossHp, week: live.week.index });
      }
    } finally {
      setBusy(false);
    }
  };

  const sharedReady = shared && shared !== 'loading' ? shared : null;
  return (
    <section className="ink-world-boss" aria-label="世界首領">
      {replay && <InkAutoBattleView key={replay.result.damage + ':' + replay.result.ratio} replay={replay.replay}
        onDone={() => { const r = replay.result; setReplay(null); setShown(r); setFrozen(null); }} />}
      <header className="ink-world-boss-head">
        <h2>世界首領</h2>
        <p>本週首領 · 換週尚餘 {countdown(status.week.endMs - Date.now())}</p>
      </header>
      {notice.length > 0 && <div className="ink-world-boss-notice" role="status">{notice.map((n) => <p key={n}>{n}</p>)}</div>}

      <div className="ink-world-boss-stage" style={{ backgroundImage: `url(${backdrop.src})` }}>
        <div className="ink-world-boss-veil" aria-hidden="true" />
        <img ref={bossRef} className={`ink-world-boss-figure${boss.skin ? ' ink-world-boss-figure--mythic' : ''}`}
          src={boss.skin ? inkArtUrl(`spar/sil/enemy-${boss.skin.id}.webp`) : bossSilhouetteUrl(boss.entry.name)} alt="" draggable={false} />
        <div className="ink-world-boss-pops" aria-hidden="true">
          {pops.map((p) => <span key={`${p.id}-${p.n}`} style={{ left: `${28 + ((p.id * 37) % 44)}%`, top: `${22 + ((p.id * 53) % 38)}%` }}>{fmt(p.n)}</span>)}
        </div>
        <div className="ink-world-boss-name">
          <small>{boss.place} · {(boss.skin ?? boss.entry).title}</small>
          <strong>{(boss.skin ?? boss.entry).name}</strong>
          <span className="ink-world-boss-trait">{trait.name}：{trait.blurb}</span>
        </div>
      </div>

      {shown && (
        <div className="ink-world-boss-result" aria-live="polite">
          <p>{shown.heroDown ? '你被首領擊退。' : '九十息已過，首領退回霧中。'}{shown.shared ? '（已計入全服血池）' : ''}</p>
          <p className="ink-world-boss-damage">傷害 <strong ref={totalRef}>{fmt(shown.damage)}</strong><span>佔首領氣血 {pct(shown.ratio)}</span>
            {shown.newBest && <span ref={stampRef} className="ink-world-boss-stamp">新高</span>}</p>
        </div>
      )}

      <div className="ink-world-boss-card">
        <p>本週最高 <strong>{pct(status.bestRatio)}</strong>{status.tierIndex >= 0 && <> · 「{WORLD_BOSS_TIERS[status.tierIndex]!.name}」</>}</p>
        <p>下週論功：{worldBossRewardText(status.tierIndex)}</p>
        <ol className="ink-world-boss-tiers">
          {WORLD_BOSS_TIERS.map((t, i) => (
            <li key={t.name} className={i === status.tierIndex ? 'is-current' : i < status.tierIndex ? 'is-passed' : ''}>
              <b>{t.name}</b><span>≥ {pct(t.minRatio)}</span><small>{t.tables.map((r) => FORGE_RARITY_NAME[r]).join('＋')}</small>
            </li>
          ))}
        </ol>
      </div>

      <div className="ink-world-boss-card ink-world-boss-shared">
        {shared === 'loading' && <p>正在探聽全服戰況……</p>}
        {shared === null && <p>全服共鬥尚未開放，現以單機挑戰；傷害照樣計入本週論功。</p>}
        {sharedReady && (
          <>
            <p>全服血池 {sharedReady.defeated ? '· 已討伐成功' : ''}<span>{sharedReady.contributors} 人出手</span></p>
            <div className="ink-world-boss-pool" role="meter" aria-label="全服血池" aria-valuemin={0} aria-valuemax={sharedReady.poolMax} aria-valuenow={sharedReady.poolLeft}>
              <i style={{ width: `${(sharedReady.poolLeft / sharedReady.poolMax) * 100}%` }} />
            </div>
            <p className="ink-world-boss-mine">我的累積 {pct(sharedReady.me.total)}；討伐成功後，出過手者下週多得一張曠世鍛造台。</p>
            {sharedReady.top.length > 0 && (
              <ol className="ink-world-boss-top">
                {sharedReady.top.slice(0, 5).map((t, i) => <li key={`${t.name}-${i}`}><span>{i + 1}</span>{t.name}<b>{pct(t.total)}</b></li>)}
              </ol>
            )}
          </>
        )}
      </div>

      <div className="ink-world-boss-actions">
        <button type="button" className="ink-world-boss-go" disabled={busy || status.triesLeft <= 0} onClick={() => void challenge()}>
          {status.triesLeft > 0 ? `挑戰（今日餘 ${status.triesLeft} 次）` : '今日已無挑戰次數'}
        </button>
      </div>
    </section>
  );
}
