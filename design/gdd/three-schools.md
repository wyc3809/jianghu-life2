# 三派三十六門武學（EA0.150.0，玩家定 2026-12-27）

## 1. Overview
武學由六派 103 門收成三派 36 門，每門按品階有固定數目嘅特色；三派互相剋制，所有戰鬥生效。

## 2. Player Fantasy
每門武學一睇就知有咩用、點解高級啲、應該打邊種對手。

## 3. Detailed Rules
- 名冊：`data/redesign/artRoster.ts`。每派銀 4、金 3、玉 3、鑽 2。
- 特色數：銀 1、金 2、玉 3、鑽 3＋獨門絕技。說明由數值直接產生（`data/skills/artTraits.ts`），唔會寫一套做一套。
- 相剋：血戰剋金剛、金剛剋逍遙、逍遙剋血戰。進攻以出招武學計，防守以已裝備最多嗰派計。
- 卡池：江湖秘笈只出銀金，珍本奇功只出玉鑽；書頁只可兌換銀金。
- 收起嘅 67 門：舊 id 一律解成同類保留武學（`RETIRED_ARTS`），角色同家族收藏讀檔時轉換一次。

## 4. Formulas
- 相剋倍率：剋中 1.15，被剋 0.85。
- 特色倍率：(1＋越戰越勇×(1−氣血比例)＋先聲＋乘勝＋見血＋震嶽)×(1＋疊勢×段序)。
- 流血每回合＝max(原定數值, 攻擊×bleedRatio)。引爆＝餘血總量×0.5。
- 每抽出金 20%×30%＝6%；出鑽 20%×6%＝1.2%。
- 重複藏卷折頁：銀 20、金 40、玉 80、鑽 160；較低嗰門升階已花書頁全數退還。

## 5. Edge Cases
- 同一套配搭入面兩門併成一門：空出嚟嘅格用已學外功補上；玩家自己留空嘅格唔郁。
- 主角普通攻擊冇流派，唔計相剋。
- 護體疊到氣血上限 15% 封頂；開場護體可以更高。

## 6. Dependencies
`combatCore.ts`、`sparDuel.ts`、`martialTurn.ts`、`gacha.ts`、`sects.json`、線上對戰邊緣函式。

## 7. Tuning Knobs
`content/martial/*.json`（每門數值）、`data/redesign/schoolCounterParams.ts`、`GACHA_RARE_RATE`、`RETIRED_DUPLICATE_PAGES`。

## 8. Acceptance Criteria
`tests/art_roster.test.ts`、`tests/school_gacha.test.ts`、`tests/gacha_odds.test.ts` 全過；320×568、390×844 冇橫向捲動。
