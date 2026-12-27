/**
 * 事件交手（主線劇情戰、首領事件、過月打鬥）統一戰鬥畫面（2026-12-20）：
 * 同華山論劍、世界首領、同遊一樣「對陣頁 → 交手 → 結算頁」。
 * 結算頁內容由 lastResult（核心已結算）而嚟，介面只顯示。
 */
import { schoolName } from '@core/life/schoolCounter';
import { hpScale, scaleReplay } from '@core/life/hpView';
import { useMemo, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { CombatReplay, LifeGameState } from '@interfaces/lifeEngine';
import { appearanceOf, readAppearance } from '@interfaces/appearance';
import { appearanceForIndex } from '@data/appearances';
import { combatRating } from '@core/life/combatRating';
import type { BattleOutcome } from '../../store/lifeStore';
import { InkBattleFlow, goStronger } from './InkBattleFlow';
import { resultLines } from '../../ui/resultLines';
import { InkBattleResult } from './InkBattleBookends';
import { InkAutoBattleView } from './InkAutoBattleView';
import { foeLook } from './InkAutoBattle';

/** 對陣頁 → 交手；打完交返核心結算（結算頁由 InkEventBattleResult 出） */
export function InkEventBattle({ state, replay, onDone, reduceMotion }: {
  state: LifeGameState; replay: CombatReplay; onDone: () => void; reduceMotion: boolean;
}) {
  const scale = hpScale(state.character);
  const displayReplay = useMemo(() => scaleReplay(replay, scale, scale), [replay, scale]);
  const foeAppearance = replay.foeAppearance
    ? readAppearance(replay.foeAppearance)
    : appearanceForIndex(foeLook(replay.foeName, Boolean(replay.foeBoss)));
  // 掛去 body：遊戲畫面父層有隱藏／變形，彈窗留喺入面會睇唔到
  return createPortal(
    <InkBattleFlow
      vs={{
        title: replay.title || (replay.foeBoss ? '首領之戰' : '江湖交手'),
        left: { name: state.character.name, appearance: appearanceOf(state.character), rating: combatRating(state) },
        right: { name: replay.foeName, appearance: foeAppearance, caption: [replay.foeTitle, replay.foeSchool && schoolName(replay.foeSchool)].filter(Boolean).join(' · ') || undefined },
      }}
      renderBattle={(finish) => <InkAutoBattleView replay={displayReplay} onDone={finish} reduceMotion={reduceMotion} />}
      onDone={onDone}
    />,
    document.body,
  );
}

/** 結果行：統一用 src/ui/resultLines.ts（只留名同數） */
export { resultLines as deltaResultLines } from '../../ui/resultLines';

/**
 * 統一結果卡（2026-12-20 玩家定案）：過月事件、修煉、閒暇、事件交手全部用同一張卡。
 * 次序：印＋標題 →（交手先有星級）→ 劇情 → 數值行（只留名同數）→「收下」；變化即刻出，唔使撳「查看變化」。
 */
export function InkResultCard({ title, seal, battle, deltas, story, onClose }: {
  title: string;
  /** 非交手結果嘅印字（定、修、武、晉、裝） */
  seal?: string;
  battle?: BattleOutcome;
  deltas: string[];
  story: ReactNode;
  onClose: () => void;
}) {
  const heading = !battle ? title
    : battle.fled ? `${title} · 脫身而去` : battle.won ? `${title} · 得勝` : battle.won === false ? `${title} · 落敗` : title;
  return createPortal(
    <InkBattleResult
      won={battle ? (battle.fled ? null : battle.won) : null}
      seal={battle ? (battle.fled ? '遁' : undefined) : seal ?? '定'}
      heading={heading}
      stars={battle?.won ? battle.stars : undefined}
      sweep
      lines={resultLines(deltas)}
      tip={battle?.won === false ? battle.tip ?? null : null}
      onTip={(kind) => { onClose(); goStronger(kind); }}
      story={story}
      onClose={onClose}
    />,
    document.body,
  );
}

/** 舊名：事件交手結算 */
export const InkEventBattleResult = InkResultCard;
