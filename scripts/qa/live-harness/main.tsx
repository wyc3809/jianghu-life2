// QA 專用：唔會打包入遊戲。
import { createRoot } from 'react-dom/client';
import '../../../src/styles.css';
import '../../../src/components/ink/parchment-ui.css';
import '../../../src/components/ink/art-theme.css';
import InkLiveWorld from '../../../src/components/ink/InkLiveWorld';
import { useLifeStore } from '../../../src/store/lifeStore';
import { createNewLife } from '../../../core/life/gameState';
import { seedMe } from './mockLive';

const st = createNewLife({ seed: 42, name: '高秋水', skipCoach: true });
st.pending = null;
st.character.cultivation = { ...st.character.cultivation, tier: 11 };
useLifeStore.setState({ state: st });
seedMe(st.character);
createRoot(document.getElementById('root')!).render(
  <main className="scroll-shell scroll-shell--play scroll-shell--live"><div className="ink-play-body"><InkLiveWorld onBack={() => {}} /></div></main>,
);
