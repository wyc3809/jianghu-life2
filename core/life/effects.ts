import type { GameEffect, LifeGameState, WuxiaAttribute, WorldAttr } from '@interfaces/lifeEngine';
import { wuxiaAttributeKeys, wuxiaAttributeLabels, worldAttrLabels } from '@interfaces/lifeEngine';
import { getRng } from '@core/random';
import { randomChineseName } from '@core/ids';
import { artForStanding } from '@data/content/packs';
import { changeAttribute } from './attributeGrowth';
import { grantGear, hpGainLines, qiGainLines, raiseBaseMaxHp, raiseBaseMaxQi, ensureGear } from './equipment';
import { addCondition } from './monthly';
import { addInjury, cureCrippled } from './injuries';
import { applyLearnMartialArt } from './flavor';
import { syncAchievements } from './achievements';
import { gearAcquisitionLine, isStatDeltaLine } from './playerText';
import { applyNatureDelta, ensureNature } from './nature';
import { applyPracticeOutcome, type WanderPracticeActionId } from './actions';

export interface EffectResult {
  logs: string[];
  died: boolean;
  deltas: string[];
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function applyEffects(state: LifeGameState, effects: GameEffect[]): EffectResult {
  const logs: string[] = [];
  const deltas: string[] = [];
  let died = false;
  const c = state.character;
  ensureGear(c);
  ensureNature(c);

  for (const eff of effects) {
    switch (eff.type) {
      case 'narrate':
        logs.push(eff.text);
        break;
      case 'attr':
        for (const [k, v] of Object.entries(eff.delta)) {
          const key = k as WuxiaAttribute;
          if (!wuxiaAttributeKeys.includes(key) || v === undefined) continue;
          const gained = changeAttribute(c, key, v);
          if (gained) deltas.push(`${wuxiaAttributeLabels[key]}${gained > 0 ? '＋' : '－'}${Math.abs(gained)}`);
        }
        break;
      case 'nature': {
        const lines = applyNatureDelta(c, eff.delta);
        if (lines.length) {
          deltas.push(...lines);
        }
        break;
      }
      case 'world': {
        if (state.world) {
          const bits: string[] = [];
          for (const [k, v] of Object.entries(eff.delta)) {
            if (v === undefined) continue;
            const key = k as WorldAttr;
            state.world[key] = clamp((state.world[key] ?? 50) + v, 5, 95);
            bits.push(`${worldAttrLabels[key]}${v > 0 ? '＋' : '－'}${Math.abs(v)}`);
          }
          // 天下大勢照改，但唔再顯示「天下風聲」（玩家要求 2026-10-09）
          void bits;
        }
        break;
      }
      case 'money':
        c.money += eff.amount;
        c.stats.wealthPeak = Math.max(c.stats.wealthPeak, c.money);
        if (eff.amount !== 0) {
          const line = eff.amount > 0 ? `銀兩＋${eff.amount}` : `銀兩${eff.amount}`;
          logs.push(line);
          deltas.push(line);
        }
        break;
      case 'health':
        // 普通事件扣血最多扣到 1，唔會致死；要死就要明寫 die（2026-10-25 審計，玩家揀「普通事件唔致死」）
        c.health = clamp(c.health + eff.amount, eff.amount < 0 ? Math.min(1, c.health) : 0, c.maxHealth);
        if (eff.amount !== 0) {
          const line = `氣血${eff.amount > 0 ? '＋' : ''}${eff.amount}`;
          logs.push(line);
          deltas.push(line);
        }
        break;
      case 'qi':
        c.qi = clamp(c.qi + eff.amount, 0, c.maxQi);
        if (eff.amount !== 0) {
          const line = `內息${eff.amount > 0 ? '＋' : ''}${eff.amount}`;
          logs.push(line);
          deltas.push(line);
        }
        break;
      case 'maxHealth':
        {
          const lines = hpGainLines(raiseBaseMaxHp(c, eff.amount));
          logs.push(...lines);
          deltas.push(...lines);
        }
        break;
      case 'maxQi':
        {
          const lines = qiGainLines(raiseBaseMaxQi(c, eff.amount));
          logs.push(...lines);
          deltas.push(...lines);
        }
        break;
      case 'reputation':
        c.reputation += eff.amount;
        if (eff.amount !== 0) {
          const line = `名望${eff.amount > 0 ? '＋' : ''}${eff.amount}`;
          logs.push(line);
          deltas.push(line);
        }
        break;
      case 'martial':
        c.martial += eff.amount;
        if (eff.amount !== 0) {
          const line = `武學${eff.amount > 0 ? '＋' : ''}${eff.amount}`;
          logs.push(line);
          deltas.push(line);
        }
        break;
      case 'flag':
        c.flags[eff.key] = eff.value;
        break;
      case 'worldFlag':
        state.worldFlags[eff.key] = eff.value;
        break;
      case 'learnSkill': {
        const learned = applyLearnMartialArt(state, eff.skillId, eff.name);
        logs.push(learned.story);
        if (learned.delta) deltas.push(learned.delta);
        for (const line of learned.achievements) {
          logs.push(line);
          const m = /「([^」]+)」/.exec(line);
          if (m) deltas.push(`成就·${m[1]}`);
        }
        break;
      }
      case 'grantGear': {
        const name = grantGear(state, eff.gearId, { newOnly: true });
        if (name) {
          const line = gearAcquisitionLine(name);
          logs.push(line);
          deltas.push(line);
        }
        break;
      }
      case 'condition':
        addCondition(state, eff.id);
        logs.push('罹患傷勢。');
        deltas.push('傷勢');
        break;
      case 'injury':
        logs.push(addInjury(state, eff.tier, '江湖風波', eff.part));
        deltas.push('傷勢');
        break;
      case 'cure_crippled': {
        const line = cureCrippled(state, eff.part);
        if (line) {
          logs.push(line);
          deltas.push('殘疾轉機');
        }
        break;
      }
      case 'joinSect': {
        let sectId = eff.sectId;
        if (!sectId && eff.sectName) {
          const found = Object.values(state.sects).find((s) => s.name === eff.sectName);
          sectId = found?.id;
        }
        if (!sectId) {
          const rng = getRng();
          const pool = Object.keys(state.sects);
          sectId = pool.length ? rng.pick(pool) : undefined;
        }
        if (sectId && state.sects[sectId]) {
          c.sectId = sectId;
          c.sectStanding = 0;
          c.flags.joined_sect = true;
          logs.push(`拜入${state.sects[sectId].name}，成為記名弟子。`);
          deltas.push(`門派＝${state.sects[sectId].name}`);
          const artId = artForStanding(sectId, 0);
          if (artId && !c.skills.includes(artId)) {
            const learned = applyLearnMartialArt(state, artId);
            logs.push(learned.story);
            if (learned.delta) deltas.push(learned.delta);
            for (const line of learned.achievements) {
              logs.push(line);
              const m = /「([^」]+)」/.exec(line);
              if (m) deltas.push(`成就·${m[1]}`);
            }
          }
        }
        break;
      }
      case 'leaveSect':
        if (c.sectId) {
          const name = state.sects[c.sectId]?.name ?? '門派';
          c.sectId = null;
          c.sectStanding = 0;
          logs.push(`你脫離了${name}。`);
        }
        break;
      case 'relationship': {
        const npc = state.npcs[eff.npcId];
        if (npc) {
          npc.affinity = clamp(npc.affinity + eff.delta, -100, 100);
          const year = state.year;
          const month = state.month ?? 1;
          const tilt = eff.delta >= 0 ? '對你多看了一眼' : '對你冷了半分';
          npc.memories.push(`${year}年${month}月：${tilt}`);
        }
        break;
      }
      case 'lover': {
        if (eff.npcId === 'lover_candidate') ensureLoverCandidate(state);
        const npc = state.npcs[eff.npcId];
        if (npc) {
          c.loverId = eff.npcId;
          npc.role = 'lover';
          npc.affinity = Math.max(npc.affinity, 70);
          c.stats.lovers += 1;
          logs.push(`與${npc.name}結為眷屬。`);
        }
        break;
      }
      case 'memory': {
        if (eff.npcId === 'lover_candidate') ensureLoverCandidate(state);
        const npc = state.npcs[eff.npcId];
        if (npc) {
          npc.memories.push(eff.text);
          if (eff.affinity !== undefined) {
            npc.affinity = clamp(npc.affinity + eff.affinity, -100, 100);
          }
        }
        break;
      }
      case 'die': {
        // 2026-11-29 玩家決定：玩家唔會死。舊資料嘅死亡效果改為九死一生，剩 1 點氣血
        c.health = 1;
        logs.push('你命懸一線，九死一生，總算撐了過來。');
        break;
      }
      case 'practice': {
        const outcomeLogs = applyPracticeOutcome(state, eff.action as WanderPracticeActionId);
        logs.push(...outcomeLogs);
        for (const line of outcomeLogs) {
          if (isStatDeltaLine(line)) deltas.push(line);
        }
        break;
      }
      default:
        break;
    }
  }

  if (c.money < 0) c.money = 0;
  if (c.health <= 0) {
    // 玩家唔會死（2026-11-29）：氣血最多扣到剩 1
    c.health = 1;
    if (!logs.some((l) => /九死一生|命懸一線|倒下/.test(l))) logs.push('你傷重倒下，好不容易才緩過氣來。');
  }
  for (const line of syncAchievements(state)) {
    logs.push(line);
    const m = /「([^」]+)」/.exec(line);
    if (m) deltas.push(`成就·${m[1]}`);
  }
  return { logs, died, deltas };
}

function ensureLoverCandidate(state: LifeGameState): void {
  if (state.npcs.lover_candidate) return;
  const rng = getRng();
  state.npcs.lover_candidate = {
    id: 'lover_candidate',
    name: randomChineseName(),
    gender: rng.chance(0.5) ? 'male' : 'female',
    role: 'friend',
    affinity: 30,
    memories: [],
    alive: true,
  };
}
