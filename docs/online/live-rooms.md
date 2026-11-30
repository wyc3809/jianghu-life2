# 同遊江湖頻道（EA0.127.0，第 105 項）

入口：江湖地圖 → 江湖風雲 → 同遊江湖。同遊只留聊天室，剪影畫面已拎走。

## 玩法

- **頻道＝江湖地點**：入頻道就掛機練功。頻道同解鎖境界見 `data/redesign/liveRoomParams.ts`（全部係候選值）：

  | 頻道 | 類型 | 解鎖 |
  |---|---|---|
  | 千燈鎮 | 安全（新入同遊、離線都回到呢度） | 一開始 |
  | 水鄉市集 | 安全 | 一開始 |
  | 竹林清修 | 安全 | 小周天 |
  | 山道 | 野外 | 內息初成 |
  | 雨夜客棧 | 野外 | 融匯貫通 |
  | 黑風寨 | 野外 | 洗髓伐毛 |

- **野外先可以開紅**：同一個野外頻道嘅人可以互相挑戰；轉去安全頻道即刻停。唔再有「開紅／收刀」掣。
- **離線**：在線租約過期就自動回千燈鎮，所以離線唔會被打。
- **收益**：在線銀兩照舊，身處野外 ×1.5（`WILD_SILVER_MUL`）；離線部分照舊。修為唔經伺服器入帳，呢期冇加成。
- **戰敗**：只影響名次，唔受傷、唔會死、唔掉裝；戰敗保護照舊。
- **聊天分頁**：此地（只限身處該地點）、江湖（公頻）、門派（只限同門）、私訊。點頭像可以私訊、切磋（野外）、屏蔽、舉報。

## 部署（要你喺 Supabase 做）

呢個開發環境冇 Supabase 部署權限。新畫面上線之後，如果伺服器未更新，畫面會自動退回只有江湖公頻，並提示「頻道功能待伺服器更新」，唔會壞。

1. **資料表**：套用 `supabase/migrations/20261130090000_live_rooms.sql`（訊息加 `room` 欄，改寫 `jianghu_live_social`）。建議先喺 SQL Editor 用 `begin; … rollback;` 試跑一次，冇錯先正式套用（例如 `supabase db push`）。呢個 SQL 喺開發環境冇資料庫可以實際執行過。
2. **建 Edge bundle**：`node scripts/buildOnlineEdge.mjs`。
3. **部署兩個函數**（兩個都用到新規則）：
   ```sh
   supabase functions deploy jianghu-world --project-ref <你的專案>
   supabase functions deploy jianghu-live --project-ref <你的專案>
   ```
   bundle 分別喺 `.local-online/world-edge/` 同 `.local-online/live-edge/`。
4. 重新打開同遊江湖，應該見到頻道卡同「換頻道」。

## 安全

- 頻道歸屬由伺服器世界狀態（`players.<id>.live.room`）決定；聊天 SQL 再驗一次（此地要身處該地點、門派要同門），唔信客戶端。
- 換頻道要已加入同遊、唔喺交手中、境界夠；出手要雙方同一個野外頻道，全部喺 CAS 交易入面檢查。
- 舊客戶端嘅「開紅」指令仍然接受，但唔再有作用。

## 賽季段位同仇敵（EA0.128.0，第 106 項）

同一次部署（`jianghu-world`、`jianghu-live`）就生效，唔使新 migration：段位、季末獎勵同仇敵名單存喺共用世界狀態。規則見 `production/redesign-scope.md` 第 106 項同 `data/redesign/seasonParams.ts`。

