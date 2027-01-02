/**
 * 遊戲本體（引擎、事件庫、所有畫面）。封面先顯示，呢個檔喺背景載入（src/App.tsx）。
 * 唔好由封面直接 import 呢度或者 store，否則封面又要等齊成個遊戲。
 */
import { Suspense, lazy } from 'react';
import { loadEventOverrides } from '@core/life/eventOverrides';
import { bootCloud } from './cloud/sync';
import { readLocalSavedAt, writeLocal } from './cloud/localBridge';
import { InkCreateScreen } from './components/ink/InkCreateScreen';
import { InkPlayScreen } from './components/ink/InkPlayScreen';
import { watchAccountDeletion } from './store/accountDeletion';
import { loadAncestry } from './store/ancestryMeta';
import { useAncestryStore } from './store/ancestryStore';
import { useLifeStore } from './store/lifeStore';
import { recordStep } from './telemetry/collector';
import { watchLife } from './telemetry/watchLife';
import { installPressFeedback } from './ui/pressFeedback';

export { inspectSlot } from './store/saveSlot';
export { TitleServices } from './components/ink/TitleServices';

/** 事件編輯器只限開發版（正式版唔打包，#editor 亦唔生效） */
const InkEventEditor = import.meta.env.DEV
  ? lazy(() => import('./components/ink/InkEventEditor').then((m) => ({ default: m.InkEventEditor })))
  : null;

export type Screen = 'title' | 'create' | 'play' | 'editor';

export function currentScreen(): Screen {
  const { state, creating } = useLifeStore.getState();
  if (state) return 'play';
  if (creating) return 'create';
  return InkEventEditor && /^#editor(\/|$)/.test(window.location.hash) ? 'editor' : 'title';
}

export function watchScreen(listener: () => void): () => void {
  const stop = useLifeStore.subscribe(listener);
  window.addEventListener('hashchange', listener);
  return () => { stop(); window.removeEventListener('hashchange', listener); };
}

export function GameScreens() {
  const state = useLifeStore((s) => s.state);
  const creating = useLifeStore((s) => s.creating);
  if (state) return <InkPlayScreen state={state} />;
  if (creating) return <InkCreateScreen />;
  return InkEventEditor && <Suspense fallback={null}><InkEventEditor onClose={() => { window.location.hash = ''; }} /></Suspense>;
}

export function beginLife(): void { useLifeStore.getState().beginCreate(); }
export function continueLife(): Promise<boolean> { return useLifeStore.getState().continueLife(); }

/** 定種子開局，只限開發版 */
export async function seedLife(): Promise<void> {
  const store = useLifeStore.getState();
  store.beginCreate();
  try {
    if (await store.newLife({ seed: 42, birthplace: '千燈鎮', name: '沈雲舟' })) return;
  } catch { /* 返回封面重新核對 */ }
  useLifeStore.getState().cancelCreate();
}

/** 雲端存檔較新就先寫返本機（最多等 2.5 秒），之後封面先可以核對存檔。 */
export async function prepareGame(cloud = true): Promise<void> {
  watchAccountDeletion();
  installPressFeedback();
  loadEventOverrides();
  watchLife(useLifeStore.subscribe);
  recordStep('ready');
  await useLifeStore.getState().bootstrap();
  if (!cloud) return;
  const { restored } = await bootCloud(readLocalSavedAt, writeLocal);
  if (restored) useAncestryStore.setState({ meta: loadAncestry() });
}
