# 新部位基本裝備圖示

![九款基本裝備宣紙對照板](board.webp)

對照板由上至下係頭飾、披風、鞋具，由左至右係凡、良、珍。凡品用粗編物料同簡單扣結，良品加細緻縫線同較規整嘅輪廓，珍品靠玉雕、疊羽、鹿皮剪裁同暖金細工表現品階。

## 檔案同用途

九張都位於 `public/ink/art/manhua/icons/`，尺寸為 256×256，透明 WebP。器物等比例置中，較長一邊連輪廓佔約 76%，左右或上下各留約 12%。較短一邊自然留多啲空位。對照板為 1008×1008 不透明 WebP。

| 檔案 | 裝備 | 欄位／品階 | 圖示用途 |
| --- | --- | --- | --- |
| `bamboo-hat.webp` | 竹笠 | 頭飾／凡 | 淺身粗竹篾斗笠，配原色麻繩 |
| `green-gauze-hood.webp` | 青紗頭巾 | 頭飾／良 | 青綠薄紗束髮巾，側結連兩條飄帶 |
| `jade-hair-crown.webp` | 束髮玉冠 | 頭飾／珍 | 淺白玉冠，配暖金簪同細雲紋 |
| `hemp-cloak.webp` | 麻布披風 | 披風／凡 | 灰褐粗麻、毛邊同木扣 |
| `felt-mantle.webp` | 青氈斗篷 | 披風／良 | 厚青氈連帽斗篷，配銅扣 |
| `dark-feather-cloak.webp` | 玄羽大氅 | 披風／珍 | 深墨綠疊羽、暖金領扣同磚紅內襯 |
| `straw-sandals.webp` | 草鞋 | 鞋具／凡 | 一對露趾草編鞋，配麻繩綁帶 |
| `cloth-boots.webp` | 布靴 | 鞋具／良 | 一對青灰布短靴，配縫線清楚嘅千層底 |
| `swift-boots.webp` | 快靴 | 鞋具／珍 | 一對薄底鹿皮短靴，配綁腿帶同暖金滾邊 |

## 生成提示詞

以[現行畫風](../../../../../design/art/CURRENT-STYLE.md)同[鍛造素材記錄](../forge-art/README.md)做基準。參考板上排係 `gear-head.webp`、`gear-feet.webp`、`gear-cloak.webp`，下排係 `plain-robe.webp`、`cloud-boots.webp`、`jade-token.webp`。用九宮格母圖一次繪製，再按格拆出、清理透明邊同等比例置中。

### 共用提示詞

> Paint a single SQUARE 3x3 Chinese wuxia game inventory sprite atlas on genuine TRANSPARENT alpha, for slicing into nine exact equal square cells. The attached image is ONLY a style reference from the original game. Paint nine new, distinct designs with the reference’s hand-drawn varied dark ink contours, readable medium-large graphic shapes, small brushed material details, layered hand-painted manhua shading and a gentle upper-left warm daylight. Quiet aged celadon green, warm muted gold, flax, warm grays and a little brick red. These icons must read at 48px on bright ivory xuan paper; unfussy silhouettes and clean transparent edges. Each object isolated and centered in its own square cell with clear transparent gutters at least 12% on all four sides of every cell. Use compact three-quarter views. Canvas contains exactly nine item sprites, never overlapping a cell boundary. Each shoe cell contains one matched pair. NO people, faces, heads, hair, mannequins, display stands, ground shadow, floor plane, lettering, captions, graphics, frames, separators, badges, logos, white background or painted checkerboard. Ink shading bonded to the object only. Rows and columns are ordered exactly as follows. In each row show increasingly skilled craft and refined detail, from common on left to fine in center to rare on right.

### 竹笠 · `bamboo-hat.webp`

> ROW 1 LEFT — A rustic plain round bamboo douli hat with a LOW shallow conical crown and wide, gently sloping brim, seen from slightly above so the ellipse and coarse pale warm tan bamboo-strip basket weave are obvious, irregular cut bamboo edge, a single rough beige hemp chin cord tucked along the back/right side. No green hatband or ribbons.

### 青紗頭巾 · `green-gauze-hood.webp`

> ROW 1 CENTER — Empty tied celadon green silk-gauze head scarf used to bind a topknot, a small gathered folded hat-like wrap with an oval opening at the base and a clearly legible knot. Exactly TWO flattened flowing cloth tails, one curves down-left and the other to the right. Jade green translucent double-layer gauze at tips, slightly deeper green folds. No armor, no hair.

### 束髮玉冠 · `jade-hair-crown.webp`

> ROW 1 RIGHT — An unmistakable refined Chinese white-jade topknot coronet, a small short hollow curved crown with carved fine cloud ornament, soft pale ivory-celadon opaque jade with warm cream highlights, antique warm-gold horizontal hairpin threading through it, one polished cap on the pin. Delicate openwork and compact silhouette, clear exterior ink contour.

### 麻布披風 · `hemp-cloak.webp`

> ROW 2 LEFT — Plain gray-taupe rough hemp travel cloak laid partly folded, broad low neck opening without a hood, one visible simple large dark oval wooden toggle, frayed woven edge and simple chunky folds. Quiet straw fibers in taupe base, minimal tailoring. The cut and clasp must read at a glance.

### 青氈斗篷 · `felt-mantle.webp`

> ROW 2 CENTER — Thick teal-blue felt hooded cloak gathered into a compact tall three-quarter silhouette with a prominently visible empty peaked hood and big softly rounded felt folds, a single copper hook clasp and plain darker teal felt piping. Cozy matte napped wool texture, no contrast lining.

### 玄羽大氅 · `dark-feather-cloak.webp`

> ROW 2 RIGHT — A visibly distinctive sweeping dark ink-green feather mantle, no hood; layered overlapping broad feathers with defined tips running the full length, warm antiqued gold collar fastening, flash of rich muted brick-red cloth lining along the flared hem. Silhouette visibly feathered like a staggered quill edge; high craftsmanship, deep pine/teal highlights, not solid black.

### 草鞋 · `straw-sandals.webp`

> ROW 3 LEFT — Two exceptionally clear open-toed straw sandals in a compact overlapping matched pair, clearly exposed golden-tan woven flat footbeds with chunky braided straw soles and simple beige hemp rope bindings. One sandal slightly behind the other. Both toes clearly uncovered; low flat silhouette and no rear boot shafts.

### 布靴 · `cloth-boots.webp`

> ROW 3 CENTER — Pair of humble BLUE GRAY cloth ankle-height kung-fu boots with clearly visible thick layered pale stacked cloth soles with straight stitch rows, rounded unadorned cloth toes and simple overlap cuff. Modest well-kept everyday craft. No wraparound thigh laces, no white toe cap, no embroidered medallion; silhouette like tidy ankle boots, not tall gaiters.

### 快靴 · `swift-boots.webp`

> ROW 3 RIGHT — A rare matched pair of soft-sole fitted SHORT deerskin wuxia riding boots. Slim supple warm caramel brown leather, very thin dark flexible stacked heel-free soles, clearly visible cross-wrap gaiter straps in muted deep green, fine WARM GOLD piping along each scalloped opening. Slightly pointed sleek toes in three-quarter view, medium-rich leather grain. No metal armor or gems.
