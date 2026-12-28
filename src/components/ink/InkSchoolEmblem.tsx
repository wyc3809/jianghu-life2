import { useEffect, useState } from 'react';
import type { SchoolId } from '@data/redesign/schools';
import { inkArtUrl } from '../../ui/inkAssets';

/** 流派橫幅（1536×811，左側留白放字） */
export const schoolBannerUrl = (school: SchoolId): string => inkArtUrl(`art/schools/banner-${school}.webp`);

/** 三派徽章（透明底）；旁邊一定有派名文字，所以本身唔讀出 */
export function InkSchoolEmblem({ school, size }: { school: SchoolId; size: number }) {
  return <img className="ink-school-emblem" src={inkArtUrl(`art/schools/emblem-${school}.webp`)}
    width={size} height={size} alt="" aria-hidden="true" draggable={false} decoding="async" />;
}

/** 只在流派選單開啟期間載入，首幀播放之前保留按鈕原畫。 */
export function QinglingBannerMotion() {
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setEnabled(!motion.matches);
      if (motion.matches) setPlaying(false);
    };
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);

  if (!enabled) return null;
  return <video className="ink-qingling-motion" data-playing={playing} aria-hidden="true"
    muted autoPlay loop playsInline disablePictureInPicture tabIndex={-1}
    src={inkArtUrl('art/schools/banner-qingling.mp4')}
    onPlaying={() => setPlaying(true)} onError={() => setPlaying(false)} />;
}
