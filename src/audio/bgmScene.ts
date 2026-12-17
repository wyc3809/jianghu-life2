import { BGM_PRIORITY, BGM_TRACKS, type BgmScene, type BgmTrack } from '@data/redesign/bgmParams';

/** 開住嘅畫面入面揀最優先嗰個；冇就鎮居 */
export function pickBgmScene(active: Iterable<BgmScene>): BgmScene {
  const set = new Set(active);
  return BGM_PRIORITY.find(s => set.has(s)) ?? 'home';
}

/** 場景對應嘅曲目：音檔讀唔到（missing）就沿 fallback 搵，全部冇就 null */
export function resolveBgmTrack(scene: BgmScene, missing: ReadonlySet<string>): BgmTrack | null {
  const seen = new Set<BgmScene>();
  let s: BgmScene | undefined = scene;
  while (s && !seen.has(s)) {
    seen.add(s);
    const t = BGM_TRACKS.find(x => x.scene === s);
    if (t && !missing.has(t.file)) return t;
    s = t?.fallback;
  }
  return null;
}
