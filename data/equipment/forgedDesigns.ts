import { FORGED_GEAR_PREFIX, type GearDef, type GearRarity, type GearSlot } from './catalog';

interface ForgedGearDesign {
  readonly id: string;
  readonly name: string;
}

const DESIGNS: Partial<Record<GearSlot, Partial<Record<GearRarity, readonly ForgedGearDesign[]>>>> = {
  head: {
    epic: [
      { id: 'moon-veil-hat', name: '照月紗笠' },
      { id: 'cloud-crane-coronet', name: '流雲鶴冠' },
    ],
    mythic: [
      { id: 'green-dragon-circlet', name: '碧龍盤冕' },
      { id: 'falling-sun-pin', name: '落霞金簪' },
    ],
    divine: [{ id: 'phoenix-sun-crown', name: '丹鳳朝陽冠' }],
  },
  cloak: {
    epic: [
      { id: 'mist-silk-cloak', name: '霧綃披風' },
      { id: 'snow-scale-mantle', name: '霜鱗披肩' },
    ],
    mythic: [
      { id: 'gold-brocade-cloak', name: '流霞錦披' },
      { id: 'obsidian-wind-cloak', name: '玄潮斗篷' },
    ],
    divine: [{ id: 'sunfire-phoenix-mantle', name: '赤翎天衣' }],
  },
  feet: {
    epic: [
      { id: 'moonthread-slippers', name: '踏月絹履' },
      { id: 'frost-ridge-boots', name: '霜嶺短靴' },
    ],
    mythic: [
      { id: 'green-mountain-gaiters', name: '青嶂行靴' },
      { id: 'thunder-woven-boots', name: '驚雷織履' },
    ],
    divine: [{ id: 'crimson-cloud-boots', name: '赤雲步虛靴' }],
  },
};

/** 用打造品固定 ID 揀造型，舊檔都可以直接配圖，亦唔消耗鍛造亂數。 */
export function getForgedGearDesign(gear: Pick<GearDef, 'id' | 'slot' | 'rarity'>): ForgedGearDesign | undefined {
  if (!gear.id.startsWith(FORGED_GEAR_PREFIX)) return undefined;
  const choices = DESIGNS[gear.slot]?.[gear.rarity];
  if (!choices) return undefined;

  let hash = 0;
  for (let index = 0; index < gear.id.length; index++) {
    hash = (Math.imul(hash, 31) + gear.id.charCodeAt(index)) >>> 0;
  }
  return choices[hash % choices.length];
}
