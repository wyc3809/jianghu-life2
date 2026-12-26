/**
 * 四級品階（2026-12-26 玩家定）：銀 < 金 < 玉 < 鑽，用喺武學、裝備、稱號、時裝。
 * 只係分級同顯示（顏色字＋級數印），唔改任何數值。
 *
 * 對應規則：
 * - 裝備：凡品、良品→銀；稀有→金；史詩→玉；神話、神器→鑽。
 * - 武學（按來源）：江湖殘篇、門派記名／外門→銀；內門→金；真傳以上→玉；珍本奇功→鑽。
 * - 稱號（一至五星）：一、二星→銀；三星→金；四星→玉；五星→鑽。
 * - 時裝：免費時裝、記名／外門服→銀；內門、真傳服→金；執事、護法、長老服→玉；掌門服、華山四絕→鑽。
 */
import type { GearRarity } from '@data/equipment/catalog';
import { getSkillDef } from '@data/skills/catalog';
import { SECT_CONTENT } from '@data/content/packs';

export const GRADES = ['silver', 'gold', 'jade', 'diamond'] as const;
export type Grade = (typeof GRADES)[number];

export const GRADE_LABEL: Record<Grade, string> = { silver: '銀', gold: '金', jade: '玉', diamond: '鑽' };

/** 級數排序（大＝高） */
export const gradeRank = (g: Grade): number => GRADES.indexOf(g);

const GEAR_GRADE: Record<GearRarity, Grade> = {
  common: 'silver',
  fine: 'silver',
  rare: 'gold',
  epic: 'jade',
  mythic: 'diamond',
  divine: 'diamond',
};

export function gearGrade(rarity: GearRarity): Grade {
  return GEAR_GRADE[rarity];
}

/** 門派武學：武學 → 最低傳授地位 */
const SECT_ART_STANDING: ReadonlyMap<string, number> = new Map(
  SECT_CONTENT.flatMap((sect) => sect.arts.map((a) => [a.skillId, a.standing] as const)),
);

export function artGrade(id: string): Grade {
  if (getSkillDef(id)?.premium) return 'diamond';
  const standing = SECT_ART_STANDING.get(id);
  if (standing === undefined || standing <= 1) return 'silver';
  if (standing === 2) return 'gold';
  return 'jade';
}

export function titleGrade(tier: number): Grade {
  if (tier >= 5) return 'diamond';
  if (tier === 4) return 'jade';
  if (tier === 3) return 'gold';
  return 'silver';
}

/** 時裝：門派服按職位（uniform-<派>-<0..7>），四絕時裝鑽，其他免費時裝銀 */
export function costumeGrade(id: string): Grade {
  if (id.startsWith('sijue-')) return 'diamond';
  const m = /^uniform-[a-z]+-(\d)$/.exec(id);
  if (!m) return 'silver';
  const rank = Number(m[1]);
  if (rank >= 7) return 'diamond';
  if (rank >= 4) return 'jade';
  if (rank >= 2) return 'gold';
  return 'silver';
}
