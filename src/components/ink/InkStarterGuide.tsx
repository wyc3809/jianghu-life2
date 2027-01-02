import type { LifeGameState } from '@interfaces/lifeEngine';
import { coachHintFlag, type CoachHint } from '@core/life/coachHints';
import { useLifeStore } from '../../store/lifeStore';
import { InkSpotlight } from './InkSpotlight';

/** 一步指引：未做到會一直指住；玩家按旁邊收起後，同一步唔再出（設定可重開）。 */
export function starterHintOpen(state: LifeGameState, hint: CoachHint | null): hint is CoachHint {
  const f = state.character.flags;
  return Boolean(hint && !f.coach_done && !f[coachHintFlag(hint)]);
}

export function InkStarterGuide({ state, hint, target, children }: { state: LifeGameState; hint: CoachHint | null; target: string; children: string }) {
  const seen = useLifeStore(s => s.markCoachSeen), skip = useLifeStore(s => s.dismissCoach);
  if (!starterHintOpen(state, hint)) return null;
  return <InkSpotlight key={target} target={target} onClose={() => seen(hint)} onSkip={skip}>{children}</InkSpotlight>;
}
