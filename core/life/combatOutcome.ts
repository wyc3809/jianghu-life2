/** 結算只由正式勝負句開始；舊紀錄欠結果時，唔好用最後幾招補位。 */
const COMBAT_OUTCOME = /^(你戰勝了|你敗於|你力竭倒地|你足尖一點.*逃離成功)|見大勢已去，跪地求饒！$/;
export function combatOutcomeLines(logs: string[]): string[] {
  const at = logs.findIndex(line => COMBAT_OUTCOME.test(line));
  return at < 0 ? [] : logs.slice(at);
}
