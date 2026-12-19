import { StoryChoice } from './InkSwipePanel';
import '../../assets/fonts/names/names.css';
import { useState } from 'react';
import { chapterOne, type Answer } from '@core/life/qiandeng';
import { memories } from '@core/life/qiandengOrigin';
import { useLifeStore } from '../../store/lifeStore';
import { AppearanceBadge, InkAppearancePicker } from './InkAppearance';
import { DEFAULT_APPEARANCE, type CharacterAppearance } from '@interfaces/appearance';
import { inkArtUrl } from '../../ui/inkAssets';
import './chapter.css';
import './opening.css';

export function InkCreateScreen() {
  const newLife = useLifeStore(s => s.newLife);
  const cancelCreate = useLifeStore(s => s.cancelCreate);
  const [retry, setRetry] = useState<Answer | null>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [appearance, setAppearance] = useState<CharacterAppearance>({...DEFAULT_APPEARANCE});
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  // null 是立卷頁，空字串從第一段少時往事開始。
  const [picks, setPicks] = useState<string | null>(null);
  const round = picks?.length ?? -1;
  const memory = memories[round];
  const intro = chapterOne[round];
  const back = () => {
    if (retry) { setRetry(null); return; }
    if (picks === null) cancelCreate();
    else setPicks(picks.length ? picks.slice(0, -1) : null);
  };
  const choose = async (answer: Answer) => {
    if (picks === null) return;
    const answers = picks + answer;
    if (answers.length < memories.length) return setPicks(answers);
    if (saving) return;
    setSaving(true);
    try {
      if (await newLife({ name: name.trim() || undefined, appearance, birthplace: '千燈鎮', openingMemories: answers })) return;
    } catch {
      setSaving(false);
      setRetry(answer);
      return;
    }
    cancelCreate();
  };
  const art = picks === null ? 'art/theme/town-manhua.webp' : [
    'ai/banners/banner-mountain-road.webp',
    'art/qiandeng/9.webp',
    'art/qiandeng/2.webp',
  ][round];
  return (
    <main className="qd-paper qd-create ink-create">
      <header>
        <button type="button" disabled={saving} onClick={back}>{picks === null ? '回卷' : '上一頁'}</button>
        <span>卷一 · 風起千燈</span>
        <button type="button" onClick={() => setAppearanceOpen(true)} aria-label="衣著與造型">
          <AppearanceBadge character={{appearance}} size={38}/>造型
        </button>
      </header>
      {saving ? <p role="status">正在核對存檔…</p> : retry ? <>
        <article><p role="alert">未能確認存檔，請檢查連線後再試。</p></article>
        <footer><button type="button" onClick={() => void choose(retry)}>重新核對</button></footer>
      </> : picks === null ? <>
      <article>
        <div className="qd-art"><img src={inkArtUrl(art)} alt=""/></div>
          <small>立卷 · 千燈鎮</small>
          <h2>一柄不值錢的刀</h2>
          <p>你在千燈鎮長大。山外的仗打了十幾年，鎮上卻連個偷雞的賊也少見。</p>
          <p>偏偏昨夜，周家武館丟了一柄舊刀。你認得那柄刀。小時候，你常趴在武館牆頭，偷看周師傅教拳。</p>
          <label className="qd-signature">
            <span>姓名</span>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="留空則隨機取名" maxLength={8}/>
          </label>
      </article>
      <footer><button type="button" onClick={() => setPicks('')}>翻開少時</button></footer>
      </> : <StoryChoice key={round} labels={{甲:memory.options.甲[0], 乙:memory.options.乙[0]}} onPick={choose}>
          <div className="qd-art"><img src={inkArtUrl(art)} alt=""/></div>
          <small>少時往事 · {round + 1}／{memories.length}</small>
          <h2>{intro.title}</h2>
          <p>{round === 2 ? '鎮上藏不住事。誰家昨晚買了半斤肉，隔天一早，半條街都能說出他家請了誰。可周師傅藏了柄刀，連武館的弟子都不曉得。' : intro.body}</p>
          <p>{memory.scene}</p>
      </StoryChoice>}
      {appearanceOpen && <InkAppearancePicker appearance={appearance} onConfirm={value => {setAppearance(value);return true;}} onClose={() => setAppearanceOpen(false)}/>}
    </main>
  );
}
