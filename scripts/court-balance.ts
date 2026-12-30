/** 道場獨立模擬：每日一輪，三場輪替。修為按首境，以清空的容量量度潛在產量。 */
import {createNewLife} from '../core/life/gameState';
import {accrueCourt,courtAction,newCourt,stage} from '../core/life/trainingCourt';
import type {Ground} from '../interfaces/trainingCourt';
const start=Date.UTC(2026,11,30);
const s=createNewLife(8463),c=s.court=newCourt(start);
s.character.money=0;
s.pending=null;
let earned=0;
for(let d=1;d<=365;d++){
 const now=start+d*86400000;
 accrueCourt(s,now,true);
 for(let j=0;j<960;j++){
  const site=Math.floor(j/320) as Ground;
  courtAction(s,{type:'tap',site},now+j*220);
  earned+=s.character.cultivation.xp;
  s.character.cultivation.xp=0;
 }
 const end=now+240000;
 for(const site of [1,2,0] as const){
  for(const slot of [5,8,0,5,6,1,2,3,4,9,10,11,12,13,14]){
   courtAction(s,{type:'buy',site,slot,batch:1},end);
  }
 }
 if([1,7,30,90,180,365].includes(d))console.log([d,earned,s.character.money,c.pages,c.cores,c.plans,c.hits.map(n=>stage(n)+1),Object.values(c.levels).reduce((a,b)=>a+b,0)]);
}
