/** 近在眼前嘅進度：只講仲差幾多、做咗有乜。純函數，任務詳情彈窗同演武台共用。 */
import type { LifeGameState } from '@interfaces/lifeEngine';
import { SPAR_GATE_EVERY } from '@data/redesign/gateParams';
import { FORGE_DROP_SPAR_EVERY } from '@data/redesign/forgeParams';
import { SIGNATURE_FULL, SIGNATURE_MIN, SIGNATURES } from '@data/redesign/signatureParams';
import { getSkillDef } from '@data/skills/catalog';
import { VOLUME_COUNT, hasVolumes } from '@data/skills/volumes';
import { equippedMartialArts } from './martialLoadout';
import { schoolTally } from './schools';
import { ownedVolumes } from './volumes';
import { topSchool } from './signature';
import { SPAR_GATE_LAST, isSparGate } from './sparGate';

/** 差幾多卷先值得提（再多就唔算「差少少」） */
const VOLUMES_NEAR = 2;
/** 關主距離幾多關內，過關提示先講 */
const GATE_NEAR = 5;

/** 仲有幾多關先到下一位關主；0＝而家就係；過晒＝null */
export function stagesToGate(stage: number): number | null {
  if (stage > SPAR_GATE_LAST) return null;
  return Math.ceil(stage / SPAR_GATE_EVERY) * SPAR_GATE_EVERY - stage;
}

/** 過關後一句提示：關主優先，否則講下一個鍛造台；太遠就唔講 */
export function sparNextHint(stage: number): string | null {
  const gate = stagesToGate(stage);
  if (gate === null) return null;
  if (gate === 0) return '下一關便是關主';
  if (gate <= GATE_NEAR) return `再過 ${gate} 關見關主`;
  const forge = Math.ceil(stage / FORGE_DROP_SPAR_EVERY) * FORGE_DROP_SPAR_EVERY - stage + 1;
  return forge <= GATE_NEAR ? `再過 ${forge} 關得鍛造台` : null;
}

/** 任務詳情入面最多三條 */
export function nearGoals(state: LifeGameState, stage: number): string[] {
  const c = state.character, out: string[] = [];
  const gate = stagesToGate(stage);
  if (gate !== null) out.push(isSparGate(stage) ? '演武台：眼前便是關主。' : `演武台：再過 ${gate} 關見關主。`);
  const top = topSchool(c);
  if (top && top.count >= SIGNATURE_MIN - 1 && top.count < SIGNATURE_FULL) {
    const name = SIGNATURES[top.school].name, school = schoolTally(c).find((t) => t.school.id === top.school)!.school.name;
    out.push(top.count < SIGNATURE_MIN
      ? `${school}：身上已有 ${top.count} 門，還差 1 門便有合勢「${name}」。`
      : `${school}：身上已有 ${top.count} 門，再添 1 門，合勢「${name}」更強。`);
  }
  const book = equippedMartialArts(c)
    .filter((id) => hasVolumes(id))
    .map((id) => ({ id, left: VOLUME_COUNT - ownedVolumes(c, id).length }))
    .filter((b) => b.left > 0 && b.left <= VOLUMES_NEAR)
    .sort((a, b) => a.left - b.left)[0];
  if (book) out.push(`${getSkillDef(book.id)?.name ?? '武學'}：還差 ${book.left} 卷集齊。`);
  return out;
}
