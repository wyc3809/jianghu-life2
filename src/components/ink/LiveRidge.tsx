import {useEffect,useRef,useState} from 'react';
import type { OnlineBattle, OnlinePeer, OnlineSnapshot } from '@interfaces/online';
import {liveRoom} from '@data/redesign/liveRoomParams';
import {inkArtUrl} from '../../ui/inkAssets';
import {inkSeasonMist,inkCourtyardLeaves,inkRidgeWind,inkRidgeStrike} from '../../ui/inkMotion';
import {AppearanceCanvas} from './InkAppearance';
import {readAppearance} from '@interfaces/appearance';

export function chooseSeats(here:OnlinePeer[],targets:OnlinePeer[],speakers:string[],me:string){
 const pool=here.filter(p=>p.id!==me);
 const online=pool.filter(p=>p.online);
 const social=[...new Set([...speakers,...online.map(p=>p.id)])].filter(id=>online.some(p=>p.id===id));
 const rivals=targets.map(p=>p.id);
 const first=social.slice(0,2);
 const seats=[...new Set([...first,...rivals.filter(id=>!first.includes(id)).slice(0,2),...social,...rivals,...pool.map(p=>p.id)])].slice(0,4);
 // 前排留一位俾可以交手嘅俠客。
 const index=seats.findIndex(id=>rivals.includes(id));
 if(index>0)seats.unshift(...seats.splice(index,1));
 return [me,...seats];
}

type Fight=NonNullable<OnlineSnapshot['liveBattles']>[number];
export function LiveRidge({art,seats,reduced,fight,watch,inspect,battle,offset}:{art:string;seats:(OnlinePeer|undefined)[];reduced:boolean;fight?:Fight;watch:()=>void;inspect:(p:OnlinePeer)=>void;battle?:OnlineBattle;offset:number}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!reduced&&root.current)return inkSeasonMist(root.current);},[reduced]);
 const lineup=seats.map(p=>p?.id).join(',');
 const leaves=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  if(reduced||!root.current||fight)return;
  const wind=inkRidgeWind(root.current),fall=inkCourtyardLeaves(leaves.current,false);
  return ()=>{wind();fall?.();};
 },[lineup,reduced,fight?.id]);
 return <div ref={root} className={'live-room ridge'+(reduced?' still':'')} style={{backgroundImage:'url("'+inkArtUrl(art)+'")'}}>
  <span aria-hidden className="season-haze is-far"><span className="season-mist"/></span>
  <span aria-hidden className="season-haze is-near"><span className="season-mist"/></span>
  {!fight&&!reduced&&<span className="person-leaves" ref={leaves} aria-hidden>{[1,2,3].map(i=><img key={i} alt="" src={inkArtUrl('art/fx/leaf.webp')}/>)}</span>}
  {fight?<RidgeFight fight={fight} battle={battle} offset={offset} watch={watch} reduced={reduced}/>:seats.map((p,i)=>p&&<button key={p.id} className={'ridge-player seat'+i+(!p.online?' shadow':'')+(p.live?.red?' hostile':'')} onClick={()=>inspect(p)} aria-label={p.name+' · '+liveRoom(p.live?.room).name}>
    <b>{!p.online&&<i>影</i>}{p.live?.red&&<i>紅</i>}{p.name}</b>
    <AppearanceCanvas appearance={readAppearance(p.appearance)} label={p.name}/>
  </button>)}
 </div>;
}


// 用攻方戰報對齊雙方招式；封頂 45 秒嘅長戰亦按比例播完。
function RidgeFight({fight,battle,offset,watch,reduced}:{fight:Fight;battle?:OnlineBattle;offset:number;watch:()=>void;reduced:boolean}){
 const root=useRef<HTMLDivElement>(null);
 const hits=battle?.replays[fight.attacker]?.rounds.flatMap(r=>r.hits)??[];
 const [turn,setTurn]=useState(-1);
 const step=Math.min(battle?.hitMs??1500,(fight.endsAt-fight.startedAt)/Math.max(1,hits.length));
 useEffect(()=>{
  if(reduced)return;
  let id:number;
  const tick=()=>{
    const elapsed=Date.now()+offset-fight.startedAt;
    const i=Math.max(-1,Math.floor(elapsed/step));
    setTurn(i);
    if(i<hits.length)id=window.setTimeout(tick,Math.max(16,(i+1)*step-elapsed));
  };
  tick();return ()=>clearTimeout(id);
 },[fight.id,hits.length,reduced,step,offset,fight.startedAt]);
 const hit=hits[turn],right=hit?.side==='foe';
 useEffect(()=>{if(hit&&!reduced&&root.current)return inkRidgeStrike(root.current,right);},[turn,right,!!hit,reduced]);
 return <div ref={root} className="ridge-fight">
  <button onClick={watch}>{fight.names.join('　對　')}　<b>觀戰 ›</b></button>
  <img alt="" src={inkArtUrl('spar/sil/frames/hero-'+(hit&&!right?'atk-peak':'idle')+'.webp')}/>
  <img alt="" src={inkArtUrl('spar/sil/frames/hero-'+(right?'atk-peak':'idle')+'.webp')}/>
  <i style={{transform:right?'rotate(28deg)':'rotate(-28deg)'}}/>
 </div>;
}
