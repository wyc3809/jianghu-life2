# 門派徽章（十個）· Codex 生圖 prompt

用途：擇門拜師門派卡（52px）同門派詳情彈窗（88px）。暫時用印章代替，見 `data/redesign/sectEmblems.ts`。

## 交付
- 檔案：`public/ink/art/sects/emblem-<門派id>.webp`，256×256，透明底，WebP。
- 交圖後把 `SECT_EMBLEM_READY` 改 `true`（Claude 負責接入）。
- 禁止 SVG；唔好有文字以外嘅 UI 框。

## 共同風格
水墨宣紙風，明亮，朱紅、墨黑、松綠為主；徽章似古印或門派旗紋，中間一個象徵圖案，外圈一圈筆刷墨邊。唔要立體金屬、唔要發光、唔要紫色。三十二像素縮細都認得出形狀。

## 十派
| id | 名 | 圖案 |
|---|---|---|
| sect_qingyun | 青雲劍派 | 一柄長劍穿過雲紋，青墨 |
| sect_tiandao | 天刀門 | 一把闊背大刀斜劈，朱紅刀痕 |
| sect_emei | 峨嵋派 | 金頂山峰配一彎月，淡青 |
| sect_shaolin | 少林派 | 禪杖交叉佛珠，赭黃 |
| sect_wudang | 武當派 | 太極雙魚配山形，黑白 |
| sect_tangmen | 唐門 | 三枚飛鏢呈品字，暗綠 |
| sect_mojiao | 魔教 | 火焰包住一隻豎眼，暗紅 |
| sect_huashan | 華山 | 險峰配松枝同劍，松綠 |
| sect_taohua | 桃花島 | 一枝桃花配八卦方位，粉紅 |
| sect_wugen | 無根門 | 斷開嘅一截竹根配匕首，灰墨 |
