/**
 * 新角色主畫面入口開放次序（EA0.177.0，design/gdd/starter-guide.md）。
 * equip＝換上第一件兵器；stage＝演武台過咗第幾關。冇寫＝一開始就有。
 */
export type Entrance = 'skills' | 'encounter' | 'gacha' | 'live' | 'huashan' | 'worldBoss' | 'sect' | 'board';
export const ENTRANCES: Partial<Record<Entrance, { equip: true } | { stage: number }>> = {
  skills: { equip: true },
  encounter: { equip: true },
  gacha: { stage: 2 },
  live: { stage: 5 },
  sect: { stage: 5 },
  huashan: { stage: 10 },
  worldBoss: { stage: 10 },
};
