import { createRng } from '@core/random';

export function omen(at: number) {
  const roll = createRng(at ^ 0x45aa63).nextFloat();
  return roll < .4 ? '天降異象' : roll < .75 ? '江湖來客' : roll < .95 ? '神獸降臨' : '萬劍開天';
}

// Path follows the bends of the painted 512 × 1024 jade channel.
const path = [[418,147],[312,165],[455,211],[425,240],[197,278],[97,318],[146,357],[316,409],[373,467],[366,529],[235,600],[162,682],[148,764]];
const clamp = (x:number) => Math.max(0,Math.min(1,x));
export function marble(i:number,t:number) {
  const u = clamp((t-i*.115)/1.45);
  const p = (12-i*1.13)*(1-(1-u)**2);
  const k = Math.min(11,Math.floor(p)), f=p-k;
  const [x,y] = path[k];
  const size = 8 + p*p*.29;
  return { x:x+(path[k+1][0]-x)*f, y:y+(path[k+1][1]-y)*f-size*.65-Math.abs(Math.sin(u*15.708))*(1-u)*30,
    size, visible:t>=i*.115 };
}

export function paintEncounter(c: CanvasRenderingContext2D, time:number, mode:string, leaf:HTMLImageElement,
  sword:HTMLImageElement, book:HTMLImageElement, page:HTMLImageElement) {
  const {cos,sin,PI} = Math;
  c.clearRect(0,0,512,1024);
  function sprite(img:HTMLImageElement,x:number,y:number,w:number,h:number,angle:number){
    if (!img.naturalWidth) return;
    c.save(); c.translate(x,y); c.rotate(angle); c.drawImage(img,-w/2,-h/2,w,h); c.restore();
  }
  if(mode==='七星連珠'){
    for(let i=6;i>=0;i--){
      const {visible,x,y,size:r}=marble(i,time);
      if(!visible) continue;
      c.save(); c.translate(x,y);
      const g=c.createRadialGradient(-r*.36,-r*.44,1,0,0,r);
      ['#fff','#bdffdf','#67c596','#186352','#e6ffa8'].forEach((col,j)=>g.addColorStop(j/4,col));
      c.fillStyle=g; c.shadowColor='#ffe47c';c.shadowBlur=12;
      c.beginPath();c.arc(0,0,r,0,PI*2);c.fill();
      c.rotate(time*4+i);
      c.save();
      c.beginPath(); c.arc(0,0,r,0,PI*2); c.clip();
      c.shadowBlur=0;
      for(let j=0;j<5;j++){
        c.rotate(j*.73);
        c.beginPath(); c.moveTo(-r,r*.3);
        c.bezierCurveTo(-r*.4,-r*.45,r*.35,r*.64,r,-r*.32);
        c.strokeStyle=j%2?'#f4ffe986':'#0e7d6736'; c.lineWidth=r*(.04+j*.02); c.stroke();
      }
      c.restore();
      c.strokeStyle='#fffde7';c.lineWidth=2;
      c.beginPath();c.arc(0,0,r*.82,0,2);c.stroke();c.restore();
    }
  }else if(mode==='千卷齊開'){
    // 初段書頁落在脊線上，逐疊被推離書脊，再向外翻飛。
    for(let i=0;i<15;i++){
      const t=time-i*.028;
      if(t<0||t>1.25)continue;
      const side=i%2?1:-1;
      const drop=Math.max(0,1-t*3);
      const slide=Math.max(0,t-.34);
      const x=256+side*(56+slide*slide*440);
      const y=806-5*i-270*drop*drop-12*Math.abs(Math.sin(t*18))*drop+slide*slide*420;
      sprite(page,x,y,112,20,side*slide*2);
    }
    // Three successive waves. Pages flip around their spine as they scatter.
    for(let i=0;i<42;i++){
      const a=i*2.4, t=time-.28-(i%3)*.24;
      if(t<0)continue;
      const r=30+t*(270+i%9*39);
      const w=30+(i%5)*10;
      sprite(i%3? page:book,256+cos(a+t)*r,710+sin(a+t)*r-510*t+140*t*t,
        w*(.08+.92*Math.abs(cos(i+7*t))),w*1.42,a+t*3);
    }
  }else if(mode==='萬劍開天'||mode==='天降異象'){
    for(let i=0;i<(mode==='萬劍開天'?34:1);i++){
      const p=time-i*.044;
      if(p<0||p>1.3)continue;
      const x=640-p*720+sin(i*7)*200, y=60+p*900-(i%4)*92;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+510,y-625);c.lineWidth=i?3:12;
      c.strokeStyle=i%2?'#23544aa6':'#fffef0';c.stroke();
      sprite(sword,x,y,i?115:280,i?115:280,0);
    }
  }
  for(let i=0;i<36;i++){
    const t=(time*(.14+.026*(i%7))+i*.618)%1;
    const x=(i*97+400*t+50*sin(i+6*t))%570-24;
    const y=1080-t*1170;
    if(i%3===0) sprite(leaf,x,y,12+8*cos(t*11),18+i%15,t*9+i);
    else {
      c.fillStyle=i%2?'#fff6a1':'#aa4026';
      c.fillRect(x,y,3,3+6*t);
    }
  }
}
