/**
 * 多人賽季段位同仇敵復仇（第 104 項第二期，2026-11-30 玩家揀：段位、復仇唔受頻道限制）。
 * 公式見 design/gdd/multiplayer-season.md §4。全部係候選值。
 */
import type { GearRarity } from '@data/equipment/catalog';

/** 六段：分數門檻（含）。季末玉石 2026-12-16 玩家揀 ×3（原 30–450），配合 PvP 勝場玉石 120→40 */
export const SEASON_TIERS: readonly { name: string; min: number; jade: number; table: GearRarity | null }[] = [
  { name: '初出茅廬', min: 0, jade: 90, table: null },
  { name: '小有名氣', min: 300, jade: 180, table: null },
  { name: '一方豪俠', min: 700, jade: 360, table: 'rare' },
  { name: '名震江湖', min: 1200, jade: 600, table: 'epic' },
  { name: '一代宗師', min: 1800, jade: 900, table: 'mythic' },
  { name: '武林至尊', min: 2500, jade: 1350, table: 'divine' },
];

/** 贏：基數 ＋ 每高一段 × 步進，夾喺上下限 */
export const SEASON_WIN = { base: 30, step: 5, min: 15, max: 50 } as const;
/** 輸：基數 ＋ 每高一段 × 步進，夾喺上下限；最低一段輸最多扣 firstTierMax */
export const SEASON_LOSS = { base: 20, step: 3, min: 10, max: 35, firstTierMax: 10 } as const;
/** 復仇贏分倍數（上限之後計） */
export const SEASON_REVENGE_MUL = 1.5;
/** 新季降幾段（落到該段最低分） */
export const SEASON_DROP_TIERS = 2;
/** 仇敵名單保留時間 */
export const REVENGE_WINDOW_MS = 24 * 3600_000;
/** 段位排行榜顯示幾多名 */
export const SEASON_BOARD_SIZE = 10;
