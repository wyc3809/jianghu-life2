/**
 * 氣血顯示倍率（2026-12-20 玩家要求：玩家氣血要同敵人同一層次）。
 *
 * 攻擊早已按境界倍率（SPAR_TIER_SCALE）放大，氣血就一直用原始數，所以化境玩家得千幾血、
 * 演武敵人卻有幾萬血。改為：氣血同所有打落玩家身上嘅傷害、回血一齊乘同一個境界倍率。
 * 因為三者同時乘，勝負、回合數同難度完全唔變；存檔仍然記原始數，只係顯示放大。
 *
 * 公式：倍率 S = SPAR_TIER_SCALE ^ (境界 + 段數 / 4)；顯示氣血 = round(原始氣血 × S)。
 */
import { SPAR_TIER_SCALE, SPAR_WEAPON_ATK_MUL } from './sparDuel';

/** 最少要有嘅欄位：境界同段數 */
export interface HpScaleSource {
  cultivation?: { tier?: number; stage?: number } | null;
}

/** 氣血顯示倍率；同演武攻擊倍率一致 */
export function hpScale(c: HpScaleSource | null | undefined): number {
  const tier = Math.max(0, Math.floor(c?.cultivation?.tier ?? 0));
  const stage = Math.max(0, c?.cultivation?.stage ?? 0);
  return SPAR_TIER_SCALE ** (tier + stage / 4);
}

/** 原始氣血（或打落玩家嘅傷害、回血）→ 顯示數 */
export function hpView(n: number, c: HpScaleSource | null | undefined): number {
  return Math.round(n * hpScale(c));
}

/** 同一個倍率直接乘（已經計好倍率時用） */
export function hpBy(n: number, scale: number): number {
  return Math.round(n * scale);
}

/**
 * 結算／事件字句入面嘅氣血、內力數字換成顯示數：
 * 「氣血＋12」「氣血－5」「氣血上限＋30（現 1770）」「（氣血－8）」「內力上限＋20」「內息＋5」「上限 300」。
 * 內力同氣血用同一個倍率（2026-12-20：內力跟氣血一齊放大）。
 */
export function scaleHpText(text: string, scale: number): string {
  if (scale === 1 || !/氣血|內力|內息/.test(text)) return text;
  return text
    .replace(/((?:氣血|內力|內息)(?:上限)?\s*[＋+－\-−]\s*)(\d+)/g, (_m, head: string, n: string) => `${head}${hpBy(Number(n), scale)}`)
    .replace(/((?:氣血|內力)上限[^（(]*[（(]現\s*)(\d+)/g, (_m, head: string, n: string) => `${head}${hpBy(Number(n), scale)}`)
    .replace(/(內力有進（上限\s*)(\d+)/g, (_m, head: string, n: string) => `${head}${hpBy(Number(n), scale)}`);
}

/**
 * 交手重播換成顯示數：玩家方氣血同打落玩家嘅傷害 × 玩家倍率；對手方 × 對手倍率。
 * 事件敵人嘅氣血本身跟玩家計，兩邊都用玩家倍率；演武／世界首領敵人已經係大數，對手倍率用 1。
 */
export function scaleReplay<R extends {
  playerMaxHp: number; foeMaxHp: number; startPlayerHp: number; startFoeHp: number;
  rounds: { round: number; hits: { side: 'player' | 'foe'; damage: number; playerHp: number; foeHp: number }[] }[];
}>(replay: R, playerScale: number, foeScale: number): R {
  if (playerScale === 1 && foeScale === 1) return replay;
  return {
    ...replay,
    playerMaxHp: hpBy(replay.playerMaxHp, playerScale),
    foeMaxHp: hpBy(replay.foeMaxHp, foeScale),
    startPlayerHp: hpBy(replay.startPlayerHp, playerScale),
    startFoeHp: hpBy(replay.startFoeHp, foeScale),
    rounds: replay.rounds.map((r) => ({
      ...r,
      hits: r.hits.map((h) => ({
        ...h,
        damage: hpBy(h.damage, h.side === 'player' ? foeScale : playerScale),
        playerHp: hpBy(h.playerHp, playerScale),
        foeHp: hpBy(h.foeHp, foeScale),
      })),
    })),
  };
}

/**
 * 裝備數值顯示實際效果（2026-12-20 玩家要求）：
 * 攻擊 = 基礎 × SPAR_WEAPON_ATK_MUL × 境界倍率；氣血 = 基礎 × 境界倍率；其餘照原數。
 */
export function gearShownValue(label: string, n: number, scale: number): number {
  if (label === '攻擊') return Math.round(n * SPAR_WEAPON_ATK_MUL * scale);
  if (label === '氣血' || label === '內力') return hpBy(n, scale);
  return n;
}

/** 「攻擊＋20」「氣血＋50」等裝備字句換成實際效果 */
export function gearShownLine(line: string, scale: number): string {
  return line.replace(/^(攻擊|氣血|內力)([＋+－\-−])(\d+)$/u, (_m, label: string, sign: string, n: string) => `${label}${sign}${gearShownValue(label, Number(n), scale)}`);
}
