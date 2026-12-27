// 四絕原圖為四人橫排，保留既有門派制服和時裝資料。
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const path='src/appearance/manhua/wardrobe-catalog.json';
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const catalog=read(path);
const root='design/art/sijue-fashion/';
for(const {id,file,heads} of read(root+'generation.json')){
  const source=file.split('/').pop();
  catalog.sources=catalog.sources.filter(s=>s.file!==source);
  catalog.sources.push({file:source,sha256:hash(root+file),costume:id,heads,tool:'image_gen.imagegen'});
  for(const [cell,head] of heads.entries()){
    const key=head+'-'+id,src='ink/art/wardrobe/'+key+'.webp';
    const out='public/'+src;
    const alpha=execFileSync('convert',[root+file,'-crop','384x1024+'+384*cell+'+0','+repage','-alpha','extract','-depth','8','gray:-']);
    let l=384,r=0,t=1024,b=0;
    alpha.forEach((a,i)=>{if(a>32){const x=i%384,y=Math.floor(i/384);l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1)}});
    console.log(key,l,t,r,b);
    assert(l>0&&r<384&&t>0&&b<1024&&b-t>700,key);
    const left=Math.floor((512-r+l)/2),top=992-b+t;
    execFileSync('convert',[root+file,'-crop','384x1024+'+384*cell+'+0','+repage','-background','none','-gravity','NorthWest','-extent','512x1024-'+(left-l)+(b>=992?'+':'')+(b-992),'-quality','95',out]);
    let min=r,max=l;
    for(let y=t;y<t+(b-t)/4;y++)for(let x=l;x<r;x++)if(alpha[y*384+x]>32){min=Math.min(min,x);max=Math.max(max,x)}
    const side=Math.round((b-t)*.30);
    catalog.figures[key]={src,bounds:[left,top,left+r-l,992],portrait:[Math.round(left-l+(min+max-side)/2),top,side,side],sha256:hash(out),source,cell};
  }
}
fs.writeFileSync(path,JSON.stringify(catalog,null,2)+'\n');
