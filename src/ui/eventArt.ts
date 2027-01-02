/**
 * 新玩家最常遇到嗰 20 件事嘅專圖（prompt：production/prompts/開局事件插畫-prompt.md）。
 * 圖放 public/ink/art/events/first/<代號>.webp，到手後將代號加入 READY 就會出現；未到就用原有橫幅。
 */
import { inkArtUrl } from './inkAssets';

/** 事件 id → 圖代號；人物到訪按人物共用一幅 */
const CODES: Record<string, string> = {
  boss_wandering_monk: 'mad_monk', realm_0_well_echo: 'well_echo', realm_0_first_lesson: 'first_lesson', realm_0_herb_seller: 'herb_seller',
  realm_0_stake_stand: 'stake_stand', road_bandit_pass: 'bandit_pass', road_escort_raid: 'escort_raid', rumor_scarlet: 'tea_stall',
  road_night_stalker: 'night_stalker', rumor_iron: 'iron_wheel', road_rival_spar: 'rival_spar', road_masked_ambush: 'masked_ambush',
  road_drunk_challenge: 'drunk_challenge',
  arc_shen_heal: 'shen_clinic', arc_lu_ink: 'lu_ink', arc_bu_herbmountain: 'bu_herbs', arc_liu_embroidery: 'liu_embroidery',
  arc_gong_oldfriend: 'gong_door', arc_tian_farmer: 'tian_field', arc_pang_frontier: 'pang_armour',
};
export const EVENT_ART_CODES: readonly string[] = Object.values(CODES);
export const READY: ReadonlySet<string> = new Set<string>([]);

export function eventArtCode(eventId: string): string | undefined {
  return CODES[/^arc_visit_(arc_.+)_\d+$/.exec(eventId)?.[1] ?? eventId];
}
export function eventArtUrl(eventId: string): string | null {
  const code = eventArtCode(eventId);
  return code && READY.has(code) ? inkArtUrl(`art/events/first/${code}.webp`) : null;
}
