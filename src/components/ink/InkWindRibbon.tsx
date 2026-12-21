import { createVisualLoop, watchVisualActivity } from '../../ui/visualActivity';
import { useEffect, useRef } from 'react';

// 飾帶結點依各張透明原畫定位，從肩、髮束或袖口起筆。
const knots: Record<string,[number,number]> = {
  hanqi:[.63,.065], road_boss:[.48,.21], road_storm:[.36,.26], town_boss:[.62,.21],
  bamboo_boss:[.5,.18], inn_boss:[.32,.15], gate_boss:[.47,.24],
  peak_boss:[.47,.3], daoke:[.47,.16], nvcike:[.42,.13],
  gouke:[.41,.15], tiemian:[.27,.07],
};

export function InkWindRibbon({ look }: {look:string}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const pen = ref.current?.getContext('2d');
    const knot = knots[look];
    if (!pen || !knot) return;
    let last = -100;
    const paint = (now:number) => {
      if (now-last < 40) return;
      last = now;
      const t = now * .003;
      pen.clearRect(0,0,400,400);
      for (const layer of [0,1]) {
        pen.beginPath();
        // 帶根不移，波幅向尾端增加。順風先過肩再傳到帶尾。
        for (let i=0;i<=64;i++) {
          const u = i<=32 ? i/32 : (64-i)/32;
          const phase = t-6*u+layer*.9;
          const x = knot[0]*400+u*(364-knot[0]*400-layer*32+9*Math.sin(phase));
          const y = knot[1]*400+u*(19*Math.sin(phase)+8*Math.sin(2*phase)-12+layer*29)
            + (i<=32 ? 1 : -1)*(1-u)*(layer ? 2.4 : 5);
          pen.lineTo(x,y);
        }
        pen.closePath();
        pen.fillStyle = layer ? '#bb3824' : '#671a12';
        pen.fill();
      }
    };
    const loop = createVisualLoop(paint);
    const unwatch = watchVisualActivity(loop.setActive, { element: pen.canvas, covered:true, reduced:true, dialogs:true });
    return () => { unwatch(); loop.dispose(); };
  },[look]);
  return <canvas className="arrival-streamer" ref={ref} width={400} height={400} />;
}
