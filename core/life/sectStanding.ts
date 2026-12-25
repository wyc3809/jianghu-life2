import type { LifeGameState } from '@interfaces/lifeEngine';
import { getSectContent, listSectArts, MAX_SECT_STANDING, sectStandingName, artForStanding } from '@data/content/packs';
import { getSkillDef, skillLabel } from '@data/skills/catalog';
import { hasVolumes, VOLUME_COUNT } from '@data/skills/volumes';
import {
  SECT_PROMOTION_CONTRIB, SECT_PROMOTION_TIER, SECT_SECRET_RANKS, SECT_TRIAL_FOES,
} from '@data/redesign/sectParams';
import { applyLearnMartialArt } from './flavor';
import { grantVolume, ownedVolumes } from './volumes';
import { startCombat } from './combat';
import { secretFlag, secretMult, sectRankBonus } from './sectArtBonus';

/**
 * 門派地位（2026-12-24 改版）：門務、比武、捐獻只加「門派貢獻」；
 * 貢獻同境界都夠，先可以挑戰「晉升考核」，贏咗先升級。
 * 升級送本派外功卷（掌門時七卷齊）、長老／掌門開秘傳。
 */

export function ensureSectStanding(c: LifeGameState['character']): number {
  if (typeof c.sectStanding !== 'number' || Number.isNaN(c.sectStanding)) {
    c.sectStanding = 0;
  }
  return c.sectStanding;
}

/** 門派貢獻（舊存檔冇呢個數：由現職級門檻起計） */
export function sectContribution(state: LifeGameState): number {
  const c = state.character;
  const raw = Number(c.flags.sect_contrib);
  if (Number.isFinite(raw)) return Math.max(0, Math.floor(raw));
  return SECT_PROMOTION_CONTRIB[Math.min(MAX_SECT_STANDING, ensureSectStanding(c))] ?? 0;
}

/** 加門派貢獻；返回結果字句（冇門派就 null） */
export function gainSectContribution(state: LifeGameState, amount: number): string | null {
  const c = state.character;
  if (!c.sectId || amount <= 0) return null;
  c.flags.sect_contrib = sectContribution(state) + Math.floor(amount);
  return `門派貢獻＋${Math.floor(amount)}`;
}

export interface SectTrialStatus {
  /** 下一級（已到掌門＝null） */
  next: number | null;
  contrib: number;
  needContrib: number;
  tier: number;
  needTier: number;
  ready: boolean;
}

export function sectTrialStatus(state: LifeGameState): SectTrialStatus {
  const c = state.character;
  const standing = ensureSectStanding(c);
  const contrib = sectContribution(state);
  const tier = Math.floor(c.cultivation?.tier ?? 0);
  if (!c.sectId || standing >= MAX_SECT_STANDING) {
    return { next: null, contrib, needContrib: 0, tier, needTier: 0, ready: false };
  }
  const next = standing + 1;
  const needContrib = SECT_PROMOTION_CONTRIB[next] ?? Infinity;
  const needTier = SECT_PROMOTION_TIER[next] ?? 99;
  return { next, contrib, needContrib, tier, needTier, ready: contrib >= needContrib && tier >= needTier };
}

/** 晉升考核唔得嘅原因；得就 null */
export function sectTrialBlockReason(state: LifeGameState): string | null {
  const st = sectTrialStatus(state);
  if (!state.character.sectId) return '你尚未拜入門派。';
  if (st.next === null) return '你已是掌門。';
  if (st.contrib < st.needContrib) return `門派貢獻 ${st.contrib}／${st.needContrib}`;
  if (st.tier < st.needTier) return `境界未到（升${sectStandingName(st.next)}需第 ${st.needTier} 境）`;
  return null;
}

export const SECT_TRIAL_EVENT = 'sect_trial';

/** 開始晉升考核（交手；切磋，唔傷人） */
export function startSectTrial(state: LifeGameState): string[] {
  if (sectTrialBlockReason(state) || state.pendingCombat) return [];
  const c = state.character;
  const next = sectTrialStatus(state).next!;
  const foe = SECT_TRIAL_FOES[next] ?? SECT_TRIAL_FOES[1]!;
  const sectName = getSectContent(c.sectId!)?.name ?? state.sects[c.sectId!]?.name ?? '門派';
  return startCombat(state, {
    source: 'event', title: `晉升考核 · ${sectStandingName(next)}`, foeName: `${sectName}${foe.name}`,
    foePower: foe.power, rewardOnWin: {}, rewardOnLose: {}, eventId: SECT_TRIAL_EVENT,
  });
}

/** 本派外功（有卷嘅） */
function sectExternals(sectId: string): string[] {
  return listSectArts(sectId).map((a) => a.skillId).filter((id) => getSkillDef(id)?.kind === 'external' && hasVolumes(id));
}

/** 升級送卷：按最缺嗰門補，升到掌門時已學嘅本派外功七卷齊 */
function grantSectVolumes(state: LifeGameState, newStanding: number): string[] {
  const c = state.character;
  const learned = sectExternals(c.sectId!).filter((id) => c.skills.includes(id));
  const missing = learned.flatMap((id) => {
    const have = ownedVolumes(c, id);
    return Array.from({ length: VOLUME_COUNT }, (_, i) => i + 1).filter((v) => !have.includes(v)).map((v) => [id, v] as const);
  });
  if (!missing.length) return [];
  const ranksLeft = Math.max(1, MAX_SECT_STANDING - newStanding + 1);
  const count = newStanding >= MAX_SECT_STANDING ? missing.length : Math.ceil(missing.length / ranksLeft);
  // 平均分：輪流由最缺嗰門開始
  missing.sort((a, b) => ownedVolumes(c, a[0]).length - ownedVolumes(c, b[0]).length || a[1] - b[1]);
  const given: string[] = [];
  for (const [id, v] of missing.slice(0, count)) if (grantVolume(c, id, v)) given.push(`${skillLabel(id)}卷${v}`);
  return given.length ? [`門中傳下${given.join('、')}。`] : [];
}

/** 長老、掌門：將一門未成秘傳、威力最低嘅本派外功升為秘傳 */
function grantSecret(state: LifeGameState, newStanding: number): string[] {
  const c = state.character;
  if (!SECT_SECRET_RANKS.includes(newStanding)) return [];
  const pick = sectExternals(c.sectId!)
    .filter((id) => c.skills.includes(id) && !c.flags[secretFlag(id)])
    .sort((a, b) => (getSkillDef(a)?.move?.power ?? 0) - (getSkillDef(b)?.move?.power ?? 0))[0];
  if (!pick) return [];
  c.flags[secretFlag(pick)] = true;
  return [`你得授本派秘傳，「${skillLabel(pick)}」威力大增。`];
}

/** 考核得勝：升一級、傳武學、送卷、秘傳 */
export function promoteSect(state: LifeGameState): string[] {
  const c = state.character;
  if (!c.sectId) return [];
  const standing = ensureSectStanding(c);
  if (standing >= MAX_SECT_STANDING) return [];
  c.sectStanding = standing + 1;
  const name = sectStandingName(c.sectStanding);
  const sectName = getSectContent(c.sectId)?.name ?? state.sects[c.sectId]?.name ?? '門派';
  const lines: string[] = [`${sectName}擢你為「${name}」。`];
  const artId = artForStanding(c.sectId, c.sectStanding);
  if (artId && !c.skills.includes(artId)) {
    const learned = applyLearnMartialArt(state, artId);
    lines.push(learned.story, ...learned.achievements);
  }
  lines.push(...grantSectVolumes(state, c.sectStanding), ...grantSecret(state, c.sectStanding));
  return lines.filter(Boolean);
}

export function teachSectArtForStanding(state: LifeGameState, standing: number): string | null {
  const c = state.character;
  if (!c.sectId) return null;
  const artId = artForStanding(c.sectId, standing);
  if (!artId || c.skills.includes(artId)) return null;
  const learned = applyLearnMartialArt(state, artId);
  return [learned.story, ...learned.achievements].filter(Boolean).join(' ') || null;
}

/** 門派頁畫面資料（2026-12-25 改版：地位印、貢獻進度、武學傳承階梯） */
export interface SectProgressView {
  standingName: string;
  standing: number;
  maxStanding: number;
  contrib: number;
  needContrib: number;
  nextName: string | null;
  needTier: number;
  tierOk: boolean;
  ready: boolean;
  bonusPct: number;
  trait: string;
  arts: { name: string; rankName: string; state: 'learned' | 'secret' | 'askable' | 'locked' }[];
}

/** 已入門派先有；冇門派回 null */
export function sectProgressView(state: LifeGameState): SectProgressView | null {
  const c = state.character;
  if (!c.sectId) return null;
  const sect = getSectContent(c.sectId);
  if (!sect) return null;
  const standing = ensureSectStanding(c);
  const st = sectTrialStatus(state);
  return {
    standingName: sectStandingName(standing),
    standing,
    maxStanding: MAX_SECT_STANDING,
    contrib: st.contrib,
    needContrib: st.next === null ? 0 : st.needContrib,
    nextName: st.next === null ? null : sectStandingName(st.next),
    needTier: st.needTier,
    tierOk: st.tier >= st.needTier,
    ready: st.ready,
    bonusPct: Math.round(sectRankBonus(c) * 100),
    trait: sect.trait,
    arts: sect.arts.map((art) => {
      const learned = c.skills.includes(art.skillId);
      return {
        name: skillLabel(art.skillId),
        rankName: sectStandingName(art.standing),
        state: learned ? (secretMult(c, art.skillId) > 1 ? 'secret' : 'learned') : standing < art.standing ? 'locked' : 'askable',
      };
    }),
  };
}

export function describeSectProgress(state: LifeGameState): string[] {
  const c = state.character;
  if (!c.sectId) return [];
  const sect = getSectContent(c.sectId);
  if (!sect) return [];
  const standing = ensureSectStanding(c);
  const st = sectTrialStatus(state);
  const lines = [
    `門中地位：${sectStandingName(standing)}`,
    st.next === null
      ? `門派貢獻 ${st.contrib}`
      : `門派貢獻 ${st.contrib}／${st.needContrib} · 升${sectStandingName(st.next)}需第 ${st.needTier} 境`,
    `同門加成：本派武學威力＋${Math.round(sectRankBonus(c) * 100)}%`,
    `門風：${sect.trait}`,
  ];
  for (const art of sect.arts) {
    const learned = c.skills.includes(art.skillId);
    const rank = sectStandingName(art.standing);
    const artName = skillLabel(art.skillId);
    const locked = standing < art.standing && !learned;
    const secret = learned && secretMult(c, art.skillId) > 1 ? '（秘傳）' : '';
    lines.push(
      learned
        ? `✓ ${rank} · ${artName}${secret}`
        : locked
          ? `○ ${rank} · ${artName}（升至${rank}傳授）`
          : `○ ${rank} · ${artName}（可請長老傳授）`,
    );
  }
  lines.push('每次晉升都送本派外功卷，升到掌門七卷齊全；長老、掌門各得一門秘傳。其餘卷可在秘笈閣抽取，或用書頁兌換。');
  return lines;
}
