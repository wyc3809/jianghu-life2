/** 打擊分級（2027-01-02）：普通招唔震、暴擊細震、蓄力重擊中震、擊倒首領先停格慢鏡。只影響演出。 */
/** 全屏戰鬥：呢個強度以下唔震，免得下下都震、重擊冇分別 */
const BATTLE_SHAKE_FLOOR = 5;
const BATTLE_SHAKE_MAX = 10;

/** 擊倒首領：停格、慢鏡同鏡頭推近（現實秒） */
export const FINISHER = { freeze: 0.24, slow: 0.35, slowFor: 1.1, shake: 13, zoom: 0.14, camera: 1.5 } as const;
/** 首領氣血第一次跌到呢個比例：一下慢鏡 */
export const FOE_LOW = { ratio: 0.2, slow: 0.4, slowFor: 0.5, darken: 0.2 } as const;

/** 主畫面演武台沿用原本震幅；全屏戰鬥只留重擊以上 */
export function battleShake(raw: number): number {
  return raw <= BATTLE_SHAKE_FLOOR ? 0 : Math.min(BATTLE_SHAKE_MAX, (raw - 4) * 1.1);
}

/** 擊倒鏡頭：快推近、慢拉返；回傳放大比例 */
export function finisherZoom(age: number): number {
  if (age < 0 || age >= FINISHER.camera) return 1;
  const p = age / FINISHER.camera;
  const k = p < 0.12 ? p / 0.12 : p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
  return 1 + FINISHER.zoom * k * k * (3 - 2 * k);
}
