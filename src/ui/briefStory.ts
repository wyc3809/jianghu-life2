/** Keep original prose available without burying rewards or the two choices. */
export function briefStory(paragraphs:string[], limit=64) {
  const full=paragraphs.map(p=>p.trim()).filter(Boolean);
  const brief:string[]=[];
  let remaining=limit;
  for(const paragraph of new Set(full)) {
    const text=paragraph
      .replace(/^[^。！？]*?你正式悟得「([^」]+)」(（[^）]+）)。.*?(?:可出招式「[^」]+」。|$)/u,'悟得「$1」$2。')
      .replace(/^你已通「([^」]+)」，此番又溫習一輪，[^。]+。/u,'溫習「$1」。');
    if (text.length<=remaining) {
      brief.push(text);
      remaining-=text.length;
      continue;
    }
    const prefix=Array.from(text).slice(0,remaining).join('');
    const stop=Math.max(...['。','！','？'].map(ch=>prefix.lastIndexOf(ch)));
    if(stop>=0) brief.push(prefix.slice(0,stop+1));
    else if(!brief.length) brief.push(prefix.replace(/[，、；：]?$/u,'…'));
    break;
  }
  return {full,brief,shortened:brief.join('')!==full.join('')};
}
