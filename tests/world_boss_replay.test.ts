import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import { simulateWorldBossFight, worldBossFor, worldBossReplay } from '../core/life/worldBoss';
import { WORLD_BOSS_REPLAY_MOVES } from '../data/redesign/worldBossParams';
import type { LifeGameState } from '../interfaces/lifeEngine';

function fresh(seed: number): LifeGameState {
  initRng(seed);
  const s = createNewLife({ seed, skipCoach: true } as never);
  s.pending = null;
  s.character.cultivation = { xp: 0, tier: 6 };
  s.character.martial = 300;
  return s;
}

describe('世界首領對打重播（2026-11-29 演武動作）', () => {
  it('test_world_boss_replay_log_matches_settled_numbers', () => {
    // Arrange
    const s = fresh(31);
    // Act
    const fight = simulateWorldBossFight(s, 2950, 77);
    // Assert：戰報主角傷害同 strikes 逐招一致；首領氣血＝上限減累積傷害
    expect(fight.log.length).toBeGreaterThan(0);
    expect(fight.log.length).toBeLessThanOrEqual(WORLD_BOSS_REPLAY_MOVES);
    const heroDmg = fight.log.filter((e) => e.s === 'p').map((e) => e.d);
    expect(heroDmg).toEqual(fight.strikes.slice(0, heroDmg.length));
    const last = fight.log.at(-1)!;
    expect(last.fhp).toBeLessThanOrEqual(fight.bossHp);
    expect(fight.heroMaxHp).toBeGreaterThan(0);
  });

  it('test_world_boss_replay_does_not_change_result', () => {
    // Arrange
    const s = fresh(32);
    const a = simulateWorldBossFight(s, 2950, 5);
    // Act
    const replay = worldBossReplay(a, 2950, s.character.name);
    const b = simulateWorldBossFight(s, 2950, 5);
    // Assert
    expect(b.damage).toBe(a.damage);
    expect(b.log).toEqual(a.log);
    const hits = replay.rounds.flatMap((r) => r.hits);
    expect(hits).toHaveLength(a.log.length);
    expect(hits.filter((h) => h.side === 'player').reduce((n, h) => n + h.damage, 0))
      .toBe(a.log.filter((e) => e.s === 'p').reduce((n, e) => n + e.d, 0));
  });

  it('test_world_boss_replay_rounds_group_hero_moves_before_boss_reply', () => {
    // Arrange
    const s = fresh(33);
    const fight = simulateWorldBossFight(s, 2950, 9);
    // Act
    const replay = worldBossReplay(fight, 2950, '測試');
    // Assert：每回合主角先出手，首領還擊後先開新回合
    for (const r of replay.rounds) {
      const sides = r.hits.map((h) => h.side);
      const firstFoe = sides.indexOf('foe');
      if (firstFoe >= 0) expect(sides.slice(firstFoe).every((x) => x === 'foe')).toBe(true);
    }
    expect(replay.rounds.map((r) => r.round)).toEqual(replay.rounds.map((_, i) => i + 1));
    expect(replay.foeName).toBe(worldBossFor(2950).entry.name);
    expect(replay.foeBoss).toBe(true);
    expect(['ended', 'lost']).toContain(replay.outcome);
    // 七卷格：用過嘅卷都要標為已得
    for (const h of replay.rounds.flatMap((r) => r.hits)) {
      if (h.side === 'player' && h.skillId && h.vol) expect(replay.arts?.find((a) => a.id === h.skillId)?.vols).toContain(h.vol);
    }
  });
});
