import type { LifeCharacter, WuxiaAttribute } from '@interfaces/lifeEngine';
import { ATTR_MAX, ATTR_SLOWDOWN } from '@data/redesign/growthCaps';

/**
 * 加減屬性：越高越難升，未夠一點嘅零頭留喺角色旗標累積；扣減照足數。
 * 回傳實際變動（可以係 0）。
 */
export function changeAttribute(c: LifeCharacter, key: WuxiaAttribute, amount: number): number {
  const before = c.attributes[key] ?? 0;
  if (!(amount > 0)) {
    c.attributes[key] = Math.max(1, Math.min(ATTR_MAX, before + amount));
    return c.attributes[key] - before;
  }
  const flag = `attr_part_${key}`;
  let value = before, part = Number(c.flags[flag] ?? 0) || 0, left = amount;
  while (left > 0 && value < ATTR_MAX) {
    const unit = Math.min(1, left);
    left -= unit;
    part += unit * (ATTR_SLOWDOWN.find(s => value >= s.at)?.rate ?? 1);
    if (part >= 1 - 1e-9) { value += 1; part = Math.max(0, part - 1); }
  }
  c.attributes[key] = Math.min(ATTR_MAX, value);
  if (value >= ATTR_MAX) part = 0;
  if (part > 0) c.flags[flag] = part; else delete c.flags[flag];
  return c.attributes[key] - before;
}
