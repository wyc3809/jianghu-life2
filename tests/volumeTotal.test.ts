import { describe, expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { SparRounds } from '../core/life/sparRounds';
import { replayVolumeTotal, sparVolumeTotal } from '../src/spar/volumeTotal';

const hit = (vol: number, damage: number, round=1) => ({
  side: 'player' as const, skillId: 'art_river_fist', vol, damage, round,
});

describe('武學收招總傷害', () => {
  it('只在最後一卷顯示，跳卷或最後閃避仍保留之前嘅命中', () => {
    const hits = [hit(1,38),hit(3,72),hit(6,0),hit(1,9,2)];
    expect(hits.map((_,i)=>replayVolumeTotal(hits,i)?.damage)).toEqual([undefined,undefined,110,9]);
  });
  it('唔計對手、調息、反擊或另一門武學', () => {
    const hits = [hit(1,7),{...hit(2,80),side:'foe' as const},{...hit(3,0),skillId:undefined},
      hit(1,12),{...hit(2,8),skillId:'art_rain_sword'}];
    expect(hits.map((_,i)=>replayVolumeTotal(hits,i)?.damage)).toEqual([7,undefined,undefined,12,8]);
  });
  it('演武台提早擊倒、換人、中斷及同門再出招唔會帶入上次傷害', () => {
    const c=createNewLife({seed:42,skipCoach:true}).character;
    c.skills=['art_river_fist']; c.equippedArts=['art_river_fist']; c.volumes={art_river_fist:[2,4,7]};
    const rounds=new SparRounds();
    const strike=(damage:number,killed=false)=>{
      const move=rounds.beginMove(c)!;
      expect(rounds.commitHeroMove()).toBe(true);
      return sparVolumeTotal(rounds,move,damage,killed)?.damage;
    };
    expect([strike(3),strike(11,true)]).toEqual([undefined,14]);
    rounds.nextOpponent();
    expect(strike(18)).toBeUndefined();
    rounds.skipHeroAction();rounds.commitFoeMove();
    expect([strike(5),strike(0),strike(3)]).toEqual([undefined,undefined,8]);
    rounds.commitFoeMove();
    expect(strike(1,true)).toBe(1);
  });
});
