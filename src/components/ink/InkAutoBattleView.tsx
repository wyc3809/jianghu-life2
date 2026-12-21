import { seasonalBackdrop } from '../../spar/presentation';
import type { ComponentProps } from 'react';
import type { CombatReplay } from '@interfaces/lifeEngine';
import { InkAutoBattle } from './InkAutoBattle';
import { useLifeStore } from '../../store/lifeStore';
import { seasonToInk } from './sceneVariants';
import { motionReduced } from '../../ui/inkMotion';
import { usePrefersReducedMotion } from '../../hooks/useStillMode';

type Props = { replay: CombatReplay; onDone: () => void; reduceMotion?: boolean;
  /** 以下只供世界首領等多人演出（第 104 項第一期） */
  notice?: ComponentProps<typeof InkAutoBattle>['notice'];
  allies?: string[];
  onHit?: ComponentProps<typeof InkAutoBattle>['onHit'];
};

/** 江湖普通／首領／論劍重播統一用演武2D、頂部雙方血條同墨暈揭幕。 */
export function InkAutoBattleView({ replay, onDone, reduceMotion = false, notice, allies, onHit }: Props) {
  const month = useLifeStore(s => s.state?.month ?? 1);
  const systemReduced = usePrefersReducedMotion();
  const season = seasonToInk(month);
  return <InkAutoBattle replay={replay} onDone={onDone} unified season={season} notice={notice} allies={allies} onHit={onHit}
    reduceMotion={reduceMotion || systemReduced || motionReduced()}
    battleBackdropSrc={seasonalBackdrop(season)} />;
}
