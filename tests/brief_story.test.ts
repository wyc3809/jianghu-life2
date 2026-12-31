import { describe, it, expect } from 'vitest';
import { briefStory } from '../src/ui/briefStory';

describe('事件摘要',()=>{
  it('精簡悟招套語，保留完整原文和後續結果',()=>{
    const text='勁路忽然貫通，你正式悟得「驚雷刀」（外功·略有小成）。刀出如雷。可出招式「驚雷一刀」。';
    const loot='戰利品：「月牙彎刀」';
    expect(briefStory([text,loot,loot])).toEqual({brief:['悟得「驚雷刀」（外功·略有小成）。',loot],full:[text,loot,loot],shortened:true});
  });
  it('短文不隱藏，長文優先在句末收筆',()=>{
    expect(briefStory(['來者何人？']).shortened).toBe(false);
    expect(briefStory(['來者何人？月下無人應聲。'],8).brief).toEqual(['來者何人？']);
    expect(briefStory(['林'.repeat(100)]).brief[0]).toBe('林'.repeat(64)+'…');
  });
});
