/**
 * 多人季末獎勵（第 104 項第二期）：玉石已由伺服器計入 jadeEarnedTotal；
 * 鍛造台記喺伺服器 seasonRewards，由前端按賽季鍵領一次（flags.season_reward_<key>）。
 */
import type { LifeGameState } from '@interfaces/lifeEngine';
import type { GearRarity } from '@data/equipment/catalog';
import { FORGE_RARITY_NAME } from '@data/redesign/forgeParams';
import { SEASON_TIERS } from '@data/redesign/seasonParams';

export interface SeasonRewardRecord { key: string; tier: number; jade: number; table: string | null }

const RARITIES = new Set<GearRarity>(['common', 'fine', 'rare', 'epic', 'mythic', 'divine']);

/** 領未領過嘅季末獎勵；回傳敘事行（冇新獎勵回傳空陣列） */
export function claimSeasonRewards(state: LifeGameState, rewards: readonly SeasonRewardRecord[] | undefined): string[] {
  const c = state.character;
  const lines: string[] = [];
  for (const r of rewards ?? []) {
    const flag = `season_reward_${r.key}`;
    if (c.flags[flag]) continue;
    c.flags[flag] = true;
    const name = SEASON_TIERS[r.tier]?.name ?? '';
    const parts = [`免費玉石 ${r.jade}`];
    if (r.table && RARITIES.has(r.table as GearRarity)) {
      const table = r.table as GearRarity;
      c.forgeTables ??= {};
      c.forgeTables[table] = Math.max(0, Math.floor(c.forgeTables[table] ?? 0)) + 1;
      parts.push(`${FORGE_RARITY_NAME[table]}鍛造台`);
    }
    lines.push(`${r.key.replace('-', ' 年 ')} 月賽季段位「${name}」：獲得${parts.join('、')}。`);
  }
  return lines;
}
