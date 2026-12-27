import { describe, expect, it } from 'vitest';
import { buildFoe, eventFoeScale, eventFoeScaleFor, startCombat, playerRoundDamage } from '../core/life/combat';
import { EVENT_FOE_BASELINE, EVENT_FOE_FIGHT } from '../data/redesign/martialEconomyParams';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import { startHuashanBracket } from '../core/life/huashan';
import { breakthroughChance, effectiveCultivationRate } from '../core/life/cultivation';

describe('combat difficulty', () => {
  it('scales foe power roughly linearly with player martial', () => {
    const early = buildFoe('剪徑', 'normal', { martial: 10, maxHp: 100, attack: 14 });
    const mid = buildFoe('剪徑', 'normal', { martial: 45, maxHp: 180, attack: 26 });
    const late = buildFoe('剪徑', 'normal', { martial: 80, maxHp: 260, attack: 38 });
    expect(mid.maxHp).toBeGreaterThan(early.maxHp);
    expect(late.maxHp).toBeGreaterThan(mid.maxHp);
    expect(late.attack).toBeGreaterThan(early.attack);
    // 線性：中期增量 ≈ 後期增量（允許少量偏差）
    const d1 = mid.maxHp - early.maxHp;
    const d2 = late.maxHp - mid.maxHp;
    expect(Math.abs(d1 - d2)).toBeLessThan(d1 * 0.55 + 20);
  });

  it('keeps normal foes clearly easier than player', () => {
    const scale = { martial: 50, maxHp: 200, attack: 30 };
    const normal = buildFoe('刀客', 'normal', scale);
    const boss = buildFoe('寨主', 'boss', scale);
    expect(normal.maxHp).toBeLessThan(scale.maxHp * 0.9);
    expect(normal.attack).toBeLessThan(scale.attack * 0.85);
    expect(boss.maxHp).toBeGreaterThan(normal.maxHp);
    expect(boss.attack).toBeGreaterThanOrEqual(normal.attack);
  });

  it('startCombat wires scaled foe from player stats', () => {
    initRng(5);
    const state = createNewLife(5);
    state.character.martial = 60;
    state.character.maxHealth = 220;
    state.character.health = 220;
    startCombat(state, {
      source: 'event',
      title: '試',
      foeName: '山賊',
      foePower: 'strong',
    });
    const player = state.pendingCombat!.player;
    const foe = state.pendingCombat!.foe;
    expect(foe.maxHp).toBeGreaterThan(player.maxHp * 0.35);
    // 強敵可有略高氣血及兩段武學，普通對手仍由上例檢查較弱。
    expect(foe.maxHp).toBeGreaterThan(player.maxHp);
    // 2026-12-24：強敵武學跟玩家八成，氣血略升
    // 2026-12-27：一冊武學加強，強敵照舊捱三回合，氣血下限跟住升
    expect(foe.maxHp).toBeLessThan(player.maxHp * 2);
    expect(foe.actionHits).toBe(2);
    // 一擊唔可以打走四分一以上氣血
    expect(foe.attack).toBeLessThan(player.maxHp * 0.25);
  });

  it('test_江湖加壓_入門弱敵保留緩衝_高境首領增幅較大', () => {
    const multiplier = (tier: number, power: 'weak' | 'normal' | 'strong' | 'boss') =>
      eventFoeScale(tier, power).maxHp / eventFoeScale(tier, power, 1).maxHp;
    expect(multiplier(0, 'weak')).toBeCloseTo(1.6);
    expect(multiplier(1, 'strong')).toBeCloseTo(1.3);
    const growth = (power: 'normal' | 'boss') => multiplier(11, power) - multiplier(1, power);
    expect(growth('normal')).toBeGreaterThan(0);
    expect(growth('boss')).toBeGreaterThan(growth('normal'));
  });

  it('test_華山新籤_資深對手隨境界變強_入門對手保持可打', () => {
    const life = (tier: number) => {
      const state = createNewLife({ seed: 42, skipCoach: true });
      state.pending = null;
      state.character.martial = 65;
      state.character.cultivation.tier = tier;
      startHuashanBracket(state);
      return state.huashan!.contestants;
    };
    const early = life(1);
    const late = life(11);
    expect(late.ghost_0!.maxHealth).toBe(early.ghost_0!.maxHealth);
    expect(late.ghost_6!.maxHealth).toBeGreaterThan(early.ghost_6!.maxHealth * 2);
    expect(late.ghost_6!.maxHealth).toBeGreaterThan(late.ghost_4!.maxHealth);
  });

  it('test_修煉成長_保留首境突破率_中後期加大突破難度', () => {
    const state = createNewLife({ seed: 42, skipCoach: true });
    state.character.attributes.genGu = 60;
    state.character.attributes.wuXing = 60;
    expect(breakthroughChance(state)).toBeCloseTo(0.92);
    state.character.cultivation.tier = 11;
    expect(breakthroughChance(state)).toBeCloseTo(0.555);
    state.character.cultivation.tier = 13;
    expect(effectiveCultivationRate(state)).toBeGreaterThanOrEqual(1284000 / (24 * 3600));
  });

  it('test_事件強敵_玩家遠超境界中位數_強敵跟玩家八成而普通敵唔變', () => {
    // Arrange：第 9 境，玩家數值係中位數三倍
    const b = EVENT_FOE_BASELINE[9]!;
    const you = { maxHp: b.maxHp * 3, attack: b.attack * 3, martial: b.martial * 3 };
    // Act
    const strong = eventFoeScaleFor(9, 'strong', you);
    const normal = eventFoeScaleFor(9, 'normal', you);
    const strongBase = eventFoeScale(9, 'strong');
    // Assert
    const mult = strongBase.maxHp / b.maxHp;
    expect(strong.maxHp).toBeCloseTo(you.maxHp * 0.8 * mult);
    expect(strong.attack).toBeCloseTo(you.attack * 0.8 * mult);
    expect(strong.martial).toBe(Math.round(you.martial * 0.8));
    expect(normal).toEqual(eventFoeScale(9, 'normal'));
  });

  it('test_事件強敵_玩家弱過中位數_維持境界基準', () => {
    const you = { maxHp: 100, attack: 10, martial: 5 };
    expect(eventFoeScaleFor(9, 'boss', you)).toEqual(eventFoeScale(9, 'boss'));
  });
});

describe('強敵／首領捱得住連招（2026-12-27）', () => {
  const master = () => {
    const s = createNewLife({ seed: 8, skipCoach: true });
    const c = s.character;
    c.skills = ['art_river_fist']; c.equippedArts = ['art_river_fist', null, null, null, null];
    c.volumes = { art_river_fist: [1, 2, 3, 4, 5, 6, 7] }; c.skillRanks = { art_river_fist: 3 };
    c.cultivation.tier = 9; c.martial = 600;
    return s;
  };
  it('test_boss_七卷玩家_氣血至少捱五回合半預計傷害', () => {
    const s = master();
    startCombat(s, { source: 'event', title: '首領', foeName: '頭陀', foePower: 'boss' });
    const { player, foe } = s.pendingCombat!;
    expect(foe.maxHp).toBeGreaterThanOrEqual(Math.floor(playerRoundDamage(s, player, foe.defense) * EVENT_FOE_FIGHT.boss.rounds) - 1);
    expect(foe.hp).toBe(foe.maxHp);
  });
  it('test_normal_普通敵人唔跟玩家連招加厚', () => {
    const s = master(), weak = master();
    weak.character.volumes = { art_river_fist: [1] };
    for (const x of [s, weak]) startCombat(x, { source: 'event', title: '路遇', foeName: '山賊', foePower: 'normal' });
    expect(s.pendingCombat!.foe.maxHp).toBe(weak.pendingCombat!.foe.maxHp);
  });
});
