import { describe, expect, it } from 'vitest';
import { artGrade, costumeGrade, gearGrade, titleGrade, gradeRank, GRADES } from '../data/redesign/grades';
import { SECT_CONTENT } from '../data/content/packs';
import { PREMIUM_POOL } from '../core/life/gacha';
import { rarityLabel } from '../data/equipment/catalog';

describe('四級品階 銀<金<玉<鑽', () => {
  it('test_grades_裝備六級併四級', () => {
    expect([gearGrade('common'), gearGrade('fine'), gearGrade('rare'), gearGrade('epic'), gearGrade('mythic'), gearGrade('divine')])
      .toEqual(['silver', 'silver', 'gold', 'jade', 'diamond', 'diamond']);
    expect(rarityLabel.rare).toBe('金品');
  });
  it('test_grades_武學按來源', () => {
    for (const id of PREMIUM_POOL) expect(['jade', 'diamond']).toContain(artGrade(id));
    // 門派四門由淺入深：銀起手，掌門前教到玉
    for (const sect of SECT_CONTENT) {
      const ranks = sect.arts.map((a) => gradeRank(artGrade(a.skillId)));
      expect(ranks[0], sect.id).toBe(0);
      expect(ranks.at(-1), sect.id).toBe(2);
      expect(new Set(sect.arts.map((a) => a.skillId)).size).toBe(4);
    }
    expect(artGrade('art_silk_hand')).toBe('silver');
  });
  it('test_grades_稱號同時裝', () => {
    expect([1, 2, 3, 4, 5].map(titleGrade)).toEqual(['silver', 'silver', 'gold', 'jade', 'diamond']);
    expect(costumeGrade('fashion-night')).toBe('silver');
    expect(costumeGrade('uniform-qingyun-3')).toBe('gold');
    expect(costumeGrade('uniform-qingyun-5')).toBe('jade');
    expect(costumeGrade('uniform-qingyun-7')).toBe('diamond');
    expect(costumeGrade('sijue-east')).toBe('diamond');
    expect(GRADES).toEqual(['silver', 'gold', 'jade', 'diamond']);
  });
});
