# 賽季段位頭像框 · Codex prompt（2026-11-30，第 104 項第二期）

多人賽季分六段，季末按本季最高段派「本季頭像框」。程式已經用文字段位標記代替（「段」字印＋段位名），圖到咗再接入。

## Prompt · 俾 Codex（ImageGen）

```text
你喺 repo wyc3809/jianghu-life2 出「賽季段位頭像框」點陣圖，唔好改任何程式碼。

開工前先讀：
- design/art/STYLE.md、design/art/CURRENT-STYLE.md
- 現有頭像框：public/ink/art/badges/slate.webp（256×256，透明底，菱形器物牌章，中間留空放人物頭像）
- 現有頭像用法：src/components/ink/InkAppearance.tsx 嘅 AppearanceBadge（頭像畫喺框內菱形，內縮約 15%）

風格規則（必守）：
- 同 slate.webp 一樣嘅菱形牌章構圖、大細同中空位置，只改材質、紋飾同點綴，令六個段位一眼分得出高低。
- 明亮宣紙水墨方向，唔好紫色發光、唔好科幻；冇文字、冇數字。
- 只出 WebP 點陣圖，唔准 SVG。中間菱形要透明，令頭像透出嚟。

規格：
- 256×256，透明底；外框邊緣同 slate.webp 對齊（大約 3–252 px）。
- 檔名：public/ink/art/badges/season-<n>.webp，n＝0..5

六段（由低到高）：
- season-0 初出茅廬：素木框，細麻繩紋，樸素。
- season-1 小有名氣：青銅框，淡雲紋。
- season-2 一方豪俠：白銀框，捲草紋，四角細鉚釘。
- season-3 名震江湖：鎏金框，回紋，頂角一顆朱砂珠。
- season-4 一代宗師：墨玉框嵌金線，祥雲，頂角小朱印。
- season-5 武林至尊：赤金框，雙龍盤繞（只係紋飾，唔好具體角色），頂角紅寶，邊緣淡金光暈（用點陣漸變，唔好 SVG 濾鏡）。

交付：
- 六張 WebP，放喺上面路徑，尺寸同中空位置要準。
- 一張對照板：production/qa/evidence/redesign/season-frames/board.webp（六個框由低到高橫排，每個框入面放 public/ink/art/wardrobe/ponytail-fashion-feast.webp 嘅頭像做示範，淡宣紙底）。
- production/qa/evidence/redesign/season-frames/README.md：列每個檔同生成 prompt。
- 開新分支 codex/season-frames，commit 同開 PR 去 main，標題「江湖一生 · art: 賽季段位頭像框」。PR 唔好合併，等玩家睇完對照板。
```

## 接入（圖到咗之後 Claude 做）

- `AppearanceBadge` 加可選 `frame`，同遊聊天、此地名單、對陣頁按對方本季段位換框；揀咗嘅季末框存喺帳戶。
- 冇圖嘅段位照舊用 slate.webp。
