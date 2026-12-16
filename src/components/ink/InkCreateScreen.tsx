import { useState } from 'react';
import { chapterOne, type Answer } from '@core/life/qiandeng';
import { memories, memoryLines } from '@core/life/qiandengOrigin';
import { useLifeStore } from '../../store/lifeStore';
import { AppearanceBadge, InkAppearancePicker } from './InkAppearance';
import { DEFAULT_APPEARANCE, type CharacterAppearance } from '@interfaces/appearance';
import { inkArtUrl } from '../../ui/inkAssets';
import './chapter.css';
import './opening.css';

export function InkCreateScreen() {
  const newLife = useLifeStore(s => s.newLife);
  const cancelCreate = useLifeStore(s => s.cancelCreate);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [appearance, setAppearance] = useState<CharacterAppearance>({...DEFAULT_APPEARANCE});
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  // null 是立卷頁，空字串從第一段少時往事開始。
  const [picks, setPicks] = useState<string | null>(null);
  const round = picks?.length ?? -1;
  const memory = memories[round];
  const intro = chapterOne[round];
  const back = () => {
    if (picks === null) cancelCreate();
    else setPicks(picks.length ? picks.slice(0, -1) : null);
  };
  const start = () => {
    if (!picks || picks.length !== memories.length) return;
    newLife({ name: name.trim() || undefined, gender, appearance, birthplace: '千燈鎮', openingMemories: picks });
  };
  const art = picks === null ? 'art/theme/town-manhua.webp' : [
    'ai/banners/banner-mountain-road.webp',
    'art/qiandeng/9.webp',
    'art/qiandeng/2.webp',
    'art/qiandeng/1.webp',
  ][round];
  return (
    <main className="qd-paper qd-create ink-create">
      <header>
        <button type="button" onClick={back}>{picks === null ? '回卷' : '上一頁'}</button>
        <span>卷一 · 風起千燈</span>
        <button type="button" onClick={() => setAppearanceOpen(true)} aria-label="衣著與造型">
          <AppearanceBadge character={{appearance}} size={38}/>造型
        </button>
      </header>
      <article key={round}>
        <div className="qd-art"><img src={inkArtUrl(art)} alt=""/></div>
        {picks === null ? <>
          <small>立卷 · 千燈鎮</small>
          <h2>一柄不值錢的刀</h2>
          <p>你在千燈鎮長大。山外的仗打了十幾年，鎮上卻連個偷雞的賊也少見。</p>
          <p>偏偏昨夜，周家武館丟了一柄舊刀。你認得那柄刀。小時候，你常趴在武館牆頭，偷看周師傅教拳。</p>
          <div className="qd-fields">
            <label>姓名<input value={name} onChange={e => setName(e.target.value)} placeholder="留空則隨機取名" maxLength={8}/></label>
            <label>性別<select value={gender} onChange={e => setGender(e.target.value as 'male' | 'female')}>
              <option value="male">男</option><option value="female">女</option>
            </select></label>
          </div>
        </> : memory ? <>
          <small>少時往事 · {round + 1}／{memories.length}</small>
          <h2>{intro.title}</h2>
          <p>{round === 2 ? '鎮上藏不住事。誰家昨晚買了半斤肉，隔天一早，半條街都能說出他家請了誰。可周師傅藏了柄刀，連武館的弟子都不曉得。' : intro.body}</p>
          <p>{memory.scene}</p>
        </> : <>
          <small>十六歲 · 千燈鎮</small>
          <h2>{name.trim() ? name.trim() + '的前塵小傳' : '前塵小傳'}</h2>
          {memoryLines(picks).map(line => <p key={line}>{line}</p>)}
          <p>今早，有人在巷口扯著嗓子喊：「快來看！周師傅貼了榜，誰找著那柄刀，賞銀五十兩！」</p>
          <aside>第一章 · 一柄不值錢的刀</aside>
        </>}
      </article>
      <footer>{picks === null ? <button type="button" onClick={() => setPicks('')}>翻開少時</button>
        : memory ? (['甲','乙'] as Answer[]).map(key =>
          <button type="button" key={key} onClick={() => setPicks(picks + key)}><b>{key}</b>{memory.options[key][0]}</button>)
        : <button type="button" onClick={start}>前往武館看榜</button>}
      </footer>
      {appearanceOpen && <InkAppearancePicker appearance={appearance} onConfirm={value => {setAppearance(value);return true;}} onClose={() => setAppearanceOpen(false)}/>}
    </main>
  );
}
