import { useEffect, useRef, useState } from 'react';
import { inkArtUrl } from '../../ui/inkAssets';
import { omen, paintEncounter } from '../../fx/highlight/encounterShow';
import { drawScrollInk } from '../../fx/highlight/scrollInk';
import { scrollStyle } from '../../fx/highlight/scrollPlan';
import { InkModal } from './InkModal';
import './encounter-show.css';

const art = (name:string) => inkArtUrl('art/'+name+'.webp');
const cover = art('gacha/codex-cover');
const page = art('gacha/codex-page-right');

export function EncounterPortrait({id}:{id:string}) {
  return <img className="enc-portrait" src={art('gacha/reveal/'+scrollStyle(id))} alt="" />;
}

export function InkEncounterShow({at,id,done}:{at:number;id?:string;done:()=>void}) {
  const [burst,setBurst] = useState(false);
  const title = !id ? omen(at) : burst ? '千卷齊開':'七星連珠';
  const scene = title==='神獸降臨'?'dragon':title==='七星連珠'?'track':'valley';
  const field = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement>(null);
  const finish = useRef(done);
  finish.current=done;
  useEffect(()=>{
    const ctx=field.current?.getContext('2d'), fx=ink.current?.getContext('2d');
    const images=[art('fx/leaf'),art('manhua/icons/sword'),cover,page].map(src=>{
      const img=new Image();img.src=src;return img;
    });
    const duration = !id ? title==='萬劍開天'?3:2.35 : burst?2.65:2.6;
    let frame=0, last=performance.now(), elapsed=0;
    const tick=(now:number)=>{
      if(!document.hidden) elapsed+=Math.min(.12,(now-last)/1000);
      last=now;
      if(elapsed>=duration){
        if(id&&!burst)setBurst(true);
        else finish.current();
        return;
      }
      if(ctx)paintEncounter(ctx,elapsed,title,images[0],images[1],images[2],images[3]);
      if(id&&burst&&fx)drawScrollInk(fx,scrollStyle(id),Math.min(1,elapsed/2.55),true);
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[id,title,burst]);
  return <InkModal className="enc-show" aria-label={title} onDismiss={done}>
    <div className="enc-stage" key={title}>
      <img className="enc-scene" src={art('encounter/'+scene)} alt=""/>
      {['near','far'].map(layer=><img key={layer} className={'enc-cloud '+layer} alt="" src={art('jianghu/cloud-ridge')}/>)}
      {title==='江湖來客'&&<><img className="enc-guest" src={art('gacha/reveal/shadow')} alt=""/><img src={cover} className="enc-gift" alt=""/></>}
      {id&&burst&&<><EncounterPortrait id={id}/><canvas ref={ink} width="600" height="600" className="enc-strike"/>
        <div className="enc-open">{['left','right'].map(side=><img key={side} alt="" src={art('gacha/codex-page-'+side)}/>)}</div></>}
      <canvas width="768" height="1536" ref={node=>{field.current=node;node?.getContext('2d')?.setTransform(1.5,0,0,1.5,0,0);}} className="enc-particles"/>
      <h2>{id?title:'奇遇'}</h2>
      {id&&!burst&&<button type="button" className="enc-release" onClick={()=>setBurst(true)}>收</button>}
      <button type="button" className="enc-skip" onClick={done}>跳過 ›</button>
    </div>
  </InkModal>;
}
