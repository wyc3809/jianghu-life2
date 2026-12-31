import type { LifeGameState } from '@interfaces/lifeEngine';
import { newCourt } from './trainingCourt';

const kinds=['免費玉石','精力','武學殘卷','淬鐵','機關核心','天工圖譜','良品鍛造台','珍品鍛造台','絕品鍛造台'] as const;
export type WeekPack=Partial<Record<typeof kinds[number],number>>;

export function packText(pack:WeekPack) {
  return kinds.filter(k=>pack[k]).map(k=>k+' ×'+pack[k]);
}

// Persist the receipt alongside its inventory changes. Re-reading the server's
// claimed days also repairs an interrupted claim, even after the event ends.
export function creditWeekPacks(state:LifeGameState,uid:string,days:number[],packs:WeekPack[],now=Date.now()) {
  const c=state.character;
  const key='week_packs_'+uid;
  let mask=Number(c.flags[key]??0);
  let count=0;
  for(const day of days) {
    const pack=packs[day-1];
    const bit=1<<(day-1);
    if(!pack || day<1 || day>7 || (mask&bit)) continue;
    const court=state.court??=newCourt(now);
    // Free jade is already covered by the cumulative mailbox receipt.
    c.quenchIron=(c.quenchIron??0)+(pack.淬鐵??0);
    court.energy+=pack.精力??0;
    court.pages+=pack.武學殘卷??0;
    court.cores+=pack.機關核心??0;
    court.plans+=pack.天工圖譜??0;
    const tables=c.forgeTables??={};
    for(const [name,tier] of [['良品鍛造台','fine'],['珍品鍛造台','rare'],['絕品鍛造台','epic']] as const) {
      if(pack[name]) tables[tier]=(tables[tier]??0)+pack[name];
    }
    c.flags[key]=mask|=bit;
    count++;
  }
  return count;
}
