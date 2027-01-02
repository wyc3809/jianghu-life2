// 新玩家頭幾個月最常見嘅事件（揀邊 20 件畫專圖）。用法：npx vite-node scripts/balance/firstEvents.mts [人數] [月數]
import { createNewLife } from '../../core/life/gameState';
import { startMonth, resolvePendingEvent, applyChoice, lookupEvent } from '../../core/life/eventEngine';
import { meetsRequirements } from '../../core/life/requirements';
import { createRng, initRng } from '../../core/random';
const lives = Number(process.argv[2] ?? 300), months = Number(process.argv[3] ?? 10);
const seen = new Map<string, number>(), place = new Map<string, number>();
for (let i = 0; i < lives; i++) {
  const seed = 1000 + i * 7919, pick = createRng(seed ^ 0x5f5f);
  initRng(seed);
  let s = createNewLife({ seed });
  const mine = new Set<string>();
  for (let m = 1; m <= months && s.character.alive; m++) {
    if (!s.pending) s = startMonth(s) ?? s;
    const ev = resolvePendingEvent(s);
    if (ev) {
      mine.add(ev.id);
      place.set(ev.id, (place.get(ev.id) ?? 0) + m);
      const ok = ev.choices.filter(c => meetsRequirements(s, c.requirements));
      if (ok.length) s = applyChoice(s, ev, ok[pick.nextInt(0, ok.length - 1)]!.id).state ?? s;
    }
    s.pending = null; s.pendingCombat = null; s.character.actionPoints = 100; s.character.health = s.character.maxHealth;
  }
  for (const id of mine) seen.set(id, (seen.get(id) ?? 0) + 1);
}
const rows = [...seen].sort((a, b) => b[1] - a[1]);
console.log(`${lives} 個新角色，頭 ${months} 個月，共 ${rows.length} 件唔同事件`);
rows.slice(0, 32).forEach(([id, n], k) => { const e = lookupEvent(id); console.log(`${k + 1}\t${Math.round(n / lives * 100)}%\t${id}\t${e?.title}\t${(e?.body ?? '').replace(/\s+/g, ' ').slice(0, 130)}`); });
