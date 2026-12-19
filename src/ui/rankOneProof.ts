import { holdsTopFour } from '@core/online/rankTitles';
import type { OnlineSnapshot } from '@interfaces/online';

/** 舊版公服未回傳資格時，只採納已結算勝局，不能靠首位入籍取得。 */
export function rankOneProof({ me, battles }: OnlineSnapshot): boolean | undefined {
  return me.rankOneEarned ?? (battles.some(b =>
    b.settledAt != null && b.winner === me.id && b.after?.[me.id] === 1
  ) ? true : undefined);
}

export function rankTitleProof(snapshot: OnlineSnapshot) {
  return { crown: rankOneProof(snapshot), four: holdsTopFour(snapshot.me, snapshot.battles) };
}
