# 後山雪猿（演武第五關小頭目）· Codex 生圖 prompt

用途：教學頭十關入面，第五關嘅小頭目由「武館大師兄」改成鎮後竹林嘅巨型雪猿。
參考圖係玩家提供嘅廣告截圖（水墨竹林、白毛巨猿、赤紅雙眼，主角喺前面顯得好細），只借氣氛同比例，唔好照抄。

接入狀態：程式已經寫好，開關係 `data/foes/qiandengSpar.ts` 嘅 `SNOW_APE_READY`，而家係 false。圖到之後由 Claude 接入。

## Prompt · 俾 Codex（ImageGen）

```text
你喺 repo wyc3809/jianghu-life2 出演武台敵人「後山雪猿」嘅點陣圖，唔好改任何程式碼。

開工前先讀：
- design/art/STYLE.md、design/art/CURRENT-STYLE.md
- 現有神獸剪影同逐格做參考：public/ink/spar/sil/enemy-world_white_tiger.webp 同 public/ink/spar/sil/frames/enemy-world_white_tiger-*.webp
- 動作規格：production/prompts/演武敵人逐格第三批-prompt.md（十一格同命名規則一樣）

角色：
- 後山雪猿，竹林巨猿，好似一座細山咁大。
- 白色長毛，毛尖用水墨乾筆掃出；面、手掌同腳掌係深墨色；雙眼係朱砂赤紅，係全身唯一嘅強烈顏色。
- 身形：前傾半蹲，雙臂粗長，拳頭差唔多有人頭咁大。表情兇但帶少少狡猾嘅笑意。
- 水墨宣紙風：白毛靠留白同淡墨層次表現，邊緣有乾筆飛白。唔要寫實 3D，唔要發光，唔要紫色。

尺寸同位置（巨型，佔演武台大約一半）：
- 單張剪影：public/ink/spar/sil/enemy-qd_snow_ape.webp，畫布 1232×1300，透明底，面向左。
- 腳底接觸點喺 (616, 1300) 附近，即係畫布底部中央。
- 雪猿半蹲時，頭頂大概去到畫布高度 92%；拳頭可以伸到畫布左邊三分一。
- 唔好有背景、地面、文字或者陰影圈；竹林背景遊戲自己有。

逐格動作（十一格，同其他敵人一樣），全部 1232×1300，腳底對齊：
public/ink/spar/sil/frames/enemy-qd_snow_ape-<action>-<n>.webp
- idle 0..3：呼吸起伏，毛隨呼吸微動，四格循環首尾銜接。
- windup 0..1：右拳高舉過頭，身體後仰蓄力（遊戲入面佢有「蓄力重擊」特性）。
- strike 0..1：第 0 格巨拳向左下砸落，第 1 格拳頭砸地，地上濺起一圈墨點，畫喺同一張圖入面。
- recover 0：收拳回到半蹲。
- hit 0..1：受擊後仰、向右退半步，毛炸開；第 1 格開始回穩。

另外畫一張登場插圖（可選，有就用嚟做首領登場卡）：
public/ink/art/jianghu/boss-snow-ape.webp，1024×1536，直版。
- 構圖參考廣告：雪猿佔右邊大半，左下係一個好細嘅江湖少年背影。
- 竹林霧氣，淡墨。冇字。

交付：
- 上面全部 webp；另加一張對照板 production/qa/evidence/redesign/spar-frames/qd_snow_ape-sheet.webp（剪影加十一格橫排，淡宣紙底，腳底對齊一條線）。
- 告訴 Claude 雪猿紅眼喺剪影入面嘅位置（相對腳底中央，例如 x=-180, y=-1050），用嚟填 data/foes/sprites.json。
- 開新分支 codex/snow-ape，commit 同開 PR 去 main，標題「江湖一生 · art: 後山雪猿」。PR 唔好合併，等玩家睇完。
```

## 圖到之後（Claude）
1. `data/foes/sprites.json` 加 `qd_snow_ape`：`{w:1232,h:1300,eye:{…},flip:false}`。
2. 將 `SNOW_APE_READY` 改成 `true`：第五關首領就會變成「後山雪猿」，背景換竹林，特性係蓄力重擊，打完會出一句「雪猿退回竹林深處……」。
3. 喺演武台用 320 同 390 闊截圖，檢查雪猿大細同主角比例，必要時調 `visualScale`。
