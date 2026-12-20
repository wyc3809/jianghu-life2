import type { ScrollStyle } from './scrollPlan';

// 正方形畫稿座標。每格以同一粒種子重建筆勢，低幀率亦唔會改變軌跡。
export function drawScrollInk(c: CanvasRenderingContext2D, style: ScrollStyle, t: number, premium: boolean) {
  const { sin, cos, PI } = Math;
  const tau = PI * 2;
  const gold = '#ffbf50', light = '#fff9d8', red = '#c52713', jade = '#49e0cc';
  const burst = 1 - (1-t)**3;
  let seed = 77;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  c.clearRect(0,0,600,600);
  c.save();
  c.globalAlpha = Math.min(1,(1-t)*3);
  c.lineCap = 'round';
  function stroke(colour:string, width:number) {
    c.strokeStyle=colour;
    c.lineWidth=width;
    c.stroke();
  }
  function ring(x:number,y:number,r:number,col:string,ratio=1,angle=0,arc=tau) {
    c.beginPath();
    c.ellipse(x,y,r,r*ratio,angle,0,arc);
    stroke(col,4);
    stroke(light,1);
  }
  function ray(x:number,y:number,angle:number,len:number,col:string,w=4) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    const g=c.createLinearGradient(0,0,len,0);
    g.addColorStop(0,light);
    g.addColorStop(.24,col);
    g.addColorStop(1,col+'00');
    c.fillStyle=g;
    c.beginPath();
    c.moveTo(-w,0);
    c.quadraticCurveTo(0,-w*1.7,len,0);
    c.quadraticCurveTo(0,w*1.7,-w,0);
    c.fill();
    c.restore();
  }
  function debris(n:number,col:string,x:number,y:number,gravity:number) {
    for(let i=0;i<n;i++){
      const a=random()*tau, r=(50+random()*510)*burst, size=2+random()*10;
      c.save();
      c.translate(x+r*cos(a),y+r*sin(a)+gravity*t*t);
      c.rotate(a+t*5);
      c.fillStyle=i%4?col:light;
      c.beginPath();
      c.moveTo(-size,0);
      c.lineTo(size*1.7,-size*.55);
      c.lineTo(size,size*.5);
      c.closePath();
      c.fill();
      c.restore();
    }
  }
  if(premium) {
    debris(56,gold,300,360,60);
    c.shadowColor=gold;
    c.shadowBlur=7;
  }
  switch(style) {
    case 'lotus':
      for(let i=0;i<16;i++){
        const a=i*tau/16+t*.52, r=260*burst;
        c.save(); c.translate(199,457); c.rotate(a);
        c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(r*.66,-85,r,0); c.quadraticCurveTo(r*.6,68,0,0);
        stroke(red,5);stroke(light,1);c.restore();
      }
      debris(42,red,199,457,290);
      break;
    case 'moon':
      for(let i=0;i<5;i++) ring(335,212,120+i*5+burst*202,red,1,-PI*t+i*.04,PI*1.4);
      ray(600*burst,549-368*burst,2.6,800,red,14);
      break;
    case 'rings':
      for(let i=0;i<9;i++){
        const a=tau*i/9+t*2;
        ring(260+232*burst*cos(a),300+232*burst*sin(a),22+70*burst,jade);
      }
      break;
    case 'threads':
      for(let i=0;i<3;i++){
        const u=Math.min(1,Math.max(0,t*3-i));
        ray(580-615*u,160+i*60+338*u,-.52,485,jade,8);
        c.beginPath(); c.moveTo(600,150+i*50);
        c.bezierCurveTo(400,500*u,350,620-400*u,580-615*u,160+i*60+338*u);
        stroke(light,2);
      }
      break;
    case 'rocks':
      debris(98,'#493733',230,316,390);
      ring(230,316,430*burst,gold);
      for(let i=0;i<12;i++)ray(230,316,i*tau/12,440*burst,gold,9);
      break;
    case 'sun':
      ray(600*burst,592-570*burst,2.38,720,gold,15);
      for(let i=0;i<22;i++)ray(477,111,i*tau/22,340*sin(t*PI),gold,6);
      break;
    case 'chain':
      c.shadowColor=jade;
      for(let i=0;i<38;i++){
        const a=i*.27+t*7,r=(1-t)*i*12;
        ring(418+r*cos(a),216+r*sin(a),17,jade,i%2?.34:.61,a+PI/2);
      }
      break;
    case 'mist': case 'cloud': case 'step':
      c.shadowColor='#b8e8ed';c.shadowBlur=16;
      for(let i=0;i<(premium?16:5);i++){
        const y=style==='cloud'?670-t*810+i*16:100+i*34;
        const x=(style==='mist'?i%2?1:-1:1)*(t-.5)*1210;
        c.beginPath();c.moveTo(x-220,y);c.bezierCurveTo(x+210,y-200,x+350,y+126,x+732,y-100);
        stroke('#f4fffc69',premium?17:5);
      }
      break;
    case 'shield':
      for(let i=0;i<4;i++)ring(164,335,55+i*46+135*burst,gold,1,t*3,5.85);
      for(let i=0;i<14;i++)ray(164,335,i*tau/14,320*burst,gold,7);
      break;
    case 'willow':
      for(let i=0;i<55;i++){
        const x=random()*840-130+100*sin(t*4+i), y=random()*610+220*t;
        ray(x,y,t*5+i,38,light,5);
      }
      ring(70,-145,707,light,1,-.3+1.1*t,1.55);
      break;
    case 'stars': case 'range':
      for(let i=0;i<(premium?23:4);i++){
        const u=(t*1.7+random())%1;
        ray(705-u*837,random()*450-130+u*430,-.51,240,premium?gold:'#364c48',premium?7:3);
      }
      break;
    case 'sea': case 'void':
      for(let i=0;i<6;i++){
        c.beginPath();
        for(let j=0;j<90;j++){
          const a=i*tau/6+j*.052+(style==='sea'?1:-1)*t*6;
          const r=4*j*(style==='sea'?burst:1-t);
          c.lineTo(300+r*cos(a),405+r*sin(a));
        }
        stroke(i%2?light:style==='sea'?red:'#253539',i%2?3:10);
      }
      break;
    case 'thunder':
      c.shadowColor='#638aff';c.shadowBlur=14;
      for(let i=0;i<10;i++){
        const a=i*tau/10;
        c.beginPath();c.moveTo(370,400);
        for(let j=1;j<=16;j++){
          const r=j*34*burst, k=sin(j*14+i*5+t*17)*22;
          c.lineTo(370+r*cos(a)+k,400+r*sin(a)-k);
        }
        stroke('#526dd3',6);stroke('#ffffff',2.5);
      }
      break;
    case 'bell':
      for(let i=0;i<5;i++)ring(300,390+i*24,170+burst*183,gold,.27);
      debris(37,'#9b582a',300,375,240);
      break;
    case 'needles':
      for(let i=0;i<15;i++){
        const a=tau*i/15+t*.6, r=360*(1-burst)+65;
        ray(200+r*cos(a),377+r*sin(a),a,248,gold,4);
        ray(200+(r+132)*cos(a),377+(r+132)*sin(a),a+.3,140,red,2);
      }
      break;
    case 'shadow':
      for(let i=0;i<24;i++)ray(900*burst-random()*340,i*26,.16+PI,525,i%4?'#182331':red,15);
      break;
    case 'tide':
      c.shadowColor=jade;
      for(let i=0;i<11;i++)ring(600-650*t+i*40,556-i*9,235*burst,jade,.76,PI*.8+t*2,PI*1.2);
      debris(74,'#91e2e5',320,515,180);
      break;
    case 'palm': ring(158,378,250*burst,gold);break;
    case 'breath': ring(300,345,146*sin(PI*t),jade,.5);break;
    case 'edge': ray(650*t,377-67*t,3.04,300,light,8);break;
    case 'pole': ray(610*t,522-410*t,2.56,340,gold,6);break;
  }
  c.restore();
}
