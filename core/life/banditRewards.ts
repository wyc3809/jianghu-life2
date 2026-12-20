/**
 * 頻道山賊獎勵入帳（2026-12-16）：伺服器記 banditRewards（seq 遞增），
 * 前端按 flags.bandit_reward_seq 高水位每條領一次；銀兩入錢袋，修為按掛機速率換算。
 */
import type { LifeGameState } from '@interfaces/lifeEngine';
import type { OnlineBanditReward } from '@interfaces/online';
import { addCultivationXp, grantActiveCultivation } from './cultivation';

export function claimBanditRewards(state: LifeGameState, rewards: readonly OnlineBanditReward[] | undefined): string[] {
  const c = state.character;
  if (state.phase !== 'playing' || !c.alive) return [];
  const seen = Number(c.flags.bandit_reward_seq ?? 0);
  const lines: string[] = [];
  for (const r of [...(rewards ?? [])].sort((a, b) => a.seq - b.seq)) {
    if (!(r.seq > Number(c.flags.bandit_reward_seq ?? seen))) continue;
    c.flags.bandit_reward_seq = r.seq;
    const silver = Math.max(0, Math.floor(r.silver));
    c.money += silver;
    if (r.wildXp!==undefined) {
      const gain=addCultivationXp(state,r.wildXp);
      lines.push(r.name+' · 銀兩＋'+silver+'、修為＋'+(gain.toXp+gain.toReserve));
      continue;
    }
    const xp = grantActiveCultivation(state, Math.max(0, r.xpSec));
    lines.push(`合力擊退${r.name}（傷害第 ${r.rank} 名）：銀兩＋${silver}、修為＋${xp.toLocaleString('zh-Hant')}。`);
  }
  return lines;
}
