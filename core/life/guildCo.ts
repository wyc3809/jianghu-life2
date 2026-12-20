/**
 * 幫會每日共修獎勵入帳（2026-12-20）：伺服器話今日點數同自己有冇共修，
 * 前端按 flags.guild_co_<day> 記低已領段數，每段只領一次。
 */
import type { LifeGameState } from '@interfaces/lifeEngine';
import { GUILD_CO } from '@data/redesign/guildTestParams';
import { grantActiveCultivation } from './cultivation';

export interface GuildCoView { day: number; points: number; goals: number[]; mine: boolean }

export function claimGuildCo(state: LifeGameState, co: GuildCoView | undefined): string[] {
  const c = state.character;
  if (!co?.mine || state.phase !== 'playing' || !c.alive) return [];
  const flag = `guild_co_${co.day}`, done = Number(c.flags[flag] ?? 0);
  const reached = co.goals.filter(g => co.points >= g).length;
  const lines: string[] = [];
  for (let i = done; i < reached; i++) {
    const r = GUILD_CO.rewards[i];
    if (!r) break;
    c.money += r.silver;
    const xp = grantActiveCultivation(state, r.xpSec);
    lines.push(`幫會共修達第 ${i + 1} 段：銀兩＋${r.silver}、修為＋${xp.toLocaleString('zh-Hant')}。`);
  }
  if (reached > done) c.flags[flag] = reached;
  return lines;
}
