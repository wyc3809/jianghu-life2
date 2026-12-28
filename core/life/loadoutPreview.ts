import { recomputeCapBonuses } from '@core/life/equipment';
import { syncCollectionVolumes, collectionVolumes } from '@core/life/volumes';
import { getSkillDef } from '@data/skills/catalog';
import { Immer } from 'immer';
import type { LifeGameState } from '@interfaces/lifeEngine';
import type { AncestryMeta } from '@interfaces/ancestry';
import { combatRating } from './combatRating';
import { equipGear } from './equipment';
import { characterForPreset, setPresetMartialSlot, setDuelGear, type PresetKind } from './loadoutPresets';

const { produce } = new Immer({ autoFreeze: false });

/** 預覽同確認共用同一條習得、同步卷數及重算上限路徑。 */
export function equippedMartialState(state: LifeGameState, meta: AncestryMeta, slot: number, skillId: string | null, preset: PresetKind) {
  let ok = false;
  const next = produce(state, draft => {
    const c = draft.character;
    if (skillId && !c.skills.includes(skillId)) {
      if (!meta.manuals?.[skillId] || !getSkillDef(skillId)) return;
      const vols = collectionVolumes(meta, skillId);
      if (vols.length) c.volumes = { ...c.volumes, [skillId]: vols };
      c.skills.push(skillId);
      c.skillRanks[skillId] ??= 0;
      c.skillProgress[skillId] ??= 0;
    }
    ok = setPresetMartialSlot(draft, slot, skillId, preset);
    if (ok) {
      syncCollectionVolumes(c, meta);
      if (skillId && meta.manuals?.[skillId]) {
        c.manualStars = { ...c.manualStars, [skillId]: meta.manuals[skillId].stars };
        recomputeCapBonuses(c);
      }
    }
  });
  return ok ? next : state;
}

export function presetRating(state: LifeGameState, preset: PresetKind) {
  return combatRating({ ...state, character: characterForPreset(state.character, preset) });
}

export function gearRating(state: LifeGameState, id: string, preset: PresetKind) {
  const next = produce(state, draft => {
    if (preset === 'duel') setDuelGear(draft.character, id);
    else equipGear(draft, id);
  });
  return presetRating(next, preset);
}
