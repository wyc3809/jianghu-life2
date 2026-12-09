import type { GameEvent, LifeGameState } from '@interfaces/lifeEngine';
import { getRng } from '@core/random';
import { syncRngFromState, snapshotRng } from './gameState';
import { applyNatureDelta } from './nature';
import { applyLearnMartialArt } from './flavor';
import { raiseBaseMaxQi } from './equipment';

/** 拜師後寫入師門絆 */
export function ensureMasterBond(state: LifeGameState, masterName: string): void {
  const c = state.character;
  if (c.flags.master_name) return;
  c.flags.master_name = masterName;
  c.flags.master_bond = 20;
  c.flags.master_months = 0;
}

export function getMasterName(state: LifeGameState): string | null {
  const n = state.character.flags.master_name;
  return typeof n === 'string' && n ? n : null;
}

export function tickBonds(state: LifeGameState): string[] {
  if (!state.character.alive) return [];
  const c = state.character;
  const lines: string[] = [];
  if (c.flags.master_name) {
    c.flags.master_months = (Number(c.flags.master_months ?? 0) || 0) + 1;
    const bond = Number(c.flags.master_bond ?? 0) || 0;
    // 偶爾自然親近
    if ((Number(c.flags.master_months) || 0) % 5 === 0 && bond < 80) {
      c.flags.master_bond = bond + 2;
    }
  }
  if (c.loverId && state.npcs[c.loverId]) {
    c.flags.lover_months = (Number(c.flags.lover_months ?? 0) || 0) + 1;
  }
  return lines;
}

/** 是否該掛師徒／俠侶抉擇事件 */
export function pickBondEvent(state: LifeGameState): GameEvent | null {
  syncRngFromState(state);
  const rng = getRng();
  const c = state.character;

  // 師徒：有師且未決裂／未雙修完成
  const master = getMasterName(state);
  const masterBond = Number(c.flags.master_bond ?? 0) || 0;
  const masterMonths = Number(c.flags.master_months ?? 0) || 0;
  if (
    master &&
    !c.flags.master_severed &&
    !c.flags.master_dual_done &&
    masterMonths >= 6 &&
    rng.chance(0.12 + Math.min(0.15, masterBond / 400))
  ) {
    snapshotRng(state);
    return buildMasterChoiceEvent(master, masterBond);
  }

  // 俠侶
  if (
    c.loverId &&
    state.npcs[c.loverId] &&
    !c.flags.lover_severed &&
    !c.flags.lover_dual_done &&
    (Number(c.flags.lover_months ?? 0) || 0) >= 4 &&
    rng.chance(0.1)
  ) {
    const lover = state.npcs[c.loverId]!;
    snapshotRng(state);
    return buildLoverChoiceEvent(c.loverId, lover.name, lover.affinity ?? 50);
  }

  snapshotRng(state);
  return null;
}

function buildMasterChoiceEvent(master: string, bond: number): GameEvent {
  return {
    id: 'play_master_fork',
    title: '師門心結',
    body: `${master}叫你到後山。兩張蒲團已鋪好，他用茶碗壓住一本沒寫題簽的冊子。「坐下。你今早收功，有一處不對。」`,
    tags: ['story', 'master', 'bond'],
    weight: 0,
    choices: [
      {
        id: 'dual',
        text: '請師父同練心法',
        mechanicsText: '跪求雙修心法',
        outcomes: [
          {
            id: 'dual_ok',
            weight: bond >= 40 ? 3 : 1,
            effects: [
              {
                type: 'narrate',
                text: `${master}把另一張蒲團拉近。「你的手放我掌上。等我收息，你再續。」你跟到末一趟才沒有斷氣。`,
              },
              { type: 'flag', key: 'master_dual_done', value: true },
              { type: 'flag', key: 'master_bond', value: Math.min(100, bond + 25) },
              { type: 'martial', amount: 3 },
              { type: 'maxQi', amount: 20 },
              { type: 'nature', delta: { xia: 1 } },
            ],
          },
          {
            id: 'dual_fail',
            weight: bond >= 40 ? 1 : 2,
            effects: [
              {
                type: 'narrate',
                text: `${master}把那本冊子合上。「你連今早那口氣都收急了。這本今日先不看。」他也把另一張蒲團收回去。`,
              },
              { type: 'flag', key: 'master_bond', value: Math.max(0, bond - 5) },
            ],
          },
        ],
      },
      {
        id: 'sever',
        text: '抗命離去',
        outcomes: [
          {
            id: 'sever_ok',
            weight: 1,
            effects: [
              {
                type: 'narrate',
                text: `你把門牌擱在茶碗旁。下山走到門房，值守拿舊簿出來，等你親手劃走名字。`,
              },
              { type: 'flag', key: 'master_severed', value: true },
              { type: 'reputation', amount: -4 },
              { type: 'nature', delta: { kuang: 1, xia: -1 } },
            ],
          },
        ],
      },
      {
        id: 'wait',
        text: '恭敬退下',
        outcomes: [
          {
            id: 'wait_ok',
            weight: 1,
            effects: [
              { type: 'narrate', text: '你把茶續了，等師父把今早那口氣的事說完。告退前，他叫你明日用同一式再來給他看。' },
              { type: 'flag', key: 'master_bond', value: Math.min(100, bond + 3) },
            ],
          },
        ],
      },
    ],
  };
}

function buildLoverChoiceEvent(loverId: string, loverName: string, affinity: number): GameEvent {
  return {
    id: 'play_lover_fork',
    title: '枕邊風雨',
    body: `${loverName}把你搭在椅背的外衣取下來。「衣裳都補好了。你下次走這條路，肯不肯在出門前跟我說？」`,
    tags: ['story', 'romance', 'bond'],
    weight: 0,
    choices: [
      {
        id: 'bond',
        text: '許諾相守',
        outcomes: [
          {
            id: 'bond_ok',
            weight: affinity >= 50 ? 3 : 1,
            effects: [
              {
                type: 'narrate',
                text: `${loverName}把外衣還你。你們約定下回出門先留一封信，遇上要緊的事，就一起去。`,
              },
              { type: 'flag', key: 'lover_dual_done', value: true },
              { type: 'relationship', npcId: loverId, delta: 15 },
              { type: 'nature', delta: { xia: 1 } },
              { type: 'reputation', amount: 2 },
            ],
          },
          {
            id: 'bond_soft',
            weight: 1,
            effects: [
              {
                type: 'narrate',
                text: `${loverName}將衣裳摺好。「先答應我一件就夠。到了那裡，把信捎回來。」`,
              },
              { type: 'relationship', npcId: loverId, delta: 5 },
            ],
          },
        ],
      },
      {
        id: 'sever',
        text: '以江湖為重',
        outcomes: [
          {
            id: 'sever_ok',
            weight: 1,
            effects: [
              {
                type: 'narrate',
                text: `${loverName}解下隨身的定情物，放在摺好的外衣上。「東西帶着。往後出門，不用回來交代了。」`,
              },
              { type: 'flag', key: 'lover_severed', value: true },
              { type: 'flag', key: 'loverId_clear', value: true },
              { type: 'nature', delta: { e: 1, xia: -1 } },
              { type: 'reputation', amount: -2 },
            ],
          },
        ],
      },
      {
        id: 'dodge',
        text: '顧左右而言他',
        outcomes: [
          {
            id: 'dodge_ok',
            weight: 1,
            effects: [
              {
                type: 'narrate',
                text: '你問今晚要不要添炭。${loverName}說夠了，把外衣留在椅背，先回了裡屋。',
              },
              { type: 'relationship', npcId: loverId, delta: -3 },
            ],
          },
        ],
      },
    ],
  };
}

/** 清理非法 effect；雙修成功額外獎勵在 resolve 後補 */
export function applyBondSideEffects(state: LifeGameState, logs: string[]): string[] {
  const c = state.character;
  const out = [...logs];
  if (c.flags.loverId_clear) {
    delete c.flags.loverId_clear;
    if (c.loverId && state.npcs[c.loverId]) {
      state.npcs[c.loverId]!.role = 'friend';
      state.npcs[c.loverId]!.affinity = Math.min(state.npcs[c.loverId]!.affinity ?? 0, 20);
    }
    c.loverId = null;
  }
  if (c.flags.master_dual_done && !c.flags.master_dual_rewarded) {
    c.flags.master_dual_rewarded = true;
    raiseBaseMaxQi(c, 15);
    if (!c.skills.includes('art_tiger_breath')) {
      const learned = applyLearnMartialArt(state, 'art_tiger_breath', '虎嘯內勁');
      out.push(learned.story);
      if (learned.delta) out.push(learned.delta);
      out.push(...learned.achievements);
    }
    applyNatureDelta(c, { xia: 1 });
  }
  return out;
}
