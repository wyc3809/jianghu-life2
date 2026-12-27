import { describe, expect, it } from 'vitest';
import { emptyAncestry } from '../core/life/ancestry';
import {
  FREE_POOL,
  PREMIUM_POOL,
  addFreeJade,
  bannerState,
  exchangePages,
  pull,
  pulpManual,
  setWish,
  upgradeManual,
} from '../core/life/gacha';
import { settleLifeIntoAccount } from '../core/life/accountSettle';
import { createNewLife } from '../core/life/gameState';
import { initRng } from '../core/random';
import { addJadePending } from '../core/life/jadePending';
import {
  GACHA_COST_PER_PULL,
  GACHA_WISH_PITY,
  MANUAL_MAX_STARS,
  PAGES_PER_DUPLICATE,
  PAGES_PER_EXCHANGE,
} from '../data/redesign/testParams';
import { artGrade } from '../data/redesign/grades';

describe('jade + gacha (agreed-design §3.1 §3.2)', () => {
  it('test_pools_江湖銀金21門_珍本玉鑽15門', () => {
    expect(FREE_POOL).toHaveLength(21);
    expect(PREMIUM_POOL).toHaveLength(15);
    for (const id of FREE_POOL) expect(['silver', 'gold']).toContain(artGrade(id));
    for (const id of PREMIUM_POOL) expect(['jade', 'diamond']).toContain(artGrade(id));
  });

  it('test_free_jade_never_draws_premium_on_jianghu_and_zhenben_accepts_free_jade', () => {
    const m = emptyAncestry();
    addFreeJade(m, GACHA_COST_PER_PULL * 200);
    const res = pull(m, 'jianghu', 200)!;
    expect(res.every((r) => !r.isPremium)).toBe(true);
    // 2026-12-24：停派測試額度後，珍本池可用免費玉石
    addFreeJade(m, GACHA_COST_PER_PULL * 10);
    expect(pull(m, 'zhenben', 1)).not.toBeNull();
    expect(m.jade!.free).toBe(GACHA_COST_PER_PULL * 9);
  });

  it('test_zhenben_spends_old_paid_balance_first', () => {
    const m = emptyAncestry();
    m.jade = { free: 100, paidTest: 30 };
    pull(m, 'zhenben', 1);
    expect(m.jade!.paidTest).toBe(0);
    expect(m.jade!.free).toBe(100 - (GACHA_COST_PER_PULL - 30));
  });

  it('test_jade_spent_free_first_and_balances_separate', () => {
    const m = emptyAncestry();
    addFreeJade(m, 100);
    m.jade!.paidTest = 600;
    const paidBefore = m.jade!.paidTest;
    pull(m, 'jianghu', 2);
    expect(m.jade!.free).toBe(0);
    expect(m.jade!.paidTest).toBe(paidBefore - (GACHA_COST_PER_PULL * 2 - 100));
  });

  it('test_wish_pity_guarantees_wish_within_40_pulls_and_progress_survives_wish_change', () => {
    const m = emptyAncestry();
    m.jade = { free: 0, paidTest: GACHA_COST_PER_PULL * GACHA_WISH_PITY };
    const wish = PREMIUM_POOL[0]!;
    expect(setWish(m, 'zhenben', FREE_POOL[0]!)).toBe(false); // 心願要喺池內
    setWish(m, 'zhenben', wish);
    const res = pull(m, 'zhenben', GACHA_WISH_PITY)!;
    expect(res.some((r) => r.id === wish)).toBe(true);
    // 換心願：保底進度保留
    const before = bannerState(m, 'zhenben').sinceWish;
    setWish(m, 'zhenben', PREMIUM_POOL[1]!);
    expect(bannerState(m, 'zhenben').sinceWish).toBe(before);
  });

  it('test_duplicate_upgrade_cap_and_pages_exchange_free_pool_only', () => {
    const m = emptyAncestry();
    m.manuals = { [FREE_POOL[0]!]: { stars: 0, copies: 5 } };
    m.pages = 1900;
    const hero = { money: 70000 };
    for (let i = 0; i < MANUAL_MAX_STARS; i++) expect(upgradeManual(m, FREE_POOL[0]!, hero)).toBe(true);
    expect(upgradeManual(m, FREE_POOL[0]!, hero)).toBe(false);
    expect(m.manuals[FREE_POOL[0]!].copies).toBe(5);
    expect(m.pages).toBe(0);
    expect(hero.money).toBe(0);
    expect(pulpManual(m, FREE_POOL[0]!)).toBe(true);
    expect(m.pages).toBe(PAGES_PER_DUPLICATE);
    m.pages = PAGES_PER_EXCHANGE;
    expect(exchangePages(m, PREMIUM_POOL[0]!)).toBe(false);
    expect(exchangePages(m, FREE_POOL[3]!, 7)).toBe(true);
    expect(m.pages).toBe(0);
  });

  it('test_life_pending_jade_moves_to_account_once', () => {
    initRng(1);
    const s = createNewLife({ seed: 1, skipCoach: true });
    const m = emptyAncestry();
    addJadePending(s, 33);
    const r = settleLifeIntoAccount(m, s);
    expect(r.jade).toBeGreaterThanOrEqual(33);
    const free = m.jade!.free;
    settleLifeIntoAccount(m, s);
    expect(m.jade!.free).toBe(free);
  });

  it('test_manual_stars_mirror_to_character', () => {
    initRng(2);
    const s = createNewLife({ seed: 2, skipCoach: true });
    const m = emptyAncestry();
    m.manuals = { [s.character.skills[0]!]: { stars: 2, copies: 0 } };
    settleLifeIntoAccount(m, s);
    expect(s.character.manualStars?.[s.character.skills[0]!]).toBe(2);
  });
});
