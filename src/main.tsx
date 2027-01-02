import { Capacitor } from '@capacitor/core';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styleOrder';
import App, { loadGame } from './App';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { installGameSelectionGuard } from './ui/gameSelection';
import { installCollector } from './telemetry/collector';
import { installNoZoom } from './ui/noZoom';

// 原生安全區由獨立樣式處理；瀏覽器版本沿用現有排版。
if (Capacitor.getPlatform() === 'ios') document.documentElement.classList.add('native-ios');

installCollector();
installGameSelectionGuard();
installNoZoom();

const LAB = /[?&](rig-lab|spine-lab|fx|battle-preview|sect-battle-preview|sect-war|martial-preview|online)=/;

function renderGame() {
  createRoot(document.getElementById('root')!).render(<StrictMode><AppErrorBoundary><App /></AppErrorBoundary></StrictMode>);
}

if (LAB.test(window.location.search)) {
  void import('./labs').then(async labs => { if (!await labs.openLab()) renderGame(); });
} else {
  void loadGame().catch(() => { /* 封面會提示重新載入 */ });
  renderGame();
}
