# 演武敵人逐格動作 · 第三批 Codex prompt（2026-11-30）

第一、二批（12 隻）同六隻神獸已經有逐格圖。下面 13 隻仲用緊切條擺動。
注意：第一批人物畫細咗約一半，遊戲而家會自動按待機第一格對齊原剪影（`src/spar/enemyFrames.ts` 嘅 `frameFit`），不過最好一開始就畫啱大細。

## Prompt · 俾 Codex（ImageGen）

```text
你喺 repo wyc3809/jianghu-life2 出演武台敵人逐格動作點陣圖（第三批），唔好改任何程式碼。

開工前先讀：
- design/art/STYLE.md、design/art/CURRENT-STYLE.md、design/art/SILHOUETTE-PROMPTS.md
- 每隻敵人嘅原剪影：public/ink/spar/sil/enemy-<id>.webp（616×788，透明底，腳底中央為錨點，面向左）
- 已完成嘅例子：public/ink/spar/sil/frames/enemy-road_boss-*.webp 同 production/qa/evidence/redesign/spar-frames/
- 動作節奏：production/prompts/演武動作與效能-prompt.md 嘅 Prompt A

風格規則（必守）：
- 同一個敵人每一格都係同一個剪影人物：同樣身形、服飾輪廓、兵器、朱砂描邊同墨色，只改姿勢。
- 斗笠黑影／水墨剪影風格；唔加背景、文字、地面陰影。只出 WebP 點陣圖，唔准 SVG。

尺寸（今次特別注意）：
- 每格 616×788，透明底，面向左。
- 待機第 0 格（idle-0）嘅人物高度同位置要同原剪影 enemy-<id>.webp 一樣：頭頂、腳底同左右中線都對齊（可以將原剪影疊喺底度對）。
- 腳底接觸點固定喺 (308, 788) 附近，所有格一致。出手格兵器可以伸出原剪影範圍，但唔可以出畫布。

每個敵人 11 格，檔名 public/ink/spar/sil/frames/enemy-<id>-<action>-<n>.webp：
- idle 0..3：待機呼吸，四格循環首尾銜接。
- windup 0..1：起手蓄勢，身體後收、兵器舉起。
- strike 0..1：出手；第 0 格兵器揮到最前，第 1 格係揮過頭嘅拖勢，可以喺兵器軌跡加少少墨色殘影（同一張圖內）。
- recover 0：收招回到待機前一刻。
- hit 0..1：受擊後仰、向右退半步，第 1 格開始回穩。
任何一個動作缺格，遊戲會將成個動作退回舊剪影，所以每個動作要齊。

第三批（13 隻）：
road_brute、road_captain、bamboo_bloodguard、bamboo_bloodmaid、inn_twin、gate_ironbone、gate_vajra、
peak_berserk、peak_vanguard、town_bruiser、town_guard、gouke、shadow

交付：
- 每個敵人 11 格，放喺上面路徑。
- 每個敵人一張對照板：production/qa/evidence/redesign/spar-frames/<id>-sheet.webp（原剪影＋11 格橫排，淡宣紙底，腳底對齊一條線）。
- 更新 production/qa/evidence/redesign/spar-frames/README.md：列每個檔、動作同生成 prompt。
- 開新分支 codex/spar-frames-3，commit 同開 PR 去 main，標題「江湖一生 · art: 演武敵人逐格動作（第三批）」。PR 唔好合併，等玩家睇完對照板。
```
