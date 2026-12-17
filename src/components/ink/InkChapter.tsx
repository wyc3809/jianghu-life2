import { StoryChoice } from './InkSwipePanel';
import { memoryLines } from '@core/life/qiandengOrigin';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { ACT_LABELS as labels, CHAPTER_ONE_BLADE, ENDING_NAME, ENDING_TITLE, chapterOne, choiceIndex, sceneChoice, storyProgress, storyText, type Answer, type Ending } from '@core/life/qiandeng';
import { getGearDef } from '@data/equipment/catalog';
import type { GoalAction } from '@core/life/goals';
import { inkArtUrl } from '../../ui/inkAssets';
import { useLifeStore } from '../../store/lifeStore';
import { InkModal } from './InkModal';
import './chapter.css';
import { useBgmScene } from '../../audio/bgm';

/** 收束四幕插圖（12–15）未到時借用舊圖；Codex 出圖放入同一路徑即自動替換 */
const ART_FALLBACK: Record<number, number> = { 12: 9, 13: 4, 14: 7, 15: 11 };
const artFallback = (n: number) => (e: React.SyntheticEvent<HTMLImageElement>) => {
  const alt = ART_FALLBACK[n];
  if (alt === undefined || e.currentTarget.dataset.fallback) return;
  e.currentTarget.dataset.fallback = '1';
  e.currentTarget.src = inkArtUrl(`art/qiandeng/${alt}.webp`);
};

const hints: Record<number, string> = {
  6: '人物卷裡的鍛造台可打造裝備。',
  7: '點疲勞度旁的「＋」可服回元丹，每日兩顆。',
  10: '前往人物卷的「武學」，可查看及配搭招式。',
};

export function InkChapter({state, close, onAction}: {
  state: LifeGameState; close: () => void; onAction: (action: GoalAction) => void;
}) {
  useBgmScene('story');
  const read = useLifeStore(s => s.readChapter);
  const {page, answers, action} = storyProgress(state);
  const [archive, setArchive] = useState(false);
  const [replay, setReplay] = useState<number | null>(null);
  const index = replay ?? page;
  const scene = chapterOne[index];
  const memory = index < 3 ? memoryLines(String(state.character.flags.qd_origin ?? ''))[index] : null;
  const picked = answers[choiceIndex(index)] as Answer | undefined;
  const choice = sceneChoice(index, answers);
  const reply = picked && choice?.[picked];
  const done = page === chapterOne.length;
  const ending = (state.character.flags.qd_ending ?? 'dark') as Ending;
  const showIndex = () => { setReplay(null); setArchive(true); };
  const proceed = () => {
    if (replay !== null) return showIndex();
    if (action) { close(); onAction(action); return; }
    read(page);
    if (reply && !done && page < chapterOne.length - 1) close();
  };
  const next = replay !== null ? '返回紀事' : action === 'trial' ? '應戰武館陪練' : action === 'equip' ? '前往人物換裝' : action === 'duel' ? '迎戰韓七'
    : index === 2 ? '入鎮' : index === chapterOne.length - 1 ? '收卷' : reply ? '返回鎮居' : '繼續';
  const content = scene && <>
          <div className="qd-art" data-page={index}>
            <img key={index} src={inkArtUrl(scene.intro ? 'ai/' + scene.intro + '.webp' : 'art/qiandeng/' + (index - 3) + '.webp')} alt="" onError={artFallback(index - 3)} />
          </div>
          <small>{index === 0 ? '第一章 · 一柄不值錢的刀' : `第一章 · ${labels[index]}`}</small><h2>{scene.title}</h2>
          {(!reply || replay !== null) && <p>{storyText(index, answers)}</p>}
          {memory && <p>{memory}</p>}
          {reply && <><strong>{picked}　{reply[0]}</strong><p>{reply[1]}</p>
            {hints[index] && <aside>{hints[index]}</aside>}</>}
  </>;
  return createPortal(<InkModal className="qd-dialog" aria-label="第一章 · 一柄不值錢的刀" onDismiss={close}>
    <section className="qd-paper">
      <header>
        <button type="button" onClick={archive ? () => setArchive(false) : showIndex}>{archive ? '返回主線' : '江湖紀事'}</button>
        <span>卷一 · 風起千燈</span>
        <button type="button" onClick={close}>收起</button>
      </header>
      {archive ? <div className="qd-log">
        <h2>一柄不值錢的刀</h2>
        {chapterOne.slice(0, Math.min(page + 1, chapterOne.length)).map((entry,i) =>
          <button key={i} type="button" onClick={() => {setArchive(false); setReplay(i === page ? null : i);}}>
            <span>{labels[i]}</span>{entry.title}<b>{i === page ? '續讀' : '重溫'}</b>
          </button>)}
        {done && <p>第二章 · 雁門關外 · 待續</p>}
      </div> : !scene ? <>
        <article className="qd-end"><img src={inkArtUrl('art/qiandeng/15.webp')} alt="燈會夜，渡口小船載著周百川北上" onError={artFallback(15)}/>
          <small>第一章 完 · 結局「{ENDING_NAME[ending]}」</small><h2>一柄不值錢的刀</h2>
          <p>千燈鎮守了十八年的規矩，終究還是破了。</p>
          <ul className="qd-reward" aria-label="章末紀念">
            <li>稱號「{ENDING_TITLE[ending]}」</li>
            <li>兵器「{getGearDef(CHAPTER_ONE_BLADE)?.name}」已收入行囊</li>
          </ul>
          <strong>第二章 · 雁門關外 · 待續</strong>
        </article>
        <footer><button type="button" onClick={showIndex}>重溫第一章</button><button type="button" onClick={close}>返回鎮居</button></footer>
      </> : choice && !reply && replay === null ? (
        <StoryChoice key={index} labels={{甲:choice.甲[0], 乙:choice.乙[0]}} onPick={key => read(page,key)}>
          {content}
        </StoryChoice>
      ) : <>
        <article key={index} aria-live="polite">{content}</article>
        <footer><button type="button" onClick={proceed}>{next}</button></footer>
      </>}
    </section>
  </InkModal>, document.body);
}
