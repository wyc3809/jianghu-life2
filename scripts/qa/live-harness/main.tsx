// QA 專用：唔會打包入遊戲。
import { createRoot } from 'react-dom/client';
import { installPressFeedback } from "../../../src/ui/pressFeedback";
import '../../../src/styles.css';
import '../../../src/components/ink/parchment-ui.css';
import '../../../src/components/ink/art-theme.css';
import "../../../src/components/ink/ink-lettering.css";
import "../../../src/components/ink/ink-depth.css";
import "../../../src/components/ink/ui-unify.css";
import "../../../src/components/ink/online.css";
import InkLiveWorld from '../../../src/components/ink/InkLiveWorld';
import InkGuildWorld from '../../../src/components/ink/InkGuildWorld';
import { useLifeStore } from '../../../src/store/lifeStore';
import { createNewLife } from '../../../core/life/gameState';
import { seedMe, liveRequest } from './mockLive';
import { InkNewsScroll } from '../../../src/components/ink/InkNewsScroll';
import { receiveNews } from '../../../src/online/newsFeed';
import type { OnlineSnapshot } from '../../../interfaces/online';

const st = createNewLife({ seed: 42, name: '高秋水', skipCoach: true });
st.pending = null;
st.character.sectId = "wudang";
st.character.cultivation = { ...st.character.cultivation, tier: 11 };
useLifeStore.setState({ state: st });
seedMe(st.character);
installPressFeedback();
createRoot(document.getElementById('root')!).render(
  <main className="scroll-shell scroll-shell--play scroll-shell--live"><div className="ink-play-body">{location.search.includes('guild')?<InkGuildWorld onBack={() => {}} />:<InkLiveWorld onActivities={() => {}} onBack={() => {}} />}</div><InkNewsScroll paused={false} /></main>,
);

// 江湖快報：同主畫面一樣定時讀 snapshot
setInterval(() => { void liveRequest<OnlineSnapshot>('world').then(receiveNews).catch(() => {}); }, 3000);
