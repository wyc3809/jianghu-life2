import type { AncestryMeta } from '@interfaces/ancestry';
import { GACHA_ART_RATE, GACHA_RARE_RATE, GACHA_WISH_RATE } from '@data/redesign/testParams';
import { activeSchoolGachaPool } from './schoolGachaPools';
import type { BannerId } from './gacha';

/** 本池未觸發保底時的每抽機率；純讀取，不建立帳戶或推進抽數。common＝銀／玉，rare＝金／鑽。 */
export function gachaBaseOdds(meta: AncestryMeta, banner: BannerId) {
  const pool = activeSchoolGachaPool(meta, banner);
  const wish = meta.gacha?.banners[banner]?.wish;
  const wishRare = Boolean(wish && pool.rare.includes(wish)), wishCommon = Boolean(wish && pool.common.includes(wish));
  const direct = wishRare || wishCommon ? GACHA_WISH_RATE : 0;
  const base = GACHA_RARE_RATE[banner];
  const rare = GACHA_ART_RATE * ((wishRare ? direct : 0) + (1 - direct) * base);
  const common = GACHA_ART_RATE - rare;
  const wishRate = wishRare ? GACHA_ART_RATE * (direct + (1 - direct) * base / pool.rare.length)
    : wishCommon ? GACHA_ART_RATE * (direct + (1 - direct) * (1 - base) / pool.common.length) : 0;
  return { art: GACHA_ART_RATE, pages: 1 - GACHA_ART_RATE, rare, common, wish: wishRate };
}
