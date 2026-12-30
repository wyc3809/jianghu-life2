import {z} from 'zod';
const amount=z.number().finite().nonnegative();
const count=amount.int();
const triple=<T extends z.ZodTypeAny>(item:T)=>z.tuple([item,item,item]);
export const courtSchema=z.object({
  energy:count,regen:amount,stamp:amount,pages:count,cores:count,plans:count,
  bonusDepth:count.optional(),
  vein:z.object({id:count,until:amount,slot:count.max(5)}).optional(),
  hits:triple(count),levels:z.record(z.string(),count),fraction:triple(amount),
  day:z.string(),drops:z.record(z.string(),count),combo:count,last:amount,fury:amount,
  offline:triple(amount),history:z.array(z.string()).max(12),
});
export type Court=z.infer<typeof courtSchema>;
export type Ground=0|1|2;
export type CourtAction={type:'tap';veinId?:number}|{site:Ground}&({type:'buy';slot:number;batch:number}|{type:'study'}|{type:'advance'}|{type:'read'});
export type Strike={text:string;grade:number;extra:string[];critical?:boolean;chest?:string;multiplier?:number;resource?:Ground;prize?:"jade"|"swords"|"book"};
