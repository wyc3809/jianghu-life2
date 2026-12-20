import {useEffect,useRef} from 'react';
import type {LiveMessage} from '@interfaces/live';
import {mentioned,splitQuote} from './liveChat';

export function LiveBubble({message,name,open,jump}:{message:LiveMessage;name:string;open:()=>void;jump:(seq:number)=>void}){
 const {seq,quote,text}=splitQuote(message.body);
 const timer=useRef<number | undefined>(undefined),start=useRef([0,0]);
 const cancel=()=>window.clearTimeout(timer.current);
 useEffect(()=>cancel,[]);
 return <div data-seq={message.seq} className={'live-bubble'+(mentioned(message.body,name)?' is-ping':'')}>
  {quote&&<button className="live-quote" onClick={()=>jump(seq!)}>{quote}</button>}
  <button className="live-speech" aria-haspopup="dialog"
   onPointerDown={e=>{
    cancel();if(!e.isPrimary||e.button!==0)return;
    start.current=[e.clientX,e.clientY];timer.current=window.setTimeout(open,480);
   }}
   onPointerMove={e=>{if(Math.hypot(e.clientX-start.current[0],e.clientY-start.current[1])>9)cancel();}}
   onPointerCancel={cancel} onPointerUp={cancel} onPointerLeave={cancel}
   onContextMenu={e=>{e.preventDefault();cancel();open();}}
   onClick={e=>{if(!e.detail)open();}}>{text}</button>
 </div>;
}
