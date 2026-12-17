import { expect, it } from 'vitest';
import { pickBgmScene, resolveBgmTrack } from '../src/audio/bgmScene';
import { BGM_TRACKS } from '../data/redesign/bgmParams';

it('test_bgm_scene_多個畫面開住_揀最優先', () => {
  expect(pickBgmScene([])).toBe('home');
  expect(pickBgmScene(['home', 'story'])).toBe('story');
  expect(pickBgmScene(['home', 'live', 'combat'])).toBe('combat');
  expect(pickBgmScene(['combat', 'boss'])).toBe('boss');
  expect(pickBgmScene(['live', 'wild'])).toBe('wild');
});

it('test_bgm_track_未有音檔_沿後備搵_全部冇就靜音', () => {
  expect(resolveBgmTrack('boss', new Set())?.file).toBe('boss.mp3');
  expect(resolveBgmTrack('boss', new Set(['boss.mp3']))?.file).toBe('combat.mp3');
  expect(resolveBgmTrack('boss', new Set(['boss.mp3', 'combat.mp3']))?.file).toBe('home.mp3');
  expect(resolveBgmTrack('wild', new Set(['wild.mp3', 'live.mp3']))?.file).toBe('home.mp3');
  expect(resolveBgmTrack('story', new Set(BGM_TRACKS.map(t => t.file)))).toBeNull();
});

it('test_bgm_tracks_每個場景都有曲目_音量喺零至一', () => {
  for (const s of ['home', 'combat', 'boss', 'story', 'live', 'wild'] as const) {
    const t = BGM_TRACKS.find(x => x.scene === s)!;
    expect(t.gain).toBeGreaterThan(0);
    expect(t.gain).toBeLessThanOrEqual(1);
  }
});
