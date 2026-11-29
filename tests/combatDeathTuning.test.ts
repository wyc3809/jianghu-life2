import { describe, expect, it } from 'vitest';
import {
  playerCombatTurn,
  startCombat,
} from '../core/life/combat';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import { BOSS_FIGHT_CONFIG } from '../data/events/bossEncounters';

describe('combat death tuning', () => {
  it('normal fight losses never kill — health floors at 1', () => {
    for (let seed = 1; seed <= 10; seed++) {
      initRng(seed);
      const state = createNewLife(seed);
      startCombat(state, { source: 'event', title: '試', foeName: '山賊', foePower: 'normal' });
      state.pendingCombat!.player.hp = 0;
      playerCombatTurn(state, 'basic_strike');
      expect(state.character.alive).toBe(true);
      expect(state.character.health).toBeGreaterThanOrEqual(1);
      expect(state.phase).not.toBe('summary');
    }
  });

  it('test_boss_fight_loss_without_life_or_death_mark_never_kills', () => {
    for (let seed = 1; seed <= 60; seed++) {
      initRng(seed);
      const state = createNewLife(seed);
      startCombat(state, { source: 'event', title: '試', foeName: '寨主', foePower: 'boss' });
      state.pendingCombat!.player.hp = 0;
      playerCombatTurn(state, 'basic_strike');
      expect(state.character.alive).toBe(true);
      expect(state.character.health).toBeGreaterThanOrEqual(1);
    }
  });

  it('test_boss_fight_loss_retreats_alive_without_confirmation', () => {
    // Arrange：2026-11-29 取消生死戰，首領戰輸咗同普通戰一樣撤退受傷
    initRng(5);
    const state = createNewLife(5);
    startCombat(state, { source: 'event', title: '試', foeName: '寨主', foePower: 'boss', lifeOrDeath: true });
    expect(state.pendingCombat!.lifeOrDeath).toBeUndefined();
    // Act
    state.pendingCombat!.player.hp = 0;
    playerCombatTurn(state, 'basic_strike');
    // Assert
    expect(state.character.alive).toBe(true);
    expect(state.phase).toBe('playing');
    expect(state.character.health).toBeGreaterThanOrEqual(1);
  });

  it('test_old_save_life_or_death_flag_no_longer_blocks_or_kills', () => {
    // Arrange：舊存檔嘅戰鬥仍帶生死戰標記、未確認
    initRng(6);
    const state = createNewLife(6);
    startCombat(state, { source: 'event', title: '試', foeName: '寨主', foePower: 'boss' });
    Object.assign(state.pendingCombat!, { lifeOrDeath: true, riskConfirmed: false });
    const hpBefore = state.pendingCombat!.foe.hp;
    // Act：直接出手，再模擬落敗
    playerCombatTurn(state, 'basic_strike');
    const acted = !state.pendingCombat || state.pendingCombat.foe.hp < hpBefore || state.pendingCombat.turn > 1;
    if (state.pendingCombat && state.pendingCombat.phase === 'player') {
      state.pendingCombat.player.hp = 0;
      playerCombatTurn(state, 'basic_strike');
    }
    // Assert
    expect(acted).toBe(true);
    expect(state.character.alive).toBe(true);
  });

  it('test_no_boss_is_marked_life_or_death', () => {
    const cfgs = Object.values(BOSS_FIGHT_CONFIG);
    expect(cfgs.length).toBe(8);
    expect(cfgs.every((c) => !('lifeOrDeath' in c))).toBe(true);
  });
});
