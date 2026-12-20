# 全遊戲按鍵回饋：墨點渲開 · Codex prompt（2026-12-20）

玩家意見：所有轉功能嘅按鍵撳落去冇動畫、冇質感，似網頁連結。

## 已經同玩家傾好嘅決定

- 質感：**墨點渲開**。撳落去，按鍵變深、下沉少少；手指位置渲開一點墨跡。放手時按鍵彈返，墨跡慢慢淡去。
- 分頁同底部導航切換：**筆刷底線滑過去**。選中分頁嘅底線用筆刷圖，由舊分頁滑去新分頁；底部導航圖示跳一下。
- 手機開咗「減少動態」：**保留變色同壓暗**。唔縮放、唔彈、唔渲墨，但撳落去仍然即刻變深色、陰影消失，聲音照出。

## 點解而家睇唔到

- 全局回饋已經有：`src/main.tsx` 呼叫 `installPressFeedback()`（`src/ui/pressFeedback.ts`），用 `inkControlPress()`（`src/ui/inkMotion.ts`）。
- 但係縮放只得 0.94，壓落只用 55ms，手指遮住就睇唔到；亦冇顏色變化。
- `motionReduced()` 為真時（iOS「減少動態」），回饋直接跳過，連變色都冇。
- `src/audio/inkAudio.ts` 嘅 `getAC()` 喺 prefers-reduced-motion 時回傳 null，所以減少動態連按鍵聲都冇。
- iPhone 靜音模式下網頁聲音本身會靜音；iOS Safari 唔支援 `navigator.vibrate`。呢兩樣係裝置限制，唔使處理。

## Prompt · 俾 Codex

```text
你喺 repo wyc3809/jianghu-life2 加強全遊戲按鍵回饋。只改前端回饋同樣式；玩法、數值、事件同伺服器都唔好改。

開工前先讀：
- CLAUDE.md、.claude/rules/no-svg-game-art.md、.claude/rules/no-layout-shift.md、.claude/rules/ui-code.md
- docs/architecture/adr-004-anime-js-ui-motion.md（動效統一經 src/ui/inkMotion.ts）
- src/ui/pressFeedback.ts、src/ui/inkMotion.ts（inkControlPress）、src/styles.css 約 3305 行 .ink-key-response／.ink-key-hit
- src/audio/inkAudio.ts（playInkTap、getAC）
- 現有點陣圖：public/ink/art/ui/ink-dot.webp、ink-halo-a.webp、ink-halo-b.webp、public/ink/art/parchment-ui/brush-underline.webp、brush-selected.webp

必守規則：
- 只用點陣圖（WebP／PNG）同 CSS；唔准 SVG、唔准 canvas 畫墨跡。
- 回饋只可以用 transform、opacity、filter、box-shadow 同疊加層，唔可以改按鍵或者周圍元素嘅尺寸同位置（量 boundingBox 前後一樣）。
- 保留原生 click 同鍵盤操作，唔好吞事件、唔好延遲指令、唔好重發 click。
- 拖動或捲動超過 10px 即取消回饋（沿用 pressFeedback.ts 做法）。
- 明亮宣紙水墨方向；唔好紫色發光。

一、墨點渲開（全部按鍵）
1. 擴展 installPressFeedback／inkControlPress，唔好另起一套監聽：
   - 壓下（pointerdown 後 70–90ms 到位）：scale 0.92、translateY 2px、filter brightness(.88) saturate(1.1)、陰影收細到 0。
   - 放手：彈到 1.03 再回 1，總長約 220–260ms，緩動 outBack 或 outCubic。
   - 墨跡：喺按鍵內部加一個 pointer-events:none 嘅疊加 span（同 .ink-key-hit 一樣唔重排子元素），用 ink-dot.webp 做 mask-image 或 background，中心喺手指位置（按鍵內座標）。由 scale .2、opacity .35 渲開到 scale 1.6、opacity 0，約 420ms；overflow 用按鍵自己嘅 clip（border-radius 或 clip-path），唔好溢出按鍵外。深色按鍵（朱砂、墨色）用白色半透明墨跡，淺色宣紙按鍵用墨色。
   - 同一時間最多一個墨跡，新按會取消舊嘅；按鍵移除或分頁收埋即清理。
2. 按鍵分級，用 CSS class 或 data 屬性控制強度：
   - 主要動作：.ink-btn--primary、過一月中心掣 .ink-nav-center、確認、抽取、出手、應戰。壓得深啲（scale .9），墨跡大啲，配 playInkTap('firm')。
   - 一般按鍵、主畫面快捷圖示、人物欄位：上面嘅標準值。
   - 細小文字掣、列表行：只變色同墨跡，唔縮放（避免字跳）。
   - 地圖地點（.ink-map-destination）、演武台、可拖動嘅事件卡同已標 data-ink-stationary 嘅元素：維持而家嘅例外，唔加墨跡。
3. 停用狀態：disabled 按鍵撳落去唔縮放，但輕輕左右震 2px（inkShake 已有）並出輕聲，令玩家知道唔撳得。

二、分頁筆刷底線
1. 所有分頁列（role="tablist"：同遊聊天室、人物頁、秘笈閣、幫會、門派等）共用一個底線元素，用 brush-underline.webp。
2. 切換時底線由舊分頁位置滑去新分頁（transform translateX＋scaleX，約 260ms），唔好改分頁列高度。
3. 底部導航（鎮居、人物、過一月、江湖、修煉）：選中圖示上跳 4px 再落返（約 300ms），選中下方筆刷底線淡入。

三、減少動態
1. motionReduced() 為真時：唔縮放、唔彈、唔渲墨、底線直接跳位；但撳落去即刻加 .is-pressed 變色（brightness .88、陰影消失），放手即恢復。
2. 修正 getAC()：唔好因為 prefers-reduced-motion 回傳 null。按鍵聲照出（玩家喺設定可另外關音效）。

四、效能
- 只用 transform、opacity、filter，唔好觸發 layout；墨跡圖預先 decode（喺 installPressFeedback 時 new Image().decode()）。
- 60fps：喺 Chromium performance 錄一次連續撳 20 下，冇 Long Task 超過 50ms。

五、驗收
- 新增 Vitest：分級揀選（主要／一般／細掣／例外）同減少動態分支（純函數部份抽出嚟測）。
- Playwright 喺 390×844 截圖：首頁快捷圖示、過一月掣、同遊分頁、人物頁欄位，各影一張「按住中」（pointerdown 後 120ms）同一張放手後；量按鍵同周圍元素 boundingBox，按住前後一樣。
- 減少動態（emulateMedia reducedMotion:'reduce'）再影一次：只有變色，冇縮放、冇墨跡。
- npx vitest run、npm run audit:copy、npm run audit:narrate、npm run build 全部通過。
- 截圖放 production/qa/evidence/redesign/press-ink/，production/redesign-scope.md 加一項，版本號升一個小版後上線。
```
