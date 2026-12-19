/** 匯出全部過月事件文字（id、分組、開場、選項、結果），供文案通檢用。用法：vite-node scripts/dumpEventText.mts <輸出.json> */
import { writeFileSync } from 'fs';
import { lookupEventBody } from '../data/events/eventBodies';
import { NATURE_ARC_EVENTS } from '../data/events/natureArcs';
import { PLAYABILITY_EVENTS } from '../data/events/playabilityPack';
import { LANTERN_STORY_EVENTS } from '../core/life/lanternStory';
import { ORDINARY_EVENTS } from '../data/events/ordinary';
import { EVENT_CATALOG } from '../data/events/catalog';
import { INJURY_CURE_EVENTS } from '../data/events/injuryCures';
import { SECRET_ART_EVENTS } from '../data/events/secretArts';
import { BOSS_ENCOUNTER_EVENTS } from '../data/events/bossEncounters';
import { PRACTICE_WANDER_EVENTS } from '../data/events/practiceWander';
import { JIANGHU_EXTRA_EVENTS } from '../data/events/jianghuExtra100';
import { ROAD_ENCOUNTER_EVENTS } from '../data/events/roadEncounters';
import { JINYONG_SPECIAL_EVENTS, JINYONG_ORDINARY_EVENTS } from '../data/events/jinyongTropes';
import { RANDOM_PACK_EVENTS } from '../core/life/packAdapter';
import { REALM_PACK_EVENTS } from '../data/events/realmPack';
import { lookupNarrateOverride } from '../data/events/narrateOverrides';

const groups: [string, any[]][] = [
  ['ordinary', ORDINARY_EVENTS], ['catalog', EVENT_CATALOG], ['jianghuExtra', JIANGHU_EXTRA_EVENTS], ['jinyongSpecial', JINYONG_SPECIAL_EVENTS],
  ['jinyongOrdinary', JINYONG_ORDINARY_EVENTS], ['injury', INJURY_CURE_EVENTS], ['secretArts', SECRET_ART_EVENTS], ['practice', PRACTICE_WANDER_EVENTS],
  ['road', ROAD_ENCOUNTER_EVENTS], ['boss', BOSS_ENCOUNTER_EVENTS], ['pack', RANDOM_PACK_EVENTS], ['realm', REALM_PACK_EVENTS],
  ['nature', NATURE_ARC_EVENTS], ['playability', PLAYABILITY_EVENTS], ['lantern', LANTERN_STORY_EVENTS],
];
const out = groups.flatMap(([g, evs]) => evs.map(e => ({
  g, id: e.id, title: e.title, tags: e.tags ?? [], req: e.requirements ?? null,
  body: lookupEventBody(e.id) ?? e.body ?? '',
  choices: e.choices.map((c: any) => ({ id: c.id, text: c.text, results: c.outcomes.flatMap((o: any) => o.effects.filter((x: any) => x.type === 'narrate').map((x: any) => lookupNarrateOverride?.(e.id, c.id) ?? x.text)) })),
})));
writeFileSync(process.argv[2] ?? 'events.json', JSON.stringify(out, null, 1));
console.log(out.length);
