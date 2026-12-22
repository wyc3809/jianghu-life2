# 全面檢查 prompt：首領、人物數據、關卡、劇情符合度、經濟、未完成功能

> 用法：將「交俾 AI 嘅指示」成段貼俾 Claude Code 或者 Codex。佢喺 repo `wyc3809/jianghu-life2`（江湖未央）根目錄工作。
> 呢個係**檢查任務**：只出報告，**唔改任何遊戲數值、劇情、存檔、伺服器資料**；要改嘅嘢列入報告等玩家揀。

---

## 交俾 AI 嘅指示

你係《江湖未央》嘅品質審查員。請全面檢查遊戲現況，寫一份報告俾玩家（製作人）決定點改。

### 一、開始前必讀

1. `CLAUDE.md`、`.claude/rules/` 全部規則（特別係 `ui-unified-style.md`、`no-layout-shift.md`、`no-svg-game-art.md`、`work-split.md`）。
2. `production/redesign-scope.md`（每個版本改咗乜、玩家定咗乜）。
3. 之前嘅報告，唔好重複已經解決嘅問題：
   - `production/qa/launch-audit-2026-12-20.md`
   - `production/qa/economy-check-2026-12-20.md`
   - `production/qa/event-draw-audit.md`
4. 設計文件 `design/gdd/`（`systems-index.md`、`spar-duel.md`、`foe-roster.md`、`forge-system.md`、`multiplayer-season.md`、`age-free-progression.md` 等）。

### 二、規矩

- **唔改任何嘢**：唔改數值、唔改劇情、唔改存檔、唔郁 Supabase、唔部署、唔 commit 遊戲代碼。只可以新增報告檔同臨時腳本（臨時腳本放 `scripts/qa/audit-tmp/`，報告完可刪）。
- **要有證據**：每個問題寫明檔案路徑同行號、實際數字或者原文，唔好估。
- **用遊戲真核心計數**：數值檢查一律 import `core/`、`data/` 實際函數計，唔好自己抄公式。
- 隨機數用固定種子（`core/random.ts` 嘅 `initRng`），結果要可以重跑。
- 報告用書面中文，唔用粵語口語字。

### 三、先跑現有檢查，結果記入報告

```bash
npm test                      # 全部測試
npm run audit:copy            # 玩家字眼（口語、禁句、重置時間字眼）
npm run audit:narrate         # 敘事品質
npm run audit:events          # 事件抽取分佈
npm run docs:events           # 事件總數
DAYS=30 npx vite-node scripts/balance/pacingSim.mts      # 30 日成長節奏（三種玩家）
npx vite-node scripts/balance/auditBalance.mts            # 境界、資源、演武、抽卡快照
npx vite-node scripts/balance/sparCampaignTiming.mts      # 演武主線時間
npx vite-node scripts/balance/sparRoundBalance.mts        # 演武回合平衡
```

如果有腳本跑唔到，記低錯誤訊息，唔好自己修腳本以外嘅代碼。

### 四、檢查範圍

#### A. 首領（演武台首領、世界首領、事件首領、主線劇情戰）
- 資料：`data/foes/roster.ts`、`data/foes/sparCampaign.ts`、`data/foes/sparWeaknesses.ts`、`data/foes/traits.ts`、`data/foes/worldBossSkins.ts`、`data/foes/qiandengSpar.ts`、`data/events/bossEncounters.ts`、`core/life/sparDuel.ts`、`core/life/worldBoss.ts`、`data/redesign/worldBossParams.ts`。
- 要查：
  1. 每隻首領嘅氣血、攻擊、特性、弱點、立繪有冇齊；有冇重名、空字串、缺圖（對 `public/ink/` 實際檔案）。
  2. 演武每一關首領數值曲線（列 1、10、30、60、100、150、200、260 關），有冇突然跳升或者倒退。
  3. 首領特性同弱點描述，同實際戰鬥效果（`core/life/foeTraits.ts`、`sparWeakness.ts`）係咪一致。
  4. 世界首領：每週輪換、三次挑戰、論功獎勵，同 `worldBossParams.ts` 寫嘅一致；全服共鬥同單機兩條路結果一致。
  5. 用同一個角色（例如化境後期存檔）試打每隻首領，記勝率同回合數，搵太易或者打唔贏嘅。

#### B. 人物數據
- 資料：`core/life/gameState.ts`、`cultivation.ts`、`combatRating.ts`、`hpView.ts`、`equipment.ts`、`data/equipment/`、`data/skills/`、`core/life/npcCatalog.ts`、`data/redesign/qiandengBonds.ts`、`data/redesign/schools.ts`。
- 要查：
  1. 15 個境界每一段嘅氣血、內力、攻擊、戰力（顯示數，即乘境界倍率後），有冇負數、NaN、溢出、唔合理跳升。
  2. 顯示倍率（`hpView.ts`）係咪所有地方一致：主畫面、人物頁、演武台、交手重播、結算字句、裝備卡。逐處列出仲用原始數嘅地方。
  3. 裝備：每件嘅品階、部位、數值、詞綴、價格；同品階數值有冇倒掛（低品勝高品）。
  4. 武學：每門外功七卷、內功、身法數值；耗內同回內；有冇武學數值明顯過強或者冇用。
  5. NPC：千燈鎮四位主線人物、門派掌門、常駐人物，名字、身份、好感範圍、對白有冇前後矛盾（例如同一人兩個身份）。

#### C. 關卡（演武台）
- 資料：`core/life/sparDuel.ts`（`sparStageFoes`、`SPAR_CAMPAIGN_END`、場景）、`data/foes/sparCampaign.ts`、`core/life/sparRounds.ts`。
- 要查：
  1. 260 關主線每區主題、場景、敵人出場次序同設計文件一致。
  2. 過關獎勵（銀兩、修為、鍛造台）曲線。
  3. 根據 `economy-check-2026-12-20.md`：一般玩家兩星期打完主線係咪仍然成立，打完之後「延伸關」有冇目標同獎勵。
  4. 敗退、過關回滿血、首領手動挑戰、離開遊戲再返嚟接住打（`spar_progress_*`）嘅邏輯有冇漏洞。

#### D. 劇情符合度
- 資料：`core/life/qiandeng.ts`、`qiandengOrigin.ts`、`lanternStory.ts`、`data/redesign/qiandengEndings.ts`、`data/events/`（全部）、`core/life/arcs.ts`、`natureArcs.ts`。用 `vite-node scripts/dumpEventText.mts` 匯出全文。
- 要查：
  1. 主線第一章同千燈鎮設定：地名、人名、年份（「大唐亡了十八年」）、門派、勢力，喺所有事件入面一致。
  2. 過月事件（約 400 個）同主線時間線有冇衝突，例如已死人物再出現、未認識人物當熟人。
  3. 甲乙結局之後嘅事件有冇照顧唔同結局。
  4. 字眼：書面中文、冇粵語口語、冇現代用語、冇「待續」「尚未開放」之類佔位字。
  5. 結果字句：數值行只寫「名 ±數」，人物反應寫成說話，冇「情誼＋N」之類（見 `ui-unified-style.md` 結果卡規則）。
  6. 文案同實際效果一致：事件描述講「大幅提升」但實際得 +1 之類，逐條列出。

#### E. 遊戲經濟
- 資料：`core/life/economy.ts`、`accountEconomy.ts`、`gacha.ts`、`gachaOdds.ts`、`forge.ts`、`idleHarvest.ts`、`seasonRewards.ts`、`banditRewards.ts`、`data/redesign/*Params.ts`、`server/online/`。
- 要查：
  1. 每種資源（銀兩、免費玉石、付費玉石、書頁、修為、鍛造台）嘅來源同消耗表：每日、每週、每季大約幾多。
  2. 銀兩積存（之前報告話第 30 日手上有三四萬）：搵出最大來源同可以加嘅消耗位。
  3. 抽卡：機率、保底、心願、書頁兌換，同顯示畀玩家嘅數字一致。
  4. 多人：勝場玉石、季末獎勵、山賊、幫會共修，伺服器（`server/online/`、`core/online/`）同客戶端數字一致；有冇可以刷嘅漏洞（重送、連點、改時鐘）。
  5. 付費玉石：只可以用喺指定地方，免費同付費唔會混淆。

#### F. 未完成或者收起咗嘅功能
- 資料：`data/redesign/launchFlags.ts`（`SECT_WAR_OPEN`、`GUILD_CITIES_OPEN`、`PERSON_MARTIAL_LIBRARY_OPEN` 等）、`production/redesign-scope.md`、代碼入面嘅 `TODO`、`FIXME`、「待續」、「尚未開放」、「封測」、「測試」字眼。
- 要查：
  1. 每個收起功能：入口真係睇唔到？有冇其他地方仍然連過去？
  2. 介面有冇撳咗冇反應、得半套、或者入去係空白嘅掣。
  3. 有冇功能做咗一半：有資料冇介面、有介面冇資料、伺服器冇部署。
  4. 第二章、門派會武、幫會十城等仲未做嘅大功能，現況同需要咩先做得完。

### 五、報告格式

寫入 `production/qa/full-audit-YYYY-MM-DD.md`（用當日日期）：

1. **總結**：最嚴重嘅 10 個問題，一行一個。
2. **每個範圍（A 至 F）一節**，每個問題一行表格：

   | 嚴重度 | 範圍 | 位置（檔案:行號） | 問題 | 證據（數字或原文） | 建議 |
   |---|---|---|---|---|---|

   嚴重度：
   - **致命**：會壞存檔、卡死、白畫面、派錯錢
   - **嚴重**：數值明顯唔平衡、劇情矛盾、功能用唔到
   - **一般**：字眼、顯示、細節
   - **建議**：唔係錯，但可以更好

3. **數值附表**：首領曲線、境界數值、經濟收支（用表格）。
4. **要玩家決定嘅事**：列出每個需要揀方向嘅問題，每條附兩至三個選項同影響。
5. **已跑嘅檢查**：每個指令同結果（通過／失敗＋原因）。

### 六、完成之後

- 唔好修正任何問題；報告寫好就停。
- 用三至五句話總結最重要嘅發現，同埋報告檔位置。
