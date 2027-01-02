import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { LiveWatch } from '@interfaces/live';
import { ENEMY_POOL, PEER_ENEMY } from '../src/spar/rig';
import { HERO_SIL } from '../src/spar/silhouetteDraw';
import { liveWatchFoeWeapon } from '../src/components/ink/liveBattleResult';

describe('真人對戰雙方都係主角造型', () => {
  it('test_peer_figure_uses_hero_art_and_is_not_in_enemy_pool', () => {
    expect(PEER_ENEMY.part.src).toBe(HERO_SIL.idle.src);
    expect(PEER_ENEMY.peer).toBe(true);
    expect(ENEMY_POOL.some((e) => e.peer)).toBe(false);
  });

  it.each(['InkOnlineBattleFlow', 'InkHuashanPanel', 'InkLiveWorld', 'InkGuildWorld', 'InkSectWar'])(
    'test_%s_marks_opponent_as_peer', (file) => {
      const src = readFileSync(`src/components/ink/${file}.tsx`, 'utf8');
      expect(src).toMatch(/<(InkAutoBattleView|Battle|Duel)\b[^>]*?\bpeer=\{/);
    });

  it('test_live_foe_weapon_reads_the_right_hand_side_fighter', () => {
    const who = (name: string, weapon: string | null) => ({ name, equipment: { weapon } });
    const watch = { attacker: 'a', defender: 'b', characters: { a: who('甲', 'iron_sword'), b: who('乙', null) }, replay: { foeName: '甲' } } as unknown as LiveWatch;
    expect(liveWatchFoeWeapon(watch)).toBe('iron_sword');
    expect(liveWatchFoeWeapon({ ...watch, replay: { foeName: '乙' } } as unknown as LiveWatch)).toBeNull();
    expect(liveWatchFoeWeapon({ ...watch, characters: undefined } as unknown as LiveWatch)).toBeUndefined();
  });
});
