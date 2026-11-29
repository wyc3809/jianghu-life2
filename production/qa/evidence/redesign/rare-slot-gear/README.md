# 新部位高稀有度裝備圖示

![頭飾、披風同鞋具，高稀有度宣紙對照板](board.webp)

由上至下係頭飾、披風同鞋具。每行由左至右排兩款絕品、兩款曠品同一款神品。絕、曠、神分別對應遊戲嘅絕品、曠世同神品。

圖示放喺 `public/ink/art/manhua/icons/rare-slot-gear/`，每張係 256×256 透明 WebP，器物單獨置中，墨暈向透明邊緣淡出。對照板係 1500×930 不透明 WebP。獲取方式係鍛造頭飾、披風或鞋具，造型按成品品階同固定裝備 ID 分配。既有高品打造品會配上新圖，保留原名。

| 檔案 | 裝備 | 部位 | 品階 | 光影 |
| --- | --- | --- | --- | --- |
| `moon-veil-hat.webp` | 照月紗笠 | 頭飾 | 絕 | 月白紗邊、淡灰紫墨弧 |
| `cloud-crane-coronet.webp` | 流雲鶴冠 | 頭飾 | 絕 | 銀紫羽沿、冷青墨弧 |
| `green-dragon-circlet.webp` | 碧龍盤冕 | 頭飾 | 曠 | 金珠暖反光、碧金飛墨 |
| `falling-sun-pin.webp` | 落霞金簪 | 頭飾 | 曠 | 赤金葉緣、琥珀斜光 |
| `phoenix-sun-crown.webp` | 丹鳳朝陽冠 | 頭飾 | 神 | 紅日玉心、朱砂金弧 |
| `mist-silk-cloak.webp` | 霧綃披風 | 披風 | 絕 | 薄紗月光、青紫水暈 |
| `snow-scale-mantle.webp` | 霜鱗披肩 | 披風 | 絕 | 銀鱗亮邊、霜藍飛墨 |
| `gold-brocade-cloak.webp` | 流霞錦披 | 披風 | 曠 | 金錦細線、琥珀墨弧 |
| `obsidian-wind-cloak.webp` | 玄潮斗篷 | 披風 | 曠 | 青銅水滴扣、碧綠潮弧 |
| `sunfire-phoenix-mantle.webp` | 赤翎天衣 | 披風 | 神 | 金紅翎端、朱砂光環 |
| `moonthread-slippers.webp` | 踏月絹履 | 鞋具 | 絕 | 銀絲鞋邊、淡紫月弧 |
| `frost-ridge-boots.webp` | 霜嶺短靴 | 鞋具 | 絕 | 霜白鞋口、霧藍光暈 |
| `green-mountain-gaiters.webp` | 青嶂行靴 | 鞋具 | 曠 | 古金扣、橄欖暖金墨弧 |
| `thunder-woven-boots.webp` | 驚雷織履 | 鞋具 | 曠 | 交錯金皮帶、琥珀斜弧 |
| `crimson-cloud-boots.webp` | 赤雲步虛靴 | 鞋具 | 神 | 赤雲金紋、朱砂暖金光 |

[手機版鍛造前後同換裝詳情實畫](forge-in-game.webp)

## 生成提示詞

以[上一批基本裝備](../slot-gear-icons/README.md)同[現行畫風](../../../../../design/art/STYLE.md)做基準。使用基本裝備對照板做筆觸、材質同構圖參考。

### 共用提示詞

> One 5-COLUMN by 3-ROW game inventory sprite atlas (EXACTLY fifteen equal square cells arranged in a 5:3 landscape image). TRUE transparent PNG alpha; use each cell as a separate drawing surface. Need five items evenly distributed per row; their approximate x-centers are 10%,30%,50%,70%,90% of width. Their y-centers are 16.7%,50%,83.3%. Fit each complete item in about 76% of each cell and leave generous uncluttered transparent gutters, optically center everything, nothing crosses cell boundaries. Match the attached existing original Chinese wuxia inventory icons in clearly varied ink contour, painted hand-textured materials and large hue planes, a warm upper-left key light, no cast shadows. Match the collectible object scale and readable three-quarter angle. Refined epic/legendary craftsmanship. Show these as single empty objects (each shoe icon is a matched pair), no faces, skin, bodies, dummies, hangers, landscape, frames, typography, watermarks, labels, cell outlines, paper background or decorative backgrounds. Fabric/metal catch small gently luminous edge accents; the transparent area outside the art stays clean for aura compositing later. For polish use bright color contrast and restrained, aged manhua palette, never a fluorescent hue. Render texture visibly different between jade, silk, bronze, fur, feather and leather. No modern sneaker design. The following cell order is strict:

### 每款器物

- **照月紗笠**（第 1 行第 1 列） An ivory, wide tilted crescent-shaped travelling hat with translucent pale periwinkle-silver silk veil half-wrapped around its edge, tiny moonstone clasp; cool pearl edge highlights and a wonderfully airy outline.
- **流雲鶴冠**（第 1 行第 2 列） A tall nacre and pale celadon crane coronet with two sculpted pale pinion-shaped openwork wings, purple-gray enamel under the wing tips, one straight fine old-gold pin; strong symmetrical upward silhouette.
- **碧龍盤冕**（第 1 行第 3 列） A low broad carved deep green jade circlet with an open coiling-dragon band and a warm amber bead between its brows. Old warm gilt in the scales; open oval aperture plainly visible.
- **落霞金簪**（第 1 行第 4 列） One long oblique antique gold hairpin with an ornamental fan of red-gold ginkgo leaves, a single deep vermilion sunstone and one smaller suspended amber bead; lively sweeping diagonal silhouette.
- **丹鳳朝陽冠**（第 1 行第 5 列） An extraordinary but unmistakably wearable low finely wrought Chinese phoenix crown; upward curved copper-gold feather arches embracing a red sun jade bead, two short brick-red silk tie tails. Open hollow collar base, glowing pale-gold incised edges.
- **霧綃披風**（第 2 行第 1 列） One misty pale jade and lavender-gray gauze half-cloak with scalloped silk overlap and a silver crescent clasp, angled diagonal from high shoulder to long sculpted trailing translucent fabric.
- **霜鱗披肩**（第 2 行第 2 列） A compact broad angular short mantle made of blue-gray woven cloth and icy silver ceramic scales arranged in overlapping pointed panels, pale cord clasps, angular split hem.
- **流霞錦披**（第 2 行第 3 列） A warm old amber silk-and-teal reversible long cloak with bold ochre cloud brocade panels and a high folded collar, two different sides visibly curling in a C-shape, small brass button and folded lower hem.
- **玄潮斗篷**（第 2 行第 4 列） One open heavy flowing deep ink-green hooded cape whose shoulders have sculpted wave folds and worn brass water-drop clasps, blue-green lining, broad heavy folds and a memorable split fishtail hem; readable midtones.
- **赤翎天衣**（第 2 行第 5 列） One majestic brick-red phoenix-feather shoulder mantle with warmly lit copper-gold pinions along the hem, layered red and deep burgundy upper panels and an antique gold clasp. Wide scalloped wing silhouette, rich red silk inside.
- **踏月絹履**（第 3 行第 1 列） One matched pair of silvery pale lavender embroidered silk wuxia slippers with a high turned-up crescent toe and thin dark cloth sole, compact shallow profile and tiny moon-white seam highlight.
- **霜嶺短靴**（第 3 行第 2 列） One stout matched pair of short blue-gray leather mountaineering boots with pale fur cuffs, broad charcoal soles with clear tread, pale lavender-gray cord and squared toes. No modern components.
- **青嶂行靴**（第 3 行第 3 列） One matched pair of higher forest-jade gaiter boots with antique warm-gold rectangular clasps down the sides, sturdy amber layered soles and leaf-green panels, very readable upright long silhouette.
- **驚雷織履**（第 3 行第 4 列） One matched pair of slim honey-colored lacquered leather monk ankle boots with distinctive diagonal dark bronze strips interlaced in zigzags and large angular folded cuffs, old gilding catches the upper light.
- **赤雲步虛靴**（第 3 行第 5 列） One matched pair of sweeping short ember-vermillion silk-and-leather soft-sole wuxia boots, flaming cloud embroidery rendered in fine pale gold and pointed golden spurs at the heels. Red lace under folded cuffs, lively silhouette, finely brushed shading.

### 光暈及輸出

> 拆出五列三行嘅透明器物母圖，清理透明邊，等比例置中。然後喺每件器物背後加一圈斷續乾墨弧，外層有淡色暈染，亮邊跟器物本身材質。每件調整弧度、斜向、顏色同飛墨密度。絕品以月白、淡灰紫同霜青為主。曠品帶暖金、琥珀或淡碧，墨弧稍強。神品用朱砂同暖金，保留紙上讀得清嘅深色輪廓。器物同光暈一併輸出，四邊維持全透明。對照板用明亮宣紙，圖內無字。
