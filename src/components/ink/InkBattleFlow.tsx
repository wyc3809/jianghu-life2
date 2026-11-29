/**
 * 戰鬥流程（第 104 項第一期）：對陣頁 → 自動交手 → 結算頁。
 * 只包演出：交手仍然由各入口原本嘅 InkAutoBattle 播，結果同獎勵由伺服器／核心決定。
 */
import { useState, type ComponentProps, type ReactNode } from 'react';
import type { StrengthTip } from '@core/life/battleCompare';
import { useLifeStore } from '../../store/lifeStore';
import { InkBattleResult, InkVsIntro, type VsSide } from './InkBattleBookends';

export type BattleResultProps = Omit<ComponentProps<typeof InkBattleResult>, 'onClose' | 'onTip'>;

/** 變強建議去邊：攻擊／武學去人物頁（鍛造台、換裝、武學），氣血去修煉（突破境界） */
export function goStronger(kind: StrengthTip['kind']): void {
  if (kind === 'retry') return;
  useLifeStore.getState().setTab(kind === 'realm' ? 'practice' : 'person');
}

export function InkBattleFlow({ vs, renderBattle, result, onDone }: {
  /** 唔傳就唔出對陣頁 */
  vs?: { title: string; left: VsSide; right: VsSide; durationMs?: number } | null;
  /** 交手演出；播完（或跳過）叫 finish */
  renderBattle: (finish: () => void) => ReactNode;
  /** 唔傳就唔出結算頁 */
  result?: BattleResultProps | null;
  onDone: () => void;
}) {
  const [phase, setPhase] = useState<'vs' | 'battle' | 'result'>(vs ? 'vs' : 'battle');
  const afterBattle = () => (result ? setPhase('result') : onDone());
  return (
    <>
      {phase === 'vs' && vs && <InkVsIntro {...vs} onDone={() => setPhase('battle')} />}
      {phase === 'battle' && renderBattle(afterBattle)}
      {phase === 'result' && result && (
        <InkBattleResult {...result} onClose={onDone} onTip={(kind) => { onDone(); goStronger(kind); }} />
      )}
    </>
  );
}
