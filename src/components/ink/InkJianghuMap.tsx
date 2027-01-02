import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { worldBossFor, worldBossWeek } from '@core/life/worldBoss';
import { inkArtUrl } from '../../ui/inkAssets';
import { scheduleVisualPreload, watchVisualActivity } from '../../ui/visualActivity';
import { JIANGHU_ENTRANCE_ART } from './InkJianghuFeatureArt';
import { preloadHuashanEntrance } from './InkJianghuComicScene';
import type { JianghuView } from './InkFeatureMenu';
import './jianghu-map.css';

const MAP_SRC = inkArtUrl('art/jianghu/jianghu-map-watercolor.webp');
// 百分比座標對應已確認的 1024×1536 原圖；文字、觸控範圍與位圖分離。
// 預覽基準 390 × 585。每條雲帶沿山勢移動一個圖案寬度，再無縫接續。
const CLOUDS = [
  { id: 'ridge',   top: -3.36,   height: 51, period: 156, slope: -0.055 },
  { id: 'summit',  top: 59.91,   height: 51, period: 208, slope:  0.025 },
  { id: 'huashan', top: 126.95,  height: 72, period: 312, slope: -0.13 },
  { id: 'library', top: 186.07,  height: 42, period: 312, slope: -0.05 },
  { id: 'river',   top: 266.99,  height: 65, period: 234, slope:  0.13 },
  { id: 'bridge',  top: 362.455, height: 52, period: 390, slope: -0.035 },
  { id: 'harbour', top: 453.36,  height: 72, period: 390, slope: -0.12 },
].map(({ id, top, height, period, slope }) => ({
  id,
  style: {
    top: `${top / 585 * 100}%`,
    height: `${height / 585 * 100}%`,
    backgroundImage: `url("${inkArtUrl('art/jianghu/cloud-' + id + '.webp')}")`,
    '--cloud-slope': slope,
    '--cloud-step': `${period / 780 * 100}%`,
  } as CSSProperties,
}));

const LANDMARKS = [
  { id: 'online', title: '同遊江湖', x: 2, y: 70, w: 56, h: 23,
    clip: 'polygon(2% 76%, 8% 71%, 16% 70%, 20% 76%, 30% 74%, 36% 78%, 45% 79%, 49% 85%, 57% 89%, 50% 93%, 24% 93%, 6% 88%)' },
  { id: 'gacha', title: '秘笈閣', x: 5, y: 24, w: 42, h: 20,
    clip: 'polygon(9% 27%, 12% 24%, 15% 23%, 17% 28%, 24% 28%, 27% 26%, 29% 28%, 35% 28%, 38% 31%, 41% 32%, 42% 37%, 36% 39%, 39% 44%, 20% 44%, 14% 40%, 9% 37%)' },
  { id: 'huashan', title: '華山論劍', x: 58, y: 6, w: 40, h: 35,
    clip: 'polygon(65% 7%, 73% 5%, 78% 8%, 92% 9%, 96% 12%, 96% 20%, 98% 25%, 97% 34%, 98% 39%, 85% 41%, 69% 36%, 60% 25%, 57% 17%)' },
  // 世界首領（2026-11-28）：右下霧中山岩
  { id: 'worldBoss', title: '世界首領', x: 62, y: 74, w: 37, h: 20,
    clip: 'polygon(66% 82%, 78% 78%, 90% 79%, 98% 84%, 99% 96%, 84% 98%, 68% 96%, 63% 89%)' },
  // 江湖榜（2026-12-20）：左側河畔，一撳直開排行榜
  { id: 'board', title: '江湖榜', x: 2, y: 47, w: 40, h: 18,
    clip: 'polygon(3% 50%, 14% 47%, 28% 48%, 40% 51%, 42% 60%, 34% 65%, 14% 65%, 3% 61%)' },
  { id: 'sect', title: '門派', x: 50, y: 47, w: 49, h: 23,
    clip: 'polygon(52% 55%, 64% 51%, 70% 49%, 76% 47%, 87% 48%, 92% 50%, 97% 51%, 99% 54%, 99% 64%, 91% 68%, 85% 70%, 64% 70%, 53% 65%)' },
] as const;

/** 淡彩地圖入口：建築與題字共用按鈕，點擊只切換既有功能頁。 */
export function InkJianghuMap({ online, lock, onOpen, onBack }: { online: boolean; lock?: (view: JianghuView) => string | null; onOpen: (view: JianghuView) => void; onBack: () => void }) {
  const skin = worldBossFor(worldBossWeek().index).skin;
  const [imageFailed, setImageFailed] = useState(false);
  const mapRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    return watchVisualActivity(active => {
      map.toggleAttribute('data-ambient-active', active);
    }, { element: map, covered: true, dialogs: true });
  }, []);
  useEffect(() => scheduleVisualPreload(() => {
    new Image().src = JIANGHU_ENTRANCE_ART;
    preloadHuashanEntrance();
  }), []);
  return <section ref={mapRef} className={`ink-jianghu-map${imageFailed ? ' ink-jianghu-map--fallback' : ''}`} aria-label="江湖地圖" id="ink-jianghu-menu">
    <button type="button" className="ink-map-back" aria-label="返回鎮居" onClick={onBack}>
      返回鎮居
    </button>
    <div className="ink-jianghu-map-stage">
      <img className="ink-jianghu-map-art" src={MAP_SRC} width={1024} height={1536} alt="山寺、華山論劍台、門派山莊與河畔城鎮，以山徑和石橋相連。" fetchPriority="high" decoding="async" onError={() => setImageFailed(true)} />
      {!imageFailed && <div className="ink-map-atmosphere" aria-hidden="true">
        {CLOUDS.map(({ id, style }) => <span key={id} className="ink-map-cloud" style={style} />)}
        <span className="ink-map-water" />
      </div>}
      <nav aria-label="江湖功能">
        {LANDMARKS.filter(place => place.id !== 'online' || online).map(place => {
          const style = { left: `${place.x}%`, top: `${place.y}%`, width: `${place.w}%`, height: `${place.h}%`, '--landmark-clip': place.clip } as CSSProperties;
          const fragmentStyle = { left: `${-place.x / place.w * 100}%`, top: `${-place.y / place.h * 100}%`, width: `${100 / place.w * 100}%`, height: `${100 / place.h * 100}%` };
          const closed = lock?.(place.id);
          return <button type="button" key={place.id} data-closed={closed ? '' : undefined} className={`ink-map-destination ink-map-destination--${place.id}`} style={style} aria-label={closed ? `${place.title}，${closed}` : place.title} onClick={() => onOpen(place.id)}>
            {!imageFailed && <span className="ink-map-destination-light" style={fragmentStyle} aria-hidden="true"><span style={{ backgroundImage: `url("${MAP_SRC}")` }} /></span>}
            {place.id === "worldBoss" && skin && !imageFailed && <span className="ink-map-mythic" aria-hidden="true">
              <img src={inkArtUrl("art/badges/slate.webp")} alt="" draggable={false} />
              <img src={inkArtUrl(`art/guide/${skin.id}.webp`)} alt="" draggable={false} />
            </span>}
            <span className="ink-map-destination-name">
              <span className="ink-map-destination-face">
                <span className="ink-map-destination-dot" aria-hidden="true" />
                {place.title}
              </span>
            </span>
          </button>;
        })}
      </nav>
    </div>
  </section>;
}
