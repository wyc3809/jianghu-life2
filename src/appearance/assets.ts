import { IndependentTextures } from './independent/assets';
import { prepareCombatAppearance } from './combat';
import mapping from './asset-map.json';
import type { BodyFrame } from './pose';
import type { CharacterAppearance } from '@interfaces/appearance';
import { createSpineTextures, type SpineTextures } from './spine/assets';

export interface AppearanceAssets {
  heads: Record<CharacterAppearance['head'], HTMLImageElement>;
  bodies: Record<CharacterAppearance['outfit'],Record<BodyFrame,HTMLImageElement>>;
  weapons: Record<string,HTMLImageElement>;
  neck?: HTMLImageElement;
  simplified: boolean;
  spine?: SpineTextures;
  independent?: IndependentTextures;
}
declare global { interface Window { __jianghuAppearanceAssets?: Record<string,string> } }
const WEAPONS = ['sword','blade','spear','staff','whip','bow','hidden'];
let pending: Promise<AppearanceAssets> | null = null;

/** 模組只解碼一次；個別網絡圖失效用相同造型的內嵌低解像素材，不換臉或退回黑影。 */
export function loadAppearanceAssets(): Promise<AppearanceAssets> {
  if (pending) return pending;
  pending = (async () => {
    let simplified = false;
    const image = (src:string) => new Promise<HTMLImageElement>((resolve,reject)=>{
      const im=new Image();const timer=setTimeout(()=>{im.onload=null;im.onerror=null;reject(new Error('造型素材載入逾時'));},6000);
      im.onload=()=>{clearTimeout(timer);resolve(im);};im.onerror=()=>{clearTimeout(timer);reject(new Error('造型素材未能載入'));};im.src=src;
    });
    const load = async(path:string):Promise<HTMLImageElement> => {
      try { return await image(window.__jianghuAppearanceAssets?.[path] ?? `${import.meta.env.BASE_URL}${path}`); }
      catch { const fallback=(await import('./asset-fallback.json')).default as Record<string,string>,embedded=fallback[path];if(!embedded)throw new Error('造型素材未能載入');simplified=true;return image(embedded); }
    };
    const heads=Object.fromEntries(await Promise.all(Object.entries(mapping.heads).map(async([key,path])=>[key,await load(path)]))) as AppearanceAssets['heads'];
    const bodies=Object.fromEntries(await Promise.all(Object.entries(mapping.bodies).map(async([key,parts])=>[
      key,Object.fromEntries(await Promise.all(Object.entries(parts).map(async([part,path])=>[part,await load(path)]))),
    ]))) as AppearanceAssets['bodies'];
    const weapons=Object.fromEntries(await Promise.all(WEAPONS.map(async key=>{
      try{return [key,await load(`ink/spar/weapon-${key}.webp`)];}catch{return [key,undefined];}
    }))) as AppearanceAssets['weapons'];
    const neck=await load(mapping.neck);
    return {heads,bodies,weapons,neck,simplified,spine:createSpineTextures(),independent:new IndependentTextures()};
  })().catch(error=>{pending=null;throw error;});
  return pending;
}

/** 進場前預備同身份完整後備及當場獨立動作；不改存檔或預載全目錄。 */
export async function prepareAppearance(assets:AppearanceAssets,value:unknown,ids:readonly string[]=[],family='fist'):Promise<void> {
  prepareCombatAppearance(assets,value);
  await assets.independent?.prepare(value,ids,family);
}
