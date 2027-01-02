import { inkArtUrl } from '../../ui/inkAssets';
import { APP_VERSION } from '../../version';

export const TITLE_TOOLS = [
  ['公告', 'scroll', '江湖告示'],
  ['帳戶', 'hat', '帳戶與存檔'],
  ['客服', 'fan', '百曉堂 · 自助'],
  ['修復', 'tablet', '修復畫面'],
] as const;
export type TitleTool = typeof TITLE_TOOLS[number];

/** 封面下方四個入口。遊戲本體未載入時先佔位，載入後位置唔變。 */
export function TitleTools({ onOpen, unread }: { onOpen?: (tool: TitleTool) => void; unread?: boolean }) {
  return <>
    <nav className="wy-tools" aria-label="開卷選單">
      {TITLE_TOOLS.map(item => <button key={item[0]} type="button" aria-haspopup="dialog" disabled={!onOpen} onClick={() => onOpen?.(item)}>
        <img src={inkArtUrl('art/icons/ui-' + item[1] + '-128.webp')} alt="" />
        {item[0]}{item[0] === '公告' && unread && <i aria-label="未讀" />}
      </button>)}
    </nav>
    <small className="wy-version">雲作工作室 · Raindrop Studio　{APP_VERSION}</small>
  </>;
}
