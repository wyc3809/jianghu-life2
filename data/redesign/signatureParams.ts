/**
 * 合勢（2027-01-02 玩家批准「構築」）：同派武學四門起，演武台儲勢，滿咗自動打出一擊。
 * 傷害＝上次出手之後自己打出嘅傷害 × share，所以跟住角色成長，唔使逐境調。
 * 只喺演武台用；回合制交手同多人沿用流派小成／大成。
 */
import type { RosterSchool } from './artRoster';

/** 同派幾多門開始有合勢、幾多門圓滿（外功五、內功一、身法一，同派裝備當一門） */
export const SIGNATURE_MIN = 4;
export const SIGNATURE_FULL = 6;
/** 四、五、六門嘅抽成 */
export const SIGNATURE_SHARE: Readonly<Record<number, number>> = { 4: 0.12, 5: 0.2, 6: 0.28 };

export interface SignatureDef {
  name: string;
  /** 畫面圓印一字 */
  glyph: string;
  rgb: string;
  /** 儲幾多勢先打出 */
  need: number;
  /** 抽成倍率（有回血、護體嘅派傷害少啲） */
  power: number;
  /** 圓滿時回復／護體佔氣血上限幾多；門數少按比例 */
  heal: number;
  ward: number;
  /** 分幾下打出 */
  hits: number;
  gain: string;
  effect: string;
}

export const SIGNATURES: Readonly<Record<RosterSchool, SignatureDef>> = {
  xueren: { name: '血蓮', glyph: '蓮', rgb: '163,58,50', need: 4, power: 0.85, heal: 0.05, ward: 0, hits: 1,
    gain: '每回合儲一勢，對手流血時多儲一勢', effect: '血蓮綻開，追加傷害並回復氣血' },
  jingang: { name: '反震', glyph: '反', rgb: '150,112,48', need: 3, power: 0.7, heal: 0, ward: 0.12, hits: 1,
    gain: '每捱一擊儲一勢', effect: '借力還擊，追加傷害並得護體' },
  qingling: { name: '追風', glyph: '追', rgb: '52,110,104', need: 4, power: 1, heal: 0, ward: 0, hits: 2,
    gain: '每回合儲一勢，閃過一擊多儲一勢', effect: '連追兩下，追加傷害' },
};
