/** 開發示範頁同獨立頁（會武）：網址帶指定參數先載入，正常遊戲唔會經過呢度。 */
import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { prepareGame } from './game';
import { useLifeStore } from './store/lifeStore';

const RigLab = import.meta.env.DEV || import.meta.env.VITE_CHARACTER_RIG_LAB === '1' ? lazy(() => import('./prototypes/rigLab/CharacterRigLab')) : null;
const isRigLab = Boolean(RigLab) && new URLSearchParams(window.location.search).get('rig-lab') === '1';
const SpineLab = import.meta.env.DEV || import.meta.env.VITE_CHARACTER_RIG_LAB === '1' ? lazy(() => import('./prototypes/rigLab/SpineCharacterLab')) : null;
const isSpineLab = Boolean(SpineLab) && new URLSearchParams(window.location.search).get('spine-lab') === '1';

// 高光時刻示範頁：?fx=highlight，只限開發版（按需載入，唔影響遊戲首屏）
const HighlightDemo = lazy(() => import('./fx/highlight/HighlightDemo'));
const isFxDemo = import.meta.env.DEV && new URLSearchParams(window.location.search).get('fx') === 'highlight';
// 第26項：只供玩家先睇原型，唔替換正式交手入口。
const BattlePreview = import.meta.env.DEV ? lazy(() => import('./prototypes/UnifiedBattlePreview')) : () => null;
const isBattlePreview = import.meta.env.DEV && new URLSearchParams(window.location.search).get('battle-preview') === 'unified';
const SectBattlePreview = import.meta.env.DEV ? lazy(() => import('./prototypes/SectBattlePreview')) : () => null;
const isSectBattlePreview = import.meta.env.DEV && new URLSearchParams(window.location.search).get('sect-battle-preview') === '1';
const SectWar = lazy(() => import('./components/ink/InkSectWar'));
const isSectWar = new URLSearchParams(window.location.search).get('sect-war') === '1';
const MartialPreview = import.meta.env.DEV ? lazy(() => import('./prototypes/MartialIdentityPreview')) : () => null;
const isMartialPreview = import.meta.env.DEV && new URLSearchParams(window.location.search).get('martial-preview') === '1';
const OnlinePreview = import.meta.env.VITE_ONLINE_PUBLIC === '1' || (import.meta.env.DEV && import.meta.env.VITE_ONLINE_PROTOTYPE === '1')
  ? lazy(() => import('./components/ink/InkOnlinePanel')) : null;
const isOnlinePreview = Boolean(OnlinePreview) && new URLSearchParams(window.location.search).get('online') === '1';

/** 有對應示範頁就顯示並回覆 true */
export async function openLab(): Promise<boolean> {
  if (!(isSpineLab || isRigLab || isSectWar || isOnlinePreview || isSectBattlePreview || isMartialPreview || isBattlePreview || isFxDemo)) return false;
  await prepareGame(isSectWar);
  if (isSectWar && !useLifeStore.getState().state) await useLifeStore.getState().continueLife();
  render();
  return true;
}

function render() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode><AppErrorBoundary>
      {isSpineLab && SpineLab ? <Suspense fallback={null}><SpineLab /></Suspense> : isRigLab && RigLab ? <Suspense fallback={null}><RigLab /></Suspense> : isSectWar ? <Suspense fallback={null}><SectWar onBack={()=>window.location.assign(import.meta.env.BASE_URL)} initialTrial={new URLSearchParams(window.location.search).get('trial')==='1'}/></Suspense> : isOnlinePreview && OnlinePreview ? (
        <Suspense fallback={null}><OnlinePreview standalone /></Suspense>
      ) : isSectBattlePreview ? (
        <Suspense fallback={null}><SectBattlePreview /></Suspense>
      ) : isMartialPreview ? (
        <Suspense fallback={null}><MartialPreview /></Suspense>
      ) : isBattlePreview ? (
        <Suspense fallback={null}><BattlePreview /></Suspense>
      ) : <Suspense fallback={null}><HighlightDemo /></Suspense>}
    </AppErrorBoundary></StrictMode>,
  );
}
