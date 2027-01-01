/** 雙章餘波連載：每條故事用邊幅橫幅。專屬插畫到手後喺呢度換（prompt 見 production/prompts/雙章餘波插畫-prompt.md）。 */
import type { AiEventBannerId } from './inkAiCatalog';

const BANNERS: Record<string, AiEventBannerId> = {
  empty_yard: 'courtyard', goose_brocade: 'bridge-mist', seven_jars: 'rain-inn', aman_pole: 'lonely-boat', iron_mask: 'sword-road',
  ash_iron: 'market', missing_herb: 'mountain-road', blank_letter: 'market', two_clinics: 'market', old_sandbag: 'bamboo-practice',
  ferryman_son: 'lonely-boat', locust_pit: 'courtyard', station_wall: 'mountain-road', empty_escort: 'mountain-road', broken_plaque: 'sect-gate',
  black_wind: 'mountain-road', old_master: 'legacy-stele', forger: 'market', pass_horse: 'bridge-mist', empty_sheath: 'legacy-stele',
};

/** 事件 id（af_<故事>_<幕>）對應橫幅；唔係連載就回傳 undefined */
export function aftermathBanner(eventId: string): AiEventBannerId | undefined {
  const m = /^af_(.+)_\d+$/.exec(eventId);
  return m ? BANNERS[m[1]!] : undefined;
}
