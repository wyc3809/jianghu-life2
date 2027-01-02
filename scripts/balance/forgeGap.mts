// 各級鍛造台全身六件嘅實際差距。用法：npx vite-node scripts/balance/forgeGap.mts [主數值倍率 x6] [氣血倍率 x6]
import { createNewLife } from '../../core/life/gameState';
import { forgeItem } from '../../core/life/forge';
import { recomputeCapBonuses } from '../../core/life/equipment';
import { sparHeroBreakdown } from '../../core/life/sparDuel';
import { FORGE_RARITIES, FORGE_STAT_RANGES } from '../../data/redesign/forgeParams';
const mult = (k: number) => (process.argv[k] ?? '1,1,1,1,1,1').split(',').map(Number);
const [a, h] = [mult(2), mult(3)];
const R = FORGE_STAT_RANGES as unknown as Record<string, [number, number][]>;
for (const [key, m] of [['attack', a], ['maxHpBonus', h]] as const) R[key] = R[key]!.map(([x, y], i) => [x * m[i]!, y * m[i]!]);
const SLOTS = ['weapon', 'armor', 'cloak', 'accessory', 'head', 'feet'] as const, N = 60;
for (const [name, tier, martial, hp] of [['第1日', 3, 153, 429], ['第7日', 9, 580, 1107], ['第30日', 12, 798, 2400], ['第60日', 14, 919, 2650]] as const) {
  let base = 0;
  for (const r of ['none', ...FORGE_RARITIES] as const) {
    let dps = 0, ehp = 0, atk = 0, gAtk = 0, guard = 0, mhp = 0;
    for (let i = 0; i < N; i++) {
      const s = createNewLife({ seed: 500 + i * 31 }), c = s.character;
      c.cultivation = { ...(c.cultivation as object), tier, stage: 0 } as never; c.martial = martial; c.flags.baseMaxHp = hp; c.maxHealth = hp; c.money = 1e9;
      for (const k of Object.keys(c.equipment)) (c.equipment as Record<string, string | null>)[k] = null;
      if (r !== 'none') { c.forgeTables = { [r]: 9 }; for (const slot of SLOTS) { const o = forgeItem(s, { tableRarity: r, slot, weaponKind: 'sword', heat: 'gentle' } as never); if (!o.ok) throw Error(o.reason); c.equipment[slot] = o.item!.id; } }
      recomputeCapBonuses(c);
      const b = sparHeroBreakdown(s), t = b.stats;
      dps += t.atk * (1 + t.critRate * (t.critMul - 1)) * (1 + (t.comboChance ?? 0) * .5); ehp += t.maxHp / (1 - t.guard) / (1 - (t.evasion ?? 0)); atk += b.atk.fromWeapon; gAtk += b.atk.fromMartial; guard += t.guard; mhp += t.maxHp;
    }
    const p = Math.sqrt(dps * ehp); if (r === 'none') base = p;
    console.log(name, r.padEnd(7), `傷害${(dps / N).toFixed(0)} 耐打${(ehp / N).toFixed(0)} 兵器佔${(atk / N).toFixed(0)}/武學${(gAtk / N).toFixed(0)} 護體${(guard / N).toFixed(2)} 氣血${(mhp / N).toFixed(0)} 總實力×${(p / base).toFixed(2)}`);
  }
}
