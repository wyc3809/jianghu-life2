# 好友每日送禮

EA0.178.0，2027-01-02 玩家定案（送礦洞精力，唔送玉石）。

1. **Overview**：每日可以送每位好友一份礦洞精力，對方喺好友頁收下。
2. **Player Fantasy**：上線見到邊個記得自己，順手送返一份。
3. **Detailed Rules**：只可以送已答應嘅好友；同一位每日一份，送出唔使扣自己嘅精力。未收嘅禮留到翌日。每人每日最多收五份，由最早嗰份收起。換日同遊戲一致。解除好友之前送出嘅禮照樣收得。
4. **Formulas**：精力＝份數 × `FRIEND_GIFT_ENERGY`（20），每日最多 100。滿額仍可收，超額部分保留。
5. **Edge Cases**：回覆遺失或者兩部機同時收：伺服器按人上鎖；客戶端只按「今日已收份數」同存檔 `gift_count` 補差額。舊回覆遲到唔會重開前一日。未進過礦洞會先建立礦洞。
6. **Dependencies**：`jianghu_friends`、`jianghu_gifts_action`、`core/life/friendGifts.ts`、`trainingCourt`。
7. **Tuning Knobs**：每份精力（`data/redesign/friendGiftParams.ts`）、每日份數（SQL `daily_cap`）。
8. **Acceptance Criteria**：`scripts/test-gifts-postgres.mjs`、`tests/friend_gifts.test.ts` 通過；伺服器未開通時唔出現送禮掣。
