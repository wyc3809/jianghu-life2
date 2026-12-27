/**
 * 統一結果卡嘅數值行（2026-12-20 玩家規則：只留「名 ±數」，唔寫括號來源；見 .claude/rules/ui-unified-style.md）。
 * 過月事件、修煉、閒暇、事件交手、論劍、世界首領、同遊全部用同一套。
 */
import { isLearnSkillDeltaLine, LEARN_SKILL_MARKER } from '@core/life/playerText';
import type { ResultLine } from '../components/ink/InkBattleBookends';
import { inkArtUrl } from './inkAssets';
import { parseDelta } from './resultFormat';
import { deltaIconKey, inkIconUrl } from './inkIcons';

function iconFor(label: string): string | undefined {
  if (label === '淬鐵') return inkArtUrl('icons/quench-iron-48.webp');
  const key = deltaIconKey(label);
  return key ? inkIconUrl(key, 24) : undefined;
}

/** 結果字句 → 數值行：數值變化分得失；冇數字嘅字句（例如「獲得裝備：墨雨劍」）冒號前做名 */
export function resultLines(deltas: string[]): ResultLine[] {
  return deltas.map((d): ResultLine => {
    if (isLearnSkillDeltaLine(d)) {
      return { label: '新學武學', value: d.replace(LEARN_SKILL_MARKER, '').trim().replace(/^(新武學·|武功＋)/, ''), tone: 'gain', icon: iconFor('武學') };
    }
    const chip = parseDelta(d);
    if (chip.value) {
      return { label: chip.label, value: chip.value, tone: chip.tone === 'up' ? 'gain' : chip.tone === 'down' ? 'loss' : 'plain', icon: iconFor(chip.label) };
    }
    const colon = chip.label.indexOf('：');
    return colon > 0
      ? { label: chip.label.slice(0, colon), value: chip.label.slice(colon + 1), tone: 'plain', icon: iconFor(chip.label.slice(0, colon)) }
      : { label: chip.label, value: '', tone: 'plain' };
  });
}
