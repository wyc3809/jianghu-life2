import type { ReactNode } from 'react';
import type { OnlinePeer } from '@interfaces/online';
import type { LiveFriend, LiveFriends } from '@interfaces/live';
import { CULTIVATION_TIERS } from '@core/life/cultivation';
import { liveRoom } from '@data/redesign/liveRoomParams';
import { AppearanceBadge } from './InkAppearance';
import { InkPersonSheet } from './InkPersonSheet';

type Props = {
  friends: LiveFriends;
  peerOf: (id: string) => OnlinePeer | undefined;
  /** 自己戰力，用嚟顯示同好友相差幾多 */
  power: number;
  pending: boolean;
  letters: (id: string) => number;
  /** 剛做完嘅事；彈窗遮住主畫面提示，所以喺呢度寫 */
  note: string;
  onPm: (id: string) => void;
  onGift: (friend: LiveFriend) => void;
  onClaim: () => void;
  onAnswer: (id: string, accept: boolean) => void;
  onRemove: (friend: LiveFriend) => void;
  onClose: () => void;
};

/** 好友：在線的排前，可傳書；上方先列等你答覆的申請。 */
export function LiveFriendsSheet({ friends, peerOf, power, pending, letters, note, onPm, onGift, onClaim, onAnswer, onRemove, onClose }: Props) {
  const row = (f: LiveFriend, acts: ReactNode) => {
    const p = peerOf(f.id), gap = (p?.power ?? 0) - power;
    return <article key={f.id} className="live-peer">
      {p ? <AppearanceBadge character={p} size={44} seasonTier={p.seasonTier} /> : <span />}
      <div><strong>{f.name}</strong>
        {p && <small>{CULTIVATION_TIERS[p.tier ?? 0]?.name}{p.power !== undefined ? ` · 戰力 ${p.power.toLocaleString('zh-Hant')}${gap ? `（${gap > 0 ? '高你' : '低你'} ${Math.abs(gap).toLocaleString('zh-Hant')}）` : ''}` : ''} · {p.online ? `在線，身處${liveRoom(p.live?.room).name}` : '離線'}</small>}</div>
      <div className="live-peer-actions">{acts}</div>
    </article>;
  };
  const sorted = [...friends.friends].sort((a, b) => Number(peerOf(b.id)?.online ?? false) - Number(peerOf(a.id)?.online ?? false));
  const empty = !friends.friends.length && !friends.incoming.length && !friends.outgoing.length;
  const gifts = friends.gifts;
  return <InkPersonSheet className="chat-sheet" title={`好友 ${friends.friends.length} 人`} onClose={onClose}>
    <p className="live-gift-note" role="status">{note}</p>
    <div className="live-room-scroll live-friends">
      {!!gifts?.waiting.length && <div className="live-gifts">
        <p>{friends.friends.find(f => gifts.waiting.includes(f.id))?.name ?? '好友'}{gifts.waiting.length > 1 ? `等 ${gifts.waiting.length} 人` : ''}送來礦洞精力</p>
        {gifts.claimed < gifts.cap ? <button type="button" className="online-frame is-hot" disabled={pending} onClick={onClaim}>收下</button> : <small>今日收禮次數已盡，明日再來。</small>}
      </div>}
      {!!friends.incoming.length && <section><h3>想與你結交</h3>{friends.incoming.map(f => row(f, <>
        <button type="button" className="online-frame is-hot" disabled={pending} onClick={() => onAnswer(f.id, true)}>答應</button>
        <button type="button" className="online-frame" disabled={pending} onClick={() => onAnswer(f.id, false)}>婉拒</button></>))}</section>}
      {!!sorted.length && <section>{!!friends.incoming.length && <h3>好友</h3>}{sorted.map(f => row(f, <>
        {gifts && <button type="button" className="online-frame" disabled={pending || gifts.sent.includes(f.id)} onClick={() => onGift(f)}>{gifts.sent.includes(f.id) ? '今日已送' : '送精力'}</button>}
        <button type="button" className="online-frame is-hot" onClick={() => onPm(f.id)}>傳書{letters(f.id) ? ` · ${letters(f.id)} 封` : ''}</button>
        <button type="button" className="online-frame" disabled={pending} onClick={() => onRemove(f)}>解除好友</button></>))}</section>}
      {!!friends.outgoing.length && <section><h3>等候答覆</h3>{friends.outgoing.map(f => row(f,
        <button type="button" className="online-frame" disabled={pending} onClick={() => onRemove(f)}>撤回申請</button>))}</section>}
      {empty && <p className="live-chat-empty">未有好友。點對方的名字，再選「結為好友」。</p>}
    </div>
  </InkPersonSheet>;
}
