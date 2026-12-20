import { getSkillDef } from '@data/skills/catalog';
import type { RewardCard } from './types';

// 心願影響印章，唔改珍本身份。逐份保留原有索引，連同重複同一卷。
export function scrollQueue(cards: RewardCard[]) {
  const arts = cards.filter(card => card.rewardKind === 'art' && card.skillId);
  const rare = arts.filter(card => card.isPremium);
  if (rare.length) return rare;
  const focus = arts.find(card => card.isWish) ?? arts.find(card => card.isNew) ?? arts[0];
  return focus ? [focus] : [];
}

export const rareStyles = {
  pr_blood_lotus: 'lotus', pr_crimson_moon: 'moon', pr_nine_chain: 'rings',
  pr_wind_thread: 'threads', pr_mountain_split: 'rocks', pr_heaven_spear: 'sun',
  pr_soul_lock: 'chain', pr_mist_blind: 'mist', pr_vajra_palm: 'shield',
  pr_floating_blade: 'willow', pr_star_fall: 'stars', pr_blood_sea: 'sea',
  pr_thunder_heart: 'thunder', pr_diamond_body: 'bell', pr_seal_meridian: 'needles',
  pr_void_breath: 'void', pr_cloud_step: 'cloud', pr_shadow_flash: 'shadow',
  pr_tide_step: 'tide',
} as const;

export function scrollStyle(id: string) {
  if (Object.hasOwn(rareStyles, id)) return rareStyles[id as keyof typeof rareStyles];
  const skill = getSkillDef(id);
  if (skill?.kind === 'qinggong') return 'step';
  if (skill?.kind === 'internal') return 'breath';
  switch (skill?.weaponKind) {
    case 'blade': case 'sword': return 'edge';
    case 'spear': case 'staff': return 'pole';
    case 'bow': case 'hidden': case 'whip': return 'range';
    default: return 'palm';
  }
}
export type ScrollStyle = ReturnType<typeof scrollStyle>;
