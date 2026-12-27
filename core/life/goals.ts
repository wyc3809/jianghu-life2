/**
 * 主畫面「當前目標」（design/agreed-design-2026-10.md §2、§5）：
 *   新手先完成：挑戰 → 得到有用裝備 → 裝備後變強 → 看到下一個目標；
 *   之後跟修為進度：未滿＝儲修為，滿咗＝突破。
 * 純函數、唔用 RNG；新手試煉嘅敵人同獎勵喺 data/redesign/newbie.ts。
 */
import { canRebirth } from './rebirth';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { NEWBIE_TRIAL } from '@data/redesign/newbie';
import { TEST_BREAKTHROUGH_FAIL_XP_LOSS } from '@data/redesign/testParams';
import { getGearDef } from '@data/equipment/catalog';
import {
  breakthroughChance,
  canAttemptBreakthrough,
  currentCultivationTier, nextCultivationLevel, isMinorBreakthrough } from './cultivation';
import { startCombat } from './combat';
import { newbieEquipmentDone } from './equipment';
import { storyGoal } from './qiandeng';
import { yanmenGoal } from './yanmen';

export type GoalAction = 'trial' | 'equip' | 'breakthrough' | 'duel' | 'story' | 'rebirth';

export interface CurrentGoal {
  id: string;
  /** 「新手 1／3」之類 */
  kicker: string;
  title: string;
  detail: string;
  progress?: { cur: number; max: number };
  action?: GoalAction;
  actionLabel?: string;
}

/** 新手流程仲未行完？（新角色先有；舊存檔／接班後人唔使行） */
export function newbieActive(state: LifeGameState): boolean {
  const f = state.character.flags;
  return Boolean(f.newbie_active) && !f.newbie_done;
}

/** 而家應該做乜 */
export function currentGoal(state: LifeGameState): CurrentGoal {
  const c = state.character;
  const f = c.flags;
  const reward = getGearDef(NEWBIE_TRIAL.rewardGearId);
  if (newbieActive(state) && reward) {
    if (!f.newbie_trial_won) {
      return {
        id: 'newbie_trial',
        kicker: '主線 · 第二幕 牆頭上的熟客',
        title: `與${NEWBIE_TRIAL.foeName}過兩招`,
        detail: `獲勝後周百川會贈你「${reward.name}」，可提升目前裝備的攻擊。`,
        action: 'trial',
        actionLabel: '應戰',
      };
    }
    if (!newbieEquipmentDone(c)) {
      const curId = c.equipment[reward.slot];
      const cur = curId ? getGearDef(curId) : undefined;
      const from = cur?.attack ?? 0;
      const to = reward.attack ?? 0;
      return {
        id: 'newbie_equip',
        kicker: '主線 · 第三幕 舊刀贈少年',
        title: `換上周百川所贈的「${reward.name}」`,
        detail: `攻擊 ${from} → ${to}（${cur ? `${cur.name}換${reward.name}` : '空手換刀'}），可提升演武台的攻擊。`,
        action: 'equip',
        actionLabel: '換上',
      };
    }
  }
  const tier = currentCultivationTier(state);
  const next = nextCultivationLevel(state);
  const kicker = '當前目標';
  const story = !canAttemptBreakthrough(state) ? storyGoal(state) ?? yanmenGoal(state) : null;
  if (story) return story;
  if (canRebirth(state) && !canAttemptBreakthrough(state)) {
    return { id: 'rebirth', kicker, title: '演武主線已通關，可以轉世', detail: '帶着一身武學重走江湖。敵人更強，修為更快，還可分配天賦。', action: 'rebirth', actionLabel: '轉世' };
  }
  if (!next) {
    return { id: 'peak', kicker, title: '已至武道巔峰', detail: '繼續過月，闖蕩江湖、傳承家族。' };
  }
  if (canAttemptBreakthrough(state)) {
    return {
      id: 'breakthrough',
      kicker,
      title: `突破至「${next.name}」`,
      detail: isMinorBreakthrough(state)
        ? '修為已滿，運功即可升段，必定成功。'
        : `修為已滿。成功率約 ${Math.round(breakthroughChance(state) * 100)}%，失敗會扣 ${Math.round(TEST_BREAKTHROUGH_FAIL_XP_LOSS * 100)}% 修為。`,
      action: 'breakthrough',
      actionLabel: '突破',
    };
  }
  return {
    id: 'cultivate',
    kicker,
    title: `修為儲滿 → 突破至「${next.name}」`,
    detail: '掛機可累積修為；推進月份可參與門派活動、歷練及學習武學。',
    progress: { cur: Math.floor(c.cultivation.xp), max: tier.cap },
  };
}

/** 開新手試煉（弱敵、贏咗得裝備）；已贏過就唔再開 */
export function startNewbieTrial(state: LifeGameState): string[] {
  const c = state.character;
  if (!newbieActive(state) || c.flags.newbie_trial_won) return [];
  if (state.pendingCombat || state.phase !== 'playing' || !c.alive) return [];
  return startCombat(state, {
    source: 'event',
    title: NEWBIE_TRIAL.title,
    foeName: NEWBIE_TRIAL.foeName,
    foePower: 'weak',
    rewardOnWin: { gearId: NEWBIE_TRIAL.rewardGearId, money: NEWBIE_TRIAL.rewardMoney },
    rewardOnLose: {},
    eventId: NEWBIE_TRIAL.eventId,
  });
}

/**
 * 新手試煉已贏但精鋼刀唔喺行囊（舊版擊暈會整走獎勵）：補返，等「換裝」一步做得到。
 * 返回有冇補。
 */
export function ensureNewbieReward(state: LifeGameState): boolean {
  const c = state.character;
  if (!c.flags.newbie_trial_won) return false;
  const id = NEWBIE_TRIAL.rewardGearId;
  c.gear ??= [];
  if (c.gear.includes(id)) return false;
  c.gear.push(id);
  return true;
}

/** 換好裝之後第一次過月：新手完成（之後目標標「當前目標」） */
export function settleNewbie(state: LifeGameState): void {
  const c = state.character;
  if (newbieActive(state) && newbieEquipmentDone(c)) c.flags.newbie_done = true;
}
