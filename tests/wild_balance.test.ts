import { describe, expect, it } from 'vitest';
import type { OnlinePlayer, OnlineWorld } from '../interfaces/online';
import { WILD, BULLY_MARK_MS, LIVE_ROOMS } from '../data/redesign/liveRoomParams';
import { accrueWild, emptyWild, isBully, plunder, wildBagFull, WILD_BAG_MS } from '../core/online/wild';

const H = 3600000;
const NOW = Date.UTC(2026, 11, 24, 6);
const wildRoom = LIVE_ROOMS.find((r) => r.wild)!.id;

function wildPlayer(id: string, tier: number): OnlinePlayer {
  return {
    id, character: { name: id, cultivation: { tier } }, wild: emptyWild(),
    live: { joined: true, room: wildRoom, red: true }, protectedUntil: 0,
  } as unknown as OnlinePlayer;
}

describe('野外平衡（2026-12-24）', () => {
  it('test_wild_bag_停喺十二小時份量', () => {
    const p = wildPlayer('a', 3);
    accrueWild(p, 11 * H, 0, NOW);
    const silver11 = p.wild!.silver;
    accrueWild(p, 5 * H, 0, NOW);
    expect(p.wild!.elapsed).toBe(WILD_BAG_MS);
    expect(wildBagFull(p.wild)).toBe(true);
    const silverFull = p.wild!.silver;
    expect(silverFull).toBeGreaterThan(silver11);
    accrueWild(p, 10 * H, 0, NOW);
    expect(p.wild!.silver).toBe(silverFull);
  });

  it('test_wild_bag_舊有超上限收益保留唔清走', () => {
    const p = wildPlayer('b', 3);
    p.wild = { ...emptyWild(), elapsed: 40 * H, silver: 85296 };
    accrueWild(p, 2 * H, 0, NOW);
    expect(p.wild!.silver).toBe(85296);
    expect(p.wild!.elapsed).toBe(40 * H);
  });

  it('test_wild_jade_每日最多一百二十', () => {
    const p = wildPlayer('c', 3);
    for (let i = 0; i < 24; i++) { accrueWild(p, H / 2, 0, NOW); p.wild!.elapsed = 0; }
    expect(p.wild!.jade).toBeLessThanOrEqual(WILD.jadeDailyCap);
    expect(p.wildJadeDay?.count).toBe(p.wild!.jade);
    const before = p.wild!.jade;
    for (let i = 0; i < 400; i++) { accrueWild(p, H, 0, NOW); p.wild!.elapsed = 0; }
    expect(p.wild!.jade).toBe(WILD.jadeDailyCap);
    accrueWild(p, 4 * H, 0, NOW + 86400000);
    expect(p.wild!.jade).toBeGreaterThan(WILD.jadeDailyCap);
    expect(before).toBeLessThanOrEqual(WILD.jadeDailyCap);
  });

  it('test_plunder_恃強凌弱_搶唔到嘢並記惡名', () => {
    const world = { banditSeq: 0 } as unknown as OnlineWorld;
    const strong = wildPlayer('s', 8), weak = wildPlayer('w', 6);
    weak.wild = { ...emptyWild(), silver: 1000, xp: 500, jade: 10 };
    expect(isBully(strong, weak)).toBe(true);
    plunder(world, strong, weak, NOW);
    expect(weak.wild!.silver).toBe(1000);
    expect(strong.bullyUntil).toBe(NOW + BULLY_MARK_MS);
    expect(strong.banditRewards ?? []).toHaveLength(0);
  });

  it('test_plunder_境界差一重_照搶一成', () => {
    const world = { banditSeq: 0 } as unknown as OnlineWorld;
    const a = wildPlayer('a', 7), b = wildPlayer('b', 6);
    b.wild = { ...emptyWild(), silver: 1000 };
    expect(isBully(a, b)).toBe(false);
    plunder(world, a, b, NOW);
    expect(b.wild!.silver).toBe(900);
    expect(a.bullyUntil).toBeUndefined();
  });
});
