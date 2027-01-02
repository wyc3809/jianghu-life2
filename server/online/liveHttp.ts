import { z } from 'zod';
import { SharedWorldService } from '../../core/online/sharedWorld';
import { sharedRepository } from './sharedHttp';
import { createOnlineHandler } from './pairHttp';
import { OnlineError } from '../../core/online/commands';
import type { OnlineBattle, OnlineSnapshot } from '../../interfaces/online';

type Config={url:string;anonKey:string;serviceKey:string};
const uuid=z.string().uuid();
/** 頻道：地點 id 或 sect:<門派>（第 105 項）；歸屬由資料庫按世界狀態再驗 */
const room=z.string().regex(/^(sect:[A-Za-z0-9_-]{1,40}|[a-z]{1,20})$/);
const friendActions=['friends','friendAsk','friendAnswer','friendRemove'] as const;
const giftActions=['giftSend','giftClaim'] as const;
const actions=['send','messages','block','report','watch','view',...friendActions,...giftActions] as const;
const request=z.object({action:z.enum(actions),data:z.unknown(),clientId:uuid}).strict();
const schemas={
 send:z.object({requestId:uuid,body:z.string().trim().min(1).max(300),target:uuid.optional(),room:room.optional()}).strict().refine(d=>!(d.target&&d.room),'私訊不屬任何頻道。'),
 messages:z.object({target:uuid.optional(),room:room.optional(),after:z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional()}).strict(),
 block:z.object({target:uuid,blocked:z.boolean()}).strict(),
 report:z.object({requestId:uuid,messageId:uuid,reason:z.string().trim().min(1).max(200)}).strict(),
 view:z.object({target:uuid.optional(),room:room.optional(),renew:z.boolean().optional()}).strict(),
 watch:z.object({id:uuid}).strict(),
 friends:z.object({}).strict(),
 friendAsk:z.object({target:uuid}).strict(),
 friendAnswer:z.object({target:uuid,accept:z.boolean()}).strict(),
 friendRemove:z.object({target:uuid}).strict(),
 giftSend:z.object({target:uuid}).strict(),
 giftClaim:z.object({}).strict(),
};
export function createLiveHandler(config:Config,fetcher:typeof fetch=fetch){
 const repo=sharedRepository(config,fetcher);
 const world=new SharedWorldService(repo,Date.now,()=>({seed:crypto.getRandomValues(new Uint32Array(1))[0],battleId:crypto.randomUUID()}));
 const headers={apikey:config.serviceKey,Authorization:`Bearer ${config.serviceKey}`,'Content-Type':'application/json'};
 return createOnlineHandler(config,{execute:async(user,raw)=>{
  if(typeof raw==='object'&&raw!==null&&'action'in raw&&(actions as readonly string[]).includes(String(raw.action))){
   const input=request.parse(raw),data=schemas[input.action].parse(input.data);
   if(input.action==='view'){
    const parsed=schemas.view.parse(input.data);
    let snapshot:OnlineSnapshot;
    try{snapshot=await world.execute(user,{action:parsed.renew?'liveHeartbeat':'world',clientId:input.clientId,data:{}}) as OnlineSnapshot;}
    catch(e){if(!(parsed.renew&&e instanceof OnlineError&&e.status===409))throw e;snapshot=await world.execute(user,{action:'world',clientId:input.clientId,data:{}}) as OnlineSnapshot;}
    if(!snapshot.me.live?.joined)return {snapshot,chat:{messages:[],blocked:[]}};
    const response=await fetcher(`${config.url}/rest/v1/rpc/jianghu_live_social`,{method:'POST',headers,body:JSON.stringify({p_user:user,p_action:'messages',p_data:parsed.target?{target:parsed.target}:parsed.room?{room:parsed.room}:{}}),signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw new OnlineError(response.status>=500?503:409,'對話暫時未能補讀，請稍後再試。');
    return {snapshot,chat:await response.json()};
   }
   if(input.action==='watch'){
    const state=await repo.load();
    if(!state.payload.world.players[user]?.live?.joined)throw new OnlineError(403,'請先加入同遊江湖。');
    const response=await fetcher(`${config.url}/rest/v1/jianghu_world_battles?id=eq.${(data as {id:string}).id}&select=payload`,{headers,signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw new OnlineError(503,'暫時未能取得交鋒。');
    const b=((await response.json()) as {payload:OnlineBattle}[])[0]?.payload;
    if(!b||b.mode!=='red')throw new OnlineError(404,'找不到這場同遊交鋒。');
        const side=user===b.defender?b.defender:b.attacker,mine=b.characters[side];
    // 2026-12-20 統一戰鬥畫面：當事人睇自己視角，並附勝負、段位分、玉石同雙方角色（戰力對比、變強建議）
    return {id:b.id,startedAt:b.startedAt,endsAt:b.endsAt,serverNow:Date.now(),replay:b.replays[side]??b.replays[b.attacker],look:{sectId:mine.sectId??null,weaponId:mine.equipment.weapon??null},
     attacker:b.attacker,defender:b.defender,winner:b.winner??null,seasonDelta:b.seasonDelta,jadeAwards:b.jadeAwards,characters:{[b.attacker]:b.characters[b.attacker],[b.defender]:b.characters[b.defender]}};
   }
   const rpc=(friendActions as readonly string[]).includes(input.action)?'jianghu_friends_action':(giftActions as readonly string[]).includes(input.action)?'jianghu_gifts_action':'jianghu_live_social';
   const call=(name:string,action:string)=>fetcher(`${config.url}/rest/v1/rpc/${name}`,{method:'POST',headers,body:JSON.stringify({p_user:user,p_action:action,p_data:data}),signal:AbortSignal.timeout(8000)});
   // 名冊順帶今日送禮狀況；讀唔到送禮唔影響名冊
   const gifts=input.action==='friends'?call('jianghu_gifts_action','gifts').then(r=>r.ok?r.json():undefined).catch(()=>undefined):undefined;
   const response=await call(rpc,input.action);
   if(!response.ok){const error=await response.json().catch(()=>null);throw new OnlineError(error?.code==='P0429'?429:response.status>=500?503:409,['P0001','P0429'].includes(error?.code)?error.message:'同遊消息暫時未能處理，請重試。');}
   return gifts?{...await response.json(),gifts:await gifts}:response.json();
  }
  // 同一權威世界：開紅、舊隨機挑戰及敗方保護共用鎖與收據。
  return world.execute(user,raw) as Promise<OnlineSnapshot>;
 }},fetcher);
}
