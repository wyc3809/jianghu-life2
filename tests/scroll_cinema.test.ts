import { artGrade } from '../data/redesign/grades';
import { readFileSync } from 'node:fs';
import { it,expect } from 'vitest';
import { PREMIUM_POOL, FREE_POOL, type PullResult } from '../core/life/gacha';
import { scrollQueue, scrollStyle, rareStyles } from '../src/fx/highlight/scrollPlan';
import { gachaHighlight } from '../src/fx/highlight/fromGame';

const pages = { kind:'pages',id:'manual-pages',pages:5,isPremium:false,isWish:false,isNew:false } as const;
const art = (id:string,isPremium=true,isWish=false) => ({id,isPremium,isWish,isNew:false});
const queue = (...results:PullResult[]) => scrollQueue(gachaHighlight(results,id=>id,()=>'',{free:0,paidTest:0})!.rewards);

it('十連按真實次序逐份播珍本，包括重複，同場江湖心願唔會截走珍本',()=>{
  const a=art('pr_blood_lotus'), b=art('pr_void_breath',true,true);
  const list=queue(art('art_meteor_palm',false,true),pages,a,pages,pages,b,pages,a,pages,pages);
  expect(list.map(c=>c.skillId)).toEqual([a.id,b.id,a.id]);
  expect(new Set(list.map(c=>c.id)).size).toBe(3);
  expect(queue(...Array(10).fill(a))).toHaveLength(10);
  expect(queue(a)).toHaveLength(1);
});
it('普通十連優先心願，純書頁唔播武學',()=>{
  const wish=art('art_tiger_breath',false,true);
  expect(queue(pages,art('art_meteor_palm',false),wish).map(c=>c.skillId)).toEqual([wish.id]);
  expect(queue(pages,pages)).toEqual([]);
});
it('每門珍本獨立畫稿同特效，普通武學按六大類共用',()=>{
  const DIAMONDS=PREMIUM_POOL.filter(id=>artGrade(id)==='diamond');
  for(const id of DIAMONDS)expect(Object.keys(rareStyles)).toContain(id);
  const rare=DIAMONDS.map(scrollStyle), normal=FREE_POOL.map(scrollStyle);
  expect(new Set(rare).size).toBe(DIAMONDS.length);
  expect(new Set(normal).size).toBeGreaterThanOrEqual(5);
  const styles=new Set([...normal,...rare,'mountains']);
  expect(styles.size).toBe(new Set(normal).size+DIAMONDS.length+1);
  const images=[...styles].map(style=>readFileSync('public/ink/art/gacha/reveal/'+style+'.webp'));
  for(const image of images)expect(image.toString('ascii',8,12)).toBe('WEBP');
  expect(new Set(images.map(b=>b.toString('base64'))).size).toBe(styles.size);
});
