/**
 * 同遊交鋒結算（2026-12-20 統一戰鬥畫面）：同江湖切磋一樣出勝負、星級、段位分、玉石、戰力對比同變強建議。
 * 只讀伺服器已結算嘅戰報；舊伺服器冇附勝負就由名冊（liveBattles）同戰報推算。
 */
import type { LiveWatch } from '@interfaces/live';
import type { OnlineSnapshot } from '@interfaces/online';
import { battleStars, characterRating, replayHpLeft, strengthTip } from '@core/life/battleCompare';
import type { BattleResultProps } from './InkBattleFlow';
import { hpScale, scaleReplay } from '@core/life/hpView';
import type { ResultLine, VsSide } from './InkBattleBookends';

/** 我喺呢場嘅身份：攻方、守方，或者旁觀 */
export function liveWatchSide(watch: LiveWatch, me: string | null | undefined, snapshot: OnlineSnapshot | null): 'attacker' | 'defender' | null {
  const row = snapshot?.liveBattles?.find((b) => b.id === watch.id);
  const attacker = watch.attacker ?? row?.attacker, defender = watch.defender ?? row?.defender;
  if (!me) return null;
  if (me === attacker) return 'attacker';
  if (me === defender) return 'defender';
  return null;
}

/** 戰報係邊個視角：新伺服器俾當事人自己視角，舊伺服器一律攻方視角 */
function replayIsMine(watch: LiveWatch, side: 'attacker' | 'defender'): boolean {
  return side === 'attacker' || Boolean(watch.defender);
}

export function liveWatchVs(watch: LiveWatch, snapshot: OnlineSnapshot | null): { left: VsSide; right: VsSide } {
  const r = watch.replay;
  const ids = [watch.attacker, watch.defender];
  const rating = (name: string, i: number): number | null => {
    const id = ids[i];
    const c = id ? watch.characters?.[id] : undefined;
    if (c) return characterRating(c);
    if (snapshot?.me.character.name === name) return characterRating(snapshot.me.character);
    return snapshot?.peers.find((p) => p.name === name)?.power ?? null;
  };
  return {
    left: { name: r.playerName, appearance: r.playerAppearance, rating: rating(r.playerName, 0) },
    right: { name: r.foeName, appearance: r.foeAppearance, rating: rating(r.foeName, 1) },
  };
}

export function liveWatchResult(watch: LiveWatch, me: string | null | undefined, snapshot: OnlineSnapshot | null): BattleResultProps {
  const r = watch.replay;
  const side = liveWatchSide(watch, me, snapshot);
  const vs = liveWatchVs(watch, snapshot);
  const ratings = { mine: vs.left.rating ?? null, theirs: vs.right.rating ?? null, theirLabel: r.foeName };
  // 旁觀：只講邊個勝
  if (!side || !me) {
    return {
      won: null,
      heading: r.outcome === 'won' ? `${r.playerName} 勝` : r.outcome === 'lost' ? `${r.foeName} 勝` : '不分勝負',
      lines: [],
      ratings,
    };
  }
  const mineView = replayIsMine(watch, side);
  const attackerWon = r.outcome === 'won' ? true : r.outcome === 'lost' ? false : null;
  const won = watch.winner !== undefined
    ? (watch.winner === me ? true : watch.winner ? false : null)
    : attackerWon === null ? null : side === 'attacker' ? attackerWon : !attackerWon;
  const lines: ResultLine[] = [];
  const season = watch.seasonDelta?.[me];
  if (season) lines.push({ label: '段位分', value: `${season > 0 ? '+' : ''}${season}`, tone: season > 0 ? 'gain' : 'loss' });
  const jade = watch.jadeAwards?.[me];
  if (jade) lines.push({ label: '玉石', value: `+${jade}`, tone: 'gain' });
  const other = side === 'attacker' ? watch.defender : watch.attacker;
  const mine = watch.characters?.[me], theirs = other ? watch.characters?.[other] : undefined;
  // 舊伺服器守方睇攻方視角：剩血要睇對面嗰條
  const hpLeft = mineView ? replayHpLeft(r) : (() => {
    const last = r.rounds.flatMap((x) => x.hits).at(-1);
    return Math.max(0, Math.min(1, (last ? last.foeHp : r.startFoeHp) / Math.max(1, r.foeMaxHp)));
  })();
  return {
    won,
    heading: won ? '旗開得勝' : won === false ? '惜敗一招' : '不分勝負',
    stars: battleStars(won ? 'won' : 'lost', hpLeft),
    lines,
    ratings: mineView ? ratings : { mine: ratings.theirs, theirs: ratings.mine, theirLabel: r.playerName },
    tip: won === false && mine && theirs ? strengthTip(mine, theirs) : null,
  };
}

/** 對手（畫面右邊嗰位）拎緊嘅兵器；舊伺服器冇角色資料就交返 undefined，由畫面按武學揀 */
export function liveWatchFoeWeapon(watch: LiveWatch): string | null | undefined {
  const foe = [watch.attacker, watch.defender].map((id) => id ? watch.characters?.[id] : undefined).find((c) => c?.name === watch.replay.foeName);
  return foe ? foe.equipment?.weapon ?? null : undefined;
}

/** 同遊重播換氣血顯示數：兩邊各自用自己境界倍率；舊伺服器冇角色資料就用自己倍率 */
export function liveWatchReplay(watch: LiveWatch, snapshot: OnlineSnapshot | null) {
  const mine = snapshot?.me.character;
  const playerId = watch.defender && watch.replay.playerName === watch.characters?.[watch.defender]?.name ? watch.defender : watch.attacker;
  const foeId = playerId === watch.attacker ? watch.defender : watch.attacker;
  const p = playerId ? watch.characters?.[playerId] : undefined, f = foeId ? watch.characters?.[foeId] : undefined;
  return scaleReplay(watch.replay, hpScale(p ?? mine), hpScale(f ?? mine));
}
