import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { currentCultivationTier } from '../core/life/cultivation';
import { encountersHeld, entranceLock, entranceNew, markEntrance, settleStarterGuide, starterStep } from '../core/life/starterGuide';
import { NEWBIE_TRIAL } from '../data/redesign/newbie';
import { ENTRANCES, type Entrance } from '../data/redesign/entrances';

const fresh = () => { const s = createNewLife({ seed: 42 }); s.pending = null; return s; };
const armed = () => {
  const s = fresh(), c = s.character;
  c.flags.newbie_trial_won = true; c.gear.push(NEWBIE_TRIAL.rewardGearId); c.equipment.weapon = NEWBIE_TRIAL.rewardGearId;
  return s;
};

describe('新手指引', () => {
  it('按真實進度逐步行，突破後完成', () => {
    const s = fresh(), f = s.character.flags;
    expect(starterStep(s)).toBe('trial');
    f.newbie_trial_won = true; s.character.gear.push(NEWBIE_TRIAL.rewardGearId);
    expect(starterStep(s)).toBe('equip');
    s.character.equipment.weapon = NEWBIE_TRIAL.rewardGearId;
    expect(starterStep(s)).toBe('month');
    f.newbie_done = true; f.coach_flipped = true;
    expect(starterStep(s)).toBe('practice');
    f.coach_practiced = true;
    expect(starterStep(s)).toBeNull();
    s.character.cultivation.xp = currentCultivationTier(s).cap;
    expect(starterStep(s)).toBe('breakthrough');
    settleStarterGuide(s);
    expect(f.guide_done).toBe(true); expect(starterStep(s)).toBeNull();
  });
  it('修為先滿就先教突破，因為中間掣已變突破', () => {
    const s = armed(); s.character.cultivation.xp = currentCultivationTier(s).cap;
    expect(starterStep(s)).toBe('breakthrough');
  });
  it('略過後全部步驟停止，入口條件不變', () => {
    const s = fresh(); s.character.flags.coach_done = true;
    expect(starterStep(s)).toBeNull(); expect(entranceLock(s, 'huashan')).not.toBeNull();
  });
  it('入口按兵器同關數開放，新開放標一次', () => {
    const s = fresh();
    expect(encountersHeld(s)).toBe(true); expect(entranceLock(s, 'board')).toBeNull();
    const a = armed(); a.character.flags.spar_stage = 2;
    expect(encountersHeld(a)).toBe(false); expect(entranceLock(a, 'skills')).toBeNull();
    expect(entranceLock(a, 'gacha')).toBe('過第 2 關後開放');
    a.character.flags.spar_stage = 3; expect(entranceLock(a, 'gacha')).toBeNull();
    expect(entranceNew(a, 'gacha')).toBe(true); markEntrance(a, 'gacha'); expect(entranceNew(a, 'gacha')).toBe(false);
    a.character.sectId = 'huashan'; expect(entranceLock(a, 'sect')).toBeNull();
  });
  it('舊存檔、後代全部照開，也不顯示新字', () => {
    const s = fresh(); delete s.character.flags.starter_guide;
    for (const id of Object.keys(ENTRANCES) as Entrance[]) { expect(entranceLock(s, id)).toBeNull(); expect(entranceNew(s, id)).toBe(false); }
    expect(createNewLife({ seed: 1, skipCoach: true }).character.flags.starter_guide).toBeUndefined();
  });
});
