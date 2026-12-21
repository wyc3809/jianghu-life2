import { SPAR_LOOK, type SparFoe } from '@core/life/sparDuel';

export const regionalBosses = ['town_boss','road_boss','bamboo_boss','inn_boss','gate_boss','peak_boss'];
const campaignLooks: Record<number,string> = {
  [SPAR_LOOK.shadow]: 'inn_boss', [SPAR_LOOK.daoke]: 'daoke', [SPAR_LOOK.nvcike]: 'nvcike',
  [SPAR_LOOK.toutuo]: 'gate_boss', [SPAR_LOOK.tiemian]: 'tiemian', [SPAR_LOOK.gouke]: 'gouke',
  [SPAR_LOOK.chifa]: 'road_boss',
};

export function arrivalArt(foe: Pick<SparFoe,'id'|'look'>, storm: boolean) {
  if (foe.id === 'hanqi') return 'hanqi';
  // 霧弦傳令沿用輕身影衛的戰鬥骨架，登場以佩劍及長緞辨識。
  if (foe.id === 'spar_chapter_20_warden') return 'nvcike';
  const look = regionalBosses.includes(foe.id) ? foe.id : campaignLooks[foe.look] ?? 'peak_boss';
  return storm && look === 'road_boss' ? 'road_storm' : look;
}
