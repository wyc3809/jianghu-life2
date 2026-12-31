import type { WeekPack } from '@core/life/weekPacks';
import { cloudRealtimeClient, ensureIdentity } from './cloud';

export type Week = {
  uid:string; total:number; day:number; best:number[]; targets:number[]; taken:number[];
  names:string[]; packs:WeekPack[]; next:string; ends:string; now:string;
};

export function weekStatus(w:Week, day:number) {
  if (w.taken.includes(day)) return 'taken';
  if (day < 1 || day > w.day || w.day > 7 || day > 7) return 'locked';
  return w.best[day-1]! >= w.targets[day-1]! ? 'ready' : 'todo';
}

export async function firstWeek(day:number):Promise<Week> {
  const user=await ensureIdentity();
  if (!user) throw new Error('offline');
  const client=await cloudRealtimeClient();
  const controller=new AbortController();
  const timeout=window.setTimeout(()=>controller.abort(),15000);
  try {
    const {data,error}=await client.rpc('wy_week_packs',{p_day:day}).abortSignal(controller.signal);
    if(error || data?.uid!==user.userId || (await client.auth.getSession()).data.session?.user.id!==data.uid)
      throw new Error('week unavailable');
    return data as Week;
  } finally {window.clearTimeout(timeout);}
}
