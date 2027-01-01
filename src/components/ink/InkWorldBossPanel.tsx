import { InkRankSeal, InkRankTag } from './InkRankTag';
import { hpScale, scaleReplay } from '@core/life/hpView';
import type { WorldBossSkin } from '@data/foes/worldBossSkins';
/**
 * 世界首領（2026-11-28；核心見 core/life/worldBoss.ts，全服見 core/online/worldBoss.ts）。
 * 有雲端身份而且伺服器已部署 jianghu-world-boss，就用全服血池；否則自動單機挑戰。
 * 兩種模式共用每日三次同每週論功。
 */
import { useEffect, useRef, useState } from 'react';
import type { CombatReplay, LifeGameState } from '@interfaces/lifeEngine';
import { FOE_TRAITS } from '@data/foes/traits';
import { WORLD_BOSS_DAILY_TRIES, WORLD_BOSS_RANK_TIERS, WORLD_BOSS_TIERS } from '@data/redesign/worldBossParams';
import { FORGE_RARITY_NAME } from '@data/redesign/forgeParams';
import { worldBossExtras, worldBossReplay, worldBossRewardText, worldBossStatus, worldBossTierIndex, type WorldBossLogEntry } from '@core/life/worldBoss';
import type { WorldBossOverview } from '@core/online/worldBoss';
import { SPAR_BACKGROUNDS } from '../../spar/rig';
import { useLifeStore } from '../../store/lifeStore';
import { worldBossOverview, worldBossSharedChallenge } from '../../cloud/worldBoss';
import { inkArtUrl } from '../../ui/inkAssets';
import { bossSilhouetteUrl } from '../../ui/inkSilhouettes';
import { inkCountTo, inkShake, inkStamp, motionReduced } from '../../ui/inkMotion';
import { InkAutoBattleView } from './InkAutoBattleView';
import { InkBattleFlow, type BattleResultProps } from './InkBattleFlow';
import { combatRating } from '@core/life/combatRating';
import { appearanceOf } from '@interfaces/appearance';
import { WORLD_BOSS_ALLY_COUNT } from '@data/redesign/battleBookendParams';
import './world-boss.css';
import { useBgmScene } from '../../audio/bgm';

const legends: Record<WorldBossSkin['id'], string> = {
  world_qilin: '鎮上最後一盞燈熄了，石橋下才響起蹄聲。船家說，牠每回過橋，河水便要倒流三尺。',
  world_white_tiger: '山道封雪那年，老鏢頭在隘口等了三夜。天明時，虎爪印只到他腳前半步。',
  world_azure_dragon: '一夜雨後，竹林裏掛滿了魚。砍竹人撿到一片青鱗，足有斗笠那麼大。',
  world_vermilion_bird: '客棧燒過兩回，簷下那窩燕子卻安然無恙。掌櫃至今還收着一根燙手的紅羽。',
  world_black_tortoise: '守關人年年在石壁上刻水位。今晨整面石壁挪了半里，露出底下一條舊棧道。',
  world_baize: '山巔那頭白獸，叫得出每個過路人的乳名。有人應了一聲，竟聽見亡師在雪裏喚他。',
};

const pct = (r: number) => `${(Math.round(r * 1000) / 10).toFixed(1)}%`;
const fmt = (n: number) => Math.round(n).toLocaleString('zh-Hant');

function countdown(ms: number): string {
  const h = Math.max(0, Math.floor(ms / 3600_000));
  return h >= 24 ? `${Math.floor(h / 24)} 日 ${h % 24} 時` : `${h} 時`;
}

/** 單機（或全服人數唔夠）時嘅同場 NPC：名牌寫明江湖俠客，唔扮真玩家 */
const WORLD_BOSS_NPC_ALLIES = ['江湖俠客・青衫', '江湖俠客・斗笠', '江湖俠客・白衣'];

/** 重播期間嘅即時戰況：本次傷害佔比、下一個論功段 */
function WorldBossTicker({ ratio, best, shared }: { ratio: number; best: number; shared: boolean }) {
  // 全服模式論功按排名，唔顯示比例門檻
  if (shared) return <span className="ink-world-boss-ticker">本次 <b>{pct(ratio)}</b> · 全服共鬥</span>;
  const next = WORLD_BOSS_TIERS.find((t) => t.minRatio > ratio);
  const reached = [...WORLD_BOSS_TIERS].reverse().find((t) => t.minRatio <= ratio);
  return (
    <span className="ink-world-boss-ticker">
      本次 <b>{pct(ratio)}</b>
      {reached && <> · 已達「{reached.name}」</>}
      {next && <> · 距「{next.name}」尚差 {pct(next.minRatio - ratio)}</>}
      {best > 0 && <> · 本週最高 {pct(Math.max(best, ratio))}</>}
      {shared && <> · 全服共鬥</>}
    </span>
  );
}

/** 結算頁：傷害、佔比、今次論功段、新高（只列已結算數字；鍛造台下週先派） */
function worldBossResult(r: Shown): BattleResultProps {
  const tier = r.shared ? r.rankTier ?? -1 : worldBossTierIndex(r.ratio);
  return {
    won: null,
    heading: r.heroDown ? '你被首領擊退' : '九十息已過，首領退回霧中',
    lines: [
      { label: '本次傷害', value: fmt(r.damage), tone: 'gain' },
      ...(r.shared ? [] : [{ label: '佔首領氣血', value: pct(r.ratio), tone: 'gain' as const }]),
      ...(r.shared && r.rank ? [{ label: '全服排名', value: `第 ${r.rank} 名`, tone: 'gain' as const }] : []),
      { label: r.shared ? '預計論功' : '論功段', value: tier >= 0 ? `「${WORLD_BOSS_TIERS[tier]!.name}」` : '未入段', tone: tier >= 0 ? 'gain' : 'plain' },
      ...(r.newBest ? [{ label: '本週紀錄', value: '新高', tone: 'gain' as const }] : []),
      ...(r.shared ? [{ label: '全服血池', value: '已計入', tone: 'plain' as const }] : []),
    ],
  };
}

interface Shown {
  damage: number;
  ratio: number;
  strikes: number[];
  heroDown: boolean;
  newBest: boolean;
  shared: boolean;
  /** 全服模式：出手後排名同預計論功段 */
  rank?: number;
  rankTier?: number;
  /** 對打重播所需（舊伺服器冇就退回跳字） */
  log?: WorldBossLogEntry[];
  heroMaxHp?: number;
  bossHp?: number;
  week: number;
}

export function InkWorldBossPanel({ state }: { state: LifeGameState }) {
  useBgmScene('boss');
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
  /** 重播中即時傷害佔比（只演出；真結果以結算為準） */
  const [liveRatio, setLiveRatio] = useState(0);
  const bossRef = useRef<HTMLImageElement>(null);
  const totalRef = useRef<HTMLElement>(null);
  const stampRef = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);

  // 換週先派上週獎勵；再問全服戰況
  // 全服模式：論功段由伺服器換週定案，所以先問總覽再派
  useEffect(() => {
    let alive = true;
    const claim = (server?: { tier?: number; sharedWin?: boolean }) => {
      const lines = useLifeStore.getState().worldBossClaim(server);
      if (lines.length && alive) setNotice(lines);
    };
    worldBossOverview()
      .then((o) => {
        if (!alive) return;
        claim(o && o.me.lastWeekTier !== undefined ? { tier: o.me.lastWeekTier, sharedWin: o.me.lastWeekShared } : undefined);
        setShared(o);
        if (o && o.me.total > 0) useLifeStore.getState().worldBossSharedWin(o.me.rankTier);
      })
      .catch(() => { if (alive) { claim(); setShared(null); } });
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
        const r = store.worldBossChallenge({ ratio: online.ratio, sharedWin: online.sharedWin, rankTier: online.overview.me.rankTier });
        setShared(online.overview);
        if (r.ok) play({ damage: online.damage, ratio: online.ratio, strikes: online.strikes, heroDown: online.heroDown, newBest: r.newBest, shared: true, rank: online.overview.me.rank, rankTier: online.overview.me.rankTier, log: online.log, heroMaxHp: online.heroMaxHp, bossHp: online.bossHp, week: online.overview.week });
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
  const meritTier = sharedReady ? sharedReady.me.rankTier ?? -1 : status.tierIndex;
  const rankShare = (index: number) => WORLD_BOSS_RANK_TIERS.find((t) => t.tier === index)?.topShare;
  const bossFigureSrc = boss.skin ? inkArtUrl(`spar/sil/enemy-${boss.skin.id}.webp`) : bossSilhouetteUrl(boss.entry.name);
  // 同場俠客：全服模式用本週出過手嘅真實玩家名；唔夠（或單機）補 NPC，名牌寫明江湖俠客
  const allyNames = [
    ...(sharedReady?.top ?? []).map((t) => t.name).filter((n) => n && n !== state.character.name),
    ...WORLD_BOSS_NPC_ALLIES,
  ].slice(0, WORLD_BOSS_ALLY_COUNT);
  return (
    <section className="ink-world-boss" aria-label="世界首領">
      {replay && (
        <InkBattleFlow
          key={replay.result.damage + ':' + replay.result.ratio}
          vs={{
            title: '世界首領',
            left: { name: state.character.name, appearance: appearanceOf(state.character), rating: combatRating(state) },
            right: { name: replay.replay.foeName, imageSrc: bossFigureSrc, caption: boss.entry.title },
          }}
          renderBattle={(finish) => (
            <InkAutoBattleView replay={scaleReplay(replay.replay, hpScale(state.character), 1)} onDone={finish} allies={allyNames}
              onHit={(h) => setLiveRatio(Math.max(0, replay.replay.foeMaxHp - h.foeHp) / Math.max(1, replay.replay.foeMaxHp))}
              notice={<WorldBossTicker ratio={liveRatio} best={status.bestRatio} shared={Boolean(sharedReady)} />} />
          )}
          result={worldBossResult(replay.result)}
          onDone={() => { const r = replay.result; setReplay(null); setLiveRatio(0); setShown(r); setFrozen(null); }}
        />
      )}
      <header className="ink-world-boss-head">
        <h2>世界首領</h2>
        <p>本週首領 · 換週尚餘 {countdown(status.week.endMs - Date.now())}</p>
      </header>
      {notice.length > 0 && <div className="ink-world-boss-notice" role="status">{notice.map((n) => <p key={n}>{n}</p>)}</div>}

      <div className="ink-world-boss-stage" data-portrait={Boolean(boss.skin)} style={{ backgroundImage: `url(${backdrop.src})` }}>
        <div className="ink-world-boss-veil" aria-hidden="true" />
        <img ref={bossRef} className={`ink-world-boss-figure${boss.skin ? ' ink-world-boss-figure--mythic' : ''}`}
          src={boss.skin ? inkArtUrl(`art/guide/${boss.skin.id}.webp`) : bossSilhouetteUrl(boss.entry.name)} alt="" draggable={false} />
        <div className="ink-world-boss-pops" aria-hidden="true">
          {pops.map((p) => <span key={`${p.id}-${p.n}`} style={{ left: `${28 + ((p.id * 37) % 44)}%`, top: `${22 + ((p.id * 53) % 38)}%` }}>{fmt(p.n)}</span>)}
        </div>
        <div className="ink-world-boss-name">
          <small>{boss.place} · {(boss.skin ?? boss.entry).title}</small>
          <strong>{(boss.skin ?? boss.entry).name}</strong>

        </div>
      </div>

      {shown && (
        <div className="ink-world-boss-result" aria-live="polite">
          <p>{shown.heroDown ? '你被首領擊退。' : '九十息已過，首領退回霧中。'}{shown.shared ? '（已計入全服血池）' : ''}</p>
          <p className="ink-world-boss-damage">傷害 <strong ref={totalRef}>{fmt(shown.damage)}</strong><span>佔首領氣血 {pct(shown.ratio)}</span>
            {shown.newBest && <span ref={stampRef} className="ink-world-boss-stamp">新高</span>}</p>
        </div>
      )}

      {boss.skin && <p className="ink-boss-legend">{legends[boss.skin.id]}</p>}
      <section className="ink-boss-trait"><strong>{trait.name}</strong><p>{trait.blurb}</p></section>
      {/* 2026-12-25：數字行改三個印格 */}
      <dl className="ink-boss-ledger ink-boss-seals">
        {sharedReady
          ? <div><dt>全服排名</dt><dd>{sharedReady.me.rank ? `第 ${sharedReady.me.rank} 名` : '未出手'}</dd></div>
          : <div><dt>本週最高</dt><dd>{pct(status.bestRatio)}</dd></div>}
        <div><dt>預計論功</dt><dd>{meritTier >= 0 ? WORLD_BOSS_TIERS[meritTier]!.name : '未入段'}</dd></div>
        <div><dt>今日可戰</dt><dd>{status.triesLeft}／{WORLD_BOSS_DAILY_TRIES}</dd></div>
      </dl>
      <div className="ink-world-boss-actions">
        <button type="button" className="ink-world-boss-go" disabled={busy || status.triesLeft <= 0} onClick={() => void challenge()}>
          {status.triesLeft > 0 ? `挑戰（今日餘 ${status.triesLeft} 次）` : '今日已無挑戰次數'}
        </button>
      </div>
      <div className="ink-world-boss-card ink-world-boss-shared">
        {shared === 'loading' && <p>正在探聽全服戰況……</p>}
        {shared === null && <p>本週獨自挑戰，傷害計入本週論功。</p>}
        {sharedReady && (
          <>
            <p>全服血池 {sharedReady.defeated ? '· 已討伐成功' : ''}<span>{pct(sharedReady.poolLeft / sharedReady.poolMax)} · {sharedReady.contributors} 人出手</span></p>
            <div className="ink-world-boss-pool" role="meter" aria-label="全服血池" aria-valuemin={0} aria-valuemax={sharedReady.poolMax} aria-valuenow={sharedReady.poolLeft}>
              <i style={{ width: `${(sharedReady.poolLeft / sharedReady.poolMax) * 100}%` }} />
            </div>
            <p className="ink-world-boss-mine">討伐成功後，出過手者下週多得一張曠世鍛造台。</p>
            {sharedReady.top.length > 0 && (
              <ol className="ink-world-boss-top">
                {sharedReady.top.slice(0, 5).map((t, i) => <li key={`${t.name}-${i}`}><InkRankSeal position={i+1}/><div className="ink-board-name">{t.name}<InkRankTag level={i===0?3:i<3?2:1} label={i===0?'傷害榜首':i<3?'三甲':'前五'}/></div><b>{fmt(t.total)}</b></li>)}
              </ol>
            )}
          </>
        )}
      </div>

      <section className="ink-world-boss-card ink-world-boss-merit" aria-label="本週論功">
        <p className="ink-world-boss-prize">下週論功 · {worldBossRewardText(meritTier)}</p>
        <ol className="ink-world-boss-tiers" role="list" aria-label="論功門檻">
          {WORLD_BOSS_TIERS.map((tier, index) => {
            const current = index === meritTier;
            const next = index === meritTier + 1;
            return <li key={tier.name} aria-current={current ? 'step' : undefined} data-next={next || undefined}>
              <div className="ink-world-boss-tier-name">
                <b>{tier.name}</b>
                {current && <span className="ink-stat-change" data-direction="up">目前</span>}
                {next && <span className="ink-world-boss-tier-next">下一檔</span>}
              </div>
              <small>{[...tier.tables.map((rarity) => FORGE_RARITY_NAME[rarity]), ...worldBossExtras(tier)].join('＋')}</small>
              <span className="ink-stat-number">{sharedReady ? (rankShare(index) ? `全服前 ${Math.round(rankShare(index)! * 100)}%` : '出過手') : `≥ ${pct(tier.minRatio)}`}</span>
            </li>;
          })}
        </ol>
      </section>


    </section>
  );
}
