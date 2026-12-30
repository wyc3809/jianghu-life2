import type {LifeGameState} from '@interfaces/lifeEngine';
import type {Court,Ground,CourtAction,Strike} from '@interfaces/trainingCourt';
import {depthStep,mineRanks,grounds,tiers,tierBoost,upgrades,payouts} from '@data/redesign/court';
import {getSkillDef} from '@data/skills/catalog';
import {rollForgeResult} from '@data/equipment/catalog';
import {createRng} from '../random';
import {addCultivationXp, currentCultivationTier, cultivationReserve, cultivationReserveCap, effectiveCultivationRate} from './cultivation';
import {martialSlots} from './martialLoadout';
import {applyLearnMartialArt,tryAdvanceSkill} from './flavor';
import {addJadePending} from './jadePending';
import {grantGear} from './equipment';
import {FREE_POOL,PREMIUM_POOL} from './gacha';
import {economyDay} from './accountEconomy';

const initialEnergy=300;
/** 舊存檔第一次操作先建道場。 */
export function newCourt(now:number):Court{
  return {energy:initialEnergy,regen:0,stamp:now,pages:0,cores:0,plans:0,hits:[0,0,0],levels:{},
    fraction:[0,0,0],day:economyDay(now),drops:{},combo:0,last:0,fury:0,offline:[0,0,0],history:[]};
}
const key=(i:Ground,k:number)=>String(k>=15?k:i*100+100+k);
export const level=(c:Court,i:Ground,k:number)=>c.levels[key(i,k)]??0;
export const capacity=(c:Court)=>initialEnergy+50*level(c,0,15);
export const interval=(c:Court)=>Math.max(30000,60000-1500*level(c,0,16));
export const stage=(n:number)=>tiers.filter(t=>n>=t).length-1;
export const offlineHours=(c:Court,i:Ground)=>level(c,i,8)?2*(level(c,i,8)+level(c,i,18)):0;
export const totalHits=(c:Court)=>c.hits[0]+c.hits[1]+c.hits[2];
// 掘進加成只影響礦層，不改三擊輪替、鐵鎬等級或抽獎次數。
export const excavated=(c:Court)=>totalHits(c)+(c.bonusDepth??0);
export const veinLife=1500;
/** 每三擊洗一次牌，讀檔、切換升級分頁都不會改變下一擊。 */
function rewardTrack(s:LifeGameState,c:Court):Ground{
  const n=totalHits(c);
  const rng=createRng(s.seed+Math.imul(Math.floor(n/3)+1,0x85ebca6b));
  const start=rng.nextInt(0,2);
  const i=(start+(rng.chance(.5)?1:2)*(n%3))%3 as Ground;
  if(i===0&&s.character.cultivation.xp>=currentCultivationTier(s).cap&&cultivationReserve(s)>=cultivationReserveCap(s)){
    return rng.chance(.5)?1:2;
  }
  return i;
}
const boost=(c:Court,i:Ground)=>tierBoost[stage(totalHits(c))]*(1+.2*level(c,i,19))*(1+level(c,i,9));
const base=(s:LifeGameState,i:Ground)=>i===0?Math.max(1,Math.round(effectiveCultivationRate(s)*2)):1;
// 保留基本產量，疊加多重增益後按平方根遞減，品階倍率另計。
const soften=(n:number)=>n<=2?n:2+Math.sqrt(n-1)-1;
export const perTap=(s:LifeGameState,c:Court,i:Ground)=>base(s,i)*soften((1+level(c,i,0)*.05)*boost(c,i));
export const perHour=(s:LifeGameState,c:Court,i:Ground)=>base(s,i)*Math.sqrt(boost(c,i))*(level(c,i,5)**.35)*6*(1+.05*level(c,i,6))*(1+.02*level(c,i,7));

function credit(s:LifeGameState,c:Court,i:Ground,n:number){
  if(i===0){
    const g=addCultivationXp(s,n);
    return g.toXp+g.toReserve;
  }
  if(i===1)s.character.money+=n;
  else c.pages+=n;
  return n;
}

/** 同一時間游標結算三場。關閉遊戲只計已開離線的場地，不回溯新買的加成。 */
export function accrueCourt(s:LifeGameState,now:number,offline=false){
  const c=s.court;
  if(!c||now<=c.stamp||!s.character.alive||s.phase!=='playing')return;
  const elapsed=now-c.stamp;
  c.stamp=now;
  if(c.day!==economyDay(now)){c.day=economyDay(now);c.drops={};}
  // 舊檔超額精力可繼續使用，滿額期間不累積回復時間。
  const cap=capacity(c),period=interval(c),total=c.regen+elapsed;
  if(c.energy<cap)c.energy=Math.min(cap,c.energy+Math.floor(total/period));
  c.regen=c.energy>=cap?0:total%period;
  for(const i of [0,1,2] as const){
    if(!level(c,i,5))continue;
    const away=offline||elapsed>15000;
    const hours=away?Math.min(offlineHours(c,i),elapsed/3600000):elapsed/3600000;
    const gain=c.fraction[i]+hours*perHour(s,c,i);
    c.fraction[i]=gain%1;
    const actual=credit(s,c,i,Math.floor(gain));
    if(away)c.offline[i]+=actual;
  }
}

/** 跨段逐級累計，首級取基本價。 */
export function price(first:number,n:number){
  return Math.round(first*1.05**Math.min(n,24)*1.08**Math.min(25,Math.max(0,n-24))*
    1.1**Math.min(50,Math.max(0,n-49))*1.12**Math.max(0,n-99));
}
export function quote(c:Court,i:Ground,k:number,batch:number,money:number){
  const [,cap,initial,pages,core,plan]=upgrades[k];
  const start=level(c,i,k);
  let silver=0,count=0,scroll=0,parts=0,charts=0;
  const max=Math.min(batch,cap?cap-start:Infinity);
  const locked=k>=6&&k<=9&&!level(c,i,5)?'先招募弟子':k===18&&![0,1,2].some(j=>level(c,j as Ground,8))?'先開離線生產':'';
  while(count<max){
    const n=start+count;
    const amount=price(initial,n);
    const need=k===5&&n>0?0:core;
    const paper=pages*(n+1)+(k===0&&n>=10?Math.floor(n*n/5):0);
    if(!Number.isSafeInteger(amount+silver))break;
    if(batch===Infinity&&(silver+amount>money||scroll+paper>c.pages||parts+need>c.cores||charts+plan>c.plans))break;
    silver+=amount;scroll+=paper;parts+=need;charts+=plan;count++;
  }
  const ok=!locked&&count>0&&silver<=money&&scroll<=c.pages&&parts<=c.cores&&charts<=c.plans;
  return {silver,scroll,parts,charts,count,ok,locked};
}
const note=(text:string):Strike=>({text,grade:0,extra:[]});
function teach(s:LifeGameState,rare:boolean,seed:number){
  const pool=(rare?PREMIUM_POOL:FREE_POOL).filter(id=>!s.character.skills.includes(id)&&getSkillDef(id));
  if(!pool.length)return '';
  const id=createRng(seed).pick(pool);
  applyLearnMartialArt(s,id);
  return '習得「'+getSkillDef(id)!.name+'」';
}

/** 只有手動一擊會擲獎，特殊掉落不套用一般產量倍率。 */
export function courtAction(s:LifeGameState,a:CourtAction,now:number):Strike{
  if(s.phase!=='playing'||!s.character.alive||s.pending||s.pendingCombat)return note('請先處理眼前之事');
  const c=s.court??(s.court=newCourt(now));
  accrueCourt(s,now);
  const i=a.type==='tap'?rewardTrack(s,c):a.site;
  const lv=(k:number)=>level(c,i,k);
  if(a.type==='read'){c.offline=[0,0,0];return note('已閱');}
  if(a.type==='buy'){
    const {slot:k,batch}=a;
    if(!upgrades[k]||![1,10,100,Infinity].includes(batch))return note('未能提升');
    const q=quote(c,i,k,batch,s.character.money);
    if(!q.ok)return note(q.locked||'材料不足');
    s.character.money-=q.silver;c.pages-=q.scroll;c.cores-=q.parts;c.plans-=q.charts;
    const oldInterval=interval(c);
    c.levels[key(i,k)]=lv(k)+q.count;
    if(k===16)c.regen=Math.floor(c.regen*interval(c)/oldInterval);
    return note('提升 '+q.count+' 重');
  }
  if(a.type==='advance'){
    const art=martialSlots(s.character).find(id=>id!==null);
    if(!art)return note('請先裝備外功');
    if((s.character.skillRanks?.[art]??0)>=3)return note('外功已滿階');
    if((c.drops.advance??0)>=5)return note('今日已研習五次');
    if(c.pages<100)return note('殘卷不足');
    c.pages-=100;c.drops.advance=(c.drops.advance??0)+1;
    const up=tryAdvanceSkill(s,art,'practice',undefined,1);
    return note(up?'外功升階':'外功進度 +1');
  }
  if(a.type==='study'){
    if(c.drops.study)return note('今日已參悟');
    if(c.pages<1000)return note('殘卷不足');
    const result=teach(s,false,s.seed+c.hits[2]+s.character.skills.length);
    if(!result)return note('普通武學已集齊');
    c.pages-=1000;c.drops.study=1;
    return note(result);
  }
  if(now<c.last)return note('請核對時間');
  if(!c.energy&&now>=c.fury)return note('精力已盡');
  const rng=createRng(s.seed+Math.imul(totalHits(c)+1,0x9e3779b1));
  c.combo=now-c.last<=1400?c.combo+1:1;
  c.last=now;
  if(now>=c.fury&&!rng.chance(.01*lv(17)))c.energy--;
  const previous=excavated(c);
  const veinRng=createRng(s.seed+Math.imul(totalHits(c)+1,0x6d2b79f5));
  if(c.vein&&now>=c.vein.until)delete c.vein;
  const struck=!!c.vein&&a.type==='tap'&&a.veinId===c.vein.id;
  const multiplier=struck?veinRng.nextInt(3,10):1;
  if(struck){
    delete c.vein;
    c.bonusDepth=(c.bonusDepth??0)+3;
  }
  const before=stage(totalHits(c));
  c.hits[i]++;
  const extra:string[]=before===stage(totalHits(c))?[]:['進化 · '+mineRanks[before+1]];
  if(struck)extra.push('破綻 ×'+multiplier+' · 掘進 +3');
  if(now>=c.fury&&rng.chance(.001*lv(4))){c.fury=now+5000*(1+lv(20));extra.push('狂熱');}
  const chance=rng.nextFloat();
  const grade=chance<.0005?5:chance<.005?4:chance<.02?3:chance<.08*(1+.05*lv(10))?2:chance<.3?1:0;
  const critical=rng.chance(.05+.01*lv(1)),twice=rng.chance(.02*lv(3)),triple=rng.chance(.005*lv(11));
  const raw=(1+lv(0)*.05)*boost(c,i)*(critical?2+.5*lv(2):1)*(twice?2:1)*(triple?3:1)*(1+Math.min(5,Math.floor(c.combo/10))*.05);
  const amount=base(s,i)*payouts[grade]*soften(raw);
  const gain=credit(s,c,i,multiplier*(Math.floor(amount)+Number(rng.chance(amount%1))));
  if(twice)extra.push('連擊');if(triple)extra.push('三倍');
  const drop=(tag:string,p:number,limit:number)=>{
    const n=c.drops[tag]??0;
    if(n>=limit||!rng.chance(p))return false;
    c.drops[tag]=n+1;return true;
  };
  let prize:Strike['prize'];
  const bonus=1+.1*lv(12);
  if(rng.chance(.03)&&c.energy<capacity(c)){c.energy++;extra.push('精力 +1');}
  if(rng.chance(.015)){s.character.money+=5;extra.push('銀兩 +5');}
  if(rng.chance(.01)){c.pages+=5;extra.push('殘卷 +5');}
  if(rng.chance(.005*lv(14)+.01*lv(21))){c.pages+=10;extra.push('寶箱 · 殘卷 +10');}
  if(drop('jade',.003+.0005*lv(13),5)){prize='jade';addJadePending(s,5);extra.push('免費玉石 +5');}
  if(drop('core',.0015*(i===1?1+.2*lv(14):1),4)){c.cores++;extra.push('機關核心');}
  if(drop('plan',.0003,1)){c.plans++;extra.push('天工圖譜');}
  if(drop('gear',.005*(i===1?bonus:1),4)){
    const item=rollForgeResult(rng,{martial:s.character.martial,quality:Math.min(1,s.character.cultivation.tier/14)});
    const previous=s.pendingGearCompare;
    const name=grantGear(s,item,{newOnly:true});
    s.pendingGearCompare=previous;
    if(name){prize="swords";extra.push(name);}else{s.character.money+=20;extra.push('重複裝備 · 銀兩 +20');}
  }
  const rare=drop('premium',.00005*(i===2?1+.2*lv(14):1),1);
  if(rare||drop('skill',.001*(i===1?1:bonus),2)){
    const result=teach(s,rare,rng.next());
    if(result){prize="book";extra.push(result);}else{c.pages+=50;extra.push('殘卷 +50');}
  }
  // 在扣精力並入帳這一擊後才結算，讀檔及弟子產量不會補發寶箱。
  const layer=Math.floor(excavated(c)/depthStep);
  let chest:string|undefined;
  if(layer>Math.floor(previous/depthStep)){
    delete c.vein;
    const roll=createRng(s.seed+Math.imul(layer,0x165667b1)).nextFloat();
    const [label,silver,pages]=roll<.04?['隱藏寶庫',50,25] as const:
      roll<.12?['武學遺跡',10,40] as const:roll<.22?['前人洞府',35,10] as const:
      ['礦層寶箱',10,5] as const;
    s.character.money+=silver;
    c.pages+=pages;
    chest=label+' · 銀兩 +'+silver+' · 殘卷 +'+pages;
    if(layer===1){
      c.cores++;
      chest+=' · 機關核心 +1';
    }
    extra.push(chest);
  }else if(!c.vein&&(totalHits(c)===3||veinRng.chance(struck ? .2 : .09))){
    c.vein={id:totalHits(c),until:now+veinLife,slot:veinRng.nextInt(0,5)};
  }
  const text=grounds[i].resource+' +'+Math.round(gain).toLocaleString('zh-Hant');
  if(extra.length||grade>=3)c.history=[text+' '+extra.join(' · '),...c.history].slice(0,12);
  return {text,grade,extra,critical,chest,resource:i,multiplier,prize};
}

/** 只由已核銷的多人獎勵或奇遇收據入帳，野外及奇遇每天各限一次。 */
export function courtGift(s:LifeGameState,source:'野外'|'奇遇'|'世界首領'|'華山論劍',now:number){
  const c=s.court??(s.court=newCourt(now));
  const special=source==='世界首領'||source==='華山論劍';
  if(!special){
    const key='training_'+source;
    if(s.character.flags[key]===economyDay(now))return '';
    s.character.flags[key]=economyDay(now);
    c.cores++;
  }else c.plans++;
  const line=source+' · '+(special?'天工圖譜':'機關核心')+' +1';
  c.history=[line,...c.history].slice(0,12);
  return line;
}
