import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { drills, type Drill } from '@data/redesign/practiceGames';
import { bead, grade, layout, play, startTrial } from '../../fx/practice/drills';
import { inkArtUrl } from '../../ui/inkAssets';
import { InkModal } from './InkModal';
import './practice-games.css';

const scene=(id:Drill)=>({'--scene':`url("${inkArtUrl('spar/commercial/season-'+drills[id].scene+'.webp')}")`} as CSSProperties);
const leaf=inkArtUrl('spar/commercial/leaf.webp');
const stone=inkArtUrl('art/artfx/stone-black.webp');
const breath=inkArtUrl('art/gacha/reveal/breath.webp');
const palm=inkArtUrl('art/gacha/reveal/palm.webp');
const titles=['初試身手','漸入佳境','爐火純青','出神入化'];
const rank=(n:number)=>titles[n===100?3:n>=85?2:n>=60?1:0];

function best(id:Drill){
  try{return Number(localStorage.getItem('jianghu:drill:'+id))||0;}catch{return 0;}
}

/** 進入試煉不收銀兩，亦不預先消耗修煉次數。 */
export function DrillMenu({open,busy}:{busy:boolean;open:(id:Drill)=>void}){
  return <div className="drill-menu">{(Object.keys(drills) as Drill[]).map(id=>
    <button key={id} type="button" disabled={busy} onClick={()=>open(id)} style={scene(id)}>
      <strong>{drills[id].name}</strong><span>{drills[id].hint}　›</span>
      {best(id)>0&&<small>{best(id)} 分</small>}
    </button>)}</div>;
}

type Props={id:Drill; label:string; hint:string; cost:number; blocked:string|null; exit:()=>void; settle:(el:HTMLElement)=>void};

/** 獨立試煉局。開局、重玩、關閉均不動存檔，結算仍走原本修煉入口。 */
export function PracticeGame({id,label,hint,cost,blocked,exit,settle}:Props){
  const spec=drills[id];
  const [plan,setPlan]=useState(()=>layout(id,Date.now()));
  const [trial,setTrial]=useState(startTrial);
  const [ready,setReady]=useState(false);
  const [preview,setPreview]=useState(false);
  const [record,setRecord]=useState(()=>best(id));
  const [canPay,setCanPay]=useState(false);
  const timer=useRef(0),dot=useRef<HTMLImageElement>(null),position=useRef(0),paid=useRef(false);
  const {round,step,feedback,misses}=trial;
  const line=plan[round],done=!line,score=grade(plan,trial);
  const memory=id==='train_qinggong',timing=id==='train_internal';
  useLayoutEffect(()=>{
    if(!ready||done)return;
    timer.current=performance.now();
    if(memory){
      setPreview(true);
      const t=window.setTimeout(()=>setPreview(false),spec.pace+round*400);
      return ()=>window.clearTimeout(t);
    }
    if(timing){
      let frame=0;
      const move=()=>{
        position.current=bead(performance.now()-timer.current,round);
        if(dot.current)dot.current.style.left=position.current+'%';
        frame=requestAnimationFrame(move);
      };
      move();
      return ()=>cancelAnimationFrame(frame);
    }
  },[round,ready,done,timing,memory,spec.pace]);

  // 防止連按最後一招誤觸扣款。
  useLayoutEffect(()=>{
    if(!done)return;
    const t=window.setTimeout(()=>setCanPay(true),750);
    return ()=>window.clearTimeout(t);
  },[done]);
  function begin(){
    setPlan(layout(id,Date.now()));setTrial(startTrial);setCanPay(false);setReady(true);
  }
  function hit(value:number){
    if(done||preview||!ready)return;
    const next=play(id,plan,trial,value,performance.now()-timer.current);
    setTrial(next);
    if(!plan[next.round]){
      const n=grade(plan,next);
      if(n>record){
        setRecord(n);
        try{localStorage.setItem('jianghu:drill:'+id,String(n));}catch{/* 未開儲存仍可繼續玩 */}
      }
    }
  }
  return <InkModal className="drill-modal" aria-label={spec.name} onDismiss={exit}>
    <section className="drill-page" style={scene(id)}>
      <header><button onClick={exit}>‹ 返回</button><b>{label}</b><span>最佳 {record}</span></header>
      <h2>{spec.name}</h2>
      <p>{spec.rule}</p>
      <div className="drill-track" aria-label={`進度 ${round} / ${spec.count}`}>{plan.map((_,i)=><i key={i} className={i<round?'passed':''}/>)}</div>
      {!ready?<div className="drill-intro">
        <strong>{spec.count} {memory?'陣':timing?'息':'招'}</strong>
        <p>{memory?'三步起，每過一陣多走一步。錯一步扣五分。':timing?'每收一息，墨珠便快一分。':'出手越快得分越高，失手扣五分。'}</p>
        <button className="drill-go" onClick={begin}>開始試煉</button>
        <small>免費試玩 · 完場後自選修煉</small>
      </div>:done?<div className="drill-intro" aria-live="polite">
        <strong>{rank(score)}</strong>
        <b>{score} 分　·　{score===record&&record>0?'本機最佳':'最佳 '+record+' 分'}</b>
        <button className="drill-go" onClick={begin}>再試一局</button>
        <small>{blocked||hint}</small>
        <button className="drill-pay" disabled={!canPay||!!blocked} onClick={e=>{
          if(!canPay||paid.current||blocked)return;
          paid.current=true;settle(e.currentTarget);
        }}>{label} · {cost.toLocaleString('zh-Hant')} 兩</button>
      </div>:<>
        <div className="drill-status" aria-live="polite">
          {preview?'記住步序':memory?'第 '+(round+1)+' 陣 · 踏第 '+(step+1)+' 步':(round+1)+' / '+plan.length}
          <b key={round+'-'+step+'-'+misses}>{preview?'':feedback}</b>
        </div>
        {timing?<div className="drill-breath">
          <img className="drill-monk" src={breath} alt=""/>
          <div className="drill-rail"><i style={{left:line[0]+'%'}}/><img ref={dot} alt="" src={stone}/></div>
          <button className="drill-go" onClick={()=>hit(position.current)}>收氣</button>
        </div>:id==='temper_body'?<div className="drill-guard">
          <img src={palm} alt=""/>
          <div className="drill-queue">{plan.slice(round,round+4).map(([dir],i)=><b key={i+round}>{dir?'右':'左'}</b>)}</div>
          <div>{['左擋','右擋'].map((name,i)=><button className="drill-go" key={i} onClick={()=>hit(i)}>{name}</button>)}</div>
        </div>:<div className="drill-grid" key={round}>
          {Array.from({length:9},(_,i)=>{
            const n=line.indexOf(i),taken=n>=0&&n<step;
            return memory?<button key={i} disabled={preview||taken} className={'drill-post'+(taken?' taken':'')} onClick={()=>hit(i)}
              aria-label={`第${i+1}樁`}><img src={stone} alt=""/><b>{taken?'✓':preview&&n>=0?n+1:''}</b></button>:
              <button key={i} className={'drill-leaf'+(n===0?' red':'')} onClick={()=>hit(i)} aria-label={n===0?'紅葉':'青葉'}>
                <img src={leaf} alt=""/>{n===0&&<b>摘</b>}
              </button>;
          })}
        </div>}
      </>}
    </section>
  </InkModal>;
}
