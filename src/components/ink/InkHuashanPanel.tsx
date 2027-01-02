import { InkJianghuComicScene } from './InkJianghuComicScene';
import { InkIcon } from './InkIcon';
import { InkPersonSheet } from './InkPersonSheet';
import { hpScale, scaleReplay } from '@core/life/hpView';
import { HUASHAN_ROUND_JADE } from '@data/redesign/martialEconomyParams';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CombatReplay, ContestantBuild, HuashanBracketMatch, LifeGameState } from '@interfaces/lifeEngine';
import { InkAutoBattleView } from './InkAutoBattleView';
import { InkBattleFlow } from './InkBattleFlow';
import { battleStars, replayHpLeft } from '@core/life/battleCompare';
import { combatRating } from '@core/life/combatRating';
import { simulateContestDuel } from '@core/life/duelSim';
import { getHuashanSeasonKey, huashanSeasonLabel, HUASHAN_MIN_MARTIAL } from '@core/life/huashan';
import { HUASHAN_BRONZE_ID, huashanMatchSeed, type OnlineHuashanView } from '@core/online/huashanWeekly';
import { SIJUE_KEYS, SIJUE_LABEL, SIJUE_TURN_MS, type SijueKey } from '@data/redesign/sijueParams';
import { huashanRequest } from '../../cloud/online';

type Props = {
  state: LifeGameState;
  onClaim: (season: string, placement: number, wins: (1 | 2 | 3)[]) => void;
  onSijue: (key: SijueKey, week: string, announce: boolean) => void;
};

const ROUND_LABEL: Record<1 | 2 | 3, string> = { 1: '八強', 2: '四絕', 3: '決賽' };
const matchLabel = (m: HuashanBracketMatch) => (m.id === HUASHAN_BRONZE_ID ? '季軍戰' : ROUND_LABEL[m.round]);
/** 籤表分段：八強、四絕、季軍戰、決賽 */
const SECTIONS: { label: string; pick: (m: HuashanBracketMatch) => boolean }[] = [
  { label: '八強', pick: (m) => m.round === 1 },
  { label: '四絕', pick: (m) => m.round === 2 },
  { label: '季軍戰', pick: (m) => m.id === HUASHAN_BRONZE_ID },
  { label: '決賽', pick: (m) => m.round === 3 && m.id !== HUASHAN_BRONZE_ID },
];
/** 一個時辰＝兩小時 */
const shichenLeft = (ms: number) => Math.max(1, Math.ceil(ms / 7200000));

type Last = NonNullable<OnlineHuashanView['last']>;

/** 上屆籤表：只有真人，空位寫「輪空」 */
function BracketView({ last, me }: { last: Last; me: string }) {
  const name = (id: string) => (!id ? '輪空' : id === me ? `${last.group.contestants[id]?.name ?? '？'}（你）` : last.group.contestants[id]?.name ?? '？');
  return (
    <div className="ink-bracket" aria-label="論劍籤表">
      {SECTIONS.map((sec) => (
        <div key={sec.label} className="ink-bracket-round">
          <h4 className="ink-bracket-round-title">{sec.label}</h4>
          <ul className="ink-bracket-matches">
            {last.group.matches.filter(sec.pick).map((m) => (
              <li key={m.id} className={`ink-bracket-match${m.aId === me || m.bId === me ? ' ink-bracket-match--you' : ''}`}>
                <span className="ink-bracket-vs">
                  <em className={m.winnerId && m.winnerId === m.aId ? 'ink-bracket-win' : undefined}>{name(m.aId)}</em>
                  <span>對</span>
                  <em className={m.winnerId && m.winnerId === m.bId ? 'ink-bracket-win' : undefined}>{name(m.bId)}</em>
                </span>
                {m.winnerId && m.aId && m.bId && <span className="ink-bracket-tag ink-bracket-tag--done">勝：{name(m.winnerId)}</span>}
                {m.winnerId && (!m.aId || !m.bId) && <span className="ink-bracket-tag">{m.id === HUASHAN_BRONZE_ID ? '不戰而勝' : '輪空晉級'}</span>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** 前端用同一種子重播伺服器已定嘅場次（自己做玩家方） */
function replayMatch(last: Last, me: string, m: HuashanBracketMatch): CombatReplay {
  const meIsA = m.aId === me;
  const a: ContestantBuild = { ...last.group.contestants[m.aId]!, isPlayer: meIsA };
  const b: ContestantBuild = { ...last.group.contestants[m.bId]!, isPlayer: !meIsA };
  return simulateContestDuel({ title: `華山論劍·${matchLabel(m)}`, a, b, seed: huashanMatchSeed(last.season, last.place.group, m.id), aIsPlayer: meIsA }).replay;
}

export function InkHuashanPanel({ state, onClaim, onSijue }: Props) {
  const season = getHuashanSeasonKey();
  const [view, setView] = useState<OnlineHuashanView | null | 'loading'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [watching, setWatching] = useState<HuashanBracketMatch | null>(null);

  const [picking, setPicking] = useState<SijueKey | null>(null);
  const load = useCallback(async (action: 'huashan' | 'huashanJoin' | 'sijuePick', data?: { key: SijueKey }) => {
    setBusy(true);
    setError(null);
    try {
      setView(await huashanRequest(action, state.character.name, data ?? {}));
      return true;
    } catch (e) {
      setError((e as Error).message);
      setView((v) => (v === 'loading' ? null : v));
      return false;
    } finally {
      setBusy(false);
    }
  }, [state.character.name]);
  useEffect(() => { void load('huashan'); }, [load]);

  const info = view && view !== 'loading' ? view : null;
  const last = info?.last;
  const me = info?.me ?? '';
  const myMatches = useMemo(() => (last ? last.group.matches.filter((m) => m.aId && m.bId && (m.aId === me || m.bId === me)) : []), [last, me]);
  const claimed = last ? state.character.flags.huashan_claimed === last.season : false;
  const lowMartial = state.character.martial < HUASHAN_MIN_MARTIAL;
  const replay = useMemo(() => (watching && last ? replayMatch(last, me, watching) : null), [watching, last, me]);
  const foeBuild = watching && last ? last.group.contestants[watching.aId === me ? watching.bId : watching.aId] : undefined;
  const foeWeapon = foeBuild ? foeBuild.equipment?.weapon ?? null : undefined;
  const won = watching ? watching.winnerId === me : false;
  const sijue = info?.sijue;
  const myRow = sijue?.rows.find((r) => r.id === me);
  const taken = new Set(sijue?.rows.map((r) => r.key).filter(Boolean));
  const canPick = Boolean(myRow && !myRow.key && sijue && sijue.now >= myRow.start);
  // 稱號以伺服器為準：派到（自己揀或者自動派）就記低本週稱號
  useEffect(() => {
    if (info && myRow?.key) onSijue(myRow.key, info.season, false);
  }, [info, myRow?.key, onSijue]);

  return (
    <section className="ink-panel ink-huashan-panel ink-tab-pane" aria-label="華山論劍">
      <h3>華山論劍</h3>
      <InkJianghuComicScene kind="huashan" />
      <div className="ink-hs-head">
        <span className="ink-huashan-season">本期論劍：{huashanSeasonLabel(info?.season || season)}</span>
        <button type="button" className="ink-hs-rules-open" onClick={() => setRulesOpen(true)}>規則 ›</button>
      </div>
      <ol className="ink-hs-rounds" aria-label="賽程與獎勵">
        {['八強', '四絕', '決賽'].map((name, i) => (
          <li key={name} data-current={i === 0 || undefined}>
            <strong>{name}</strong>
            <span><InkIcon name="jade" size={18} />{HUASHAN_ROUND_JADE[i]}</span>
          </li>
        ))}
      </ol>
      {rulesOpen && (
        <InkPersonSheet title="論劍規則" onClose={() => setRulesOpen(false)} className="ink-hs-rules-sheet">
          <div className="ink-hs-rules">
            <ul>
              <li>每週一屆，對手全是報名的江湖中人，沒有幻影名手。</li>
              <li>本週報名，下一週開榜；按戰力分組。</li>
              <li>人數不足時輪空直接晉級，輪空不得玉石。</li>
              <li>用人物頁的對戰配搭出戰；報名後換了配搭，可再按「更新出戰配搭」。</li>
              <li>八強、四絕、決賽勝出各得 {HUASHAN_ROUND_JADE.join('／')} 玉石，開榜後連同名次獎勵一併領取。</li>
              <li>四絕戰敗者再打季軍戰，定第三、第四名（季軍戰不設玉石）。</li>
              <li>甲組頭四名登「華山四絕」，按名次輪流擇定「東邪、西毒、南帝、北丐」，不可相同；每人限 {SIJUE_TURN_MS / 7200000} 個時辰，逾時按名次派定。稱號只保留一屆。</li>
            </ul>
          </div>
        </InkPersonSheet>
      )}

      {view === 'loading' && <p className="ink-note" role="status">正在翻開論劍名冊……</p>}
      {error && <p className="ink-note ink-huashan-hint" role="alert">{error}</p>}

      {view !== 'loading' && (
        <>
          <p className="ink-note">
            {info?.joined ? <strong>你已報名本屆論劍</strong> : '本屆尚未報名'}
            {info ? ` · 已有 ${info.entrants} 人報名` : ''}
          </p>
          <div className="ink-hs-actions">
            <button type="button" className={`ink-btn ${info?.joined ? 'ink-btn--quiet' : 'ink-btn--primary'}`} disabled={busy || lowMartial}
              onClick={() => void load('huashanJoin')}>
              {info?.joined ? '更新出戰配搭' : '持帖報名'}
            </button>
          </div>
          {lowMartial && <p className="ink-note ink-huashan-hint">武學需達 {HUASHAN_MIN_MARTIAL} 以上。</p>}
        </>
      )}

      {sijue && (
        <div className="ink-hs-sijue">
          <h4 className="ink-sect-sub">華山四絕 · {huashanSeasonLabel(sijue.season)}</h4>
          <ol className="ink-hs-sijue-rows">
            {sijue.rows.map((r) => (
              <li key={r.id} data-you={r.id === me || undefined}>
                <span className="ink-hs-sijue-place">第 {r.placement} 名</span>
                <span className="ink-hs-sijue-name">
                  {r.name}{r.id === me ? '（你）' : ''}
                  {!r.key && sijue.now >= r.start && <small>尚餘 {shichenLeft(r.end - sijue.now)} 個時辰</small>}
                </span>
                <span className="ink-hs-sijue-title" data-pending={!r.key || undefined}>
                  {r.key ? SIJUE_LABEL[r.key] : sijue.now >= r.start ? '擇號中' : '待擇'}
                </span>
              </li>
            ))}
          </ol>
          {canPick && (
            <>
              <p className="ink-note">輪到你擇定稱號，擇定後本屆不可更改。</p>
              <div className="ink-hs-sijue-pick">
                {SIJUE_KEYS.map((k) => (
                  <button key={k} type="button" className="ink-btn ink-btn--quiet" disabled={busy || taken.has(k)} onClick={() => setPicking(k)}>
                    {SIJUE_LABEL[k]}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {picking && (
        <InkPersonSheet title="華山四絕" onClose={() => setPicking(null)} className="ink-hs-rules-sheet">
          <div className="ink-hs-rules">
            <p className="ink-hs-sijue-confirm">自號「{SIJUE_LABEL[picking]}」？</p>
            <p className="ink-note">本屆不可更改，到下屆開榜為止。</p>
            <div className="ink-hs-actions">
              <button type="button" className="ink-btn ink-btn--primary" disabled={busy} onClick={() => {
                const key = picking;
                setPicking(null);
                void load('sijuePick', { key }).then((ok) => { if (ok) onSijue(key, info?.season ?? season, true); });
              }}>確定自號</button>
            </div>
          </div>
        </InkPersonSheet>
      )}

      {last && (
        <div className="ink-hs-last">
          <h4 className="ink-sect-sub">上屆戰果 · {huashanSeasonLabel(last.season)}</h4>
          {last.place.placement === 0 ? (
            <p className="ink-note">上屆報名人數不足，未有開賽。</p>
          ) : (
            <>
              <p className="ink-note"><strong>{last.group.name} · 第 {last.place.placement} 名</strong>
                {last.place.wins.length > 0 && ` · 勝 ${last.place.wins.length} 場`}</p>
              <BracketView last={last} me={me} />
              <div className="ink-hs-actions">
              {myMatches.map((m) => (
                <button key={m.id} type="button" className="ink-btn ink-btn--quiet" onClick={() => {
                  // 武學改過之後，上一屆照新招重打未必同當日勝負一樣；對唔上就唔播，只講勝負
                  const honest = last && (replayMatch(last, me, m).outcome === 'won') === (m.winnerId === me);
                  if (honest) setWatching(m); else setError(`這一場沒有留下畫面，只記得${m.winnerId === me ? '你勝出' : '對手勝出'}。`);
                }}>
                  觀看{matchLabel(m)}·對{last.group.contestants[m.aId === me ? m.bId : m.aId]?.name}
                </button>
              ))}
              <button type="button" className="ink-btn ink-btn--primary" disabled={claimed}
                onClick={() => onClaim(last.season, last.place.placement, last.place.wins)}>
                {claimed ? '本屆獎勵已領取' : '領取名次獎勵'}
              </button>
              </div>
            </>
          )}
        </div>
      )}

      {watching && replay && (
        <InkBattleFlow
          vs={{
            title: replay.title || '華山論劍',
            left: { name: replay.playerName, appearance: replay.playerAppearance, rating: combatRating(state) },
            right: { name: replay.foeName, appearance: replay.foeAppearance },
          }}
          renderBattle={(finish) => <InkAutoBattleView peer={{ weaponId: foeWeapon }} replay={scaleReplay(replay, hpScale(state.character), hpScale(state.character))} onDone={finish} />}
          result={{
            won,
            heading: won ? '論劍勝出' : '論劍落敗',
            stars: battleStars(won ? 'won' : 'lost', replayHpLeft(replay)),
            lines: [],
          }}
          onDone={() => setWatching(null)}
        />
      )}
    </section>
  );
}
