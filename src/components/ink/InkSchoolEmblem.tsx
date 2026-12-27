import type { SchoolId } from '@data/redesign/schools';
import { inkArtUrl } from '../../ui/inkAssets';

/** 流派橫幅（1536×811，左側留白放字） */
export const schoolBannerUrl = (school: SchoolId): string => inkArtUrl(`art/schools/banner-${school}.webp`);

/** 三派徽章（透明底）；旁邊一定有派名文字，所以本身唔讀出 */
export function InkSchoolEmblem({ school, size }: { school: SchoolId; size: number }) {
  return <img className="ink-school-emblem" src={inkArtUrl(`art/schools/emblem-${school}.webp`)}
    width={size} height={size} alt="" aria-hidden="true" draggable={false} decoding="async" />;
}
