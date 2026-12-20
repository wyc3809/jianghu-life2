import { expect, it } from 'vitest';
import { createNewLife } from '../core/life/gameState';
import { topTitles } from '../core/life/titles';
import { guildRepository } from '../server/online/organizationHttp';
import { sectWarRepository } from '../server/online/sectHttp';

for (const [name, repository] of [['門派', sectWarRepository], ['幫會', guildRepository]] as const) {
  it(name + '交手只認共用世界席位，唔會採用存檔自報嘅排名', async () => {
    const life = createNewLife({seed: 14, skipCoach: true});
    life.character.flags.titles = life.character.flags.equipped_titles = 'title_top4,title_ink_hand,title_number_one';
    life.character.flags.online_top_four_verified = life.character.flags.online_rank_one_verified = true;
    const ids = ['fourth','fifth','entrant','champion','absent'];
    const players = {
      fourth:{rank:4,topFourWon:true},
      fifth:{rank:5,topFourWon:true},
      entrant:{rank:2},
      champion:{rank:1,topFourWon:true,rankOneEarned:true},
    };
    let reads = 0;
    const repo = repository({url:'https://test.invalid',anonKey:'mock',serviceKey:'mock'},async url=>{
      if (String(url).includes('/saves?')) return Response.json(ids.map(user_id=>({user_id,payload:{life}})));
      expect(String(url)).toContain('jianghu_world?id=eq.1&select=players:payload->world->players');
      reads++;
      return Response.json([{players}]);
    });
    await repo.profiles(ids);
    expect(reads).toBe(0);
    const profiles = await repo.profiles(ids,true);
    expect(reads).toBe(1);
    expect(topTitles(profiles.fourth)).toEqual(['天下四絕之一','墨手']);
    expect(topTitles(profiles.champion)).toEqual(['天下四絕之一','墨手','天下第一']);
    for (const id of ['fifth','entrant','absent']) expect(topTitles(profiles[id])).toEqual(['墨手']);
  });
}
