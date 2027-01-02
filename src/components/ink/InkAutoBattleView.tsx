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
  /** 同遊交手：攻方嘅門派同兵器造型（伺服器快照，唔讀本機角色） */
  actorLook?: ComponentProps<typeof InkAutoBattle>['actorLook'];
  /** 真人對戰：對手用主角身形 */
  peer?: ComponentProps<typeof InkAutoBattle>['peer'];
  /** 多人交手冇即場獎勵，傳 0 唔灑銅錢 */
  rewardCoins?: number;
};

/** 江湖普通／首領／論劍／同遊交手統一用演武2D、頂部雙方血條同墨暈揭幕。 */
export function InkAutoBattleView({ replay, onDone, reduceMotion = false, notice, allies, onHit, actorLook, peer, rewardCoins }: Props) {
  const month = useLifeStore(s => s.state?.month ?? 1);
  const systemReduced = usePrefersReducedMotion();
  const season = seasonToInk(month);
  return <InkAutoBattle replay={replay} onDone={onDone} unified season={season} notice={notice} allies={allies} onHit={onHit} actorLook={actorLook} peer={peer} rewardCoins={rewardCoins}
    reduceMotion={reduceMotion || systemReduced || motionReduced()}
    battleBackdropSrc={seasonalBackdrop(season)} />;
}
