import type { Answer } from './qiandeng';

interface Memory {
  scene: string;
  options: Record<Answer, [string, string]>;
}

export const memories: Memory[] = [
  {
    scene: '你六歲那年，渡口來了一條破船。船上坐著個比你還小的孩子，懷裡抱著一隻空碗。娘給了你兩個熱饅頭。',
    options: {
      甲: ['分他一個', '六歲那年，你和一個逃難的孩子坐在渡口，一人一個饅頭，等霧散了才回家。'],
      乙: ['帶他回家吃飯', '六歲那年，你領了個逃難的孩子回家。從那晚起，飯桌上便多了一雙筷子。'],
    },
  },
  {
    scene: '九歲那年，你在槐樹下拾到一塊缺了角的腰牌。周百川一把接過，攥得指節發白。「還看見甚麼了？」',
    options: {
      甲: ['指給他看', '九歲那年，你帶周師傅去看樹下的淺坑。第二天，坑裡栽了株小槐樹。'],
      乙: ['替他守住秘密', '九歲那年，你答應替周師傅保密。他收起腰牌，頭一回喊你進屋吃飯。'],
    },
  },
  {
    scene: '十三歲那年，你趴在武館牆頭，見周師傅冒雨往柴房跑。他把一柄鏽刀抱在懷裡，自己的衣裳倒濕了個透。',
    options: {
      甲: ['遞把傘給他', '十三歲那場雨裡，周師傅接過你的傘，竟全遮在那柄舊刀上。'],
      乙: ['問他刀的來歷', '十三歲那場雨裡，你問起舊刀的來歷。「替人收著的。」周師傅只肯說這一句。'],
    },
  },
];

export function memoryLines(picks: string): string[] {
  if (!/^[甲乙]{3}$/.test(picks)) return [];
  return memories.map((m, i) => m.options[picks[i] as Answer][1]);
}
