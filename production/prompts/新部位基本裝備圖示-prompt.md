# 新部位基本裝備圖示 · Codex prompt（2026-11-28）

EA0.123.0 加咗頭飾、披風、鞋具，每個部位三件目錄裝備。九件暫時共用三張部位圖，要逐件出獨立圖示。

```text
你喺 repo wyc3809/jianghu-life2 出點陣圖素材，唔好改任何程式碼。

開工前先讀：
- design/art/STYLE.md
- design/art/CURRENT-STYLE.md
- production/qa/evidence/redesign/forge-art/README.md（上次你出嘅鍛造素材，同一套畫法）
- 參考現有圖示：public/ink/art/person/gear-head.webp、gear-feet.webp、gear-cloak.webp，同 public/ink/art/manhua/icons/plain-robe.webp、cloud-boots.webp、jade-token.webp

風格：同上面參考圖一致。明亮宣紙底上讀得清，青綠、暖金、少量磚紅。透明底，單件器物，三分之四視角，冇人、冇字、冇框、冇陰影投射。只出 WebP 點陣圖，唔准 SVG。

每張 256×256，直接覆蓋以下路徑（而家係暫時圖）：

頭飾（品階由低到高，越高越精緻）：
1. public/ink/art/manhua/icons/bamboo-hat.webp — 竹笠（凡）：粗竹篾斗笠，麻繩帽帶，樸素。
2. public/ink/art/manhua/icons/green-gauze-hood.webp — 青紗頭巾（良）：青綠紗巾束髮，兩條飄帶。
3. public/ink/art/manhua/icons/jade-hair-crown.webp — 束髮玉冠（珍）：白玉小冠配暖金簪，細雲紋。

披風：
4. public/ink/art/manhua/icons/hemp-cloak.webp — 麻布披風（凡）：灰褐粗麻，邊緣毛邊，一個木扣。
5. public/ink/art/manhua/icons/felt-mantle.webp — 青氈斗篷（良）：厚青氈連帽斗篷，銅扣。
6. public/ink/art/manhua/icons/dark-feather-cloak.webp — 玄羽大氅（珍）：深墨綠羽毛層疊大氅，暖金領扣，磚紅內襯。

鞋具：
7. public/ink/art/manhua/icons/straw-sandals.webp — 草鞋（凡）：一對草編鞋，麻繩綁帶。
8. public/ink/art/manhua/icons/cloth-boots.webp — 布靴（良）：一對千層底青灰布靴。
9. public/ink/art/manhua/icons/swift-boots.webp — 快靴（珍）：一對鹿皮軟底短靴，綁腿帶，靴口暖金滾邊。

注意：
- 九張要一眼分得出彼此同品階高低，唔好同 gear-head / gear-cloak / gear-feet 部位圖一模一樣。
- 器物置中，四邊留約 12% 透明空位，同現有 manhua icons 大小一致。

交付：
- 九張圖覆蓋上面路徑，尺寸要準。
- 對照板 production/qa/evidence/redesign/slot-gear-icons/board.webp：三行（頭飾、披風、鞋具）× 三列（凡、良、珍），宣紙底。
- README.md 喺同一資料夾，列每張用途同生成 prompt。
- 開新分支 codex/slot-gear-icons，commit 同開 PR 去 main，標題「江湖一生 · art: 新部位基本裝備圖示」。
```
