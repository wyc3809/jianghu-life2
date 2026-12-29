import type { LiveMessage } from '@interfaces/live';

export type ChatTab = 'here' | 'world' | 'sect' | 'guild' | 'pm';
export const actions = ['抱拳','拱手','拔劍','飲酒','大笑','嘆氣','作揖','撫琴','策馬','收劍'].map(s=>'＊'+s+'＊');

// 引文只靠頻道內的流水號定位，正文仍然是純文字。
export function splitQuote(body:string) {
 const match=/^「回覆 #(\d+) · ([^\n]{1,100})」\n([\s\S]+)$/u.exec(body);
 return match ? {seq:Number(match[1]),quote:match[2],text:match[3]} : {text:body};
}
export function quotePrefix(message:LiveMessage) {
 const text=Array.from(splitQuote(message.body).text.replace(/\s+/g,' ').trim());
 const excerpt=text.slice(0,24).join('')+(text.length>24?'…':'');
 return '「回覆 #'+message.seq+' · '+message.name+'：'+excerpt+'」\n';
}
export function mentioned(body:string,name:string) {
 return !!name && splitQuote(body).text.split('@'+name).slice(1).some(rest=>!rest||/^[\s，。！？、；：,.!?:;「」]/u.test(rest));
}

export type ChatLine = {kind:'speech'; messages:LiveMessage[]} | {kind:'event';key:string;at:number;seal:string;text:string;watch?:string};
export function conversation(messages:LiveMessage[],events:Extract<ChatLine,{kind:'event'}>[]) {
 const rows:ChatLine[]=[];
 const ordered=[...events].sort((a,b)=>a.at-b.at);
 let next=0;
 for(const m of messages){
  while(next<ordered.length&&ordered[next].at<=Date.parse(m.created_at)) rows.push(ordered[next++]);
  const last=rows.at(-1);
  if(last?.kind==='speech'&&!m.feast&&!last.messages[0].feast&&last.messages[0].sender===m.sender)last.messages.push(m);
  else rows.push({kind:'speech',messages:[m]});
 }
 return rows.concat(ordered.slice(next));
}
