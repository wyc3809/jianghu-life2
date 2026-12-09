import type { EventChoice, GameEffect, GameEvent } from '@interfaces/lifeEngine';
import { EVENT_FALLBACK_COPY } from '@data/events/choiceFallbackCopy';

/**
 * 選擇結算輔助。
 *
 * 核心玩法轉向（2026-08）：選擇唔再自動派生「順遂／波折／事與願違」三支，
 * 結果一律係事件作者寫定嘅結局——好嘅事件點都係好。
 * 呢個檔案淨返：填充選項、數值微抖兩樣。
 */

function scaleAmount(n: number, factor: number): number {
  if (!n) return 0;
  const scaled = Math.round(n * factor);
  if (scaled === 0) return n > 0 ? 1 : -1;
  return scaled;
}

function scaleEffects(effects: GameEffect[], factor: number): GameEffect[] {
  return effects.map((eff) => {
    if (
      eff.type === 'money' ||
      eff.type === 'health' ||
      eff.type === 'reputation' ||
      eff.type === 'martial' ||
      eff.type === 'qi' ||
      eff.type === 'maxQi' ||
      eff.type === 'maxHealth'
    ) {
      return { ...eff, amount: scaleAmount(eff.amount, factor) };
    }
    if (eff.type === 'nature' || eff.type === 'attr' || eff.type === 'world') {
      const delta: Record<string, number> = {};
      for (const [k, v] of Object.entries(eff.delta ?? {})) {
        if (typeof v === 'number') delta[k] = scaleAmount(v, factor);
      }
      return { ...eff, delta } as GameEffect;
    }
    return eff;
  });
}

/** 為未寫滿三個選項嘅事件補位。已出版事件用自己的離場文案。 */
export function ensureThreeChoices(event: GameEvent): GameEvent {
  const choices: EventChoice[] = [...event.choices];
  while (choices.length < 3) {
    const idx = choices.length;
    const defer = idx === 1;
    const mechanicsText = defer ? '另謀他法' : '抽身離開';
    const [text, line] = EVENT_FALLBACK_COPY[`${event.id}:${idx}`] ?? (
      defer ? ['暫擱此事', '你沒有當場應下，只請對方容你多想一晚。'] : ['就此離開', '你停了一會，轉身走了。']
    );
    choices.push({
      id: `fallback_${idx}`,
      text,
      mechanicsText,
      ...(event.id === 'rival_challenge' && idx === 1 ? { combatIntro: line } : {}),
      outcomes: [
        {
          effects: [{ type: 'narrate', text: line }],
        },
      ],
    });
  }
  return { ...event, choices: choices.slice(0, 3) };
}

/**
 * 舊制會幫每個選擇派生「順遂／波折／事與願違」三支；依家只保留作者寫定嘅結局，
 * 手寫多分支事件（比武、BOSS 戰）原樣保留。negativeFactory／badChance 已廢，
 * 留名兼容舊呼叫。
 */
export function withRiskAndThree(
  event: GameEvent,
  _negativeFactory?: (
    choiceId: string,
    choiceText?: string,
    eventTitle?: string,
  ) => EventChoice['outcomes'][number]['effects'],
  _badChance = 0.18,
): GameEvent {
  return ensureThreeChoices(event);
}

/** 結算時微抖數值，令「同一選擇」嘅數字唔會永遠一模一樣（唔會由正轉負） */
export function jitterEffectsForRoll(effects: GameEffect[], roll01: number): GameEffect[] {
  const factor = 0.88 + roll01 * 0.24; // ~0.88–1.12（比舊 0.82–1.18 溫和）
  return scaleEffects(effects, factor).map((eff) => {
    if (eff.type === 'learnSkill' || eff.type === 'joinSect' || eff.type === 'die' || eff.type === 'flag') {
      return eff;
    }
    // 氣血傷害額外封頂，避免微抖把小傷打成致命
    if (eff.type === 'health' && eff.amount < 0) {
      return { ...eff, amount: Math.max(eff.amount, -12) };
    }
    return eff;
  });
}
