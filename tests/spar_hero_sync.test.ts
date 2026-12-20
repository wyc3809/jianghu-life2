import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { SparDuel, sparHeroStats } from '../core/life/sparDuel';
import { markSparSynced, sparSetHeroKeepingHp } from '../core/life/sparHeroSync';

describe('演武主角同存檔氣血同步（2026-12-20）', () => {
  it('test_spar_sync_存檔未被外部改動_保留演武台較新血量', () => {
    // Arrange：存檔記 100，演武台之後再扣到 60
    const s = createNewLife({ seed: 3, skipCoach: true });
    s.character.health = 100;
    const duel = new SparDuel(sparHeroStats(s), 1);
    duel.setHero(sparHeroStats(s), 100);
    markSparSynced(duel, 100);
    duel.heroHp = 60;
    // Act：角色數值更新（存檔仍係 100）
    sparSetHeroKeepingHp(duel, s);
    // Assert：唔會回血到 100
    expect(duel.heroHp).toBe(60);
  });

  it('test_spar_sync_存檔被事件改過_跟存檔血量', () => {
    const s = createNewLife({ seed: 3, skipCoach: true });
    const duel = new SparDuel(sparHeroStats(s), 1);
    markSparSynced(duel, 100);
    duel.heroHp = 60;
    s.character.health = 30; // 事件扣血
    sparSetHeroKeepingHp(duel, s);
    expect(duel.heroHp).toBe(30);
  });
});
