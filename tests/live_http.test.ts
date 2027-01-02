import {afterEach,expect,it,vi} from 'vitest';
import {createLiveHandler} from '../server/online/liveHttp';
import {SharedWorldService} from '../core/online/sharedWorld';
import {OnlineError} from '../core/online/commands';
const user='00000000-0000-4000-8000-000000000001',target='00000000-0000-4000-8000-000000000002';
afterEach(()=>vi.restoreAllMocks());
function fixture(result:unknown={messages:[],blocked:[]},status=200){
 const calls:{url:string;body:Record<string,unknown>|null}[]=[];
 const handler=createLiveHandler({url:'https://test.invalid',anonKey:'test-public',serviceKey:'test-service'},async(url,init)=>{
  calls.push({url:String(url),body:init?.body?JSON.parse(init.body as string):null});
  return new Response(JSON.stringify(String(url).endsWith('/auth/v1/user')?{id:user}:result),{status:String(url).endsWith('/auth/v1/user')?200:status});
 });
 const call=(action:string,data:unknown={})=>handler(new Request('https://test.invalid/live',{method:'POST',headers:{Authorization:'Bearer test-session'},body:JSON.stringify({action,clientId:target,data})}));
 return {calls,call};
}
it('test_live_view_合併私訊名冊及心跳_只採已驗證身份',async()=>{
 const snapshot={me:{live:{joined:true}},revision:9};const world=vi.spyOn(SharedWorldService.prototype,'execute').mockResolvedValue(snapshot);
 const f=fixture({messages:[{body:'兩人書信'}],blocked:[]});const response=await f.call('view',{target,renew:true});
 expect(response.status).toBe(200);expect(await response.json()).toEqual({snapshot,chat:{messages:[{body:'兩人書信'}],blocked:[]}});
 expect(world).toHaveBeenCalledExactlyOnceWith(user,{action:'liveHeartbeat',clientId:target,data:{}});
 expect(f.calls[1].body).toEqual({p_user:user,p_action:'messages',p_data:{target}});
});
it('test_live_view_另一分頁退出_補讀未參與快照並停止讀訊息',async()=>{
 const snapshot={me:{live:{joined:false}}};const world=vi.spyOn(SharedWorldService.prototype,'execute').mockRejectedValueOnce(new OnlineError(409,'請先加入同遊江湖。')).mockResolvedValue(snapshot);
 const f=fixture();const response=await f.call('view',{renew:true});
 expect(response.status).toBe(200);expect(await response.json()).toEqual({snapshot,chat:{messages:[],blocked:[]}});
 expect(world).toHaveBeenLastCalledWith(user,{action:'world',clientId:target,data:{}});expect(f.calls).toHaveLength(1);
});
it('test_live_http_發言限頻_轉429並保持其他錯誤不洩漏',async()=>{
 const f=fixture({code:'P0429',message:'請稍候再發言。'},400);
 const response=await f.call('send',{requestId:target,body:'再見'});
 expect(response.status).toBe(429);expect(await response.json()).toEqual({error:'請稍候再發言。'});
 const denied=await f.call('view',{target,user});expect(denied.status).toBe(400);
});
it('test_live_http_頻道訊息_room傳入資料庫並拒絕私訊夾頻道',async()=>{
 const snapshot={me:{live:{joined:true,room:'road'}},revision:3};vi.spyOn(SharedWorldService.prototype,'execute').mockResolvedValue(snapshot);
 const f=fixture({messages:[],blocked:[]});
 const view=await f.call('view',{room:'road'});expect(view.status).toBe(200);
 expect(f.calls[1].body).toEqual({p_user:user,p_action:'messages',p_data:{room:'road'}});
 const sent=await f.call('send',{requestId:target,body:'山道見',room:'sect:emei'});expect(sent.status).toBe(200);
 expect(f.calls.at(-1)!.body).toEqual({p_user:user,p_action:'send',p_data:{requestId:target,body:'山道見',room:'sect:emei'}});
 expect((await f.call('send',{requestId:target,body:'私',target,room:'road'})).status).toBe(400);
 expect((await f.call('messages',{room:'Bad Room!'})).status).toBe(400);
});

it('test_live_http_好友指令_行獨立函式並只用已驗證身份',async()=>{
 const f=fixture({ok:true,friend:true});
 expect((await f.call('friendAnswer',{target,accept:true})).status).toBe(200);
 expect(f.calls.at(-1)!.url).toBe('https://test.invalid/rest/v1/rpc/jianghu_friends_action');
 expect(f.calls.at(-1)!.body).toEqual({p_user:user,p_action:'friendAnswer',p_data:{target,accept:true}});
 expect((await f.call('friendAsk',{target,user:target})).status).toBe(400);
 expect((await f.call('friendAnswer',{target})).status).toBe(400);
});
it('test_live_http_名冊附今日送禮_送收禮走獨立函式並拒絕多餘欄位',async()=>{
 const f=fixture({day:'2027-01-02'});const list=await f.call('friends');
 expect(await list.json()).toEqual({day:'2027-01-02',gifts:{day:'2027-01-02'}});
 expect(f.calls.slice(1).map(c=>[c.url.split('/').pop(),c.body?.p_action])).toEqual([['jianghu_gifts_action','gifts'],['jianghu_friends_action','friends']]);
 expect((await f.call('giftSend',{target})).status).toBe(200);expect(f.calls.at(-1)).toMatchObject({url:expect.stringContaining('jianghu_gifts_action'),body:{p_user:user,p_action:'giftSend',p_data:{target}}});
 expect((await f.call('giftClaim',{count:99})).status).toBe(400);
});
