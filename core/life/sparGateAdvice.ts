/** 關卡首領輸咗之後：對照同關一般玩家嘅過關水平，寫明仲欠邊樣。純計算。 */
import type { LifeGameState } from '@interfaces/lifeEngine';
import { GEAR_SLOTS, getGearDef } from '@data/equipment/catalog';
import { SPAR_GATE_ADVICE, SPAR_GATE_EVERY } from '@data/redesign/gateParams';
import { FORGE_RARITIES, FORGE_RARITY_NAME } from '@data/redesign/forgeParams';
import type { StrengthTip } from './battleCompare';
import { cultivationLevel, currentCultivationTier } from './cultivation';
import { equippedMartialArts } from './martialLoadout';
import { ownedVolumes } from './volumes';
import { isSparGate } from './sparGate';

export interface GateNeed { kind: StrengthTip['kind']; label: string; need: string; ok: boolean; gap: number }

/** 三項對照：境界、武學冊數、裝備品階；非關卡回傳空 */
export function gateNeeds(state: LifeGameState, stage: number): GateNeed[] {
  const want = isSparGate(stage) ? SPAR_GATE_ADVICE[stage / SPAR_GATE_EVERY - 1] : undefined;
  if (!want) return [];
  const c = state.character, cur = currentCultivationTier(state), now = cur.level + (cur.stage ?? 0) / 4;
  const volumes = equippedMartialArts(c).reduce((n, id) => n + ownedVolumes(c, id).length, 0);
  const gear = GEAR_SLOTS.reduce((n, slot) => {
    const d = getGearDef(c.equipment[slot] ?? '');
    return n + (d ? FORGE_RARITIES.indexOf(d.rarity) + 1 : 0);
  }, 0) / GEAR_SLOTS.length;
  const needGear = want.gear + 1, needRealm = want.tier + want.stage / 4;
  return [
    { kind: 'realm', label: '境界', need: cultivationLevel(want.tier, want.stage).name, ok: now >= needRealm, gap: 1 - (now + 1) / (needRealm + 1) },
    { kind: 'martial', label: '武學', need: `主修合共${want.volumes}冊`, ok: volumes >= want.volumes, gap: 1 - volumes / want.volumes },
    { kind: 'forge', label: '裝備', need: `六件${FORGE_RARITY_NAME[FORGE_RARITIES[want.gear]!]}`, ok: gear >= needGear - 0.17, gap: 1 - gear / needGear },
  ];
}

/** 最欠嗰樣；全部足夠＝勝負一線 */
export function gateTip(needs: readonly GateNeed[]): StrengthTip {
  const worst = needs.filter((n) => !n.ok).sort((a, b) => b.gap - a.gap)[0];
  return worst ? { kind: worst.kind, gap: worst.gap } : { kind: 'retry', gap: 0 };
}
