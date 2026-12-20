import { describe, expect, it } from 'vitest';
import type { CombatReplay } from '../interfaces/lifeEngine';
import type { LiveWatch } from '../interfaces/live';
import { liveWatchResult, liveWatchSide } from '../src/components/ink/liveBattleResult';
import { deltaResultLines } from '../src/components/ink/InkEventBattle';

function replay(outcome: CombatReplay['outcome'], playerHp: number, foeHp: number): CombatReplay {
  return {
    title: '同遊交鋒', playerName: '甲', foeName: '乙', playerMaxHp: 100, foeMaxHp: 100, startPlayerHp: 100, startFoeHp: 100,
    rounds: [{ round: 1, hits: [{ side: 'player', moveName: '拳', damage: 10, playerHp, foeHp }] }], outcome,
  };
}

function watch(extra: Partial<LiveWatch> = {}, r = replay('won', 90, 0)): LiveWatch {
  return { id: 'b1', startedAt: 0, endsAt: 1, serverNow: 0, replay: r, look: { sectId: null, weaponId: null }, ...extra };
}

describe('統一戰鬥畫面', () => {
  it('test_live_當事人結算有勝負星級段位分_旁觀只講邊個勝', () => {
    const w = watch({ attacker: 'a', defender: 'd', winner: 'a', seasonDelta: { a: 12, d: -8 }, jadeAwards: { a: 5 } });
    const mine = liveWatchResult(w, 'a', null);
    expect(mine.won).toBe(true);
    expect(mine.stars).toBe(3);
    expect(mine.lines).toEqual([{ label: '段位分', value: '+12', tone: 'gain' }, { label: '免費玉石', value: '+5', tone: 'gain' }]);
    const loser = liveWatchResult(w, 'd', null);
    expect(loser.won).toBe(false);
    expect(loser.stars).toBe(0);
    expect(loser.lines[0]).toEqual({ label: '段位分', value: '-8', tone: 'loss' });
    const watcher = liveWatchResult(w, 'x', null);
    expect(watcher.won).toBeNull();
    expect(watcher.heading).toBe('甲 勝');
  });

  it('test_live_舊伺服器冇附勝負_由名冊同攻方戰報推算守方輸', () => {
    const snapshot = { me: { character: { name: '丙' } }, peers: [], liveBattles: [{ id: 'b1', attacker: 'a', defender: 'd', startedAt: 0, endsAt: 1, names: ['甲', '乙'] }] } as never;
    const w = watch();
    expect(liveWatchSide(w, 'd', snapshot)).toBe('defender');
    expect(liveWatchResult(w, 'd', snapshot).won).toBe(false);
    expect(liveWatchResult(w, 'a', snapshot).won).toBe(true);
  });

  it('test_event_結算行_數值變化分得失_新學武學去標記', () => {
    const lines = deltaResultLines(['銀兩 +40', '氣血 -12', '新武學·伏虎拳']);
    expect(lines[0]).toMatchObject({ tone: 'gain' });
    expect(lines[1]).toMatchObject({ tone: 'loss' });
    expect(lines[2]).toMatchObject({ label: '新學武學', value: '伏虎拳', tone: 'gain' });
    // 2026-12-20 統一結果卡：只留名同數，唔寫括號來源
    expect(deltaResultLines(['書頁＋3（殺敵所得）', '修為＋6,490'])).toMatchObject([{ label: '書頁', value: '+3' }, { label: '修為', value: '+6,490' }]);
  });
});

describe('事件交手變強建議', () => {
  it('test_event_tip_攻擊落後建議鍛造_氣血落後建議突破_相近係武學', async () => {
    const { eventStrengthTip } = await import('../core/life/battleCompare');
    expect(eventStrengthTip({ attack: 10, maxHp: 100 }, { attack: 40, maxHp: 100 }).kind).toBe('forge');
    expect(eventStrengthTip({ attack: 40, maxHp: 50 }, { attack: 40, maxHp: 200 }).kind).toBe('realm');
    expect(eventStrengthTip({ attack: 40, maxHp: 200 }, { attack: 40, maxHp: 200 }).kind).toBe('martial');
  });
});

describe('書頁數值歸入數值行', () => {
  it('test_result_書頁字句_唔會跌入劇情', async () => {
    const { partitionStoryAndDeltas } = await import('../core/life/playerText');
    const r = partitionStoryAndDeltas(['你在樁前拆了幾遍招，書頁＋2', '書頁＋3（殺敵所得）']);
    expect(r.story).not.toContain('書頁');
    expect(r.deltas).toEqual(expect.arrayContaining(['書頁＋2']));
    expect(r.deltas.some((d) => d.startsWith('書頁＋3'))).toBe(true);
  });
});
