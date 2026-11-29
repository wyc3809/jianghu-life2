import { FORGED_GEAR_PREFIX, type GearDef, type GearSlot } from '@data/equipment/catalog';
import { getForgedGearDesign } from '@data/equipment/forgedDesigns';
import catalog from '../appearance/manhua/weapon-catalog.json';
import { inkArtUrl } from './inkAssets';

const weapons=catalog.weapons as Record<string,{src:string;sha256:string}>;
const uniqueRarities=['rare','epic','mythic','divine'];
/** 新部位（頭飾、披風、鞋具）空置或冇專屬造型嘅打造品部位圖 */
const SLOT_ART: Partial<Record<GearSlot,string>>={head:'art/person/gear-head.webp',cloak:'art/person/gear-cloak.webp',feet:'art/person/gear-feet.webp'};

/**
 * 珍品或以上按真裝備ID用獨有圖；低階按兵器種類共用。
 * 非兵器目錄裝備各有 art/manhua/icons/<id>.webp；頭飾、披風、鞋具嘅高品打造品有專屬造型。
 */
export function equipmentArtUrl(def?: GearDef|null,slot:GearSlot='weapon'):string {
  const actual=def?.slot??slot;
  if(def&&actual==='weapon'&&uniqueRarities.includes(def.rarity)&&Object.hasOwn(weapons,def.id)){
    return inkArtUrl(weapons[def.id].src);
  }
  if(actual==='weapon')return inkArtUrl(`art/manhua/icons/${def?.weaponKind??'sword'}.webp`);
  if(def&&!def.id.startsWith(FORGED_GEAR_PREFIX))return inkArtUrl(`art/manhua/icons/${def.id}.webp`);
  const design = def && getForgedGearDesign(def);
  if (design) return inkArtUrl(`art/manhua/icons/rare-slot-gear/${design.id}.webp`);
  const slotArt=SLOT_ART[actual];
  if(slotArt)return inkArtUrl(slotArt);
  return inkArtUrl(`art/manhua/icons/${actual==='armor'?'plain-robe':'jade-token'}.webp`);
}
