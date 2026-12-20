import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { getSkillDef } from '@data/skills/catalog';
import { isInkAudioMuted, toggleInkAudioMuted, playInkPageFlip, playInkSeal } from '../../audio/inkAudio';
import { inkArtUrl } from '../../ui/inkAssets';
import { showModalStable } from '../../ui/stableModal';
import { drawScrollInk } from '../../fx/highlight/scrollInk';
import { scrollStyle } from '../../fx/highlight/scrollPlan';
import type { HighlightConfig, RewardCard } from '../../fx/highlight/types';
import { codexCoverUrl, gachaRewardImageUrl } from '../../fx/highlight/codexAppearance';
import './scroll-cinema.css';

type Props = {
  config: HighlightConfig;
  queue: RewardCard[];
  onDone: () => void;
  renderAction: (card: RewardCard, ready: boolean) => ReactNode;
};

const art = (file: string) => inkArtUrl('art/gacha/reveal/' + file + '.webp');
const portrait = (card: RewardCard) => art(scrollStyle(card.skillId!));

function ScrollPicture({card, playing, first, onFinish}: {
  card: RewardCard; playing: boolean; first: boolean; onFinish: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [loaded,setLoaded] = useState(false);
  const [failed,setFailed] = useState(false);
  const style = scrollStyle(card.skillId!);
  const rare = !!card.isPremium;
  const duration = rare ? 4350 : card.isWish ? 3350 : 2200;
  const finish = useRef(onFinish);
  finish.current = onFinish;
  useEffect(() => {
    if (!playing) return;
    if (!loaded) {
      const timeout = window.setTimeout(() => setLoaded(true), 2200);
      return () => clearTimeout(timeout);
    }
    const c = ref.current?.getContext('2d');
    let frame = 0, elapsed = 0, previous = performance.now();
    let sounded = false;
    if(first) playInkPageFlip();
    const tick = (now:number) => {
      if (!document.hidden) elapsed += Math.min(100, now-previous);
      previous = now;
      const progress = elapsed / duration;
      if (progress >= .71 && !sounded) { sounded=true;playInkSeal(); }
      if (progress >= 1) { finish.current(); return; }
      if (c && progress >= .47) drawScrollInk(c,style,Math.min(1,(progress-.47)/.48),rare);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  },[playing,loaded,duration,rare,style,first]);
  return <div className="scroll-art" data-playing={playing ? loaded ? 'yes':'wait':'no'}
    style={{animationDuration:duration+'ms'}}>
    {playing && <>
      <div className="scroll-view" aria-hidden="true">
        <img className="scroll-haze" src={inkArtUrl('art/jianghu/cloud-ridge.webp')} alt=""/>
        <strong>{getSkillDef(card.skillId!)?.move?.name ?? card.name}</strong>
      </div>
      {first && <div className="scroll-book" aria-hidden="true">
        <img src={inkArtUrl('art/gacha/codex-page-right.webp')} alt=""/>
        <img src={codexCoverUrl(rare)} alt=""/>
        <img src={inkArtUrl('art/gacha/codex-page-left.webp')} alt=""/>
      </div>}
    </>}
    <div className="scroll-cut">
      <img src={failed?codexCoverUrl(rare):portrait(card)} alt="" data-failed={failed}
        onLoad={()=>setLoaded(true)} onError={()=>{setFailed(true);setLoaded(true);}}/>
      {playing && <canvas ref={ref} width="600" height="600" aria-hidden="true"/>}
    </div>
    <div className="scroll-caption">
      <div className="scroll-name"><h2 style={{fontSize:Math.min(10,64/card.name.split('·')[0]!.length)+'cqw'}}>{card.name.split('·')[0]}</h2>
        <span>{card.name.split('·')[1]}</span>
        <b>{Array.from(card.isWish?'心願得償':rare?'珍本現世':card.isNew?'秘笈入藏':'藏本增益', (ch,i)=><span key={i}>{ch}</span>)}</b>
      </div>
      <p>{card.identityLabel}</p>
      <div>{card.blurb?.replace(/^(【[^】]+】)+/,'')}</div>
    </div>
  </div>;
}

export function InkScrollCinema({queue,config,onDone,renderAction}:Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cards = config.rewards;
  const multi = cards.length>1;
  const [muted,setMuted]=useState(isInkAudioMuted);
  const [pos,setPos] = useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches?queue.length:0);
  const [selected,setSelected] = useState(queue[0]!);
  const playing = pos<queue.length;
  const card = queue[pos] ?? selected;
  useLayoutEffect(()=>{
    const el=dialog.current!;
    showModalStable(el);
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop=()=>{if(media.matches)setPos(queue.length)};
    media.addEventListener('change',stop);
    return ()=>{media.removeEventListener('change',stop);el.close()};
  },[queue.length]);
  const next=queue[pos+1];
  useEffect(()=>{
    if(next) { const image = new Image();image.src=portrait(next); }
  },[next]);
  const complete=()=>setPos(queue.length);
  const advance=()=>setPos(pos+1);
  return createPortal(<dialog ref={dialog} className="scroll-cinema" aria-label="秘笈揭曉"
    data-phase={playing?'reveal':'settle'} data-skill={card.skillId}
    onCancel={e=>{e.preventDefault();if(playing)complete();else onDone();}}>
    <div className="scroll-stage">
      {!playing && <header className="scroll-wallet">
        <span>免費玉石 {config.balances.coin.value.toLocaleString()}</span>
        <span>付費測試 {config.balances.gem.value.toLocaleString()}</span>
        <button type="button" aria-pressed={muted} aria-label={muted?'開聲':'靜音'} onClick={()=>setMuted(toggleInkAudioMuted())}>{muted?'靜':'♪'}</button>
      </header>}
      {playing || !multi ? <ScrollPicture key={card.id} first={pos===0} card={card} playing={playing} onFinish={advance}/> :
        <div className="scroll-summary">
          <h2>{config.revealTitle}</h2><p>{config.revealSub}</p>
          <div className="scroll-grid" role="group" aria-label="抽卡結果">
            {cards.map(item=><button type="button" key={item.id} data-card data-premium={!!item.isPremium}
              aria-pressed={selected===item} onClick={()=>setSelected(item)}>
              <img src={item.skillId?portrait(item):gachaRewardImageUrl(item)} alt=""/>
              {item.isNew && <i>新</i>}
              <span>{item.name}{item.amount?' ×'+item.amount:''}</span>
              <small>{item.isPremium?'珍本':item.skillId?'江湖':'碎片'}{item.isWish?' · 心願':''}</small>
            </button>)}
          </div>
          <section aria-live="polite"><strong>{card.name}</strong>　{card.identityLabel}<p>{card.blurb?.replace(/^(【[^】]+】)+/,'')}</p></section>
        </div>}
      {playing ? <nav className="scroll-skip">
        <span aria-live="polite">{card.isPremium?'珍本奇功':'江湖秘笈'}{queue.length>1?'　'+(pos+1)+' / '+queue.length:''}</span>
        {next && <button type="button" onClick={advance}>略過本段</button>}
        <button type="button" onClick={complete}>{multi?'查看結果':'跳過'} ›</button>
      </nav> : <div className="scroll-actions">
        {renderAction(card,true)}
        <button type="button" onClick={onDone}>{config.claimLabel}</button>
      </div>}
    </div>
  </dialog>,document.body);
}
