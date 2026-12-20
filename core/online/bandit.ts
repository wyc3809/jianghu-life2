/**
 * 同遊頻道山賊（2026-12-16）：每個野外頻道每兩小時刷一隻，共用一條血。
 * 純函數；隨機數由呼叫者（伺服器 entropy）傳入。數值喺 data/redesign/banditParams.ts。
 */
import type { OnlineBandit, OnlineBanditView, OnlineWorld } from '@interfaces/online';
import {
  BANDITS, BANDIT_MIN_SILVER, BANDIT_MIN_XP_SEC, BANDIT_REWARD_KEEP, BANDIT_SLOT_MS, BANDIT_SPREAD,
  BANDIT_STRIKE_BASE, BANDIT_STRIKE_COOLDOWN_MS, BANDIT_TIER_CAP, BANDIT_TIER_STEP, BANDIT_TOP, BANDIT_TOP_MUL, banditFor,
} from '@data/redesign/banditParams';
import { liveRoom } from '@data/redesign/liveRoomParams';
import { pushNews } from './news';

export const banditSlot = (now: number) => Math.floor(now / BANDIT_SLOT_MS);

/** 換時段就刷新；上一隻未打倒就算逃走，唔派獎 */
export function ensureBandits(world: OnlineWorld, now: number): void {
  world.bandits ??= {};
  const slot = banditSlot(now);
  for (const def of BANDITS) {
    const cur = world.bandits[def.room];
    if (cur?.slot === slot) continue;
    world.bandits[def.room] = { room: def.room, slot, hp: def.hp, maxHp: def.hp, damage: {}, names: {}, lastHit: {}, defeatedAt: null };
  }
}

/** 一擊傷害：境界高過頻道門檻越多越痛，再加浮動。rand ∈ [0,1) */
export function banditStrikeDamage(tier: number, room: string, rand: number): number {
  const over = Math.max(0, Math.min(BANDIT_TIER_CAP, tier - liveRoom(room).minTier));
  const spread = 1 - BANDIT_SPREAD / 2 + BANDIT_SPREAD * rand;
  return Math.max(1, Math.round(BANDIT_STRIKE_BASE * (1 + BANDIT_TIER_STEP * over) * spread));
}

export interface BanditStrikeResult { damage: number; defeated: boolean; hp: number; nextAt: number }

/** 出手：要身處該野外頻道、冷卻已過、山賊未倒 */
export function strikeBandit(world: OnlineWorld, now: number, user: string, rand: number): BanditStrikeResult {
  ensureBandits(world, now);
  const me = world.players[user];
  const room = me?.live?.joined ? liveRoom(me.live.room) : null;
  const def = banditFor(room?.id);
  if (!me || !room || !room.wild || !def) throw new BanditError('要身處野外頻道，才可以圍剿山賊。');
  const b = world.bandits![def.room];
  if (b.defeatedAt !== null) throw new BanditError(`${def.name}已被擊退，下一個時辰再來。`);
  const last = b.lastHit[user];
  if (last !== undefined && now - last < BANDIT_STRIKE_COOLDOWN_MS) throw new BanditError('調息未完，稍後再出手。');
  const damage = Math.min(b.hp, banditStrikeDamage(me.character.cultivation?.tier ?? 0, def.room, rand));
  b.hp -= damage;
  b.damage[user] = (b.damage[user] ?? 0) + damage;
  b.names[user] = me.character.name;
  b.lastHit[user] = now;
  if (b.hp <= 0) { b.hp = 0; b.defeatedAt = now; payBandit(world, b); }
  return { damage, defeated: b.defeatedAt !== null, hp: b.hp, nextAt: now + BANDIT_STRIKE_COOLDOWN_MS };
}

/** 打倒：按傷害比例分銀兩同修為；前十名 ×BANDIT_TOP_MUL；記入各人 banditRewards 等前端領 */
function payBandit(world: OnlineWorld, b: OnlineBandit): void {
  const def = banditFor(b.room)!;
  const ranked = Object.entries(b.damage).sort((x, y) => y[1] - x[1]);
  world.banditSeq = (world.banditSeq ?? 0) + 1;
  const seq = world.banditSeq;
  const top = ranked[0] ? b.names[ranked[0][0]] ?? '江湖俠客' : '江湖俠客';
  pushNews(world, b.defeatedAt ?? 0, 'bandit', ranked.length > 1 ? `${top}等 ${ranked.length} 人合力擊退${def.name}。` : `${top}獨力擊退${def.name}。`, ranked.map(r => r[0]));
  ranked.forEach(([id, dmg], i) => {
    const p = world.players[id];
    if (!p) return;
    const share = dmg / b.maxHp, mul = i < BANDIT_TOP ? BANDIT_TOP_MUL : 1;
    const reward = {
      seq, room: b.room, name: def.name, rank: i + 1, damage: dmg,
      silver: Math.round((BANDIT_MIN_SILVER + def.silver * share) * mul),
      xpSec: Math.round((BANDIT_MIN_XP_SEC + def.xpSec * share) * mul),
    };
    p.banditRewards = [...(p.banditRewards ?? []), reward].slice(-BANDIT_REWARD_KEEP);
  });
}

/** 前端顯示：自己所在野外頻道嘅山賊 */
export function banditView(world: OnlineWorld, user: string, now: number): OnlineBanditView | null {
  const me = world.players[user];
  const def = me?.live?.joined ? banditFor(liveRoom(me.live.room).id) : null;
  const b = def && world.bandits?.[def.room];
  if (!def || !b || b.slot !== banditSlot(now)) return null;
  const top = Object.entries(b.damage).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([id, damage]) => ({ name: b.names[id] ?? '江湖俠客', damage }));
  return {
    room: def.room, name: def.name, hp: b.hp, maxHp: b.maxHp, defeated: b.defeatedAt !== null,
    nextSpawnAt: (b.slot + 1) * BANDIT_SLOT_MS, myDamage: b.damage[user] ?? 0,
    nextStrikeAt: b.lastHit[user] === undefined ? 0 : b.lastHit[user] + BANDIT_STRIKE_COOLDOWN_MS, fighters: Object.keys(b.damage).length, top,
  };
}

export class BanditError extends Error {}
