import { createRng } from '@core/random';
import { drills, type Drill } from '@data/redesign/practiceGames';

/** 試煉另用局內種子，重玩不會推進存檔的隨機序列。 */
export function layout(id:Drill, seed:number){
  const rng=createRng(seed);
  const plan:number[][]=[];
  for(let i=0;i<drills[id].count;i++){
    if(id==='train_qinggong'){
      const free=Array.from({length:9},(_,j)=>j);
      plan.push(Array.from({length:i+3},()=>free.splice(rng.nextInt(0,free.length-1),1)[0]));
    }else if(id==='train_internal'){
      plan.push([rng.nextInt(24,76)]);
    }else if(id==='train_martial'){
      const prev=plan[i-1]?.[0];
      const pos=rng.nextInt(0,i===0?8:7);
      plan.push([prev!==undefined&&pos>=prev?pos+1:pos]);
    }else{
      const side=rng.nextInt(0,1);
      plan.push([i>1&&plan[i-1][0]===side&&plan[i-2][0]===side?1-side:side]);
    }
  }
  return plan;
}

/** 墨珠在百分比座標往返，顯示和判定共用同一數值。 */
export function bead(ms:number, round:number){
  const span=drills.train_internal.pace-round*155;
  return 100-Math.abs((ms/span)%2-1)*100;
}

export type Trial={round:number;step:number;score:number;misses:number;feedback:string};
export const startTrial:Trial={round:0,step:0,score:0,misses:0,feedback:''};

/** 只處理有效操作。錯步可以補救，收氣每次落點則各計一次。 */
export function play(id:Drill,plan:number[][],trial:Trial,value:number,elapsed:number):Trial{
  const {round,step,score,misses}=trial;
  const line=plan[round];
  if(!line)return trial;
  const timing=id==='train_internal';
  if(!timing&&value!==line[step]){
    return {...trial,misses:misses+1,feedback:id==='train_qinggong'?'再找第'+(step+1)+'步':id==='temper_body'?'換一側':'只摘紅葉'};
  }
  const distance=Math.abs(value-line[step]);
  const quick=elapsed<=drills[id].pace;
  const points=timing?(distance<=4?100:distance<=12?70:0):id==='train_qinggong'||quick?100:70;
  const feedback=timing?(points===100?'正中丹田':points?'氣息入脈':'氣散了'):id==='train_martial'?'摘中':id==='temper_body'?'擋住了':'踏穩';
  const next=step+1===line.length;
  return {round:round+Number(next),step:next?0:step+1,score:score+points,misses,feedback};
}

/** 每局以百分計，失手扣五分。 */
export function grade(plan:number[][],trial:Trial){
  return Math.max(0,Math.round(trial.score/plan.flat().length)-trial.misses*5);
}
