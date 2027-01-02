/**
 * 武學特色：由招式／被動數值直接產生名同一句說明，介面同戰鬥永遠一致。
 * 銀 1、金 2、玉 3、鑽 3＋絕技；輕功人人都有「閃避」做底，另計特色。
 */
import type { WeaponKind } from '@data/equipment/catalog';
import { ART_ROSTER } from '@data/redesign/artRoster';
import type { CombatMoveDef, InternalPassive, SkillDef } from './catalog';

export interface ArtTrait {
  /** 對應數值欄 */
  key: string;
  name: string;
  text: string;
  /** 獨門絕技（鑽品） */
  ultimate?: boolean;
}

export const WEAPON_KIND_WORD: Record<WeaponKind, string> = {
  sword: '劍', blade: '刀', spear: '槍', staff: '杖', whip: '鞭', bow: '弓', hidden: '暗器',
};

/** 每門鑽品邊一欄係獨門絕技 */
export const ULTIMATE_KEYS: Readonly<Record<string, string>> = {
  pr_blood_lotus: 'detonate', pr_blood_sea: 'rally', pr_vajra_palm: 'wardPower',
  pr_diamond_body: 'startWard', pr_star_fall: 'chase', pr_cloud_step: 'phantom',
};

const pct = (v: number) => `${Number((v * 100).toFixed(1))}%`;

/** 外功招式特色 */
export function moveTraits(m: CombatMoveDef): ArtTrait[] {
  const out: ArtTrait[] = [];
  const add = (key: string, name: string, text: string) => out.push({ key, name, text });
  if ((m.multiHit ?? 1) > 1) add('multiHit', `連擊${['', '', '二', '三', '四', '五'][m.multiHit!] ?? m.multiHit}段`, `一招連出 ${m.multiHit} 擊`);
  if (m.bleedChance) add('bleedChance', '出血', `命中後 ${pct(m.bleedChance)} 機會加深傷口，流血 ${m.bleedTurns ?? 2} 回合，連中越流越多`);
  if (m.lifesteal) add('lifesteal', '汲血', '打中對手，氣血隨之回復');
  if (m.pierce) add('pierce', '穿防', `無視對手 ${pct(m.pierce)} 防禦`);
  if (m.defenseBreak) add('defenseBreak', '破甲', m.sunder ? `命中後兩回合內，對手受傷多 ${pct(m.sunder)}` : '命中後削去對手防禦');
  if (m.stunChance) add('stunChance', '定身', `每擊 ${pct(m.stunChance)} 機會令對手停一次手`);
  if (m.applyBlind) add('applyBlind', '迷目', `對手下一次出手，命中少 ${pct(m.applyBlind)}`);
  if (m.qiDrain) add('qiDrain', '耗內', m.weaken ? `散去對手內力，下一次出手傷害少 ${pct(m.weaken)}` : '命中後散去對手內力');
  if (m.weaken && !m.qiDrain) add('weaken', '卸勁', `對手下一次出手，傷害少 ${pct(m.weaken)}`);
  if (m.hitBonus) add('hitBonus', '精準', [`命中多 ${pct(m.hitBonus)}`, m.critBonus ? `暴擊多 ${pct(m.critBonus)}` : ''].filter(Boolean).join('、'));
  if (m.healSelf || m.healRatio) add('healRatio', '回春', m.healRatio ? `命中後回復 ${pct(m.healRatio)} 氣血` : '命中後回復氣血');
  if (m.ward) add('ward', '護體', `每招命中凝成護體，可擋 ${pct(m.ward)} 氣血的傷害`);
  if (m.lowHpPower) add('lowHpPower', '越戰越勇', `自身氣血越低越重，最多多 ${pct(m.lowHpPower)}`);
  if (m.executePower) add('executePower', '乘勝', `對手氣血三成以下，威力多 ${pct(m.executePower)}`);
  if (m.openerPower) add('openerPower', '先聲', `對手氣血七成以上時，威力多 ${pct(m.openerPower)}`);
  if (m.bleedBonus) add('bleedBonus', '見血', `對手流血時，威力多 ${pct(m.bleedBonus)}`);
  if (m.ramp) add('ramp', '疊勢', `連擊每多一段，威力多 ${pct(m.ramp)}`);
  if (m.detonate) add('detonate', '引爆', '對手已在流血，即時引爆餘下傷勢');
  if (m.chase) add('chase', '追擊', `收招時 ${pct(m.chase)} 機會再追一擊`);
  if (m.wardPower) add('wardPower', '震嶽', `護體未破時，威力多 ${pct(m.wardPower)}`);
  return out;
}

/** 內功、輕功特色；vital＝氣血內力顯示倍率（介面按境界放大） */
export function passiveTraits(p: InternalPassive, vital: (n: number) => number = (n) => n): ArtTrait[] {
  const out: ArtTrait[] = [];
  const add = (key: string, name: string, text: string) => out.push({ key, name, text });
  if (p.attackPct || p.attack) add('attackPct', '催勁', p.attackPct ? `攻擊多 ${pct(p.attackPct)}` : `攻擊＋${p.attack}`);
  if (p.defense || p.maxHp) add('defense', '厚體', [p.defense ? `防禦＋${p.defense}` : '', p.maxHp ? `氣血＋${vital(p.maxHp)}` : ''].filter(Boolean).join('、'));
  if (p.maxQi || p.qiRegen) add('qiRegen', '養氣', [p.qiPower ? `內力五成以上，出手多 ${pct(p.qiPower)}` : '', p.maxQi ? `內力＋${vital(p.maxQi)}` : '', p.qiRegen ? `每回合回內 ${vital(p.qiRegen)}` : ''].filter(Boolean).join('、'));
  if (p.reflect) add('reflect', '反震', `受擊時將 ${pct(p.reflect)} 傷害震回對手`);
  if (p.lifesteal) add('lifesteal', '汲血', '所有招式打中對手，氣血隨之回復');
  if (p.lowHpAttack) add('lowHpAttack', '越戰越勇', `自身氣血越低，出手越重，最多多 ${pct(p.lowHpAttack)}`);
  if (p.hpRegen) add('hpRegen', '自癒', `每回合回復 ${pct(p.hpRegen)} 氣血`);
  if (p.controlResist) add('controlResist', '定心', `被定身的機會少 ${pct(p.controlResist)}`);
  if (p.evasionBonus) add('evasionBonus', '閃避', `閃避多 ${pct(p.evasionBonus)}`);
  if (p.hitBonus) add('hitBonus', '精準', [`命中多 ${pct(p.hitBonus)}`, p.critBonus ? `暴擊多 ${pct(p.critBonus)}` : ''].filter(Boolean).join('、'));
  if (p.opener) add('opener', '搶先', `對手氣血七成以上時，出手多 ${pct(p.opener)}`);
  if (p.dodgeQi) add('dodgeQi', '借勢', `閃過一招，回復 ${pct(p.dodgeQi)} 內力`);
  if (p.counter) add('counter', '反擊', `閃過一招，下一擊多 ${pct(p.counter)}`);
  if (p.startWard) add('startWard', '護身', `開場即有護體，可擋 ${pct(p.startWard)} 氣血的傷害`);
  if (p.rally) add('rally', '翻身', `每場一次，氣血跌至三成即回復 ${pct(p.rally)}`);
  if (p.phantom) add('phantom', '無跡', `每場開頭 ${p.phantom} 擊必定閃開`);
  return out;
}

/** 一門武學嘅特色（鑽品最後一個係獨門絕技，用絕技名） */
export function artTraits(def: SkillDef | undefined, vital?: (n: number) => number): ArtTrait[] {
  if (!def) return [];
  const rows = def.move ? moveTraits(def.move) : passiveTraits(def.passive ?? {}, vital);
  const key = ULTIMATE_KEYS[def.id];
  const name = ART_ROSTER[def.id]?.ultimate;
  if (!key || !name) return rows;
  const own = rows.find((t) => t.key === key);
  return own ? [...rows.filter((t) => t !== own), { ...own, name, ultimate: true }] : rows;
}

/** 計品階特色數：輕功閃避係底子唔計（只得閃避嘅就計佢做唯一特色） */
export function traitCount(def: SkillDef): number {
  const rows = artTraits(def);
  if (def.kind !== 'qinggong') return rows.length;
  return Math.max(1, rows.filter((t) => t.key !== 'evasionBonus').length);
}
