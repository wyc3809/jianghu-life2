import { InkJianghuComicScene } from './InkJianghuComicScene';
import { InkIcon } from './InkIcon';
import { InkPersonSheet } from './InkPersonSheet';
import { hpScale, scaleReplay } from '@core/life/hpView';
import { HUASHAN_ROUND_JADE } from '@data/redesign/martialEconomyParams';
import { useEffect, useRef, useState } from 'react';
import type { HuashanBracketState, LifeGameState } from '@interfaces/lifeEngine';
import { InkAutoBattleView } from './InkAutoBattleView';
import { InkBattleFlow } from './InkBattleFlow';
import { battleStars, replayHpLeft } from '@core/life/battleCompare';
import { combatRating } from '@core/life/combatRating';
import { appearanceOf } from '@interfaces/appearance';
import {
  bracketProgressLabel,
  buildBracketTree,
  canEnterHuashan,
  getHuashanSeasonKey,
  getPendingHuashanMatch,
  huashanSeasonLabel,
} from '@core/life/huashan';

type Props = {
  state: LifeGameState;
  onStart: () => void;
  onFight: () => void;
  onCloseTournament: () => void;
};

function BracketTreeView({ bracket }: { bracket: HuashanBracketState }) {
  const tree = buildBracketTree(bracket);
  return (
    <div className="ink-bracket" aria-label="論劍括號">
      {tree.map((round) => (
        <div key={round.round} className="ink-bracket-round">
          <h4 className="ink-bracket-round-title">{round.label}</h4>
          <ul className="ink-bracket-matches">
            {round.matches.map((m) => (
              <li
                key={m.id}
                className={`ink-bracket-match${m.pending ? ' ink-bracket-match--pending' : ''}${
                  m.involvesPlayer ? ' ink-bracket-match--you' : ''
                }`}
              >
                <span className="ink-bracket-vs">
                  <em className={m.winnerName === m.aName ? 'ink-bracket-win' : undefined}>{m.aName}</em>
                  <span>對</span>
                  <em className={m.winnerName === m.bName ? 'ink-bracket-win' : undefined}>{m.bName}</em>
                </span>
                {m.pending && <span className="ink-bracket-tag">待戰</span>}
                {!m.pending && m.winnerName && (
                  <span className="ink-bracket-tag ink-bracket-tag--done">勝：{m.winnerName}</span>
                )}
                {!m.pending && !m.winnerName && !m.aName.includes('待定') && (
                  <span className="ink-bracket-tag">未開</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function InkHuashanPanel({
  state,
  onStart,
  onFight,
  onCloseTournament,
}: Props) {
  const bracket = state.huashan;
  const season = getHuashanSeasonKey();
  const gate = canEnterHuashan(state);
  const pending = bracket ? getPendingHuashanMatch(bracket) : null;
  const replay = bracket?.lastDuelReplay;
  const last = bracket?.matches.filter(m => m.resolved && (m.aId === bracket.playerId || m.bId === bracket.playerId)).at(-1);
  const won = last && bracket ? last.winnerId === bracket.playerId : replay?.outcome === 'won';
  // 論劍自動比武：每打完一場即刻播演出；之後可以重播
  const [watching, setWatching] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const seenReplay = useRef(replay);
  useEffect(() => {
    if (replay && replay !== seenReplay.current) setWatching(true);
    seenReplay.current = replay;
  }, [replay]);

  return (
    <section className="ink-panel ink-huashan-panel ink-tab-pane" aria-label="華山論劍">
      <h3>華山論劍</h3>
      <InkJianghuComicScene kind="huashan" />
      {/* 2026-12-25：規則長文收入「規則」彈窗；報名前顯示三格賽程同每輪獎勵 */}
      <div className="ink-hs-head">
        <span className="ink-huashan-season">本期論劍：{huashanSeasonLabel(season)}</span>
        <button type="button" className="ink-hs-rules-open" onClick={() => setRulesOpen(true)}>規則 ›</button>
      </div>
      {!bracket && (
        <ol className="ink-hs-rounds" aria-label="賽程與獎勵">
          {['八強', '四強', '決賽'].map((name, i) => (
            <li key={name} data-current={i === 0 || undefined}>
              <strong>{name}</strong>
              <span><InkIcon name="jade" size={18} />{HUASHAN_ROUND_JADE[i]}</span>
            </li>
          ))}
        </ol>
      )}
      {rulesOpen && (
        <InkPersonSheet title="論劍規則" onClose={() => setRulesOpen(false)} className="ink-hs-rules-sheet">
          <div className="ink-hs-rules">
            <ul>
              <li>每週一屆八強論劍，用人物頁的對戰配搭出戰。</li>
              <li>每門外功整套只耗內一次。</li>
              <li>八強、四強、決賽勝出各得 {HUASHAN_ROUND_JADE.join('／')} 玉石，每屆每輪一次。</li>
              <li>其餘席位由江湖名手幻影出戰。</li>
            </ul>
          </div>
        </InkPersonSheet>
      )}

      {!bracket && (
        <button
          type="button"
          className="ink-btn ink-btn--primary"
          disabled={!gate.ok}
          onClick={() => {
            onStart();
          }}
        >
          持帖報名
        </button>
      )}
      {!bracket && !gate.ok && <p className="ink-note ink-huashan-hint">{gate.reason}</p>}

      {bracket && (
        <>
          <p className="ink-note">
            <strong>{bracketProgressLabel(bracket)}</strong>
            {bracket.status === 'active' && pending && (
              <>
                {' '}
                · 對手「{pending.foe.name}」（武學 {pending.foe.martial}）
              </>
            )}
          </p>

          <BracketTreeView bracket={bracket} />

          {bracket.status === 'active' && pending && (
            <button
              type="button"
              className="ink-btn ink-btn--primary"
              onClick={() => {
                onFight();
              }}
            >
              赴戰
            </button>
          )}

          {watching && replay && (
            <InkBattleFlow
              vs={{
                title: replay.title || '華山論劍',
                left: { name: replay.playerName, appearance: replay.playerAppearance ?? appearanceOf(state.character), rating: combatRating(state) },
                right: { name: replay.foeName, appearance: replay.foeAppearance },
              }}
              renderBattle={(finish) => <InkAutoBattleView replay={scaleReplay(replay, hpScale(state.character), hpScale(state.character))} onDone={finish} />}
              result={{
                won,
                heading: bracket.placement === 1 ? '論劍冠軍' : won ? '論劍晉級' : '論劍落敗',
                stars: battleStars(won ? 'won' : 'lost', replayHpLeft(replay)),
                lines: [
                  ...(bracket.placement ? [{ label: '本屆名次', value: '第 ' + bracket.placement + ' 名' }] : []),
                  ...(won && last ? [{ label: '本場免費玉石', value: '＋' + HUASHAN_ROUND_JADE[last.round - 1] }] : []),
                  ...(pending ? [{ label: '下一戰', value: pending.foe.name }] : []),
                ],
              }}
              onDone={() => setWatching(false)}
            />
          )}

          {replay && (
            <button type="button" className="ink-btn ink-btn--quiet" onClick={() => setWatching(true)}>
              重播上一場
            </button>
          )}

          {bracket.status === 'completed' && (
            <button
              type="button"
              className="ink-btn ink-btn--ghost"
              onClick={() => {
                onCloseTournament();
              }}
            >
              離開論劍台
            </button>
          )}
        </>
      )}
    </section>
  );
}
