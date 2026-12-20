import { describe, expect, it } from 'vitest';
import { hpScale, hpView, scaleHpText } from '../core/life/hpView';
import { SPAR_TIER_SCALE } from '../core/life/sparDuel';

describe('氣血顯示倍率（2026-12-20）', () => {
  it('test_hp_view_倍率同演武攻擊倍率一致', () => {
    const c = { cultivation: { tier: 11, stage: 2 } };
    expect(hpScale(c)).toBeCloseTo(SPAR_TIER_SCALE ** 11.5, 6);
    expect(hpView(1770, c)).toBe(Math.round(1770 * SPAR_TIER_SCALE ** 11.5));
    expect(hpScale({ cultivation: { tier: 0, stage: 0 } })).toBe(1);
    expect(hpScale(null)).toBe(1);
  });

  it('test_hp_view_結算字句嘅氣血數字一齊放大', () => {
    expect(scaleHpText('氣血＋12', 2)).toBe('氣血＋24');
    expect(scaleHpText('氣血－5（今生共飲 3 回）', 3)).toBe('氣血－15（今生共飲 3 回）');
    expect(scaleHpText('氣血上限＋30（現 1770）', 2)).toBe('氣血上限＋60（現 3540）');
    expect(scaleHpText('心神受擾（氣血－8）', 10)).toBe('心神受擾（氣血－80）');
    expect(scaleHpText('銀兩＋40', 5)).toBe('銀兩＋40');
    expect(scaleHpText('氣血盡復', 5)).toBe('氣血盡復');
  });
});

describe('交手重播顯示倍率', () => {
  it('test_hp_view_重播兩邊各自乘倍率_比例唔變', async () => {
    const { scaleReplay } = await import('../core/life/hpView');
    const r = { playerMaxHp: 100, foeMaxHp: 200, startPlayerHp: 100, startFoeHp: 200,
      rounds: [{ round: 1, hits: [{ side: 'player' as const, damage: 50, playerHp: 100, foeHp: 150 }, { side: 'foe' as const, damage: 10, playerHp: 90, foeHp: 150 }] }] };
    const s = scaleReplay(r, 10, 1);
    expect(s.playerMaxHp).toBe(1000);
    expect(s.foeMaxHp).toBe(200);
    expect(s.rounds[0]!.hits[0]).toMatchObject({ damage: 50, playerHp: 1000, foeHp: 150 });
    expect(s.rounds[0]!.hits[1]).toMatchObject({ damage: 100, playerHp: 900 });
    expect(scaleReplay(r, 1, 1)).toBe(r);
  });
});

describe('裝備顯示實際效果', () => {
  it('test_hp_view_裝備攻擊乘三再乘倍率_氣血乘倍率_其餘照舊', async () => {
    const { gearShownLine, gearShownValue } = await import('../core/life/hpView');
    expect(gearShownValue('攻擊', 20, 2)).toBe(120);
    expect(gearShownValue('氣血', 50, 2)).toBe(100);
    expect(gearShownValue('防禦', 7, 2)).toBe(7);
    expect(gearShownLine('攻擊＋20', 2)).toBe('攻擊＋120');
    expect(gearShownLine('氣血＋50', 10)).toBe('氣血＋500');
    expect(gearShownLine('閃避＋3%', 10)).toBe('閃避＋3%');
  });
});

describe('內力顯示倍率', () => {
  it('test_hp_view_內力字句同裝備內力一齊放大', async () => {
    const { scaleHpText, gearShownLine } = await import('../core/life/hpView');
    expect(scaleHpText('內力上限＋20（現 300）', 2)).toBe('內力上限＋40（現 600）');
    expect(scaleHpText('內息＋5', 3)).toBe('內息＋15');
    expect(scaleHpText('內力有進（上限 300）', 2)).toBe('內力有進（上限 600）');
    expect(gearShownLine('內力＋10', 4)).toBe('內力＋40');
  });
});
