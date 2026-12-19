import type { OnlineBattle, OnlinePlayer } from '@interfaces/online';

export function topFour(rank: number): boolean {
  return Number.isInteger(rank) && rank >= 1 && rank <= 4;
}

/** 入籍次序唔算戰績。舊版服務只採納本人已結算嘅勝仗。 */
export function holdsTopFour(player: OnlinePlayer, reports: readonly OnlineBattle[] = []): boolean {
  if (!topFour(player.rank)) return false;
  return player.topFourWon ?? reports.some(b =>
    b.settledAt != null && b.winner === player.id && topFour(b.after?.[player.id] ?? 0)
  );
}

export function rankedCharacter(player: OnlinePlayer) {
  const { character } = player;
  return {
    ...character,
    flags: {
      ...character.flags,
      online_rank_one_verified: player.rankOneEarned === true,
      online_top_four_verified: holdsTopFour(player),
    },
  };
}
