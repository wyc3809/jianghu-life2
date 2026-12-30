import {memo,useLayoutEffect,useRef} from 'react';
import type {Court} from '@interfaces/trainingCourt';
import {veinLife} from '@core/life/trainingCourt';

type Point=[number,number];
type Pen=CanvasRenderingContext2D;

// 礦石座標，以寬度 400 為準。主裂縫兩側的岩壁有不同的受光面。
const routes:Point[][]=[
 [[198,212],[174,231],[177,243],[139,261],[145,271],[110,292],[94,317],[60,337]],
 [[198,212],[237,180],[253,183],[265,161],[294,147]],
 [[198,212],[184,183],[192,166],[168,151],[161,128]],
 [[198,212],[229,229],[247,221],[265,254],[301,258],[325,284]],
 [[198,212],[211,244],[200,274],[226,299],[223,318],[245,354]],
 [[139,261],[103,254],[97,235],[75,228]],
 [[265,254],[278,287],[304,307],[293,335]],
 [[237,180],[228,154],[237,128],[222,91]]
];
function facet(p:Pen,points:Point[],color:string){
 p.fillStyle=color;p.beginPath();
 points.forEach(([x,y])=>p.lineTo(x,y));p.closePath();p.fill();
}
function fracture(p:Pen,phase:number,zone:number,tint:string){
 if(!phase)return;
 const n=[0,2,4,6,8][phase];
 for(let k=0;k<n;k++){
  const path=routes[k];
  for(let j=1;j<path.length;j++){
   const [x,y]=path[j-1],[u,v]=path[j];
   const len=Math.hypot(u-x,v-y),width=(phase+1)*(1.45-j/path.length)*(k>4 ? .54 : 1);
   p.save();p.translate(x,y);p.rotate(Math.atan2(v-y,u-x));
   const m=len*(.34+.08*((zone+j+k)%4)),a=width*(1+(j%3)*.35);
   facet(p,[[0,0],[m,-a*2],[len,-width],[len,0],[m,a*1.5]],'#221817be');
   facet(p,[[0,-width],[m,-a*2.2],[len,-width],[m,-a]],'#ffedbece');
   facet(p,[[0,0],[m,a],[len,0],[m,a*1.6]],'#736456');
   facet(p,[[-1,0],[m,-a],[len+1,0],[m,a]],'#171416');
   // 細小分岔沿主縫兩側延伸，固定紋理，不隨重繪跳位。
   const side=(j+k)%2?1:-1;
   p.beginPath();p.moveTo(m,0);p.lineTo(m+4,side*6);p.lineTo(m+2,side*11);
   p.lineTo(m+9,side*16);p.lineTo(m+7,side*(18+phase));
   p.lineWidth=.4+phase*.29;p.strokeStyle='#2a1614db';p.stroke();
   p.translate(.8,0);p.strokeStyle='#ffdaa6bf';p.lineWidth=.7;p.stroke();p.translate(-.8,0);
   if(j%2){
    facet(p,[[m,0],[m+2,-a*2],[m-8,-a*3],[m+4,-a*2],[m+3,0]],'#271d1c');
    facet(p,[[m+6,3],[m+12,5],[m+8,10]],'#dec199');
   }
   if(phase>1){
    p.shadowBlur=phase*2;p.shadowColor=tint;
    facet(p,[[0,0],[m,-a*.37],[len,0],[m,a*.48]],tint);
    if(phase===4)facet(p,[[m/2,0],[m,-1],[len,0],[m,1]],'#fffde6');
   }
   p.restore();
  }
 }
}
const spots:Point[]=[[148,234],[255,212],[212,289],[116,296],[207,163],[283,279]];
function drawCore(p:Pen){
 p.translate(64,64);
 const tau=2*Math.PI;
 const point=(i:number,r:number):Point=>[Math.cos(i*tau/12)*r,Math.sin(i*tau/12)*r];
 const shade=p.createRadialGradient(0,0,5,0,0,60);
 shade.addColorStop(0,'#fffce1');shade.addColorStop(.45,'#ffae2677');shade.addColorStop(.72,'#1b0804d9');shade.addColorStop(1,'#30160700');
 p.fillStyle=shade;p.fillRect(-64,-64,128,128);
 for(let i=0;i<12;i++){
  const a=point(i,48+i%3*3),b=point(i+1,48+(i+1)%3*3);
  const c=point(i,34),d=point(i+1,34);
  facet(p,[a,b,d,c],i<6?'#d3984d':'#462413');
  facet(p,[a,b,d],['#88592a','#593721','#b39060','#e7bd77'][i%4]);
  facet(p,[a,b,point(i+.4,46)],'#ffedba');
  facet(p,[c,d,point(i+.5,24)],'#331e0c');
  facet(p,[point(i,29),point(i+1,29),point(i+.5,15)],['#ffba26','#fff6ac','#e1760a'][i%3]);
 }
 p.shadowBlur=16;p.shadowColor='#ffe868';
 facet(p,[[0,-25],[19,0],[0,25],[-19,0]],'#ffae15');
 facet(p,[[0,-25],[-19,0],[0,4]],'#fffcd9');
 facet(p,[[0,25],[19,0],[0,4]],'#b54b06');
 facet(p,[[0,-14],[9,0],[0,14],[-9,0]],'#fff');
}

const Core=memo(function Core({vein}:{vein:NonNullable<Court['vein']>}){
 const ref=useRef<HTMLCanvasElement>(null);
 useLayoutEffect(()=>{
  const ctx=ref.current?.getContext('2d');
  if(ctx)drawCore(ctx);
  return ()=>ctx?.resetTransform();
 },[]);
 const [x,y]=spots[vein.slot];
 const delay=useRef(Math.min(0,vein.until-Date.now()-veinLife));
 return <span className="ore-eye" style={{left:x/4+'%',top:y/4+'%',animationDelay:delay.current+'ms'}}>
   <canvas width={128} height={128} ref={ref}/>
 </span>;
});

export const MineDetail=memo(function MineDetail({phase,zone,tint,vein}:{phase:number;zone:number;tint:string;vein?:Court['vein']}){
 const ref=useRef<HTMLCanvasElement>(null);
 useLayoutEffect(()=>{
  const p=ref.current?.getContext('2d');if(!p)return;
  p.setTransform(2,0,0,2,0,0);p.clearRect(0,0,400,400);
  fracture(p,phase,zone,tint);
 },[phase,zone,tint]);
 return <div className={'ore-face phase'+phase}>
   <canvas ref={ref} width={800} height={800}/>
   {vein&&<Core key={vein.id} vein={vein}/>}
 </div>;
});

export function YieldText({text}:{text:string}){
 const label=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{
  const match=text.match(/^(.+ \+)([0-9,]+)$/);
  if(!match)return;
  const amount=Number(match[2].replaceAll(',','')),start=performance.now();
  let frame=0;
  function update(now:number){
   const u=Math.min(1,Math.max(0,(now-start)/320));
   if(label.current)label.current.textContent=match![1]+Math.round(amount*(1-(1-u)**3)).toLocaleString('zh-Hant');
   if(u<1)frame=requestAnimationFrame(update);
  }
  update(start);return ()=>cancelAnimationFrame(frame);
 },[text]);
 return <b ref={label}>{text}</b>;
}
