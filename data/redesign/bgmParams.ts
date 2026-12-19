/**
 * 背景音樂（2026-12-17 玩家揀：AI 出曲，鎮居、戰鬥、主線、同遊四類）。
 * 2026-12-19 玩家喺 OpenGameArt 試聽後揀定六首（CC0／CC-BY），轉檔放 public/audio/bgm/<file>；
 * 未有檔案嗰首自動用 fallback，再冇就靜音。CC-BY 要喺設定頁列出作者（BGM_CREDITS）。
 */
export type BgmScene = 'home' | 'combat' | 'boss' | 'story' | 'live' | 'wild';

export interface BgmTrack {
  scene: BgmScene;
  /** public/audio/bgm/ 下檔名 */
  file: string;
  /** 該首相對音量（0–1），用嚟拉平唔同曲目嘅響度 */
  gain: number;
  /** 未有音檔時改播邊個場景 */
  fallback?: BgmScene;
}

/** 曲目出處（設定頁「音樂鳴謝」逐首列出；CC-BY 授權規定要寫作者同出處） */
export interface BgmCredit { scene: BgmScene; title: string; author: string; license: string; url: string }

export const BGM_CREDITS: readonly BgmCredit[] = [
  { scene: 'home', title: 'RPG - Misty Mountains', author: 'Hitctrl', license: 'CC-BY 3.0', url: 'https://opengameart.org/content/rpg-misty-mountains' },
  { scene: 'story', title: 'Liyan', author: 'elerya', license: 'CC-BY 3.0', url: 'https://opengameart.org/content/liyan' },
  { scene: 'combat', title: 'Samurai', author: 'TAD', license: 'CC-BY 4.0', url: 'https://opengameart.org/content/samurai' },
  { scene: 'boss', title: 'Taiko Drums (Seamless Loop)', author: 'jobro', license: 'CC-BY 3.0', url: 'https://opengameart.org/content/taiko-drums-seamless-loop' },
  { scene: 'live', title: 'Asian Oriental 1', author: 'Tozan', license: 'CC0', url: 'https://opengameart.org/content/asianoriental1' },
  { scene: 'wild', title: 'Mysterious Sparrow Lake', author: 'Tozan', license: 'CC0', url: 'https://opengameart.org/content/mysterious-sparrow-lake' },
];

export const BGM_TRACKS: readonly BgmTrack[] = [
  { scene: 'home', file: 'home.mp3', gain: 0.55 },
  { scene: 'combat', file: 'combat.mp3', gain: 0.6, fallback: 'home' },
  { scene: 'boss', file: 'boss.mp3', gain: 0.65, fallback: 'combat' },
  { scene: 'story', file: 'story.mp3', gain: 0.5, fallback: 'home' },
  { scene: 'live', file: 'live.mp3', gain: 0.55, fallback: 'home' },
  { scene: 'wild', file: 'wild.mp3', gain: 0.6, fallback: 'live' },
];

/** 多個畫面同時開住時，排前嘅優先（首領 > 交手 > 主線 > 野外 > 同遊 > 鎮居） */
export const BGM_PRIORITY: readonly BgmScene[] = ['boss', 'combat', 'story', 'wild', 'live', 'home'];
/** 換曲淡入淡出（毫秒） */
export const BGM_CROSSFADE_MS = 1400;
/** 音樂總音量上限（再乘設定頁音樂音量 0–100%） */
export const BGM_MASTER = 0.8;
