import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { LiveMessage, LiveMessages } from '@interfaces/live';
import { liveRequest } from '../../cloud/live';
import { organizationRequest } from '../../cloud/organizations';
import { SECT_ROOM_PREFIX } from '@data/redesign/liveRoomParams';
import { mentioned, type ChatTab } from './liveChat';

type Options={tab:ChatTab; room:string; sect:string|null; guild?:string; pm:string; me:string; name:string; legacy:boolean; peers:string[]};
export function chatKey(t:ChatTab,o:Options){
 return t+':'+({here:o.room,sect:o.sect,guild:o.guild,pm:o.pm,world:''}[t]??'');
}
type Badge={count:number;ping:boolean};
// 只存序號和未讀數。私訊 API 一次只能讀一人，輪流補讀，避免一次查詢整份名冊。
export function useLiveUnread(options:Options,messages:LiveMessage[]){
 const joinedAt=useRef(Date.now());
 const latest=useRef(options);latest.current=options;
 const [counts,setCounts]=useState<Record<string,Badge>>({});
 const seen=useRef(new Map<string,number>());
 const active=chatKey(options.tab,options);
 useEffect(()=>{
  if(messages.length)seen.current.set(active,Math.max(seen.current.get(active)??0,messages.at(-1)!.seq));
  setCounts(old=>{if(!old[active])return old;const next={...old};delete next[active];return next;});
 },[active,messages]);
 const scope=JSON.stringify([options.me,options.room,options.sect,options.guild,options.legacy]);
 useEffect(()=>{
  if(!latest.current.me||latest.current.legacy)return;
  let stopped=false,checking=false,cursor=0;
  async function update(){
   if(stopped||document.hidden||checking)return;
   checking=true;
   const o=latest.current;
   const read=async(t:ChatTab,filter:Record<string,string>,pm='')=>{
    const key=chatKey(t,{...o,pm});
    if(key===chatKey(o.tab,o))return;
    const after=seen.current.get(key);
    try{
     const res=t==='guild'?await organizationRequest<LiveMessages>('messages',filter)
       :await liveRequest<LiveMessages>('messages',{...filter,after:after??0});
     if(stopped||key===chatKey(latest.current.tab,latest.current))return;
     const top=res.messages.at(-1)?.seq??0;
     const previous=seen.current.get(key);
     seen.current.set(key,Math.max(top,previous??0));
     const fresh=res.messages.filter(m=>m.sender!==o.me&&m.seq>(previous??0)&&
       (previous!==undefined||Date.parse(m.created_at)>=joinedAt.current));
     if(fresh.length)setCounts(old=>({...old,[key]:{count:(old[key]?.count??0)+fresh.length,
       ping:!!old[key]?.ping||fresh.some(m=>mentioned(m.body,o.name))}}));
    }catch{ /* 背景頻道下輪補讀，唔打斷目前對話。 */ }
   };
   const tasks=[read('here',{room:o.room}),read('world',{})];
   if(o.sect)tasks.push(read('sect',{room:SECT_ROOM_PREFIX+o.sect}));
   if(o.guild)tasks.push(read('guild',{kind:'guild',group:o.guild}));
   const targets=new Set(o.pm?[o.pm]:[]);
   for(let i=0;i<Math.min(2,o.peers.length);i++)targets.add(o.peers[cursor++%o.peers.length]);
   for(const id of targets)tasks.push(read('pm',{target:id},id));
   await Promise.all(tasks);checking=false;
  }
  void update();
  const timer=setInterval(update,15000);
  document.addEventListener('visibilitychange',update);
  return()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',update);};
 },[scope]);
 function badge(t:ChatTab){
  if(t!=='pm')return counts[chatKey(t,options)];
  return Object.entries(counts).filter(([k])=>k.startsWith('pm:')).reduce((sum,[,v])=>({count:sum.count+v.count,ping:sum.ping||v.ping}),{count:0,ping:false});
 }
 return {badge,privateCount:(id:string)=>counts['pm:'+id]?.count};
}

export function useLiveScroll(key:string,messages:LiveMessage[],lastEvent:string,input:RefObject<HTMLTextAreaElement|null>){
 const log=useRef<HTMLDivElement>(null);
 const bottom=useRef(true);
 const [unread,setUnread]=useState(0);
 const previous=useRef({key:'',seq:0});
 function follow(){
  const el=log.current;
  if(el)el.scrollTop=el.scrollHeight;
  bottom.current=true;setUnread(0);
 }
 function scroll(){
  const el=log.current!;
  el.classList.toggle('has-history',el.scrollTop>4);
  bottom.current=el.scrollHeight-el.scrollTop-el.clientHeight<26;
  if(bottom.current)setUnread(0);
 }
 useLayoutEffect(()=>{
  const last=previous.current;
  const seq=messages.at(-1)?.seq??0;
  if(key!==last.key||bottom.current)follow();
  else if(seq>last.seq)setUnread(n=>n+messages.filter(m=>m.seq>last.seq).length);
  previous.current={key,seq};
 },[messages,key,lastEvent]);
 useLayoutEffect(()=>{
  const viewport=window.visualViewport;
  const panel=log.current?.closest<HTMLElement>('.ink-live');
  if(!viewport||!panel)return;
  function resize(){
   const v=window.visualViewport!;
   panel!.style.setProperty('--chat-height',v.height+'px');
   panel!.style.setProperty('--chat-top',v.offsetTop+'px');
   if(document.activeElement===input.current||bottom.current)follow();
  }
  resize();
  const observer=new ResizeObserver(()=>{if(bottom.current)follow();});
  if(log.current)observer.observe(log.current);
  viewport.addEventListener('resize',resize);viewport.addEventListener('scroll',resize);
  return()=>{observer.disconnect();viewport.removeEventListener('resize',resize);viewport.removeEventListener('scroll',resize);};
 },[!!key,input]);
 return {log,scroll,follow,unread};
}
