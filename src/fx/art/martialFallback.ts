import type { MartialFamily } from './martialPoses';
/** 嵌入後備真正來自邊套圖；比例要按實際人物，唔按未載到嘅招式。 */
export const MARTIAL_FALLBACK_ART: Record<MartialFamily, string> = {
  fist: 'art_river_fist', palm: 'art_stone_palm', kick: 'art_wind_chase', needle: 'tm_flying_needle',
  sword: 'art_rain_sword', blade: 'art_thunder_blade', spear: 'art_spear_cloud', internal: 'art_iron_body',
  step: 'qg_broken_bridge', weiqi: 'art_weiqi_trap', finger: 'qy_mist_step', staff: 'art_staff_iron',
  whip: 'art_whip_silk', bow: 'art_bow_star', hook: 'art_hook_silk', halberd: 'art_heavy_halberd',
  flute: 'th_flute_sword', mechanism: 'tm_thousand_mech', dart: 'tm_poison_dart',
};
let images: Record<MartialFamily, string> | null = null;
let loading: Promise<Record<MartialFamily, string>> | null = null;
/** 後備圖約 200 KB，分開載入，唔阻開場；載唔到下次再試。 */
export function loadMartialFallback(family: MartialFamily): Promise<string> {
  loading ??= import('./martialFallbackImages').then(m => images = m.MARTIAL_FALLBACK).catch(error => { loading = null; throw error; });
  return loading.then(all => all[family]);
}
const ready = new Map<MartialFamily, HTMLImageElement>();
/** 換武學嗰一刻先解碼最低限度姿勢，主圖下載期間都唔顯示錯誤兵器。 */
export function martialFallbackImage(family: MartialFamily): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!images) { void loadMartialFallback(family).catch(() => {}); return null; }
  let im = ready.get(family);
  if (!im) { im = new Image(); im.src = images[family]; ready.set(family, im); }
  return im.complete && im.naturalWidth > 0 ? im : null;
}
