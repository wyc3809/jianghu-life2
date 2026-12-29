import {describe,expect,it} from 'vitest';
import {conversation,mentioned,quotePrefix,splitQuote} from '../src/components/ink/liveChat';
const m={id:'a',name:'沈雲舟',sender:'1',seq:4,recipient:null,body:'@高秋水 一起走嗎？',created_at:new Date(1000).toISOString()};
describe('同遊對話',()=>{
 it('引文帶原句序號，只引用最新一層，引用他人的提及不會重複提醒',()=>{
  const reply=quotePrefix(m)+'好。';
  expect(splitQuote(reply)).toEqual({seq:4,quote:'沈雲舟：'+m.body,text:'好。'});
  expect(mentioned(reply,'高秋水')).toBe(false);
  expect(quotePrefix({...m,body:reply})).toBe('「回覆 #4 · 沈雲舟：好。」\n');
 });
 it('辨別全名及標點',()=>{
  expect(mentioned(m.body,'高秋')).toBe(false);
  expect(mentioned(m.body,'高秋水')).toBe(true);
  expect(mentioned('請問@沈雲舟，何時出發？','沈雲舟')).toBe(true);
 });
 it('連續發言合併，快報及不同發言者分開',()=>{
  const second={...m,seq:5,created_at:new Date(2000).toISOString()};
  const event={kind:'event' as const,key:'n1',at:1500,text:'交手',seal:'戰'};
  expect(conversation([m,second],[])).toHaveLength(1);
  expect(conversation([m,second],[event])[1]).toEqual(event);
  expect(conversation([m,{...second,sender:'2'}],[])).toHaveLength(2);
 });
});

it('酒席與同一人前後的普通訊息分開，連續發言仍合併',()=>{
 const invite={...m,seq:5,feast:{left:9,drank:true}};
 const rows=conversation([m,invite,{...m,seq:6},{...m,seq:7}],[]);
 expect(rows.map(row=>row.kind==='speech'?row.messages.map(item=>item.seq):[])).toEqual([[4],[5],[6,7]]);
});
