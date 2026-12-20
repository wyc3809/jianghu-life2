# 同遊江湖聊天室 UI 優化 · Codex prompt（2026-12-20）

玩家實機截圖（iPhone，EA0.135.5）意見：
- 太似網頁：成頁可以上下拉，聊天區有一條灰色捲動條，按鈕似網頁表單掣。
- 視覺唔夠靚：頻道卡、四個活動掣、分頁同輸入欄全部係一格格米白框，冇遊戲感。
- 對話太細、太難撳：頭像細，名同時間字細，想對某人做嘢要撳中個細頭像。
- 互動唔夠：想要大型武俠手遊聊天室嗰種熱鬧感。只參考呢類遊戲嘅互動方式，**唔可以抄任何現有遊戲嘅版面、美術、圖示或文案**。

## Prompt · 俾 Codex

```text
你喺 repo wyc3809/jianghu-life2 重做「同遊江湖」聊天室介面。只改前端畫面同互動；伺服器、API、資料結構同數值都唔好改。

開工前先讀：
- CLAUDE.md、.claude/rules/no-svg-game-art.md、.claude/rules/no-layout-shift.md、.claude/rules/ui-code.md
- design/art/CURRENT-STYLE.md（明亮宣紙水墨；玩家否決過暗色風格）
- src/components/ink/InkLiveWorld.tsx、live-world.css、InkOrganizationChat.tsx、InkPersonSheet.tsx、InkModal.tsx、InkAppearance.tsx（AppearanceBadge）、InkBrush.tsx
- QA：npm run qa:live（http://localhost:4430/，用 mockLive.ts／mockOrganizations.ts 假資料，唔連伺服器）

必守規則：
- 只用點陣圖（WebP／PNG），唔准 SVG。新紋理放 public/ink/art/ui/ 或 public/ink/art/parchment-ui/。
- 明亮宣紙水墨方向，唔好紫色發光、唔好暗黑主題。
- 打開任何選單、名帖、表情、快語，都要用彈窗或浮層，唔可以推郁頻道卡、聊天區或輸入欄（量 boundingBox 前後一樣）。
- 玩家睇到嘅文字用書面語，唔准粵語口語字（npm run audit:copy 要 0）。
- 唔准仿製任何現有遊戲嘅版面、美術或文案；只取「手遊式聊天室」嘅通用互動。
- 保留現有功能：換頻道、此地／江湖／門派／幫會／私訊分頁、快語、名帖、私訊、切磋、屏蔽、舉報、觀戰、山賊卡、賽季段位、仇敵、野外影子、江湖快報卷軸。

要做嘅改動：

1. 一屏過，唔似網頁
   - 同遊頁固定一屏：頂部頻道資訊，中間聊天，底部輸入欄。成頁唔可以上下拉，只有聊天區內部可以捲。
   - 收起所有可見捲動條（scrollbar-width:none 同 ::-webkit-scrollbar），改用聊天區頂部淡出遮罩提示仲有舊訊息。
   - 輸入欄貼住螢幕底，避開 safe-area，iPhone 鍵盤彈出時跟住上移（用 visualViewport），聊天自動捲到最新。
   - 「江湖幫會／門派會武／隨機對戰／修行與戰報」四個掣唔好長期佔一行：收入頻道卡右上一個「活動」掣，撳開用浮層或底部彈出。

2. 頻道卡變做場景橫額
   - 用該頻道地點嘅水墨場景圖做背景（可沿用 public/ink/ai/banners/ 或 backdrops/ 現有圖），高度約 96–120px。
   - 地名用標題毛筆字；「安全」／「野外 · 可開紅」用朱印章樣式。
   - 在線人數用一排細頭像疊住顯示（最多 5 個，加「＋N」），撳開名冊。影子頭像半透明加「影」字小印。
   - 銀兩倍數、段位、仇敵濃縮成一行細膠囊，唔好一大格白框。
   - 山賊出現時，橫額下面出一條細長血條同「出手」掣，唔好另起一大張卡。

3. 對話氣泡大啲、易撳啲
   - 頭像 48px（而家約 40px），名 15px 粗體，境界同時間 12px，內文 16px。
   - 自己訊息靠右、用淡朱底；別人靠左、用宣紙底；系統訊息（入場、交手、山賊、晉段）置中細字、帶小印。
   - 同一個人連續發言合併成一組，只顯示一次頭像同名。
   - 撳頭像或者撳名都開名帖（而家要撳中細頭像先得）；長按氣泡出浮層：回覆、@ 佢、私訊、切磋、屏蔽、舉報。
   - 輸入框高度 44–52px，字 16px（避免 iOS 放大）；發送掣用朱砂筆刷圖。

4. 互動多啲
   - @ 人：撳名帖「@ 佢」或者打 @ 會彈出此地在線名單；被 @ 嘅人收到時氣泡加朱邊，分頁加紅點。
   - 回覆：氣泡上方顯示被回覆嗰句嘅縮短引文，撳引文跳返原句。
   - 表情：輸入欄左邊加「表情」掣，彈出 8–12 個武俠動作表情（抱拳、拱手、拔劍、飲酒、大笑、嘆氣等），以點陣圖小圖或者「＊抱拳＊」樣式嘅動作句發出；圖要新出，放 public/ink/art/emotes/。
   - 快語保留，同表情放同一個彈出面板嘅兩個分頁。
   - 交手、山賊被打退、有人晉段：喺聊天流插入系統訊息，撳可以觀戰或睇快報。
   - 新訊息時，未睇到嘅分頁顯示紅點同數字；聊天區唔在底部時，右下出「有 N 則新訊息」浮掣，撳一下捲到底。
   - @、回覆同未讀紅點可以先做純前端：@ 用訊息內文嘅「@名字」判斷，回覆用內文開頭引文格式，唔好改伺服器。

5. 驗收
   - npm run qa:live，喺 320×568、390×844、430×932 截圖：成頁唔可以拉、冇捲動條、輸入欄貼底；開名帖、表情、活動、長按浮層前後，頻道卡同聊天區 boundingBox 不變。
   - npx vitest run、npm run audit:copy、npm run audit:narrate、npm run build 全部通過。
   - 截圖放 production/qa/evidence/redesign/live-chat-v2/，喺 production/redesign-scope.md 加一項說明改動，版本號升一個小版後上線。
```

## 參考：而家嘅問題位置

- 成頁可以拉：`.scroll-shell--live` 冇鎖高度；`.live-chat` 用 `height:clamp(...)` 而唔係填滿剩餘空間。
- 捲動條：`.live-chat` 用 `overflow-y:auto` 冇收起捲動條。
- 細頭像：`AppearanceBadge size={40}`；名同時間 11.5px（`live-world.css` `.live-msg-body header`）。
- 活動掣行：`InkLiveWorld.tsx` 嘅 `.live-activities`。
