import { describe, expect, it } from 'vitest';
import { ENEMY_POOL } from '../src/spar/rig';
import { enemyFrameSrc } from '../src/spar/enemyFrames';
import { createNewLife } from '../core/life/gameState';
import { BASIC_STRIKE } from '../data/skills/catalog';
import { initRng } from '../core/random';
import {
  SparDuel,
  sparHeroStats,
  sparEliteCount,
  sparMinionCount,
  sparSavedStage,
  sparStageFoes,
  sparStageReward,
  type SparHeroStats,
} from '../core/life/sparDuel';

/** 固定序列 RNG：測試唔靠隨機 */
function seq(values: number[]) {
  let i = 0;
  return () => values[i++ % values.length]!;
}

const HERO: SparHeroStats = { maxHp: 1000, atk: 100, critRate: 0.2, critMul: 2, lifesteal: 0.1, killHeal: 0.12, guard: 0 };

describe('spar duel (演武台對打)', () => {
  it('首領墨痕只跟已生效嘅流血、破防同氣血變化', () => {
    const boss = { ...sparStageFoes(1).at(-1)!, maxHp: 10_000 };
    const d = new SparDuel({ ...HERO, atk: 20 }, 1, seq([.8, .5]), [boss]);
    expect(d.heroStrike(1, BASIC_STRIKE).foeCue).toBeUndefined();
    const wound = { ...BASIC_STRIKE, bleedChance: 1, bleedDamage: 9, bleedTurns: 2 };
    expect(d.heroStrike(1, wound).foeCue).toBe('bleed');
    expect(d.heroStrike(1, wound).foeCue).toBeUndefined();
    const hp = d.foeHp;
    expect(d.foeStrike().foeCue).toBe('bleed');
    expect(d.foeHp).toBe(hp - 9);
    expect(d.heroStrike(1, { ...BASIC_STRIKE, defenseBreak: 8 }).foeCue).toBe('break');
  });

  it('test_stage_has_minions_then_boss_and_grows', () => {
    const s1 = sparStageFoes(1);
    expect(s1).toHaveLength(sparMinionCount(1) + sparEliteCount(1) + 1);
    expect(s1.at(-1)!.boss).toBe(true);
    expect(s1.slice(0, -1).every((f) => !f.boss)).toBe(true);
    expect(s1.at(-1)!.maxHp).toBeGreaterThan(s1[0]!.maxHp * 3);
    expect(sparStageFoes(10)[0]!.maxHp).toBeGreaterThan(s1[0]!.maxHp * 3);
  });

  it('test_hero_strike_crit_and_lifesteal', () => {
    const d = new SparDuel(HERO, 1, seq([0.1, 0.5])); // 0.1 < critRate → 暴擊；spread 1.0
    d.heroHp = 500;
    d.foeHp = 10000;
    const hit = d.heroStrike();
    expect(hit.crit).toBe(true);
    expect(hit.dmg).toBe(200);
    // 2026-12-24 吸血系數 0.01：1000 × 0.1 × (200/100) × 0.01 ＝ 2
    expect(hit.heal).toBe(2);
    expect(d.heroHp).toBe(502);
  });

  it('test_kill_minions_then_boss_clears_stage', () => {
    const d = new SparDuel({ ...HERO, atk: 1e6 }, 1, seq([0.9, 0.5]));
    const n = sparMinionCount(1);
    for (let i = 0; i < n; i++) {
      const h = d.heroStrike();
      expect(h.killed).toBe(true);
      expect(h.bossKilled).toBe(false);
      expect(d.advance().stageCleared).toBe(false);
    }
    expect(d.foe!.boss).toBe(true);
    const boss = d.heroStrike();
    expect(boss.bossKilled).toBe(true);
    expect(d.advance().stageCleared).toBe(true);
    expect(d.stage).toBe(2);
  });

  it('test_hero_down_retries_same_stage_and_full_heals', () => {
    const d = new SparDuel({ ...HERO, maxHp: 10 }, 5, seq([0.99]));
    let down = false;
    for (let i = 0; i < 50 && !down; i++) down = d.foeStrike().heroDown;
    expect(down).toBe(true);
    d.retreat();
    expect(d.stage).toBe(5);
    expect(d.heroHp).toBe(10);
    const d1 = new SparDuel(HERO, 1);
    d1.retreat();
    expect(d1.stage).toBe(1);
  });

  it.each([1, 25, 100])('test_spar_retry_stage_%i_resets_entire_queue_without_clear', (stage) => {
    const d = new SparDuel({ ...HERO, atk: 1e12 }, stage, seq([0.99]));
    const first = d.foe!.name;
    d.heroStrike();
    d.advance();
    d.heroHp = 1;
    d.retreat();
    expect(d.stage).toBe(stage);
    expect(d.heroHp).toBe(HERO.maxHp);
    expect(d.foe!.name).toBe(first);
    expect(d.foeHp).toBe(d.foe!.maxHp);
    expect(d.snapshot().minionsLeft).toBe(sparMinionCount(stage) + sparEliteCount(stage) - 1);
    expect(d.ensureLiveFoe()).toBeNull();
  });

  it('test_minions_left_counts_down', () => {
    const d = new SparDuel({ ...HERO, atk: 1e6 }, 1, seq([0.9]));
    const first = d.snapshot().minionsLeft;
    expect(first).toBe(sparMinionCount(1) - 1);
    d.heroStrike();
    d.advance();
    expect(d.snapshot().minionsLeft).toBe(first - 1);
  });

  it('test_hero_stats_grow_with_cultivation_tier', () => {
    initRng(3);
    const s = createNewLife(3);
    const low = sparHeroStats(s);
    s.character.cultivation = { xp: 0, tier: 6 };
    const high = sparHeroStats(s);
    expect(high.atk).toBeGreaterThan(low.atk * 4);
    expect(high.maxHp).toBe(s.character.maxHealth);
    expect(high.maxHp).toBe(low.maxHp);
  });

  it('test_fresh_hero_must_train_before_clearing_harder_stage_three', () => {
    initRng(4);
    const s = createNewLife(4);
    const run = (duel: SparDuel) => {
      for (let tick = 0; tick < 5000; tick++) {
        if (duel.rounds.phase === 'hero') {
          const move = duel.rounds.beginMove(s.character)!;
          duel.rounds.commitHeroMove();
          if (duel.heroStrike(move.power).killed && duel.advance().stageCleared) return true;
        } else {
          if (duel.foeStrike().heroDown) return false;
          duel.rounds.commitFoeMove();
        }
      }
      return false;
    };
    expect(run(new SparDuel(sparHeroStats(s), 3, seq([0.37, 0.61, 0.12, 0.88, 0.45])))).toBe(false);
    s.character.cultivation.tier = 6;
    expect(run(new SparDuel(sparHeroStats(s), 3, seq([0.37, 0.61, 0.12, 0.88, 0.45])))).toBe(true);
  });

  it('test_reward_and_saved_stage', () => {
    expect(sparStageReward(9).silver).toBeGreaterThan(sparStageReward(1).silver);
    initRng(5);
    const s = createNewLife(5);
    expect(sparSavedStage(s)).toBe(1);
    s.character.flags.spar_stage = 7;
    expect(sparSavedStage(s)).toBe(7);
  });
});

describe('spar hero breakdown (戰力頁)', () => {
  it('test_breakdown_parts_sum_to_stats', async () => {
    const { sparHeroBreakdown } = await import('../core/life/sparDuel');
    initRng(6);
    const s = createNewLife(6);
    s.character.cultivation = { xp: 0, tier: 3 };
    const b = sparHeroBreakdown(s);
    expect(b.stats.atk).toBe(Math.round((b.atk.base + b.atk.fromMartial + b.atk.fromWeapon) * b.scale));
    expect(b.stats.maxHp).toBe(s.character.maxHealth);
    expect(b.stats.critRate).toBeCloseTo(Math.min(b.crit.cap, b.crit.base + b.crit.fromDanShi + b.crit.fromWuXing), 9);
    expect(b.stats).toEqual(sparHeroStats(s));
  });
});

describe('spar heal rules (無回血技唔會自動回血)', () => {
  it('test_no_heal_skill_means_no_lifesteal_and_no_kill_heal', () => {
    initRng(7);
    const s = createNewLife(7);
    s.character.skills = ['art_river_fist'];
    s.character.equipment = { weapon: null, armor: null, accessory: null };
    const st = sparHeroStats(s);
    expect(st.lifesteal).toBe(0);
    expect(st.killHeal).toBe(0);
    const d = new SparDuel({ ...st, atk: 1e6 }, 1, seq([0.9]));
    d.heroHp = 10;
    const h = d.heroStrike();
    expect(h.heal).toBe(0);
    expect(d.heroHp).toBe(10);
  });

  it('test_spar_new_stage_always_full_hp', () => {
    // 玩家 2026-10-14：入新一關一律滿血，唔使回血武學
    const d = new SparDuel({ ...HERO, atk: 1e9, killHeal: 0, lifesteal: 0 }, 1, seq([0.9]));
    for (let i = 0; i < 10 && d.stage === 1; i++) {
      d.heroStrike();
      if (d.foe?.boss) d.heroHp = 100;
      d.advance();
    }
    expect(d.stage).toBe(2);
    expect(d.heroHp).toBe(1000);
  });

  it('test_spar_kill_heal_only_with_heal_skill', () => {
    const noHeal = new SparDuel({ ...HERO, atk: 1e9, killHeal: 0, lifesteal: 0 }, 1, seq([0.9]));
    noHeal.heroHp = 100;
    noHeal.heroStrike();
    noHeal.advance();
    expect(noHeal.heroHp).toBe(100);
    const withHeal = new SparDuel({ ...HERO, atk: 1e9, killHeal: 0.12, lifesteal: 0 }, 1, seq([0.9]));
    withHeal.heroHp = 100;
    withHeal.heroStrike();
    withHeal.advance();
    expect(withHeal.heroHp).toBe(220);
  });
});

describe('spar scenes & themes (場景／出場有規律)', () => {
  it('test_spar_scene_首尾同分章_共260關兼容舊存檔延伸', async () => {
    const { sparSceneFor, SPAR_SCENE_SPAN, SPAR_SCENES, SPAR_CAMPAIGN_END } = await import('../core/life/sparDuel');
    expect(SPAR_SCENES).toHaveLength(26);
    expect(SPAR_CAMPAIGN_END).toBe(260);
    expect(SPAR_SCENE_SPAN).toBe(10);
    expect(sparSceneFor(1).place).toBe('千燈鎮');
    expect(sparSceneFor(10).place).toBe('千燈鎮');
    expect(sparSceneFor(11).place).toBe('山道');
    expect(sparSceneFor(51).place).toBe('夜山');
    expect(sparSceneFor(61).place).toBe('回雁驛');
    expect(sparSceneFor(260).place).toBe('照世峰');
    expect(sparSceneFor(261).place).toBe('照世峰');
    expect(sparStageFoes(500).every(f => Number.isFinite(f.maxHp))).toBe(true);
  });

  it('test_spar_roster_全部260關_按本地圖鑑出小兵精英再到關主', async () => {
    const { sparSceneFor, sparThemeFor } = await import('../core/life/sparDuel');
    for (let stage = 1; stage <= 260; stage += 1) {
      const theme = sparThemeFor(stage);
      const foes = sparStageFoes(stage);
      const n = sparMinionCount(stage);
      const ne = sparEliteCount(stage);
      expect(foes).toHaveLength(n + ne + 1);
      foes.slice(0, n).forEach((f) => {
        expect(theme.minions).toContainEqual([f.look, f.name]);
        expect(f.tier).toBe('minion');
      });
      foes.slice(n, n + ne).forEach((f) => {
        expect(theme.elites).toContainEqual([f.look, f.name]);
        expect(f.tier).toBe('elite');
      });
      const region = sparSceneFor(stage).region;
      const winner = 'warden' in region && stage % 10 !== 0 ? region.warden : region.boss;
      expect(foes.at(-1)).toMatchObject({ id: winner.id, boss: true });
      expect(sparStageFoes(stage)).toEqual(foes);
    }
  });

  it('test_spar_roster_新章中段同章尾_第三款援軍異特性與章主', () => {
    for (let stage = 61; stage <= 260; stage += 10) {
      const opener = sparStageFoes(stage);
      const mid = sparStageFoes(stage + 4);
      const end = sparStageFoes(stage + 9);
      expect(new Set(mid.filter(f => f.tier === 'minion').map(f => f.id)).size).toBe(3);
      expect(opener.at(-1)!.trait).not.toBe(mid.at(-1)!.trait);
      expect(opener.at(-1)!.id).not.toBe(end.at(-1)!.id);
      expect(end.at(-1)!.maxHp).toBeGreaterThan(sparStageFoes(stage + 8).at(-1)!.maxHp);
    }
  });

  it('test_spar_roster_逐批引入角色_有關內混編同造型節奏差', () => {
    const minions = (stage: number) => sparStageFoes(stage).filter(f => f.tier === 'minion');
    const elite = (stage: number) => sparStageFoes(stage).find(f => f.tier === 'elite');
    for (let stage = 1; stage <= 120; stage += 10) {
      expect(new Set(minions(stage).map(f => f.look)).size).toBe(1);
      expect(new Set(minions(stage + 1).map(f => f.look)).size).toBe(2);
      expect(minions(stage + 1).map(f => f.id)).not.toEqual(minions(stage + 2).map(f => f.id));
      expect(elite(stage + 2)?.look).not.toBe(elite(stage + 4)?.look);
    }
    expect(new Set(minions(59).map(f => f.look)).size).toBe(3);
    const assassin = minions(22).find(f => f.id === 'bamboo_assassin')!;
    const brute = elite(13)!;
    expect(assassin.attackTempo).toBeGreaterThan(1);
    expect(brute.attackTempo).toBeLessThan(1);
    const town = minions(2);
    expect(new Set(town.map(f => ENEMY_POOL[f.look]!.part.src)).size).toBe(2);
  });

  it('普通雙鉤敵人跟雙刃影衛分開載入逐格圖', () => {
    const hooker = sparStageFoes(2).find(foe => foe.id === 'town_collector')!;
    const blades = Array.from({ length: 10 }, (_, i) => sparStageFoes(31 + i))
      .flat().find(foe => foe.id === 'inn_blades')!;
    expect(enemyFrameSrc(ENEMY_POOL[hooker.look]!.part.src, 'idle', 0)).toMatch(/\/enemy-gouke-idle-0\.webp$/);
    expect(enemyFrameSrc(ENEMY_POOL[blades.look]!.part.src, 'idle', 0)).toMatch(/\/enemy-inn_blades-idle-0\.webp$/);
  });

  it('test_snapshot_carries_scene', () => {
    const d = new SparDuel(HERO, 15);
    expect(d.snapshot().place).toBe('山道');
    expect(d.snapshot().sceneBg).toBe('road');
  });
});

describe('spar number format (過千用 k、m)', () => {
  it('test_format_uses_k_and_m', async () => {
    const { formatSparNumber } = await import('../core/life/sparDuel');
    expect(formatSparNumber(950)).toBe('950');
    expect(formatSparNumber(1000)).toBe('1k');
    expect(formatSparNumber(1234)).toBe('1.2k');
    expect(formatSparNumber(12_400)).toBe('12k');
    expect(formatSparNumber(304_437)).toBe('304k');
    expect(formatSparNumber(1_500_000)).toBe('1.5m');
    expect(formatSparNumber(3_923_950)).toBe('3.9m');
    expect(formatSparNumber(25_000_000)).toBe('25m');
  });
});

describe('spar dead-foe recovery (卡喺 0 血)', () => {
  it('test_ensure_live_foe_advances_when_foe_already_dead', () => {
    const d = new SparDuel({ ...HERO, atk: 1e9 }, 1, seq([0.9]));
    const first = d.foe;
    d.heroStrike(); // 打死，但未 advance（模擬倒地動畫未播完就重新載入）
    expect(d.foeHp).toBe(0);
    const r = d.ensureLiveFoe();
    expect(r).toEqual({ stageCleared: false, clearedStage: 1 });
    expect(d.foeHp).toBeGreaterThan(0);
    expect(d.snapshot().minionsLeft).toBeLessThan(sparMinionCount(1) - 1 + 1);
    expect(d.foe).not.toBe(first);
    expect(d.ensureLiveFoe()).toBeNull();
    // 之後引擎照常叫 advance 都唔會再跳多一個
    expect(d.advance().stageCleared).toBe(false);
    expect(d.foeHp).toBeGreaterThan(0);
  });

  it('test_ensure_live_foe_clears_stage_when_boss_already_dead', () => {
    const d = new SparDuel({ ...HERO, atk: 1e9 }, 3, seq([0.9]));
    // 第 3 關：小兵 → 1 個精英 → 首領
    for (let i = 0; i < sparMinionCount(3) + sparEliteCount(3); i++) {
      d.heroStrike();
      d.advance();
    }
    expect(d.foe!.boss).toBe(true);
    d.heroStrike();
    expect(d.ensureLiveFoe()).toEqual({ stageCleared: true, clearedStage: 3 });
    expect(d.stage).toBe(4);
  });
});

it('test_spar_小兵流血致命_保留實際扣血提示', () => {
  const foe = { ...sparStageFoes(1)[0]!, maxHp: 500 };
  const duel = new SparDuel({ ...HERO, atk: 10 }, 1, seq([.8, .5]), [foe]);
  expect(duel.heroStrike(1, { ...BASIC_STRIKE, bleedChance: 1, bleedDamage: 800, bleedTurns: 2 }).foeCue).toBe('bleed');
  expect(duel.foeStrike()).toMatchObject({ foeKilled: true, foeCue: 'bleed', dmg: 0 });
});

it('test_spar_boss_手動開戰跟返之前血量_唔補滿', () => {
  // Arrange：打到首領前，自己剩 27 血
  const duel = new SparDuel({...HERO,killHeal:0}, 10);
  duel.heroHp = 27;
  expect(duel.startBossChallenge(duel.foe!)).toBe(false);
  while (!duel.foe!.boss) {
    duel.foeHp = 0;
    duel.advance();
  }
  const boss = duel.foe!;
  // Act＋Assert：入首領畫面仍然係 27（2026-12-20 玩家要求改返，唔再回滿）
  expect(duel.startBossChallenge(boss)).toBe(true);
  expect(duel.snapshot().heroHp).toBe(27);
  duel.heroHp = 123;
  expect(duel.startBossChallenge(boss)).toBe(true);
  expect(duel.heroHp).toBe(123);
  duel.retreat();
  expect(duel.startBossChallenge(boss)).toBe(false);
});
