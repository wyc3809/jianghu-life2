import { FORGED_GEAR_PREFIX, type GearDef, type GearSlot } from '@data/equipment/catalog';
import catalog from '../appearance/manhua/weapon-catalog.json';
import { inkArtUrl } from './inkAssets';

const weapons=catalog.weapons as Record<string,{src:string;sha256:string}>;
const uniqueRarities=['rare','epic','mythic','divine'];
/** 新部位（頭飾、披風、鞋具）空置或打造品用嘅部位圖；Codex 出圖會直接覆蓋同一路徑 */
const SLOT_ART: Partial<Record<GearSlot,string>>={head:'art/person/gear-head.webp',cloak:'art/person/gear-cloak.webp',feet:'art/person/gear-feet.webp'};

/**
 * 珍品或以上按真裝備ID用獨有圖；低階按兵器種類共用。
 * 非兵器目錄裝備各有 art/manhua/icons/<id>.webp；打造品同空置用部位圖。
 */
export function equipmentArtUrl(def?: GearDef|null,slot:GearSlot='weapon'):string {
  const actual=def?.slot??slot;
  if(def&&actual==='weapon'&&uniqueRarities.includes(def.rarity)&&Object.hasOwn(weapons,def.id)){
    return inkArtUrl(weapons[def.id].src);
  }
  if(actual==='weapon')return inkArtUrl(`art/manhua/icons/${def?.weaponKind??'sword'}.webp`);
  if(def&&!def.id.startsWith(FORGED_GEAR_PREFIX))return inkArtUrl(`art/manhua/icons/${def.id}.webp`);
  const slotArt=SLOT_ART[actual];
  if(slotArt)return inkArtUrl(slotArt);
  return inkArtUrl(`art/manhua/icons/${actual==='armor'?'plain-robe':'jade-token'}.webp`);
}
