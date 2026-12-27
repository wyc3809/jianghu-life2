/**
 * 同門加成同秘傳（2026-12-24）：用本派武學出招，威力按職級加成；秘傳武學再升到全遊戲前一成。
 * 只讀角色資料，所有戰鬥（演武台、事件交手、逐回合、門派會武）共用。
 */
import type { LifeCharacter } from '@interfaces/lifeEngine';
import { listSectArts } from '@data/content/packs';
import { canonicalSkillId, getSkillDef } from '@data/skills/catalog';
import {
  SECT_ART_BONUS_BASE, SECT_ART_BONUS_PER_RANK, SECT_SECRET_MIN_MULT, SECT_SECRET_TARGET_POWER,
} from '@data/redesign/sectParams';

/** 秘傳旗標 key */
export const secretFlag = (skillId: string) => `sect_secret_${skillId}`;

/** 呢門武學係咪本人所屬門派嘅 */
export function isOwnSectArt(c: LifeCharacter, skillId: string): boolean {
  return Boolean(c.sectId) && listSectArts(c.sectId!).some((a) => a.skillId === canonicalSkillId(skillId));
}

/** 秘傳倍數（未成秘傳＝1） */
export function secretMult(c: LifeCharacter, skillId: string): number {
  if (!c.flags[secretFlag(skillId)] || !isOwnSectArt(c, skillId)) return 1;
  const power = getSkillDef(skillId)?.move?.power ?? 1;
  return Math.max(SECT_SECRET_MIN_MULT, SECT_SECRET_TARGET_POWER / Math.max(0.1, power));
}

/** 同門加成（唔計秘傳） */
export function sectRankBonus(c: LifeCharacter): number {
  const standing = Math.max(0, Math.floor(c.sectStanding ?? 0));
  return SECT_ART_BONUS_BASE + standing * SECT_ART_BONUS_PER_RANK;
}

/** 本派武學威力倍數：同門加成 × 秘傳；他派武學＝1 */
export function sectArtMult(c: LifeCharacter, skillId: string | null | undefined): number {
  if (!skillId || !isOwnSectArt(c, skillId)) return 1;
  return (1 + sectRankBonus(c)) * secretMult(c, skillId);
}
