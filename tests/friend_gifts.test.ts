import { expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { settleFriendGifts } from '../core/life/friendGifts';
import { awardSparJade } from '../core/life/sparGate';
import { FRIEND_GIFT_ENERGY } from '../data/redesign/friendGiftParams';
import { SPAR_GATE_FIRST_JADE } from '../data/redesign/gateParams';
import { JADE_PER_SPAR_SCENE } from '../data/redesign/testParams';
import { EVENT_ART_CODES, READY, eventArtCode, eventArtUrl } from '../src/ui/eventArt';
import { lookupEvent } from '../core/life/eventEngine';
import { existsSync } from 'node:fs';

const NOW = Date.UTC(2027, 0, 2);

it('好友禮按今日份數補差額，重讀及遲到回覆不重派', () => {
  const s = createNewLife({ seed: 42 });
  expect(settleFriendGifts(s, '2027-01-02', 2, NOW)).toBe(2 * FRIEND_GIFT_ENERGY);
  const energy = s.court!.energy;
  expect(settleFriendGifts(s, '2027-01-02', 2, NOW)).toBe(0);
  expect(settleFriendGifts(s, '2027-01-02', 5, NOW)).toBe(3 * FRIEND_GIFT_ENERGY);
  expect(settleFriendGifts(s, '2027-01-01', 5, NOW)).toBe(0);
  expect(settleFriendGifts(s, 'bad', 5, NOW)).toBe(0);
  expect(settleFriendGifts(s, '2027-01-03', 1, NOW)).toBe(FRIEND_GIFT_ENERGY);
  expect(s.court!.energy).toBe(energy + 4 * FRIEND_GIFT_ENERGY);
});
it('關主歷來首勝加發玉石，轉世後只得過關玉石', () => {
  const s = createNewLife({ seed: 42 });
  expect(awardSparJade(s, 9)).toBe(0);
  expect(awardSparJade(s, 10)).toBe(JADE_PER_SPAR_SCENE);
  expect(awardSparJade(s, 20)).toBe(JADE_PER_SPAR_SCENE + SPAR_GATE_FIRST_JADE);
  expect(awardSparJade(s, 20)).toBe(0);
  s.character.flags.spar_jade_stage = 0;
  expect(awardSparJade(s, 20)).toBe(JADE_PER_SPAR_SCENE);
});
it('開局事件專圖：事件存在，標明已有的圖必有檔案，未有則用原橫幅', () => {
  expect(new Set(EVENT_ART_CODES).size).toBe(20);
  expect(eventArtCode('arc_visit_arc_shen_heal_3')).toBe('shen_clinic');
  for (const id of ['boss_wandering_monk', 'realm_0_well_echo', 'road_bandit_pass', 'rumor_iron', 'road_drunk_challenge']) { expect(lookupEvent(id)).toBeDefined(); expect(eventArtCode(id)).toBeTruthy(); }
  for (const code of READY) expect(existsSync(`public/ink/art/events/first/${code}.webp`)).toBe(true);
  if (!READY.has('well_echo')) expect(eventArtUrl('realm_0_well_echo')).toBeNull();
});
