import {describe,it,expect} from 'vitest';
import {layout,bead,grade,play,startTrial} from '../src/fx/practice/drills';
import {drills,type Drill} from '../data/redesign/practiceGames';

describe('四季試煉',()=>{
  for(const id of Object.keys(drills) as Drill[]){
    it('test_試煉_'+id+'_重現及完成後不可再得分',()=>{
      const plan=layout(id,9823);
      expect(layout(id,9823)).toEqual(plan);
      let state=startTrial;
      for(const v of plan.flat())state=play(id,plan,state,v,50);
      expect(state.round).toBe(drills[id].count);
      expect(grade(plan,state)).toBe(100);
      expect(play(id,plan,state,0,0)).toBe(state);
    });
  }
  it('test_試煉_紅葉換位及踏樁不重複',()=>{
    for(let i=0;i<40;i++){
      const leaves=layout('train_martial',i).flat();
      expect(leaves.every((x,j)=>x!==leaves[j-1]&&x>=0&&x<=8)).toBe(true);
      layout('train_qinggong',i).forEach((row,j)=>expect(new Set(row).size).toBe(j+3));
      const blocks=layout('temper_body',i).flat();
      expect(blocks.every((x,j)=>x!==blocks[j-1]||x!==blocks[j-2])).toBe(true);
    }
  });
  it('test_試煉_錯步不跳關',()=>{
    const plan=layout('train_qinggong',15);
    const wrong=play('train_qinggong',plan,startTrial,plan[0][1],50);
    expect(wrong).toMatchObject({step:0,round:0,misses:1});
    expect(play('train_qinggong',plan,wrong,plan[0][0],60).step).toBe(1);
  });
  it('test_試煉_收氣往返及判定邊界',()=>{
    expect([0,900,1800,2700,3600].map(t=>bead(t,0))).toEqual([0,50,100,50,0]);
    expect([4,12,13].map(d=>play('train_internal',[[50]],startTrial,50+d,0).score)).toEqual([100,70,0]);
  });
});
