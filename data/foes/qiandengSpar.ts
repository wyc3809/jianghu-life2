import type { FoeLook } from './roster';

// 頭四十關的守關人順序。外觀沿用敵人圖鑑，重要角色只出場一次。
export const QD_GUARDS: readonly [string, FoeLook][] = [
  ['市集拳霸', 'toutuo'],
  ['巷口無賴', 'shadow'],
  ['攔街拳師', 'tiemian'],
  ['武館弟子', 'daoke'],
  ['武館大師兄', 'tiemian'],
  ['賭坊打手', 'toutuo'],
  ['東街地痞', 'gouke'],
  ['收債人', 'daoke'],
  ['惡霸親隨', 'shadow'],
  ['鎮上惡霸', 'toutuo'],
  ['攔路山賊', 'daoke'],
  ['探路嘍囉', 'shadow'],
  ['山道伏兵', 'gouke'],
  ['守寨刀手', 'daoke'],
  ['山寨二當家', 'chifa'],
  ['山寨弓手', 'shadow'],
  ['伏林刀客', 'daoke'],
  ['斷後山匪', 'toutuo'],
  ['赤髮近衛', 'tiemian'],
  ['赤髮寨主', 'chifa'],
  ['黑衣探子', 'shadow'],
  ['竹林暗哨', 'gouke'],
  ['蒙面刀客', 'daoke'],
  ['青衣侍衛', 'tiemian'],
  ['青衣女刺客', 'nvcike'],
  ['竹林伏兵', 'shadow'],
  ['雙鉤刺客', 'gouke'],
  ['客棧暗樁', 'daoke'],
  ['夜行追兵', 'nvcike'],
  ['鐵面影魁', 'tiemian'],
  ['渡口刀客', 'daoke'],
  ['北地追兵', 'chifa'],
  ['攔船刀手', 'gouke'],
  ['北岸斥候', 'shadow'],
  ['雁門舊卒', 'tiemian'],
  ['追刀密探', 'nvcike'],
  ['關外刀手', 'daoke'],
  ['北軍前鋒', 'toutuo'],
  ['雁門老校尉', 'chifa'],
  ['韓七', 'daoke'],
];
export function sparEncounter(stage: number) {
  if (stage > 40 || stage % 10 === 0) return 'challenge';
  return stage % 5 === 0 || stage === 39 ? 'lieutenant' : 'guard';
}
export const QD_AFTER_BATTLE: Record<number, string> = {
  10: '「有人出銀子，叫我打聽周家武館。」',
  20: '「問路那人？右手少了根指頭的那個？」',
  30: '一塊殘牌落在雨裡。翻過來，只剩一個「雁」字。',
  40: '韓七收刀。「這一招，倒像是他教的。」',
};

/**
 * 後山雪猿（2026-12-25 玩家要求：教學頭十關可以打雪猿）：第五關小頭目改成竹林巨猿。
 * 圖由 Codex 生成（production/prompts/後山雪猿-prompt.md）；未到圖前保持舊「武館大師兄」，
 * 到圖後：把剪影尺寸加入 data/foes/sprites.json（key qd_snow_ape），再將下面改 true。
 */
export const SNOW_APE_READY = false;
export const SNOW_APE_STAGE = 5;
export const SNOW_APE = {
  id: 'qd_snow_ape',
  name: '後山雪猿',
  title: '竹林雪猿',
  look: 'toutuo' as FoeLook,
  blurb: '鎮後竹林的巨猿，白毛赤瞳，一拳能折斷碗口粗的竹子。',
  bg: 'bamboo',
  place: '千燈後山',
  afterBattle: '雪猿退回竹林深處，青石上留下一個碗大的拳印。',
} as const;

// 第五關打完雪猿嘅一句（到圖先開）
if (SNOW_APE_READY) QD_AFTER_BATTLE[SNOW_APE_STAGE] = SNOW_APE.afterBattle;
