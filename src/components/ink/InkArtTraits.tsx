import type { LifeCharacter } from '@interfaces/lifeEngine';
import { getSkillDef, canonicalSkillId } from '@data/skills/catalog';
import { artTraits, WEAPON_KIND_WORD } from '@data/skills/artTraits';
import { ART_ROSTER } from '@data/redesign/artRoster';
import { InkSchoolEmblem } from './InkSchoolEmblem';
import { primarySchoolOfSkill, SCHOOLS, type SchoolId } from '@data/redesign/schools';
import { SCHOOL_BEATS, SCHOOL_COUNTER_BONUS, SCHOOL_COUNTER_REASON } from '@data/redesign/schoolCounterParams';
import { MOVE_STANCE_LABEL, resolveMoveStance, stanceBeats, type MoveStance } from '@core/life/moveStance';
import { hpView } from '@core/life/hpView';

const nameOf = (id: SchoolId) => SCHOOLS.find((s) => s.id === id)!.name;
const beatenBy = (id: SchoolId) => (Object.keys(SCHOOL_BEATS) as SchoolId[]).find((s) => SCHOOL_BEATS[s] === id)!;
const STANCES: MoveStance[] = ['xu', 'shi', 'jia'];

/** 內功／輕功用途（冒號前嘅短語）；外功＝特色名 */
export function artGist(id: string): string {
  const use = ART_ROSTER[canonicalSkillId(id)]?.use;
  return use ? use.split('：')[0]! : artTraits(getSkillDef(id)).map((t) => t.name).join('・');
}

/** 三派相剋：剋邊派、忌邊派，連原因 */
export function InkSchoolCounter({ school }: { school: SchoolId }) {
  const win = SCHOOL_BEATS[school], lose = beatenBy(school), pct = Math.round(SCHOOL_COUNTER_BONUS * 100);
  return <ul className="ink-art-counter" aria-label="相生相剋">
    <li><b className="is-win">剋</b><InkSchoolEmblem school={win} size={32} /><span>{nameOf(win)}<small>傷害多 {pct}%，{SCHOOL_COUNTER_REASON[school]}</small></span></li>
    <li><b className="is-lose">忌</b><InkSchoolEmblem school={lose} size={32} /><span>{nameOf(lose)}<small>傷害少 {pct}%，{SCHOOL_COUNTER_REASON[lose]}</small></span></li>
  </ul>;
}

/** 武學特色、用途同相剋；秘笈閣、藏本、人物頁共用一份。 */
export function InkArtTraits({ id, character }: { id: string; character?: LifeCharacter }) {
  const def = getSkillDef(id);
  if (!def) return null;
  const use = ART_ROSTER[def.id]?.use;
  const school = primarySchoolOfSkill(def);
  const traits = artTraits(def, character ? (n) => hpView(n, character) : undefined);
  const stance = def.move ? resolveMoveStance(def.move) : null;
  return <div className="ink-art-traits">
    {use && <p className="ink-art-use">{use}</p>}
    <h4>特色</h4>
    <ul className="ink-art-trait-list">{traits.map((t) => <li key={t.key} data-ultimate={t.ultimate || undefined}>
      <b>{t.name}</b><span>{t.ultimate && <em>獨門絕技</em>}{t.text}</span>
    </li>)}</ul>
    {def.weaponKind && <p className="ink-art-weapon">配{WEAPON_KIND_WORD[def.weaponKind]}施展，威力更足。</p>}
    {school && <><h4>相剋</h4><InkSchoolCounter school={school} /></>}
    {stance && <p className="ink-art-weapon">招勢屬「{MOVE_STANCE_LABEL[stance]}」，剋{MOVE_STANCE_LABEL[STANCES.find((s) => stanceBeats(stance, s))!]}、忌{MOVE_STANCE_LABEL[STANCES.find((s) => stanceBeats(s, stance))!]}。</p>}
  </div>;
}
