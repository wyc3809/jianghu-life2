import { useMemo } from 'react';
import type { LifeGameState } from '@interfaces/lifeEngine';
import type { AncestryMeta } from '@interfaces/ancestry';
import { characterForPreset, type PresetKind } from '@core/life/loadoutPresets';
import { equippedMartialState, gearRating, presetRating } from '@core/life/loadoutPreview';
import { QINGGONG_ART_SLOT } from '@core/life/martialLoadout';
import { getGearDef, type GearSlot } from '@data/equipment/catalog';
import { martialCandidates } from '../../ui/martialView';

const number = (n: number) => n.toLocaleString('zh-Hant');
export function InkPowerPreview({ before, after }: { before: number; after?: number }) {
  const delta = (after ?? before) - before;
  return <div className="ink-power-preview" role="status" aria-atomic="true">
    總戰力 <b>{number(before)}</b>
    {after !== undefined && <> → <b>{number(after)}</b>
      <strong key={delta}>{delta === 0 ? '不變' : (delta > 0 ? '+' : '−') + number(Math.abs(delta))}</strong></>}
  </div>;
}

export function GearPowerPreview({ state, id }: {state: LifeGameState; id: string}) {
  const slot = getGearDef(id)?.slot;
  return <InkPowerPreview before={presetRating(state,'normal')}
    after={slot && state.character.equipment[slot] !== id ? gearRating(state,id,'normal') : undefined} />;
}

// 主頁演武每次結算唔需要重算整個行囊，只在配搭、藏卷或戰力來源改變時更新。
export function useUpgradeHints(state: LifeGameState, meta: AncestryMeta, preset: PresetKind) {
  const c = state.character;
  const rating = presetRating(state, preset);
  const key = JSON.stringify([preset, rating, c.gear, c.equipment, c.combatLoadout, c.skills, c.equippedArts,
    c.supportArts, c.volumes, c.skillRanks, c.manualStars, meta.manuals, c.maxHealth, c.maxQi, c.cultivation?.tier, c.cultivation?.stage]);
  return useMemo(() => {
    const view = characterForPreset(c, preset);
    const gear = new Map<GearSlot, Set<string>>();
    for (const id of c.gear) {
      const slot = getGearDef(id)?.slot;
      if (!slot || view.equipment[slot] === id || gearRating(state,id,preset) <= rating) continue;
      if (!gear.has(slot)) gear.set(slot, new Set());
      gear.get(slot)!.add(id);
    }
    const arts = new Map<number, Set<string>>();
    for (let slot=0; slot<=QINGGONG_ART_SLOT; slot++) {
      for (const art of martialCandidates(view,meta,slot)) {
        if (art.occupied >= 0) continue;
        const next = equippedMartialState(state,meta,slot,art.id,preset);
        if (presetRating(next,preset) <= rating) continue;
        if (!arts.has(slot)) arts.set(slot, new Set());
        arts.get(slot)!.add(art.id);
      }
    }
    return {gear, arts};
  }, [key]);
}
export type UpgradeHints = ReturnType<typeof useUpgradeHints>;
