import { animate } from 'animejs';
import { watchVisualActivity } from './visualActivity';

const shine = {
  epic: { colour: '138,111,195', duration: 4700, offsets: [-2, 2, 0] },
  mythic: { colour: '222,126,43', duration: 3900, offsets: [2, -3, 1] },
  divine: { colour: '208,54,36', duration: 3300, offsets: [-3, 3, -2, 2] },
};

/** 跟器物透明邊沿走光，神品有兩次回鋒。只改濾鏡，保留原有出場動作。 */
export function gearShine(image: HTMLImageElement | null) {
  // React callback ref 喺卸載時會傳 null（冇回傳清理函數時）；之前直接讀 dataset 令成個畫面白屏
  if (!image) return;
  const grade = image.dataset.gearShine;
  if (grade !== 'epic' && grade !== 'mythic' && grade !== 'divine') return;
  const { colour, duration, offsets } = shine[grade];
  const rim = (x: number, light: number) =>
    `brightness(${light}) drop-shadow(${x}px ${-x}px ${2+Math.abs(x)}px rgba(${colour},${light-.56}))`;
  const base = rim(0, 1);
  const glint = animate(image, {
    filter: [base, ...offsets.map((x,i) => rim(x, i%2 ? 1.21 : 1.04)), base],
    autoplay: false, loop: true, loopDelay: 1300, duration: duration-1300, ease: 'inOutSine',
  });
  const unwatch = watchVisualActivity(active => {
    if (active) glint.play();
    else { glint.pause(); glint.seek(0); }
  }, { element: image, reduced: true, covered: true });
  return () => { unwatch(); glint.revert(); };
}
