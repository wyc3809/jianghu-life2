/**
 * 江湖切磋（隨機挑戰）戰鬥流程：對陣頁 → 交手 → 結算（第 104 項第一期）。
 * 名次同玉石只讀伺服器已結算嘅戰報（before／after／jadeAwards），唔自己計。
 */
import { hpScale, scaleReplay } from '@core/life/hpView';
import { useMemo, type ReactNode } from 'react';
import type { OnlineBattle } from '@interfaces/online';
import { battleStars, characterRating, replayHpLeft, strengthTip } from '@core/life/battleCompare';
import { InkAutoBattleView } from './InkAutoBattleView';
import { InkBattleFlow, type BattleResultProps } from './InkBattleFlow';
import type { ResultLine } from './InkBattleBookends';

export default function InkOnlineBattleFlow({ battle, me, reduceMotion, notice, onDone }: {
  battle: OnlineBattle; me: string; reduceMotion: boolean; notice?: ReactNode; onDone: () => void;
}) {
  const replay = battle.replays[me]!;
  const other = battle.attacker === me ? battle.defender : battle.attacker;
  const mine = battle.characters[me], theirs = battle.characters[other];
  const ratings = useMemo(() => ({ mine: characterRating(mine), theirs: characterRating(theirs) }), [mine, theirs]);

  const result = useMemo<BattleResultProps>(() => {
    const won = battle.winner === me ? true : battle.winner ? false : null;
    const lines: ResultLine[] = [];
    const before = battle.before[me], after = battle.after?.[me];
    if (before != null && after != null) {
      lines.push(after < before
        ? { label: '江湖名次', value: `第 ${before} → 第 ${after} 名`, tone: 'gain' }
        : after > before
          ? { label: '江湖名次', value: `第 ${before} → 第 ${after} 名`, tone: 'loss' }
          : { label: '江湖名次', value: `第 ${after} 名（不變）`, tone: 'plain' });
    }
    const season = battle.seasonDelta?.[me];
    if (season) lines.push({ label: '段位分', value: `${season > 0 ? '+' : ''}${season}`, tone: season > 0 ? 'gain' : 'loss' });
    const jade = battle.jadeAwards?.[me];
    if (jade) lines.push({ label: '玉石', value: `+${jade}`, tone: 'gain' });
    return {
      won,
      heading: won ? '旗開得勝' : won === false ? '惜敗一招' : '不分勝負',
      stars: battleStars(replay.outcome, replayHpLeft(replay)),
      lines,
      ratings: { ...ratings, theirLabel: replay.foeName },
      tip: won === false && mine && theirs ? strengthTip(mine, theirs) : null,
    };
  }, [battle, me, replay, ratings, mine, theirs]);

  return (
    <InkBattleFlow
      vs={{
        title: replay.title || '江湖切磋',
        left: { name: replay.playerName, appearance: replay.playerAppearance, rating: ratings.mine, caption: battle.before[me] != null ? `第 ${battle.before[me]} 名` : undefined },
        right: { name: replay.foeName, appearance: replay.foeAppearance, rating: ratings.theirs, caption: battle.before[other] != null ? `第 ${battle.before[other]} 名` : undefined },
      }}
      renderBattle={(finish) => (
        <InkAutoBattleView peer={{ weaponId: theirs ? theirs.equipment?.weapon ?? null : undefined }} replay={scaleReplay(replay, hpScale(mine), hpScale(theirs))} rewardCoins={0} reduceMotion={reduceMotion} notice={notice} actorLook={{ sectId: mine?.sectId ?? null, weaponId: mine?.equipment?.weapon ?? null }} onDone={finish} />
      )}
      result={result}
      onDone={onDone}
    />
  );
}
