/** 三派卡池：每派一個池。江湖秘笈只出銀、金；珍本奇功只出玉、鑽（玩家定 2026-12-27）。 */
import type { AncestryMeta } from '@interfaces/ancestry';
import { SCHOOLS, type SchoolId } from '@data/redesign/schools';
import { MARTIAL_SCHOOL_GROUPS } from '@data/redesign/martialSchools';
import { ART_ROSTER, type RosterGrade } from '@data/redesign/artRoster';

export type SchoolBanner = 'jianghu' | 'zhenben';
export interface SchoolGachaPool {
  id: string;
  banner: SchoolBanner;
  school: SchoolId;
  /** 較易得：江湖＝銀，珍本＝玉 */
  common: string[];
  /** 較難得：江湖＝金，珍本＝鑽 */
  rare: string[];
  arts: string[];
}

const COMMON: Record<SchoolBanner, RosterGrade> = { jianghu: 'silver', zhenben: 'jade' };
const RARE: Record<SchoolBanner, RosterGrade> = { jianghu: 'gold', zhenben: 'diamond' };

export const SCHOOL_GACHA_POOLS: readonly SchoolGachaPool[] = SCHOOLS.flatMap((school) =>
  (['jianghu', 'zhenben'] as const).map((banner) => {
    const of = (grade: RosterGrade) => MARTIAL_SCHOOL_GROUPS[school.id].filter((id) => ART_ROSTER[id]!.grade === grade);
    const common = of(COMMON[banner]), rare = of(RARE[banner]);
    return { id: `${banner}-${school.id}-1`, banner, school: school.id, common, rare, arts: [...rare, ...common] };
  }));

/** 收起嘅三派併入邊派（舊存檔揀過嘅池用） */
const MERGED_SCHOOLS: Readonly<Record<string, SchoolId>> = { pojia: 'xueren', zhidi: 'jingang', lianhuan: 'qingling' };

/** 呢個卡池類別／流派可以揀嘅池 */
export function schoolGachaPools(banner: SchoolBanner, school?: SchoolId): SchoolGachaPool[] {
  return SCHOOL_GACHA_POOLS.filter(pool => pool.banner === banner && (!school || pool.school === school));
}

/** 指定武學所在池；亦可由收藏直接追心願 */
export function schoolPoolForArt(banner: SchoolBanner, id: string): SchoolGachaPool | undefined {
  return schoolGachaPools(banner).find(pool => pool.arts.includes(id));
}

/** 純讀取：舊存檔揀過舊派／舊冊就對返而家嘅池，唔扣資源或清保底 */
export function activeSchoolGachaPool(meta: AncestryMeta, banner: SchoolBanner): SchoolGachaPool {
  const selected = meta.gacha?.selection?.[banner];
  const oldSchool = selected?.split('-')[1] ?? '';
  const school = MERGED_SCHOOLS[oldSchool] ?? oldSchool;
  const valid = schoolGachaPools(banner).find(pool => pool.school === school);
  const wish = meta.gacha?.banners[banner]?.wish;
  if (valid && (!wish || valid.arts.includes(wish))) return valid;
  return (wish ? schoolPoolForArt(banner, wish) : undefined) ?? valid ?? schoolGachaPools(banner)[0]!;
}
