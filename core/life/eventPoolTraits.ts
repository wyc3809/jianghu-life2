import type { GameEvent } from '@interfaces/lifeEngine';
import { BASE_EVENT_COPY_TRAITS } from '@data/events/eventPoolTraits';
import { getEventPatch } from './eventOverrides';

const PATTERNS = {
  revenge: /仇|怨|報|宿敵|血債/,
  fame: /名|擂|論劍|傳聞|揚名/,
  master: /師|傳功|秘籍|殘譜|山門/,
  wealth: /銀|當|商|貨|財/,
  reclusion: /靜|避|閑|淡|雨窗/,
  clan: /家|父|母|子|族|歸/,
  dark: /偷|騙|毒|搶|勒索|滅口|黑|賊/,
  market: /銀|當|商|市|貨/,
  helpful: /助|救|義|護送|調停/,
  cruel: /搶|殺|勒索|欺/,
  secretive: /偷|騙|毒|搶|訛|栽贓|陰謀|勒索|滅口/,
  generous: /交還|行善|施捨/,
  violent: /威脅|滅|血/,
} as const;

export type EventCopyTrait = keyof typeof PATTERNS;
const THEME_TRAITS = new Set<EventCopyTrait>(['revenge', 'fame', 'master', 'wealth', 'reclusion', 'clan']);

/** 舊事件文案改寫時，池嘅題眼同心性權重按上線前嘅分類處理。 */
export function eventHasCopyTrait(event: GameEvent, trait: EventCopyTrait): boolean {
  const traits = BASE_EVENT_COPY_TRAITS[event.id];
  const patch = getEventPatch(event.id);
  if (traits && patch?.body === undefined && patch?.title === undefined) return traits.includes(trait);
  const copy = `${event.title}${event.body ?? ''}`;
  return PATTERNS[trait].test(THEME_TRAITS.has(trait) ? copy + event.id : copy);
}
