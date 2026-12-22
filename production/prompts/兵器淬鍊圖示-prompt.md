# 兵器淬鍊圖示 prompt（交 Codex，2026-12-22）

> 遊戲已接好淬鍊系統；以下圖暫時用代用品，請按規格生圖放到指定路徑，Claude 再換入。
> 風格：明亮宣紙水墨、手繪筆觸、暖灰紙底透明背景；**唔用 SVG、唔用像素風、唔用螢光或紫色光暈**。

## 1. 淬鐵（材料圖示）
- 用途：兵器詳情「淬鐵 60」、淬鍊結果卡數值行圖示。
- 而家代用：`public/ink/art/forge/blank-ingot.webp`
- 交付：`public/ink/icons/quench-iron.webp`，128×128，透明背景，另出 24×24、48×48 縮圖（`quench-iron-24.webp`、`quench-iron-48.webp`）。
- 畫面：一塊細長暗青黑鐵錠，邊緣有一道淬火後嘅暗紅餘燼紋，少少水汽，墨線勾邊。細尺寸都要認得出係「鐵塊」。

## 2. 淬鍊星印
- 用途：兵器詳情淬鍊星（已亮／未亮），而家用文字「★」。
- 交付：`public/ink/art/seals/refine-star-on.webp`、`refine-star-off.webp`，各 48×48，透明背景。
- 畫面：朱砂小印式星形（已亮：朱紅實印；未亮：淡灰墨描邊空印），筆觸要同 `public/ink/art/seals/` 現有印章一致。

## 3. 淬鍊動態（可選）
- 用途：淬鍊成功時喺兵器圖上閃一下。
- 交付：`public/ink/art/forge/refine-spark-sheet.webp`，8 格橫排，每格 128×128，透明背景。
- 畫面：錘落火星濺開、墨色收束；失敗版用灰燼散落（`refine-ash-sheet.webp`，同規格）。

## 驗收
- 放上 320×568 同 390×844 畫面唔模糊、唔出框。
- 檔案大小：每張 ≤ 60KB（sheet ≤ 200KB）。
