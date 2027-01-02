# ADR-005：匿名步驟計數同錯誤回報

- 狀態：已接受（2027-01-02，EA0.177.0；玩家要求「數據同錯誤回報」）

## 背景
正式推廣前要知道新玩家喺邊一步離開、次日有幾多人回來，同埋玩家部機出咗咩錯。原本 `track()` 只留喺記憶體。

## 決定
- `src/telemetry/collector.ts` 用隨機裝置碼，記 16 個白名單步驟同次數；錯誤只記清理過嘅技術訊息。
- 直接 POST 去 Supabase RPC `jianghu_track`，唔帶登入憑證，所以唔會連到帳戶。唔用第三方 SDK。
- 伺服器端（`supabase/migrations/20270102150000_jianghu_steps.sql`）再驗白名單、次數上限、每日總量，90 日後刪除。客戶端冇讀取權。
- 設定頁有開關同私隱說明；關閉即清走未送出嘅資料。
- 伺服器未開通（4xx）就今次唔再試，遊戲唔受影響。

## 後果
- 裝置碼可以被清除或偽造，數字只用嚟睇趨勢，唔可以用嚟派獎或判斷作弊。
- 加新步驟要同時改 `STEPS`、SQL 白名單同 `scripts/report-steps.mjs`。
- 查報告：`SUPABASE_PROJECT_REF=… node scripts/report-steps.mjs 14`；SQL 測試：`scripts/test-steps-postgres.mjs`（PGlite）。
