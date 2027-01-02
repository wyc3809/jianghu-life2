import { useEffect, useState, useSyncExternalStore } from 'react';
import { fetchGameFiles } from './gameFiles';
import { InkStartScreen } from './components/ink/InkStartScreen';

export type Game = typeof import('./game');

let loading: Promise<Game> | null = null;
/** 遊戲本體只載入、預備一次 */
export function loadGame(): Promise<Game> {
  return loading ??= fetchGameFiles().then(() => import('./game')).then(async game => { await game.prepareGame(); return game; });
}

const noWatch = () => () => {};
const title = () => 'title' as const;

/** 封面即時顯示，遊戲本體喺背景載入，片頭播完多數已經就緒。 */
export default function App() {
  const [game, setGame] = useState<Game | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadGame().then(g => { if (active) setGame(g); }, error => { console.error(error); if (active) setFailed(true); });
    return () => { active = false; };
  }, []);
  const screen = useSyncExternalStore(game?.watchScreen ?? noWatch, game?.currentScreen ?? title);
  return game && screen !== 'title' ? <game.GameScreens /> : <InkStartScreen game={game} failed={failed} />;
}
