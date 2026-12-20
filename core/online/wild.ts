import { WILD, liveRoom } from '@data/redesign/liveRoomParams';
import type { OnlinePlayer, OnlineWorld } from '@interfaces/online';
import { economyDay } from '@core/life/accountEconomy';

export type Spoils = {silver:number; xp:number; jade:number};
export const emptyWild = () => ({elapsed:0,offline:0,units:0,silver:0,xp:0,jade:0});
export type Wild = ReturnType<typeof emptyWild>;

export function accrueWild(p:OnlinePlayer, online:number, offline:number) {
  // 舊世界首次接入由當前時間開始，唔追溯派發。
  if (!p.wild || !p.live?.joined || !liveRoom(p.live.room).wild) return;
  const w=p.wild;
  if (online>0) w.offline=0;
  const allowed=Math.min(offline,Math.max(0,WILD.hoursOffline*3600000-w.offline));
  w.offline+=allowed;
  const end=w.elapsed+online+allowed;
  const factor=p.live.red?WILD.red:WILD.normal;
  // 整數半毫秒，逐段積分，唔會因為心跳次數而改變。
  let units=0;
  for(const [i,[min,mul]] of WILD.steps.entries()){
    const next=(WILD.steps[i+1]?.[0]??Infinity)*60000;
    units+=Math.max(0,Math.min(end,next)-Math.max(w.elapsed,min*60000))*2*mul*factor;
  }
  const delta=(rate:number,denom=120000)=>Math.floor((w.units+units)*rate/denom)-Math.floor(w.units*rate/denom);
  w.silver+=delta(WILD.silverPerMinute);
  w.xp+=delta(WILD.xpPerMinute);
  w.jade+=delta(1,120000*WILD.minutesPerJade);
  w.elapsed=end;
  w.units=(w.units+units)%(120000*WILD.minutesPerJade);
}

export function payWild(world:OnlineWorld,p:OnlinePlayer,reward:Spoils,name:string){
  const {silver,xp,jade}=reward;
  if(jade)p.jadeEarnedTotal=(p.jadeEarnedTotal??0)+jade;
  if(!silver&&!xp)return;
  const seq=world.banditSeq=(world.banditSeq??0)+1;
  p.banditRewards=[...(p.banditRewards??[]),{seq,room:p.live?.room??'',name,rank:0,damage:0,silver,xpSec:0,wildXp:xp}].slice(-40);
}

export function plunder(world:OnlineWorld,winner:OnlinePlayer,loser:OnlinePlayer,at:number){
  if(!loser.wild || !winner.live?.red || !loser.live?.red || (loser.wildShield??0)>at)return;
  loser.wildShield=at+WILD.protectionMs;
  loser.protectedUntil=Math.max(loser.protectedUntil,loser.wildShield);
  const day=economyDay(at);
  if(!loser.raids||loser.raids.day<day)loser.raids={day,ids:[]};
  if(loser.raids.day!==day||loser.raids.ids.includes(winner.id))return;
  const gain={silver:0,xp:0,jade:0};
  for(const k of ['silver','xp','jade'] as const){
    const lost=Math.floor(loser.wild[k]/10);
    loser.wild[k]-=lost;
    gain[k]=Math.floor(lost/2);
  }
  loser.raids.ids.push(winner.id);
  payWild(world,winner,gain,'交手所得');
}
