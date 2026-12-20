/**
 * 多人戰鬥結算比較（2026-11-29 第 104 項第一期：手遊式戰鬥包裝）。
 * 純計算：星級、雙方戰力、變強建議。只讀戰報同角色快照，唔改存檔、唔派獎。
 * 門檻見 data/redesign/battleBookendParams.ts。
 */
import type { CombatReplay, LifeCharacter, LifeGameState } from '@interfaces/lifeEngine';
import { BATTLE_STAR_HP, BATTLE_TIP_GAP } from '@data/redesign/battleBookendParams';
import { createNewLife } from './gameState';
import { combatRating } from './combatRating';
import { sparHeroStats } from './sparDuel';
import { autoBattleRotation, ownedVolumes } from './volumes';

/** 角色快照包成臨時人生，用嚟計戰力同演武數值（唔影響任何存檔） */
function lifeOf(c: LifeCharacter): LifeGameState {
  const state = createNewLife({ seed: 1, name: c.name, skipCoach: true });
  state.character = structuredClone(c);
  return state;
}

/** 角色戰力；快照唔完整計唔到就回傳 null（介面隱藏） */
export function characterRating(c: LifeCharacter | null | undefined): number | null {
  if (!c) return null;
  try { return combatRating(lifeOf(c)); } catch { return null; }
}

/** 戰報最後我方剩血比例（0–1） */
export function replayHpLeft(replay: CombatReplay): number {
  const last = replay.rounds.flatMap((r) => r.hits).at(-1);
  const hp = last ? last.playerHp : replay.startPlayerHp;
  return Math.max(0, Math.min(1, hp / Math.max(1, replay.playerMaxHp)));
}

/** 星級：贏且剩血 ≥ 三星門檻 → 3；≥ 二星門檻 → 2；贏 → 1；未贏 → 0 */
export function battleStars(outcome: CombatReplay['outcome'], hpLeft: number): 0 | 1 | 2 | 3 {
  if (outcome !== 'won') return 0;
  if (hpLeft >= BATTLE_STAR_HP.three) return 3;
  if (hpLeft >= BATTLE_STAR_HP.two) return 2;
  return 1;
}

export type StrengthTipKind = 'forge' | 'realm' | 'martial' | 'retry';

export interface StrengthTip {
  kind: StrengthTipKind;
  /** 比對方弱幾多（0–1；retry 為 0） */
  gap: number;
}

function volumeCount(c: LifeCharacter): number {
  return autoBattleRotation(c).reduce((n, id) => n + ownedVolumes(c, id).length, 0);
}

/**
 * 變強建議：攻擊、氣血、武學卷數三項，揀比對方落後最多嗰項（落後要超過 BATTLE_TIP_GAP 先算）。
 * 攻擊 → 鍛造兵器；氣血 → 突破境界；武學 → 參悟武學；都唔落後 → 再戰（運氣差）。
 */
export function strengthTip(mine: LifeCharacter, theirs: LifeCharacter): StrengthTip {
  try {
    const a = sparHeroStats(lifeOf(mine)), b = sparHeroStats(lifeOf(theirs));
    const gaps: [StrengthTipKind, number][] = [
      ['forge', 1 - a.atk / Math.max(1, b.atk)],
      ['realm', 1 - a.maxHp / Math.max(1, b.maxHp)],
      ['martial', 1 - volumeCount(mine) / Math.max(1, volumeCount(theirs))],
    ];
    const [kind, gap] = gaps.sort((x, y) => y[1] - x[1])[0]!;
    return gap > BATTLE_TIP_GAP ? { kind, gap } : { kind: 'retry', gap: 0 };
  } catch {
    return { kind: 'retry', gap: 0 };
  }
}

/**
 * 事件交手（主線劇情戰、首領事件、過月打鬥）嘅變強建議（2026-12-20）：
 * 敵人冇完整角色，用交手時雙方嘅攻擊同氣血比；攻擊落後 → 鍛造兵器，氣血落後 → 突破境界，
 * 兩樣都唔落後 → 武學未精（敵人招式克制）。落後要超過 BATTLE_TIP_GAP 先算。
 */
export function eventStrengthTip(
  player: { attack: number; maxHp: number },
  foe: { attack: number; maxHp: number },
): StrengthTip {
  const gaps: [StrengthTipKind, number][] = [
    ['forge', 1 - player.attack / Math.max(1, foe.attack)],
    ['realm', 1 - player.maxHp / Math.max(1, foe.maxHp)],
  ];
  const [kind, gap] = gaps.sort((x, y) => y[1] - x[1])[0]!;
  return gap > BATTLE_TIP_GAP ? { kind, gap } : { kind: 'martial', gap: 0 };
}
