import { StoryChoice } from './InkSwipePanel';
import { memoryLines } from '@core/life/qiandengOrigin';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { ACT_LABELS as labels, CHAPTER_ONE_BLADE, ENDING_NAME, ENDING_TITLE, chapterOne, choiceIndex, sceneChoice, storyProgress, storyText, type Answer, type Ending } from '@core/life/qiandeng';
import { CHAPTER_TWO_KEEPSAKE, YM_ACT_LABELS, YM_DUEL_STAGE, YM_ENDING_NAME, YM_ENDING_TITLE, chapterTwo, yanmenChoice, yanmenChoiceIndex, yanmenProgress, yanmenText, type YanmenEnding } from '@core/life/yanmen';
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

/** 第二章專屬插畫（art/yanmen/<頁>.webp）未到時借用現有圖 */
const yanmenFallback = (fallback?: string) => (e: React.SyntheticEvent<HTMLImageElement>) => {
  if (!fallback || e.currentTarget.dataset.fallback) return;
  e.currentTarget.dataset.fallback = '1';
  e.currentTarget.src = inkArtUrl(`ai/${fallback}.webp`);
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
  // 第一章讀完就翻第二章；讀完第一章嗰下先睇章末，再撳「翻開第二章」
  const [book, setBook] = useState<1 | 2>(Number(state.character.flags.qd_page ?? 0) >= chapterOne.length ? 2 : 1);
  const two = book === 2;
  const pages = two ? chapterTwo : chapterOne;
  const actLabels = two ? YM_ACT_LABELS : labels;
  const idxOf = two ? yanmenChoiceIndex : choiceIndex;
  const p1 = storyProgress(state), p2 = yanmenProgress(state);
  const {page, answers, action} = two ? p2 : p1;
  const [archive, setArchive] = useState(false);
  const [replay, setReplay] = useState<number | null>(null);
  const index = replay ?? page;
  const scene = pages[index];
  const memory = !two && index < 3 ? memoryLines(String(state.character.flags.qd_origin ?? ''))[index] : null;
  const picked = answers[idxOf(index)] as Answer | undefined;
  const choice = two ? yanmenChoice(index, answers) : sceneChoice(index, answers);
  const reply = picked && choice?.[picked];
  const done = page === pages.length;
  const ending = (state.character.flags.qd_ending ?? 'dark') as Ending;
  const showIndex = () => { setReplay(null); setArchive(true); };
  const proceed = () => {
    if (replay !== null) return showIndex();
    if (action) { close(); onAction(action); return; }
    read(page);
    if (reply && !done && page < pages.length - 1) close();
  };
  const next = replay !== null ? '返回紀事' : action === 'trial' ? '應戰武館陪練' : action === 'equip' ? '前往人物換裝' : action === 'duel' ? (Number(state.character.flags.spar_stage ?? 1) <= (two ? YM_DUEL_STAGE : 40) ? '前往演武台' : two ? '迎戰段無咎' : '迎戰韓七')
    : index === 2 ? (two ? '啟程' : '入鎮') : index === pages.length - 1 ? '收卷' : reply ? '返回鎮居' : '繼續';
  const content = scene && <>
          <div className="qd-art" data-page={index}>
            {two
              ? <img key={'y' + index} src={inkArtUrl(`art/yanmen/${index}.webp`)} alt="" onError={yanmenFallback(chapterTwo[index]?.fallback)} />
              : <img key={index} src={inkArtUrl(scene.intro ? 'ai/' + scene.intro + '.webp' : 'art/qiandeng/' + (index - 3) + '.webp')} alt="" onError={artFallback(index - 3)} />}
          </div>
          <small>{two ? (index === 0 ? '第二章 · 雁門雪' : `第二章 · ${actLabels[index]}`) : index === 0 ? '第一章 · 一柄不值錢的刀' : `第一章 · ${labels[index]}`}</small><h2>{scene.title}</h2>
          {(!reply || replay !== null) && <p>{two ? yanmenText(index, answers, state) : storyText(index, answers)}</p>}
          {memory && <p>{memory}</p>}
          {reply && <><strong>{picked}　{reply[0]}</strong><p>{reply[1]}</p>
            {!two && hints[index] && <aside>{hints[index]}</aside>}</>}
  </>;
  const ymEnding = (state.character.flags.ym_ending ?? 'buried') as YanmenEnding;
  return createPortal(<InkModal className="qd-dialog" aria-label={two ? '第二章 · 雁門雪' : '第一章 · 一柄不值錢的刀'} onDismiss={close}>
    <section className="qd-paper">
      <header>
        <button type="button" onClick={archive ? () => setArchive(false) : showIndex}>{archive ? '返回主線' : '江湖紀事'}</button>
        <span>{two ? '卷二 · 北上雁門' : '卷一 · 風起千燈'}</span>
        <button type="button" onClick={close}>收起</button>
      </header>
      {archive ? <div className="qd-log">
        <h2>{two ? '雁門雪' : '一柄不值錢的刀'}</h2>
        {pages.slice(0, Math.min(page + 1, pages.length)).map((entry,i) =>
          <button key={i} type="button" onClick={() => {setArchive(false); setReplay(i === page ? null : i);}}>
            <span>{actLabels[i]}</span>{entry.title}<b>{i === page ? '續讀' : '重溫'}</b>
          </button>)}
        {Number(state.character.flags.qd_page ?? 0) >= chapterOne.length && <button type="button" onClick={() => {setReplay(null); setBook(two ? 1 : 2);}}>
          <span>{two ? '卷一' : '卷二'}</span>{two ? '一柄不值錢的刀' : '雁門雪'}<b>翻閱</b>
        </button>}
      </div> : !scene && two ? <>
        <article className="qd-end"><img src={inkArtUrl('art/yanmen/18.webp')} alt="雁門關前初雪，周百川與你踏上歸途" onError={yanmenFallback(chapterTwo[18]?.fallback)}/>
          <small>第二章 完 · 結局「{YM_ENDING_NAME[ymEnding]}」</small><h2>雁門雪</h2>
          <p>雁門關前的那場雪，替二十年前的舊事蓋上了一層白。</p>
          <ul className="qd-reward" aria-label="章末紀念">
            <li>稱號「{YM_ENDING_TITLE[ymEnding]}」</li>
            <li>護腕「{getGearDef(CHAPTER_TWO_KEEPSAKE)?.name}」已收入行囊</li>
          </ul>
        </article>
        <footer><button type="button" onClick={showIndex}>重溫第二章</button><button type="button" onClick={close}>返回鎮居</button></footer>
      </> : !scene ? <>
        <article className="qd-end"><img src={inkArtUrl('art/qiandeng/15.webp')} alt="燈會夜，渡口小船載著周百川北上" onError={artFallback(15)}/>
          <small>第一章 完 · 結局「{ENDING_NAME[ending]}」</small><h2>一柄不值錢的刀</h2>
          <p>千燈鎮守了十八年的規矩，終究還是破了。</p>
          <ul className="qd-reward" aria-label="章末紀念">
            <li>稱號「{ENDING_TITLE[ending]}」</li>
            <li>兵器「{getGearDef(CHAPTER_ONE_BLADE)?.name}」已收入行囊</li>
          </ul>
        </article>
        <footer><button type="button" onClick={showIndex}>重溫第一章</button><button type="button" onClick={() => { setReplay(null); setArchive(false); setBook(2); }}>翻開第二章</button></footer>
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
