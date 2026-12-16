import { memoryLines } from '@core/life/qiandengOrigin';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { LifeGameState } from '@interfaces/lifeEngine';
import { chapterOne, choiceIndex, storyProgress, storyText, type Answer } from '@core/life/qiandeng';
import type { GoalAction } from '@core/life/goals';
import { inkArtUrl } from '../../ui/inkAssets';
import { useLifeStore } from '../../store/lifeStore';
import { resolveSwipeRelease } from '../../ui/eventSwipe';
import { InkModal } from './InkModal';
import './chapter.css';

const labels = ['序 · 一','序 · 二','序 · 三','第一幕','第二幕','第三幕','第四幕','第五幕','第六幕','第七幕','第八幕','第九幕','第十幕 · 一','第十幕 · 二','第十幕 · 三'];
const hints: Record<number, string> = {
  6: '人物卷裡的鍛造台可打造裝備。',
  7: '點疲勞度旁的「＋」可服回元丹，每日兩顆。',
  10: '前往人物卷的「武學」，可查看及配搭招式。',
};

export function InkChapter({state, close, onAction}: {
  state: LifeGameState; close: () => void; onAction: (action: GoalAction) => void;
}) {
  const read = useLifeStore(s => s.readChapter);
  const {page, answers, action} = storyProgress(state);
  const swipe = useRef<{id:number; x:number; y:number; time:number} | null>(null);
  const [archive, setArchive] = useState(false);
  const [replay, setReplay] = useState<number | null>(null);
  const index = replay ?? page;
  const scene = chapterOne[index];
  const memory = index < 3 ? memoryLines(String(state.character.flags.qd_origin ?? ''))[index] : null;
  const picked = answers[choiceIndex(index)] as Answer | undefined;
  const reply = picked && scene?.choice?.[picked];
  const done = page === chapterOne.length;
  const showIndex = () => { setReplay(null); setArchive(true); };
  const proceed = () => {
    if (replay !== null) return showIndex();
    if (action) { close(); onAction(action); return; }
    read(page);
    if (reply && !done && page < chapterOne.length - 1) close();
  };
  const next = replay !== null ? '返回紀事' : action === 'trial' ? '應戰武館陪練' : action === 'equip' ? '前往人物換裝'
    : index === 2 ? '入鎮' : index === 14 ? '收卷' : reply ? '返回鎮居' : '繼續';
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
        {done && <p>第二章 · 待續</p>}
      </div> : !scene ? <>
        <article className="qd-end"><img src={inkArtUrl('art/qiandeng/9.webp')} alt="槐樹下，兩位故人相對而立"/>
          <small>第一章 完</small><h2>一柄不值錢的刀</h2>
          <p>千燈鎮守了十八年的規矩，終究還是破了。</p>
          <strong>第二章 · 待續</strong>
        </article>
        <footer><button type="button" onClick={showIndex}>重溫第一章</button><button type="button" onClick={close}>返回鎮居</button></footer>
      </> : <>
        <article key={index + '-' + Boolean(reply)} aria-live="polite"
          onPointerDown={e => {
            if (!scene.choice || reply || replay !== null || !e.isPrimary || e.button !== 0) return;
            swipe.current = { id:e.pointerId, x:e.clientX, y:e.clientY, time:e.timeStamp };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerCancel={() => { swipe.current = null; }}
          onPointerUp={e => {
            const start = swipe.current;
            swipe.current = null;
            if (!start || start.id !== e.pointerId) return;
            const dx = e.clientX - start.x;
            const vertical = Math.abs(dx) < 1.5 * Math.abs(e.clientY - start.y);
            const side = resolveSwipeRelease(e.type, vertical, dx, e.timeStamp - start.time);
            if (side) read(page, side === 'left' ? '甲' : '乙');
          }}>
          <div className="qd-art" data-page={index}>
            <img src={inkArtUrl(scene.intro ? 'ai/' + scene.intro + '.webp' : 'art/qiandeng/' + (index - 3) + '.webp')} alt="" />
          </div>
          <small>{index === 0 ? '第一章 · 一柄不值錢的刀' : `第一章 · ${labels[index]}`}</small><h2>{scene.title}</h2>
          {(!reply || replay !== null) && <p>{storyText(index, answers)}</p>}
          {memory && <p>{memory}</p>}
          {reply && <><strong>{picked}　{reply[0]}</strong><p>{reply[1]}</p>
            {hints[index] && <aside>{hints[index]}</aside>}</>}
        </article>
        <footer>{scene.choice && !reply && replay === null ? (['甲','乙'] as const).map(key =>
          <button type="button" key={key} onClick={() => read(page, key)}><b>{key}</b>{scene.choice![key][0]}</button>
        ) : <button type="button" onClick={proceed}>{next}</button>}</footer>
      </>}
    </section>
  </InkModal>, document.body);
}
