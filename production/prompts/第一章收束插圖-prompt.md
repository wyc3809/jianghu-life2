# 第一章〈一柄不值錢的刀〉收束四幕插圖 · Codex prompt（2026-12-16）

第一章喺「故人未死」之後新加四幕：第十一幕〈雁門舊事〉、第十二幕〈試刀〉、第十三幕〈真相〉、終幕〈燈下〉。
程式已經接好，圖檔路徑固定。四張圖到齊先上線（玩家要求）。

## Prompt · 俾 Codex（ImageGen）

```text
你喺 repo wyc3809/jianghu-life2 出第一章收束四幕嘅漫畫插圖點陣圖，唔好改任何程式碼。

開工前先讀：
- design/art/STYLE.md、design/art/CURRENT-STYLE.md
- 現有第一章插圖：public/ink/art/qiandeng/0.webp 至 11.webp（764×508，WebP）。新圖嘅畫風、線條、上色、紙紋、人物造型同比例都要同呢十二張一致，似同一本漫畫嘅續頁。
- 劇本：core/life/qiandeng.ts 入面 chapterOne 第 15 至 18 頁（雁門舊事、試刀、真相、燈下）同 TRUTH、OUTRO。

人物（沿用現有插圖造型，唔好改樣）：
- 主角：少年，戴斗笠或束髮，腰間舊刀。臉部唔畫清楚五官（同現有插圖一樣留白）。
- 周百川：周家武館館主，中年、微胖、粗布衣，平日拎掃帚或茶碗。
- 韓七：灰衣漢子，赤腳，右手只有四根手指，左臂袖口有血跡。
- 霍長風（只喺回憶出現）：背影或剪影，唔畫正面。

風格規則（必守）：
- 明亮宣紙水墨漫畫，同現有十二張一致。唔好紫色發光、唔好科幻、唔好暗黑。
- 冇任何文字、對白框、簽名或水印。
- 只出 WebP 點陣圖，唔准 SVG。
- 唔好模仿任何現有遊戲、動畫或真實人物嘅造型。

規格：
- 764×508，WebP，質素約 82。
- 構圖重心放中間偏上，因為畫面底部約 18% 會被淡出遮罩蓋住。

四張：
- public/ink/art/qiandeng/12.webp 第十一幕〈雁門舊事〉：回憶畫面。大雪夜嘅雁門關城門半開，難民扶老攜幼湧入，城樓上一個背影（霍長風）親手推開關門。遠處騎兵火把成線。用較冷嘅灰藍淡彩，邊緣似舊紙褪色，表示係二十年前。
- public/ink/art/qiandeng/13.webp 第十二幕〈試刀〉：武館院子，槐樹落葉。韓七赤腳躍起出掌，主角拔刀迎上，兩人之間一道墨色刀風。後面周百川拎住掃帚站喺簷下，冇拔刀。舊刀插喺院中泥地。
- public/ink/art/qiandeng/14.webp 第十三幕〈真相〉：武館屋內，一盞油燈。桌上擺住一截青色蜀錦布條、一塊殘缺腰牌同一封信。韓七坐喺桌邊，捂住滲血嘅左袖，四指嘅右手按住桌面。主角站喺對面，周百川背向鏡頭。氣氛緊張但克制。
- public/ink/art/qiandeng/15.webp 終幕〈燈下〉：千燈鎮燈會夜。河面漂滿河燈，石橋同兩岸掛滿燈籠，暖金燈光。渡口一條小船，周百川背住包袱提一盞舊燈上船，船頭坐住韓七。主角喺岸邊，手握舊刀目送。呢張係第一章結尾，亦用作章末總結圖，要最靚、最溫暖。

交付：
- 只加上面四個檔案，唔好改其他檔案。
- 每張出完自己對比 0.webp 至 11.webp，確認畫風一致先交。
```

## 交俾 Codex：出圖、接入同上線（玩家 2026-12-16 指定由 Codex 加圖後一次過上線）

程式已經喺分支 `claude/ui-svg-optimization-nmga3m` 寫好（commit 6f3c1080、dd6363c2），只欠四張圖。Codex 喺呢個分支上做：

1. 按上面 prompt 出 `public/ink/art/qiandeng/12.webp`–`15.webp`（764×508）。程式已經用以下路徑，唔使改碼：
   - 第十一至十三幕：`InkChapter.tsx` 用 `art/qiandeng/<頁數 − 3>.webp`（第 15、16、17 頁 → 12、13、14）
   - 終幕〈燈下〉（第 18 頁 → 15.webp）同章末總結頁都用 `15.webp`
2. 驗證：
   - `npx vitest run`、`npm run audit:copy`、`npm run audit:narrate`、`npm run build` 全部通過
   - `node scripts/buildOnlineEdge.mjs`（伺服器有改：山賊、玉石數、名帖戰力）
   - 390×844 打開第十一幕至章末，插圖正常、冇裁走人物頭部；任務欄撳開詳情係彈窗，演武台位置同大細不變（`.claude/rules/no-layout-shift.md`）
3. 版本號升一個小版（例如 EA0.134.0），同時改：`src/version.ts`、`tests/version.test.ts`、`package.json`、`package-lock.json` 頭兩個 version、`production/ios/release-readiness.json`、`production/ios/testflight-metadata.zh-Hant.md`
4. `production/redesign-scope.md` 最尾「第一章收束同多人江湖改進」一節：標題改成「（玩家已確認，EA0.134.0 上線）」，加截圖證據連結（放 `production/qa/evidence/redesign/qiandeng-ending/`）
5. 開 PR 去 `main`，CI 綠先合併
6. 提醒玩家：多人部分（山賊、玉石數、名帖戰力）要重新部署 Supabase Edge Function `jianghu-live`、`jianghu-world` 先生效；未部署前前端唔顯示山賊卡，其他照常
