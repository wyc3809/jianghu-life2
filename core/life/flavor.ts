import { recomputeCapBonuses } from './equipment';
import type { LifeCharacter, LifeGameState, WuxiaAttribute } from '@interfaces/lifeEngine';
import { pushMoment } from './moments';
import { headProgressFactor } from './injuryMath';
import { getRng } from '@core/random';
import {
  ensureSkillRanks,
  grantSkillRank,
  PRACTICE_PROGRESS_WEIGHT,
  rankName,
  rollAdvanceNeed,
} from './martialRanks';
import { isRetiredArt } from '@data/redesign/artRoster';
import { canonicalSkillId, formatSkillLine, getSkillDef, skillKindLabel, skillLabel } from '@data/skills/catalog';
import { learnSkillDeltaChip, LEARN_SKILL_MARKER, RANK_UP_MARKER } from './playerText';
import { syncAchievements } from './achievements';
import { gainJianghuPrestige } from './jianghuPrestige';

/** 定性描述：氣血／內力／財帛／名望／疲勞／五維／天下 */
export function vitalHealthLabel(c: LifeCharacter): string {
  const r = c.health / Math.max(1, c.maxHealth);
  if (r > 0.85) return '氣血充盈';
  if (r > 0.6) return '氣色尚可';
  if (r > 0.35) return '氣血虧損';
  if (r > 0.15) return '氣息奄奄';
  return '命懸一線';
}

export function vitalQiLabel(c: LifeCharacter): string {
  const r = (c.qi ?? 0) / Math.max(1, c.maxQi ?? 1);
  if (r > 0.85) return '內息悠長';
  if (r > 0.55) return '內力平穩';
  if (r > 0.3) return '內息不足';
  return '真氣枯竭';
}

export function moneyLabel(n: number): string {
  if (n < 10) return '囊中羞澀';
  if (n < 40) return '僅夠盤纏';
  if (n < 120) return '尚可度日';
  if (n < 300) return '略有積蓄';
  if (n < 800) return '家資殷實';
  return '富甲一方';
}

export function reputationLabel(n: number): string {
  if (n < 5) return '籍籍無名';
  if (n < 20) return '略有微名';
  if (n < 50) return '聲名漸起';
  if (n < 100) return '名動一方';
  return '威震江湖';
}

export function actionPointsLabel(n: number): string {
  if (n < 20) return '力竭難支';
  if (n < 45) return '身心勞頓';
  if (n < 70) return '略感疲憊';
  return '精神飽滿';
}

export function attrLabel(n: number): string {
  if (n < 25) return '薄弱';
  if (n < 45) return '平常';
  if (n < 65) return '不俗';
  if (n < 80) return '出眾';
  return '卓絕';
}

export function worldTone(n: number, kind: 'order' | 'danger' | 'economy' | 'rumors'): string {
  if (kind === 'order') {
    if (n >= 70) return '海晏河清';
    if (n >= 45) return '秩序尚存';
    if (n >= 25) return '綱紀鬆弛';
    return '亂象四起';
  }
  if (kind === 'danger') {
    if (n >= 70) return '刀光密布';
    if (n >= 45) return '風波隱現';
    if (n >= 25) return '大致平穩';
    return '太平無事';
  }
  if (kind === 'economy') {
    if (n >= 70) return '市面繁榮';
    if (n >= 45) return '買賣尚可';
    if (n >= 25) return '民生拮据';
    return '百業凋敝';
  }
  if (n >= 70) return '流言如潮';
  if (n >= 45) return '傳聞紛紜';
  if (n >= 25) return '偶有耳語';
  return '風平浪靜';
}

export function overallMartialLabel(c: LifeCharacter): string {
  const ranks = Object.values(ensureSkillRanks(c.skillRanks));
  if (!ranks.length) return '尚未入門';
  const best = Math.max(...ranks);
  return rankName(best);
}

export function skillDisplay(c: LifeCharacter, skillId: string): string {
  const ranks = ensureSkillRanks(c.skillRanks);
  const r = ranks[skillId] ?? 0;
  return formatSkillLine(skillId, r);
}

/** 結果／日誌去數值化 */
export function mystifyLine(line: string): string {
  let s = line;
  s = s.replace(/[＋+\-]?\d+(\.\d+)?%?/g, '');
  s = s.replace(/（現\s*）/g, '');
  s = s.replace(/（上限\s*）/g, '');
  s = s.replace(/銀兩[＋+\-]*/g, '財帛有變·');
  s = s.replace(/氣血[＋+\-]*/g, '氣血有變·');
  s = s.replace(/名望[＋+\-]*/g, '名望有變·');
  s = s.replace(/武學[＋+\-]*/g, '武學有感·');
  s = s.replace(/內息[＋+\-]*/g, '內息有變·');
  s = s.replace(/內力上限[＋+\-]*/g, '內力境界有進·');
  s = s.replace(/氣血上限[＋+\-]*/g, '體魄有進·');
  s = s.replace(/疲勞[＋+\-]*/g, '疲態更甚·');
  s = s.replace(/·+/g, '·').replace(/\s{2,}/g, ' ').trim();
  s = s.replace(/^[·\s]+|[·\s]+$/g, '');
  if (!s || /^[·\s]*$/.test(s)) return '事情已有進展。';
  return s;
}

export function mystifyLines(lines: string[]): string[] {
  return lines.map(mystifyLine).filter(Boolean);
}

export function deltaMoney(amount: number): string {
  if (amount > 20) return '獲了一筆盤纏';
  if (amount > 0) return '略有進項';
  if (amount < -20) return '破費不小';
  if (amount < 0) return '破費了一些';
  return '';
}

export function deltaHealth(amount: number): string {
  if (amount > 15) return '氣色大好';
  if (amount > 0) return '略有恢復';
  if (amount < -20) return '受傷不輕';
  if (amount < 0) return '吃了些虧';
  return '';
}

export function deltaRep(amount: number): string {
  if (amount > 0) return '名聲稍振';
  if (amount < 0) return '名譽受損';
  return '';
}

/**
 * 修煉／實戰累積進度；達門檻才進階（戰鬥約 10–30／50–60／90–120 次，修煉較慢）
 */
export function tryAdvanceSkill(
  state: LifeGameState,
  skillId: string,
  source: 'practice' | 'combat',
  advanceRng?: Parameters<typeof rollAdvanceNeed>[1],
  /** 直接指定進度（書頁研習） */
  fixedGain?: number,
): string | null {
  const c = state.character;
  c.skillRanks = ensureSkillRanks(c.skillRanks);
  if (!c.skillProgress) c.skillProgress = {};
  if (!c.skillAdvanceNeed) c.skillAdvanceNeed = {};
  grantSkillRank(c.skillRanks, skillId);
  const rank = c.skillRanks[skillId] ?? 0;
  if (rank >= 3) return null;

  const rng = advanceRng ?? getRng();
  if (c.skillAdvanceNeed[skillId] === undefined) {
    c.skillAdvanceNeed[skillId] = rollAdvanceNeed(rank, rng);
  }
  // 頭部傷：領悟進度按比例扣
  const gain = fixedGain ?? (source === 'combat' ? 1 : PRACTICE_PROGRESS_WEIGHT) * headProgressFactor(c);
  c.skillProgress[skillId] = (c.skillProgress[skillId] ?? 0) + gain;

  const need = c.skillAdvanceNeed[skillId] ?? rollAdvanceNeed(rank, rng);
  if ((c.skillProgress[skillId] ?? 0) < need) return null;

  c.skillRanks[skillId] = rank + 1;
  recomputeCapBonuses(c);
  c.skillProgress[skillId] = 0;
  const nextRank = rank + 1;
  c.skillAdvanceNeed[skillId] =
    rollAdvanceNeed(nextRank, rng);
  c.martial += 2 + rank;
  const name = skillLabel(skillId);
  const next = rankName(nextRank);
  // 突破儀式感：短敘事 + 朱砂印語感（UI 會蓋「定／修」）
  const rites = [
    `燭花爆了一下。「${name}」進至「${next}」。你跪坐片刻，像給自己蓋了一印。`,
    `砂袋停了。「${name}」到了「${next}」。窗外風聲變細，招式卻沉了。`,
    `你把「${name}」練到「${next}」。袖口破了，心口反而定了。`,
  ];
  const prestigeGain = gainJianghuPrestige(state, 10);
  const prestigeSuffix = prestigeGain.length ? ` ${prestigeGain.join(' ')}` : '';
  return `${RANK_UP_MARKER}「打通任督」——${rites[nextRank % rites.length]!}${prestigeSuffix}`;
}

/** 對已學武學隨機挑一門嘗試進階 */
export function tryAdvanceRandomSkill(
  state: LifeGameState,
  source: 'practice' | 'combat',
): string | null {
  const c = state.character;
  const list = c.skills.filter((id) => id && id !== '基礎吐納');
  const pool = list.length ? list : c.skills;
  if (!pool.length) return null;
  const rng = getRng();
  return tryAdvanceSkill(state, rng.pick(pool), source);
}

export type LearnSkillResult = {
  story: string;
  delta: string | null;
  isNew: boolean;
  achievements: string[];
};

function resolveLearnDisplayName(skillId: string, displayName?: string): string {
  const canonical = skillLabel(skillId);
  if (!displayName || /外門武學$/.test(displayName.trim())) return canonical;
  if (/[\u4e00-\u9fff]/.test(displayName)) return displayName.trim();
  return canonical;
}

function learnSkillProse(
  rng: ReturnType<typeof getRng>,
  skillId: string,
  displayName: string,
  isNew: boolean,
): string {
  const def = getSkillDef(skillId);
  const kind = def ? skillKindLabel(def.kind) : '武學';
  const rank = rankName(0);
  const flavor = def?.flavor?.trim();
  const moveName = def?.move?.name;

  if (!isNew) {
    return `${LEARN_SKILL_MARKER}你已通「${displayName}」，此番又溫習一輪，${rank}之基更穩，${kind}更熟。`;
  }

  const openers: Record<string, string[]> = {
    external: [
      '勁路忽然貫通，',
      '一招一式入懷，',
      '腕底記住新招，',
    ],
    internal: [
      '丹田微震，',
      '內息歸元，',
      '經脈間多了一條路，',
    ],
    qinggong: [
      '步法較先前輕快，',
      '身法初成，',
      '風聲在耳畔換了調子，',
    ],
  };
  const closers: Record<string, string[]> = {
    external: [
      '從此交手，多了一路變化。',
      '你空演半遍，知這套功夫已真正屬於自己。',
      '江湖路又寬三分——這是值得銘記的一日。',
    ],
    internal: [
      '氣息綿長，後勁更足。',
      '心口像多了一盞長明燈，內功又深一層。',
      '這份內功，會陪你走很長的路。',
    ],
    qinggong: [
      '天地似寬了一線，身法已不同。',
      '你借風試步，知身法已入身。',
      '從此趕路、脫身，都多了一分把握。',
    ],
  };
  const kindKey = def?.kind ?? 'external';
  const opener = rng.pick(openers[kindKey] ?? openers.external);
  const closer = rng.pick(closers[kindKey] ?? closers.external);
  const moveBit = moveName && def?.kind === 'external' ? ` 可出招式「${moveName}」。` : '';
  const flavorBit = flavor ? `${flavor} ` : '';
  return `${LEARN_SKILL_MARKER}${opener}你正式悟得「${displayName}」（${kind}·${rank}）。${flavorBit}${closer}${moveBit}`;
}

/** 習得或溫習武學：回傳慶賀敘事與消長芯片 */
export function applyLearnMartialArt(
  state: LifeGameState,
  skillId: string,
  displayName?: string,
): LearnSkillResult {
  const c = state.character;
  // 收起嘅武學：改傳對應嘅保留武學，名亦跟住改
  if (isRetiredArt(skillId)) { skillId = canonicalSkillId(skillId); displayName = undefined; }
  const rng = getRng();
  c.skillRanks = ensureSkillRanks(c.skillRanks);
  const isNew = !c.skills.includes(skillId);
  if (isNew) c.skills.push(skillId);
  grantSkillRank(c.skillRanks, skillId, 0);
  if (!c.skillProgress) c.skillProgress = {};
  if (!c.skillAdvanceNeed) c.skillAdvanceNeed = {};
  c.skillProgress[skillId] = c.skillProgress[skillId] ?? 0;
  if (c.skillAdvanceNeed[skillId] === undefined) {
    c.skillAdvanceNeed[skillId] = rollAdvanceNeed(0, rng);
  }
  const label = resolveLearnDisplayName(skillId, displayName);
  const prestigeLines = isNew ? gainJianghuPrestige(state, 15) : [];
  if (isNew) pushMoment(state, { kind: 'learn', name: label });
  return {
    story: learnSkillProse(rng, skillId, label, isNew),
    delta: isNew ? learnSkillDeltaChip(skillId, label) : null,
    isNew,
    achievements: [...syncAchievements(state), ...prestigeLines],
  };
}

export function learnMartialArt(state: LifeGameState, skillId: string, displayName?: string): string {
  return applyLearnMartialArt(state, skillId, displayName).story;
}

export const ATTR_FEEL: Record<WuxiaAttribute, string> = {
  genGu: '根骨',
  wuXing: '悟性',
  fuYuan: '福緣',
  meiLi: '魅力',
  danShi: '膽識',
};
