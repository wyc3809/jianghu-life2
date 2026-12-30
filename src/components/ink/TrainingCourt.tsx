import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {createPortal} from 'react-dom';
import type {LifeGameState} from '@interfaces/lifeEngine';
import type {Ground,Strike} from '@interfaces/trainingCourt';
import {grounds,globalNames,grades,tiers,tierBoost,upgrades} from '@data/redesign/court';
import {capacity,interval,level,newCourt,offlineHours,perHour,perTap,quote,stage} from '@core/life/trainingCourt';
import {useLifeStore} from '../../store/lifeStore';
import {inkArtUrl} from '../../ui/inkAssets';
import './training-court.css';

const icons=['scroll','hat','jade','censer'];
const tabs=['升級','弟子','天賦','進化'];
const batches=[1,10,100,Infinity];
const fmt=(n:number)=>Math.floor(n).toLocaleString('zh-Hant');
const compact=(n:number)=>n>=1e8?(n/1e8).toFixed(1)+'億':n>=100000?(n/1e4).toFixed(1)+'萬':fmt(n);
const icon=(name:string)=>inkArtUrl('art/icons/ui-'+name+'-128.webp');
const siteAt=(n:number)=>((n+3)%3) as Ground;
const vars=(v:Record<string,string|number>)=>v as CSSProperties;
type Burst=Strike&{id:number;x:number;y:number};

/** 各層共用固定畫布，打開冊頁時仍可在上半部擊打。 */
export function TrainingCourt({state,classic,busy}:{state:LifeGameState;classic:()=>void;busy:boolean}){
  const act=useLifeStore(s=>s.trainCourt),setTab=useLifeStore(s=>s.setTab);
  const [i,site]=useState<Ground>(0),[pane,open]=useState(-1),[batch,size]=useState(1);
  const [bursts,show]=useState<Burst[]>([]),[now,clock]=useState(Date.now);
  const obj=useRef<HTMLImageElement>(null),serial=useRef(0),start=useRef<number|null>(null);
  const timers=useRef(new Set<number>());
  useEffect(()=>{
    const id=window.setInterval(()=>clock(Date.now()),500),pending=timers.current;
    return ()=>{clearInterval(id);pending.forEach(t=>clearTimeout(t));};
  },[]);
  const c=state.court??newCourt(now),g=grounds[i],money=state.character.money;
  const last=bursts.at(-1);
  const rank=stage(c.hits[i]),cap=capacity(c),remain=Math.ceil((interval(c)-c.regen-Math.max(0,now-c.stamp))/1000);
  const fury=c.fury>now,combo=now-c.last<1400?c.combo:0;
  const away=c.offline.some(v=>v>0);
  function change(n:number){site(siteAt(n));show([]);}
  function burst(r:Strike|null,x=50,y=39){
    if(!r)return;
    const id=++serial.current;
    clock(Date.now());
    show(list=>[...list.slice(-7),{...r,id,x,y}]);
    const timer=window.setTimeout(()=>{show(list=>list.filter(b=>b.id!==id));timers.current.delete(timer);},r.extra.length||r.grade>=3?1500:830);
    timers.current.add(timer);
  }
  function tap(x:number,y:number){
    const r=act({site:i,type:'tap'});
    burst(r,x,y);
    if(!r?.text.includes('+'))return;
    const el=obj.current;
    el?.getAnimations().filter(a=>!('animationName' in a)).forEach(a=>a.cancel());
    const d=serial.current%2?1:-1;
    el?.animate([{transform:'none'},{transform:`translate(${d*4}px,4px) rotate(${d*(i===0?3:1)}deg)`,filter:'brightness(1.28)'},{transform:'none'}],{duration:200});
  }
  const range=pane===2?7:5;
  return createPortal(<section className={'tc'+(fury?' fury':'')} aria-label="修煉場" style={vars({'--scene':`url("${inkArtUrl('art/court/'+i+'.webp')}")`})}>
    <header><button onClick={()=>setTab('home')}>‹ 返回</button><h2>修煉</h2>
      <button onClick={()=>open(4)}><img alt="銀兩" src={icon('silver')}/>{compact(money)}</button></header>
    <div className="tc-bar">
      <b>精力 {c.energy}/{cap}</b><span><i style={{width:100*c.energy/cap+'%'}}/></span>
      <button onClick={()=>open(1)}>{fury?'狂熱 '+Math.ceil((c.fury-now)/1000)+' 秒':c.energy===cap?'精力已滿':Math.max(0,remain)+' 秒 +1'}</button>
    </div>
    <div className="tc-site">
      <button aria-label="上一場" onClick={()=>change(i-1)}>‹</button>
      <button onClick={()=>open(3)}>{g.name}</button>
      <button aria-label="下一場" onClick={()=>change(i+1)}>›</button>
    </div>
    <div className="tc-stats">{i===1?'每擊約 '+perTap(state,c,i).toFixed(1)+' 兩':g.resource+' '+compact(i===0?state.character.cultivation.xp+(state.character.cultivation.reserve??0):c.pages)}　{level(c,i,5)?'每小時 +'+fmt(perHour(state,c,i)):'輕點'+g.name}</div>
    <button className="tc-old" onClick={classic}>原有修煉 ›</button>
    <button className="tc-log" onClick={()=>open(4)}>{away?'離線收成':'收穫簿'} ›</button>
    <div className={'tc-stage site'+i+' rank'+rank}>
      {Array.from({length:7},(_,j)=><img key={j} className="tc-drift" style={vars({'--n':j})} src={i===1?inkArtUrl('art/forge/ember.webp'):inkArtUrl('spar/commercial/'+(i?'petal':'leaf')+'.webp')} alt=""/>)}
      <img ref={obj} className="tc-target" key={i} alt="" draggable={false} src={inkArtUrl('art/court/'+i+'-'+rank+'.webp')}/>
      {i===1&&<img className="tc-hammer" key={c.hits[i]} alt="" src={inkArtUrl('art/forge/hammer.webp')}/>}
    </div>
    {level(c,i,5)>0&&<small className="tc-worker">弟子 ×{level(c,i,5)}　{offlineHours(c,i)?'離線 '+offlineHours(c,i)+' 小時':'在線修習'}</small>}
    <button className="tc-hit" aria-label={'擊打'+g.name} disabled={busy}
      onPointerDown={e=>{if(e.isPrimary)start.current=e.clientX;}}
      onPointerCancel={()=>{start.current=null;}}
      onPointerUp={e=>{
        if(!e.isPrimary||start.current===null)return;
        const dx=e.clientX-start.current;start.current=null;
        if(Math.abs(dx)>45){change(i-Math.sign(dx));return;}
        const rect=e.currentTarget.parentElement!.getBoundingClientRect();
        tap(Math.max(25,Math.min(74,(e.clientX-rect.left)*100/rect.width)),Math.max(35,Math.min(pane<0?76:50,(e.clientY-rect.top)*100/rect.height)));
      }} onClick={e=>{if(e.detail===0)tap(50,45);}}/>
    {last&&last.grade>=2&&<div className={'tc-impact rarity'+last.grade} key={last.id}>
      <img alt="" src={inkArtUrl('art/forge/burst-'+['rare','epic','mythic','divine'][last.grade-2]+'.webp')}/>
      {last.grade===5&&<img alt="" src={inkArtUrl('art/encounter/dragon.webp')}/>}
    </div>}
    {combo>=3&&<b className="tc-combo">{combo} 連擊</b>}
    {bursts.map(b=><div className={'tc-float grade'+b.grade+(b.grade>2||b.extra.length?' big':'')} key={b.id}
      style={{left:b.x+'%',top:b.y+'%'}}>
      {b.text.includes('+')&&<><i/>{Array.from({length:5+b.grade*2},(_,j)=><img className="tc-spark" alt="" key={j} style={vars({'--angle':(j*137)+'deg','--reach':(32+9*(j%5)+b.grade*10)+'px'})} src={inkArtUrl(i===1?'art/forge/ember.webp':i===2?'spar/commercial/petal.webp':'spar/commercial/leaf.webp')}/>)}</>}<b>{b.text}</b>
      {(b.grade>0||b.critical)&&<em>{b.critical?'暴擊 ':''}{grades[b.grade]}</em>}
      {!!b.extra.length&&<small>{b.extra.join(' · ')}</small>}
    </div>)}
    <footer>
      <div>{grounds.map((a,j)=><button key={j} aria-label={a.name} aria-pressed={j===i} onClick={()=>change(j)}>●</button>)}</div>
      <nav>{tabs.map((t,k)=><button key={k} onClick={()=>open(k)}><img src={icon(icons[k])} alt=""/>{t}</button>)}</nav>
    </footer>
    {pane>=0&&<section className="tc-sheet" aria-label="修煉詳情">
      <nav>{['勤修','傳承','機緣','全局'].map((t,k)=><button key={k} aria-pressed={pane===(k===3?5:k)} onClick={()=>open(k===3?5:k)}>{t}</button>)}
        <button aria-label="收起" onClick={()=>open(-1)}>⌄</button></nav>
      <div className="tc-wallet">殘卷 {fmt(c.pages)}　機關核心 {c.cores}　天工圖譜 {c.plans}</div>
      <div className="tc-list" key={pane+'-'+i}>
        {pane===4?<div className="tc-detail">
          {away&&<button onClick={()=>burst(act({type:'read',site:i}))}>離線已入袋 · 修為 {fmt(c.offline[0])}、銀兩 {fmt(c.offline[1])}、殘卷 {fmt(c.offline[2])}　已閱</button>}
          <p>銀兩 {fmt(money)}　修為 {fmt(state.character.cultivation.xp+(state.character.cultivation.reserve??0))}</p>
          <button disabled={busy||c.pages<1000} onClick={()=>burst(act({type:'study',site:i}))}>參悟普通武學 · 1,000 殘卷（每日一次）</button>
          <button disabled={busy||c.pages<100} onClick={()=>burst(act({type:'advance',site:i}))}>研習首門外功 · 100 殘卷（每日五次）</button>
          <h3>近十二次額外收穫</h3>
          {c.history.length?c.history.map((x,j)=><p key={j}>{x}</p>):<p>輕點場中器物，試試手氣。</p>}
        </div>:pane===3?<div className="tc-detail">
          <h3>{g.ranks[rank]} · 已擊 {fmt(c.hits[i])} 次</h3>
          {tiers.map((t,j)=><p key={t}>{j<=rank?'已達':'待修'}　{g.ranks[j]}　{fmt(t)} 擊　×{tierBoost[j]}</p>)}
          <p>三場共用精力，每 {interval(c)/1000} 秒恢復一點。每擊約得 {perTap(state,c,i).toFixed(1)} {g.resource}。提升基礎後，多重增益疊加有遞減，品階另計。</p>
          <p>傳承不耗精力，離線上限 {offlineHours(c,i)} 小時。機關核心、天工圖譜可由手動擊打取得。奇遇與野外每日首次領獎各得一枚核心，華山論劍或世界首領領獎可得圖譜。收穫簿可用殘卷參悟武學。</p>
        </div>:Array.from({length:range},(_,j)=>{
          const k=pane===5?15+j:pane*5+j;
          const n=level(c,i,k),[desc,limit]=upgrades[k];
          const q=quote(c,i,k,batch,money),full=limit>0&&n>=limit;
          const cost=q.count?q:quote(c,i,k,1,money);
          return <div key={k} className="tc-up">
            <img src={icon(['swords','qi','fan','scroll','censer','hat','book','tablet','jade','pouch'][k%10])} alt=""/>
            <div><strong>{k>=15?globalNames[j]:g.skills[k]}　{n} 重</strong>
              <small>{desc}</small>
              {!full&&<small>{[cost.scroll&&'殘卷 '+cost.scroll,cost.parts&&'核心 '+cost.parts,cost.charts&&'圖譜 '+cost.charts].filter(Boolean).join(' · ')}</small>}
            </div>
            <button disabled={busy||!q.ok} onClick={()=>burst(act({type:'buy',site:i,slot:k,batch}))}>
              {full?'已滿':q.locked||<>{fmt(cost.silver)} 兩{q.count>1&&<small>升 {q.count} 重</small>}</>}
            </button>
          </div>;
        })}
      </div>
      {pane!==4&&pane!==3&&<div className="tc-batch">{batches.map((n,j)=><button key={j} aria-pressed={n===batch} onClick={()=>size(n)}>{['升一級','升十級','升百級','最大'][j]}</button>)}</div>}
    </section>}
  </section>,document.body);
}
