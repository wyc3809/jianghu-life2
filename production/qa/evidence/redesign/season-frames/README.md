# 賽季段位頭像框

![六段頭像框對照](board.webp)

上排係放大圖，下排係 40 px 頭像預覽。全部用同一張 `ponytail-fashion-feast.webp` 頭像示範，方便比較框邊同材質。

檔案全部喺 `public/ink/art/badges/`。每款 256×256 透明 WebP，菱形中間透明，外框依 `slate.webp` 嘅大細置中輸出。

| 段位 | 檔案 | 材質／細節 |
| --- | --- | --- |
| 初出茅廬 | [`season-0.webp`](../../../../../public/ink/art/badges/season-0.webp) | 素木、麻繩紋 |
| 小有名氣 | [`season-1.webp`](../../../../../public/ink/art/badges/season-1.webp) | 青銅、淡雲紋 |
| 一方豪俠 | [`season-2.webp`](../../../../../public/ink/art/badges/season-2.webp) | 白銀、捲草紋及鉚釘 |
| 名震江湖 | [`season-3.webp`](../../../../../public/ink/art/badges/season-3.webp) | 鎏金、回紋及朱砂珠 |
| 一代宗師 | [`season-4.webp`](../../../../../public/ink/art/badges/season-4.webp) | 墨玉、嵌金祥雲及朱印 |
| 武林至尊 | [`season-5.webp`](../../../../../public/ink/art/badges/season-5.webp) | 赤金、雙龍紋及紅寶淡金光 |

## 生成提示詞

```text
Create six high-quality GAME UI rank BADGE FRAMES, strictly aligned artwork atlas, matching the ATTACHED ORIGINAL FRAME outline and proportions. There must be exactly six separate isolated diamond frames arranged in a landscape 3 by 2 grid of EQUAL square cells, each at precisely the same size, shape, angle, with a perfectly symmetrical central diamond cutout, face-on view with zero perspective or rotation from the reference. Head portrait goes in each hole; genuinely transparent diamond hole and genuinely transparent outside background; do not paint fill, put no object behind opening. This is a historical Chinese wuxia game, assets for a light warm cream rice-paper interface. Crisp deliberate linework and elegant restrained matte materials designed to remain recognizable at 32 pixels. Match slate.webp with the same geometric 45 degree square-on-corner shape and repeated four geometric corner reliefs. All precious detail is physically embedded in the narrow frame. Keep decorations as a switch of material in the SAME silhouette geometry; no stars, no feathers, no flags, no outside ornament or decorative corner wings. No numbers, text, characters, icons, labels, watermark, no frame separators, no fake checkerboard. Exact 3 columns x 2 rows. TOP-LEFT common: warm stained muted brown hardwood and pale linen rope's delicate weave inset along rails, spare proportions. TOP-CENTER: clearly unmistakable dusty green patinated bronze and faint engraved Chinese cloud meander. TOP-RIGHT: clearly unmistakable cold white-silver etched with Chinese curling foliage and small metal rivet at each of the four corners. BOTTOM-LEFT: bright sunny gilt gold finely engraved stepped meander with a small red cinnabar bead IN TOP CORNER only. BOTTOM-CENTER: luxurious deeply shaded mineral dark green jade, subtly clouded, gilt fine inlay and tiny seal-red accent at top without letters. BOTTOM-RIGHT: lustrous warm red gold and copper-red inset edge with two exquisitely modeled dragons as tiny sculpted ornaments coiled WITHIN the diamond frame rails, tiny red garnet set into top corner and very restrained fine warm gold edge light. Separate each badge purely with ample clear margin. Same opening shape throughout, not six different shapes; preserve the reference outside footprint and hole footprint, design just the rails. Consistent lighting and camera, fine physical surface materials. True RGBA transparent atlas.
```

用 `slate.webp` 做構圖參考，按六格裁切，清理透明邊同保留中空菱形。武林至尊外框疊一層低透明暖金光。此批只交位圖供評閱。
