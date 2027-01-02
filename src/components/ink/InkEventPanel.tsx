import { eventArtUrl } from '../../ui/eventArt';
import { aftermathBanner } from '../../ui/aftermathBanner';
import { InkBriefStory } from './InkBriefStory';
import { useState } from 'react';
import { InkSwipePanel, type Slot } from './InkSwipePanel';
import type { GameEvent, LifeGameState } from '@interfaces/lifeEngine';
import { InkEventBanner } from './InkDecor';
import { pickAiEventBanner, aiEventBannerUrl } from '../../ui/inkAiCatalog';
import { displayChoiceText } from '@core/life/playerText';
import { pillsLeft } from '@core/life/recoveryPill';
import { EVENT_ACTION_POINT_COST, hasEnoughActionPoints, secondsToChoice } from '@core/life/actionPoints';
type Props = {
  state: LifeGameState;
  pendingEvent: GameEvent;
  choicesReady: boolean;
  eligibleChoices: GameEvent['choices'];
  onHome: () => void;
  onPill: () => void;
  onChoose: (choiceId: string) => void;
  /** 冇得揀／一笑置之：label 顯示喺結果 */
  onDismiss: (label?: string) => void;
};

const IGNORE_LABEL = '一笑置之';

export function InkEventPanel({
  state,
  pendingEvent,
  choicesReady,
  eligibleChoices,
  onHome, onPill, onChoose,
  onDismiss,
}: Props) {
  const month = state.month ?? 1;
  // 連載事件：故事名放日期行，標題只寫今幕，細機先唔會佔走正文位
  const [series, sceneTitle] = pendingEvent.tags?.includes('aftermath') && pendingEvent.title.includes(' · ')
    ? pendingEvent.title.split(' · ') : ['', pendingEvent.title];
  const bannerKind = aftermathBanner(pendingEvent.id) ?? pickAiEventBanner({
    title: pendingEvent.title,
    body: pendingEvent.body,
    tags: pendingEvent.tags,
  });
  const eventBannerSrc = eventArtUrl(pendingEvent.id) ?? aiEventBannerUrl(bannerKind);
  const eventBodyParas = pendingEvent.body
    ? pendingEvent.body.split(/\n\n+/).map((p) => p.trim()).filter(Boolean)
    : [];
  const lowActionPoints = !hasEnoughActionPoints(state, EVENT_ACTION_POINT_COST);
  const [arrivedTired] = useState(lowActionPoints);
  const remaining = pillsLeft(state, Date.now());
  const choiceLabel = (ch: GameEvent['choices'][number]) => displayChoiceText(ch.text, ch.id);
  // 二選一：得一個選項就左邊補「一笑置之」（冇任何效果）
  const slots: Slot[] =
    eligibleChoices.length >= 2
      ? eligibleChoices.slice(0, 2).map((ch) => ({ key: ch.id, label: choiceLabel(ch), pick: () => onChoose(ch.id) }))
      : eligibleChoices.length === 1
        ? [
            { key: '__ignore', label: IGNORE_LABEL, pick: () => onDismiss(IGNORE_LABEL) },
            { key: eligibleChoices[0]!.id, label: choiceLabel(eligibleChoices[0]!), pick: () => onChoose(eligibleChoices[0]!.id) },
          ]
        : [];
  return (
    <InkSwipePanel slots={slots} choicesReady={choicesReady} lowActionPoints={lowActionPoints}
      extraChoices={flying => <>
        {pendingEvent.tags?.includes('town_lantern') && (
          <button type="button" className="ink-btn ink-btn--quiet" disabled={!choicesReady || flying}
            onClick={() => onDismiss('改日再查')}>
            改日再查
          </button>
        )}
        {eligibleChoices.length === 0 && (
          <button type="button" className="ink-choice" onClick={() => onDismiss()}>
            <span className="ink-choice-mark">避</span>
            暫避鋒芒（此刻無可行之選）
          </button>
        )}
      </>}
      rest={flying => <>
      {(lowActionPoints || arrivedTired) && (
        <div className="ink-ap-rest">
          <p>{lowActionPoints ? `再歇 ${secondsToChoice(state)} 秒即可選擇` : '氣力已足，可以選擇了'} · 返回後保留此事</p>
          <div>
            <button type="button" disabled={flying} onClick={onHome}>返回鎮居</button>
            {lowActionPoints ? <button type="button" disabled={!remaining} onClick={onPill}>
              {remaining ? `服回元丹 · 餘${remaining}` : '回元丹已用盡'}
            </button> : <span role="status">今日餘 {remaining} 顆回元丹</span>}
          </div>
        </div>
      )}
      </>}
    >
      <div className="ink-event-scroll">
        {eventBannerSrc && <InkEventBanner src={eventBannerSrc} />}
        <p className="ink-event-year">
          {state.year}年{month}月{series && ` · ${series}`}
          {state.pending?.kind === 'special' ? ' · 奇遇' : pendingEvent.tags?.includes('town_lantern') ? ' · 千燈鎮' : ''}
        </p>
        <h3>{sceneTitle}</h3>
        <InkBriefStory key={pendingEvent.id} event whole={Boolean(series)} paragraphs={eventBodyParas}/>
      </div>
    </InkSwipePanel>
  );
}
