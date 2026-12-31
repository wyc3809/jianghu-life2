/** 演武台固定難度。只按關數選段，不讀戰力、付費或連敗紀錄。 */
const phases = [
  { from: 1, hp: 1, hint: '' },
  { from: 21, hp: 1.04, hint: '換利器，披厚甲' },
  { from: 41, hp: 1.06, hint: '察破綻，換招式' },
  { from: 81, hp: 1.08, hint: '破境界，強兵甲' },
  { from: 141, hp: 1.10, hint: '兩門熟招輪攻' },
  { from: 201, hp: 1.12, hint: '三門熟招輪攻' },
] as const;

export function sparPhase(stage: number) {
  for (let i = phases.length - 1; i > 0; i--) {
    if (stage >= phases[i]!.from) return phases[i]!;
  }
  return phases[0];
}

export function sparGateFactor(stage: number) {
  // 此關本身已有里程碑倍率，保留原血量，讓破甲後的追擊有發揮空間。
  return stage === 150 || stage % 10 !== 0 ? 1 : sparPhase(stage).hp;
}

export interface SparTraining {
  attack: number;
  defense: number;
  tier: number;
}

/** 只計本場對此敵實際使過的武學。各項相加，避免複利放大。 */
export function sparStrikeFactor(stage: number, training: SparTraining | undefined,
  artsUsed: number, exploited: boolean, broken: boolean) {
  if (stage <= 20) return 1;
  let bonus = 0;
  if (training) {
    bonus += Math.min(40, Math.max(0, training.attack)) / 2000;
    bonus += Math.min(40, Math.max(0, training.defense)) / 2000;
    if (stage >= 81) bonus += Math.min(5, Math.max(0, training.tier - 7)) / 100;
  }
  if (stage >= 41 && exploited) bonus += stage >= 201 ? .3 : .2;
  if (stage >= 141 && artsUsed >= 2) bonus += .10;
  if (stage >= 201 && artsUsed >= 3) bonus += .08;
  if (stage === 150 && broken) bonus += .25;
  return 1 + bonus;
}
