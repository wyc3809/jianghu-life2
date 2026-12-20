/**
 * 事件交手（主線劇情戰、首領事件、過月打鬥）統一戰鬥畫面（2026-12-20）：
 * 同華山論劍、世界首領、同遊一樣「對陣頁 → 交手 → 結算頁」。
 * 結算頁內容由 lastResult（核心已結算）而嚟，介面只顯示。
 */
import { hpScale, scaleReplay } from '@core/life/hpView';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { CombatReplay, LifeGameState } from '@interfaces/lifeEngine';
import { appearanceOf, readAppearance } from '@interfaces/appearance';
import { appearanceForIndex } from '@data/appearances';
import { combatRating } from '@core/life/combatRating';
import type { BattleOutcome } from '../../store/lifeStore';
import { parseDelta } from '../../ui/resultFormat';
import { isLearnSkillDeltaLine, LEARN_SKILL_MARKER } from '@core/life/playerText';
import { InkBattleFlow, goStronger } from './InkBattleFlow';
import { InkBattleResult, type ResultLine } from './InkBattleBookends';
import { InkAutoBattleView } from './InkAutoBattleView';
import { foeLook } from './InkAutoBattle';

/** 對陣頁 → 交手；打完交返核心結算（結算頁由 InkEventBattleResult 出） */
export function InkEventBattle({ state, replay, onDone, reduceMotion }: {
  state: LifeGameState; replay: CombatReplay; onDone: () => void; reduceMotion: boolean;
}) {
  const foeAppearance = replay.foeAppearance
    ? readAppearance(replay.foeAppearance)
    : appearanceForIndex(foeLook(replay.foeName, Boolean(replay.foeBoss)));
  // 掛去 body：遊戲畫面父層有隱藏／變形，彈窗留喺入面會睇唔到
  return createPortal(
    <InkBattleFlow
      vs={{
        title: replay.title || (replay.foeBoss ? '首領之戰' : '江湖交手'),
        left: { name: state.character.name, appearance: appearanceOf(state.character), rating: combatRating(state) },
        right: { name: replay.foeName, appearance: foeAppearance, caption: replay.foeTitle },
      }}
      renderBattle={(finish) => <InkAutoBattleView replay={scaleReplay(replay, hpScale(state.character), hpScale(state.character))} onDone={finish} reduceMotion={reduceMotion} />}
      onDone={onDone}
    />,
    document.body,
  );
}

/** 結果行：數值變化用勝負色，其餘當普通行 */
export function deltaResultLines(deltas: string[]): ResultLine[] {
  return deltas.map((d) => {
    if (isLearnSkillDeltaLine(d)) return { label: '新學武學', value: d.replace(LEARN_SKILL_MARKER, '').trim().replace(/^(新武學·|武功＋)/, ''), tone: 'gain' as const };
    const chip = parseDelta(d);
    // 冇數值嘅字句（例如「獲得裝備：墨雨劍」）：冒號前做標籤，唔再硬塞「所得」
    const colon = chip.value ? -1 : chip.label.indexOf('：');
    const label = chip.value ? chip.label : colon > 0 ? chip.label.slice(0, colon) : chip.label;
    const value = chip.value ? `${chip.value}${chip.note ? `（${chip.note}）` : ''}` : colon > 0 ? chip.label.slice(colon + 1) : '';
    return { label, value, tone: chip.tone === 'up' ? 'gain' : chip.tone === 'down' ? 'loss' : 'plain' };
  });
}

/** 事件交手結算頁：同其他交手同一個結算頁，下面附劇情 */
export function InkEventBattleResult({ title, battle, deltas, story, onClose }: {
  title: string; battle: BattleOutcome; deltas: string[]; story: ReactNode; onClose: () => void;
}) {
  const heading = battle.fled ? `${title} · 脫身而去` : battle.won ? `${title} · 得勝` : battle.won === false ? `${title} · 落敗` : title;
  return createPortal(
    <InkBattleResult
      won={battle.fled ? null : battle.won}
      heading={heading}
      stars={battle.won ? battle.stars : undefined}
      lines={deltaResultLines(deltas)}
      tip={battle.won === false ? battle.tip ?? null : null}
      onTip={(kind) => { onClose(); goStronger(kind); }}
      extra={story}
      onClose={onClose}
    />,
    document.body,
  );
}
