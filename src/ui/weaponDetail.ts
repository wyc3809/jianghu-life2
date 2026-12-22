/**
 * 兵器詳情卡（純資料）：淬鍊星、宜用、兵器評分、傷害區間、出手、詞條、淬鍊成本。
 * 數字跟演武顯示倍率（攻擊 × 3 × 境界倍率），同人物頁、演武台一致。
 */
import type { LifeCharacter, LifeGameState } from '@interfaces/lifeEngine';
import { WEAPON_KIND_LABEL, rarityLabel, type GearDef } from '@data/equipment/catalog';
import { listGearAffixes, formatAffixDisplay } from '@data/equipment/affixes';
import { REFINE_MAX_STARS, type WeaponPace } from '@data/redesign/weaponParams';
import { gearShownValue, hpScale } from '@core/life/hpView';
import { refineStars, refinedAttack, signatureActive, signatureBonus, weaponTune } from '@core/life/weaponStats';
import { dismantleBlockReason, dismantleIron, quenchIron, refineBlockReason, refineCost } from '@core/life/weaponRefine';
import { equipmentPiecePower } from './personEquipment';

const PACE_LABEL: Record<WeaponPace, string> = { fast: '快', mid: '中', slow: '慢' };
const pct = (n: number) => `${Math.round(n * 100)}%`;

export interface WeaponDetailView {
  name: string;
  rarity: string;
  kind: string;
  stars: number;
  maxStars: number;
  score: number;
  signature: { label: string; active: boolean } | null;
  /** 主數值行（名、值） */
  main: { label: string; value: string }[];
  /** 詞條行 */
  affixes: string[];
  description: string;
  refine: { silver: number; iron: number; chance: number; dropOnFail: boolean; blocked: string | null } | null;
  ironOwned: number;
  dismantle: { iron: number; blocked: string | null };
}

const REFINE_BLOCK_TEXT: Record<string, string> = {
  silver: '銀兩不足', iron: '淬鐵不足', not_owned: '尚未持有', not_weapon: '不是兵器', max: '已淬至極',
};
const DISMANTLE_BLOCK_TEXT: Record<string, string> = {
  equipped: '已裝備，換下後可拆', keepsake: '紀念之物，不可拆', last: '僅此一件兵器', not_owned: '尚未持有', not_weapon: '不是兵器',
};

export function weaponDetailView(state: LifeGameState, def: GearDef): WeaponDetailView {
  const c: LifeCharacter = state.character;
  const scale = hpScale(c);
  const stars = refineStars(c, def);
  const tune = weaponTune(def);
  const shown = gearShownValue('攻擊', refinedAttack(c, def), scale);
  const sig = signatureBonus(def);
  const main = [
    { label: '傷害', value: `${Math.round(shown * (1 - tune.spread)).toLocaleString('zh-Hant')}～${Math.round(shown * (1 + tune.spread)).toLocaleString('zh-Hant')}` },
    { label: '出手', value: PACE_LABEL[tune.pace] },
    ...(tune.combo ? [{ label: '連擊', value: pct(tune.combo) }] : []),
  ];
  const affixes = [
    ...(sig ? [`暴擊率＋${pct(sig.critRate)}`, `暴擊傷害＋${pct(sig.critDamage)}`] : []),
    ...listGearAffixes(def).filter((l) => !(l.tier === 'base' && l.text.startsWith('威'))).map(formatAffixDisplay),
  ];
  const cost = refineCost(def, stars);
  const refineBlock = refineBlockReason(state, def.id);
  const dismantleBlock = dismantleBlockReason(state, def.id);
  return {
    name: def.name,
    rarity: rarityLabel[def.rarity],
    kind: def.weaponKind ? WEAPON_KIND_LABEL[def.weaponKind] : '兵器',
    stars,
    maxStars: REFINE_MAX_STARS[def.rarity],
    score: equipmentPiecePower(c, def),
    signature: sig ? { label: sig.label, active: signatureActive(c, def) } : null,
    main,
    affixes,
    description: def.description,
    refine: cost ? { ...cost, blocked: refineBlock ? REFINE_BLOCK_TEXT[refineBlock] ?? null : null } : null,
    ironOwned: quenchIron(state),
    dismantle: { iron: dismantleIron(state, def), blocked: dismantleBlock ? DISMANTLE_BLOCK_TEXT[dismantleBlock] ?? null : null },
  };
}
