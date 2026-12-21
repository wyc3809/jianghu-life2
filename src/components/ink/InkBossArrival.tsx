import { InkWindRibbon } from './InkWindRibbon';
import { useState } from 'react';
import type { SparFoe } from '@core/life/sparDuel';
import { arrivalArt } from '../../spar/bossArrival';
import './boss-arrival.css';

const art = (name: string) => (import.meta.env.BASE_URL || '/') + 'ink/spar/arrival/' + name + '.webp';

// 每次等候只抽一次。不使用戰鬥亂數，亦不參與開戰及結算。
export function InkBossArrival({ foe, still, fallback }: { foe: SparFoe; still: boolean; fallback?: string }) {
  const [storm] = useState(() => Math.random() < .5);
  const look = arrivalArt(foe, storm);
  return <div className={'boss-arrival ' + (storm ? 'storm' : 'maple')} aria-hidden="true"
    data-look={look} data-still={still || undefined}>
    <img className="arrival-view" src={art(storm ? 'storm' : 'maple')} alt="" />
    <div className="arrival-mist" />
    {storm && <div className="arrival-light" />}
    <img className="arrival-hero" src={art('hero')} alt="" />
    <div className="arrival-figure">
      {look === "hanqi" && !still && <div className="hanqi-tide"><i/><i/><i/></div>}
      <img src={art(look)} alt="" onError={e => {
        if (fallback && e.currentTarget.getAttribute('src') !== fallback) e.currentTarget.src = fallback;
      }} />
      {!still && <InkWindRibbon look={look} />}
      {look === 'road_boss' && <div className="arrival-embers">
        {Array.from({length:9}, (_,i) => <i key={i} style={{rotate:(186+i*16)+'deg',width:(6+i%4*4)+'px',animationDelay:(.68+i*.018)+'s'}} />)}
      </div>}
    </div>
    <div className="arrival-weather">
      {Array.from({length:storm ? 40 : 12}, (_,i) => <i key={i} style={{
        top: storm ? '-10%' : (23+i*17%59)+'%',
        left: storm ? (i*37%136)+'%' : '-6%',
        animationDelay: -(i*.473)+'s',
        animationDuration: (storm ? .65+i%5*.105 : 3.2+i%6*.63)+'s',
      }} />)}
    </div>
  </div>;
}
