import type { GearDef, GearRarity } from './catalog';
import { GEAR_SLOT_META, WEAPON_KIND_LABEL, rarityLabel, type GearSlot } from './catalog';

/** Diablo 式詞條行：底材／魔法詞／傳奇獨有 */
export type GearAffixTier = 'base' | 'magic' | 'legendary';

export type GearAffixLine = {
  tier: GearAffixTier;
  /** 詞綴名（可空，底材常無專名） */
  name?: string;
  text: string;
  /** 呢條詞條實際有咩用（2026-12-24 顯示清晰化） */
  desc?: string;
};

const pct = (n: number) => `${Math.round(n * 100)}%`;

export const RARITY_SHORT: Record<GearRarity, string> = {
  common: '凡',
  fine: '良',
  rare: '珍',
  epic: '絕',
  mythic: '曠',
  divine: '神',
};

export const SLOT_LABEL: Record<GearSlot, string> = Object.fromEntries(
  GEAR_SLOT_META.map((s) => [s.id, s.formal]),
) as Record<GearSlot, string>;

/** 將裝備拆成底材屬性＋魔法詞條（展示用） */
export function listGearAffixes(def: GearDef): GearAffixLine[] {
  const lines: GearAffixLine[] = [];
  // 叫法統一：攻擊、防禦、氣血、內力、武學（2026-12-24，唔再用威／禦／內息）
  if (def.attack) lines.push({ tier: 'base', text: `攻擊＋${def.attack}`, desc: '出招傷害' });
  if (def.defense) lines.push({ tier: 'base', text: `防禦＋${def.defense}`, desc: '減輕所受傷害' });
  if (def.maxHpBonus) lines.push({ tier: 'base', text: `氣血＋${def.maxHpBonus}` });
  if (def.maxQiBonus) lines.push({ tier: 'base', text: `內力＋${def.maxQiBonus}` });
  if (def.martialBonus) lines.push({ tier: 'base', text: `武學＋${def.martialBonus}`, desc: '提升攻擊' });

  const c = def.combat;
  if (c?.critRate) lines.push({ tier: 'magic', name: '驚鴻', text: `暴擊＋${pct(c.critRate)}`, desc: '更易打出重擊' });
  if (c?.combo) lines.push({ tier: 'magic', name: '疾風', text: `連擊＋${pct(c.combo)}`, desc: '有機會多出半招' });
  if (c?.hitBonus) lines.push({ tier: 'magic', name: '準心', text: `命中＋${pct(c.hitBonus)}`, desc: '出招更易打中' });
  if (c?.evasion) lines.push({ tier: 'magic', name: '流雲', text: `閃避＋${pct(c.evasion)}`, desc: '較易避開敵招' });
  if (c?.reflect) lines.push({ tier: 'magic', name: '反震', text: `反震＋${pct(c.reflect)}`, desc: '受擊時反彈部分傷害' });
  if (c?.pierce) lines.push({ tier: 'magic', name: '破甲', text: `破甲＋${pct(c.pierce)}`, desc: '無視對方部分防禦' });
  if (c?.lifesteal) lines.push({ tier: 'magic', name: '吞血', text: `吸血＋${pct(c.lifesteal)}`, desc: '打中時回少量氣血' });
  if (c?.bleedChance) lines.push({ tier: 'magic', name: '見血', text: `出血＋${pct(c.bleedChance)}`, desc: '有機會令敵人流血' });

  if (def.rarity === 'epic' || def.rarity === 'mythic' || def.rarity === 'divine') {
    if (def.special) {
      const chanceBit = def.special.chance ? `（${pct(def.special.chance)}機率）` : '';
      lines.push({
        tier: 'legendary',
        name: def.special.name,
        text: `${def.special.description}${chanceBit}`,
      });
    } else {
      const magicCount = lines.filter((l) => l.tier === 'magic').length;
      if (magicCount >= 2) {
        lines.push({
          tier: 'legendary',
          name: def.rarity === 'divine' ? '神鑄' : def.rarity === 'mythic' ? '曠世' : '奇兵',
          text: '江湖罕見之造',
        });
      }
    }
  }
  return lines;
}

/** Diablo 式前綴：取首條魔法詞名（凡品無前綴） */
export function gearMagicPrefix(def: GearDef): string | undefined {
  if (def.rarity === 'common') return undefined;
  return listGearAffixes(def).find((l) => l.tier === 'magic' && l.name)?.name;
}

/** 展示名：準心·舊鐵劍／墨雨劍 */
export function displayGearName(def: GearDef): string {
  const prefix = gearMagicPrefix(def);
  if (!prefix || def.rarity === 'epic' || def.rarity === 'mythic' || def.rarity === 'divine') return def.name;
  return `${prefix}·${def.name}`;
}

export function gearTitleBits(def: GearDef): string {
  const bits = [rarityLabel[def.rarity]];
  if (def.weaponKind) bits.push(WEAPON_KIND_LABEL[def.weaponKind]);
  return bits.join(' · ');
}

export function formatAffixDisplay(line: GearAffixLine): string {
  if (line.tier === 'legendary') return line.name ? `${line.name}：${line.text}` : line.text;
  return line.desc ? `${line.text}　${line.desc}` : line.text;
}

export function summarizeAffixTotals(lines: {
  attack: number;
  defense: number;
  maxHpBonus: number;
  maxQiBonus: number;
  martialBonus: number;
  hitBonus: number;
  evasion: number;
  reflect: number;
  pierce: number;
  lifesteal: number;
  bleedChance: number;
}): string[] {
  return [
    lines.attack ? `攻擊＋${lines.attack}` : '',
    lines.defense ? `防禦＋${lines.defense}` : '',
    lines.maxHpBonus ? `氣血＋${lines.maxHpBonus}` : '',
    lines.maxQiBonus ? `內力＋${lines.maxQiBonus}` : '',
    lines.martialBonus ? `武學＋${lines.martialBonus}` : '',
    lines.hitBonus ? `命中＋${Math.round(lines.hitBonus * 100)}%` : '',
    lines.evasion ? `閃避＋${Math.round(lines.evasion * 100)}%` : '',
    lines.reflect ? `反震＋${Math.round(lines.reflect * 100)}%` : '',
    lines.pierce ? `破甲＋${Math.round(lines.pierce * 100)}%` : '',
    lines.lifesteal ? `吸血＋${Math.round(lines.lifesteal * 100)}%` : '',
    lines.bleedChance ? `出血＋${Math.round(lines.bleedChance * 100)}%` : '',
  ].filter(Boolean);
}
