/**
 * 交手結算卡文字（2026-12-20 玩家要求）：唔再列逐招戰報（對勢、傷害倍數、偏咗），
 * 同其他交手結算一樣，只留結束嗰句之後嘅結果同獎勵。
 */
/** 交手結束嗰句 */
export const COMBAT_OUTCOME = /你戰勝了|戰勝|你敗於|敗於|力竭|逃離成功|跪地求饒/;

/** 只留結束句起嘅內容；搵唔到結束句就留最後三句 */
export function combatOutcomeLines(logs: string[]): string[] {
  const at = logs.findIndex((l) => COMBAT_OUTCOME.test(l));
  return at >= 0 ? logs.slice(at) : logs.slice(-3);
}
