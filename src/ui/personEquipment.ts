import type { LifeCharacter } from '@interfaces/lifeEngine';
import { gearShownLine, gearShownValue, hpScale } from '@core/life/hpView';
import { GEAR_SLOTS, GEAR_SLOT_META, blankEquipment, getGearDef, type GearDef, type GearRarity, type GearSlot } from '@data/equipment/catalog';
import { combatPowerScore, previewEquipDelta } from '@core/life/equipment';
import { forgeEquipmentLines } from '@core/life/forge';
export { equipmentArtUrl } from './equipmentArt';

export const EQUIPMENT_SLOTS: readonly GearSlot[] = GEAR_SLOTS;
export const EQUIPMENT_LABEL: Record<GearSlot, string> = Object.fromEntries(GEAR_SLOT_META.map((s) => [s.id, s.label])) as Record<GearSlot, string>;
export const EQUIPMENT_RARITIES: GearRarity[] = ['common', 'fine', 'rare', 'epic', 'mythic', 'divine'];
export type EquipmentSort = 'power' | 'rarity' | 'name';

/** 單件裝備戰意沿用現有公式；影子配搭不寫入人物、資源或存檔。 */
export function equipmentPiecePower(c: LifeCharacter, def: GearDef): number {
  return combatPowerScore({ ...c, gear: [...(c.gear ?? [])], equipment: { ...blankEquipment(), [def.slot]: def.id } });
}

export function equipmentResult(c: LifeCharacter, def: GearDef, savedLines?: readonly string[]) {
  const current = getGearDef(c.equipment?.[def.slot] ?? '');
  const power = equipmentPiecePower(c, def);
  return {
    // 攻擊、氣血顯示入戰鬥嘅實際效果（已乘倍率）
    lines: (savedLines?.length ? savedLines : forgeEquipmentLines(def)).map((l) => gearShownLine(l, hpScale(c))),
    power,
    delta: current ? power - equipmentPiecePower(c, current) : null,
    slotLabel: EQUIPMENT_LABEL[def.slot],
  };
}

export type EquipmentResult = ReturnType<typeof equipmentResult>;

/** 只列真持有且類型相符的裝備；篩選與排序不回寫人物或存檔。 */
export function equipmentCandidates(c: LifeCharacter, slot: GearSlot, rarity: GearRarity | 'all', sort: EquipmentSort): GearDef[] {
  const snapshot: LifeCharacter = { ...c, gear: [...(c.gear ?? [])], equipment: { ...blankEquipment(), ...(c.equipment ?? {}) } };
  return [...new Set(c.gear ?? [])].map(getGearDef)
    .filter((d): d is GearDef => Boolean(d && d.slot === slot && (rarity === 'all' || d.rarity === rarity)))
    .sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'zh-Hant') || a.id.localeCompare(b.id);
      if (sort === 'rarity') {
        const delta = EQUIPMENT_RARITIES.indexOf(b.rarity) - EQUIPMENT_RARITIES.indexOf(a.rarity);
        if (delta) return delta;
      }
      return (previewEquipDelta(snapshot, b.id)?.powerAfter ?? 0) - (previewEquipDelta(snapshot, a.id)?.powerAfter ?? 0) || a.id.localeCompare(b.id);
    });
}

/** 比較候選與目前底材；不隱藏負差值，完整詞綴另外保留。 */
export function equipmentStatRows(current?: GearDef | null, selected?: GearDef | null, scale = 1) {
  const stats = [['攻擊', 'attack'], ['防禦', 'defense'], ['氣血', 'maxHpBonus'], ['內力', 'maxQiBonus'], ['武學', 'martialBonus']] as const;
  return stats.filter(([, key]) => (current?.[key] ?? 0) !== 0 || (selected?.[key] ?? 0) !== 0)
    .map(([label, key]) => {
      const before = gearShownValue(label, current?.[key] ?? 0, scale), after = gearShownValue(label, selected?.[key] ?? 0, scale);
      return { label, before, after, delta: after - before };
    });
}
