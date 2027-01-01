import { Fragment, useState } from 'react';
import { briefStory } from '../../ui/briefStory';

// 只標示結算文中已有嘅武學、戰利品，保留原文同標點。
function highlightRewards(text: string) {
  return text.split(/((?:悟得|戰利品[：:]?)「[^」]+」)/).map((part, i) => {
    if (i % 2 === 0) return part;
    const start = part.indexOf('「') + 1;
    return <Fragment key={i}>{part.slice(0, start)}<strong>{part.slice(start, -1)}</strong>」</Fragment>;
  });
}

export function InkBriefStory({paragraphs,event=false,whole=false}:{paragraphs:string[];event?:boolean;/** 連載劇情：唔截短，結尾一句先係重點 */whole?:boolean}) {
  const [expanded,setExpanded]=useState(false);
  const {full,brief,shortened}=briefStory(paragraphs,whole?Infinity:event?86:64);
  return <>
    {(expanded?full:brief).map((text,i)=><p key={i} className={event?'ink-event-body ink-write-in':'ink-event-body'}
      style={{['--i' as string]:i}}>{event ? text : highlightRewards(text)}</p>)}
    {shortened&&<button type="button" className="ink-story-more" aria-expanded={expanded}
      onPointerDown={e=>e.stopPropagation()} onClick={()=>setExpanded(!expanded)}>{expanded?'收起全文':'查看全文'}</button>}
  </>;
}
