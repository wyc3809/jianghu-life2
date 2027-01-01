# 雙章餘波插畫（20 幅）

## 規格
- 1536×811 橫幅 WebP，每幅 220 KB 以下；存 `public/ink/ai/banners/banner-story-<代號>.webp`。
- 風格跟現有 `public/ink/ai/banners/banner-courtyard.webp`：明亮宣紙、水墨淡彩、四邊自然留白化入紙色。
- 卡片細機會裁走上下，主體放中間三分一高；左右邊緣唔放重要物件。
- 畫面唔寫任何文字、印章、簽名。人物用側面、背影或者遠景，衣著五代十國平民。
- 唔用 SVG、螢光、紫色、暗黑底、血腥畫面。

## 共用開頭（每幅都加）
Traditional Chinese ink-and-wash illustration with light mineral colours on bright warm xuan paper, soft daylight, generous blank space, edges fading naturally into paper texture, wide horizontal composition, main subject in the middle third, no text, no seal, no signature, tenth-century Chinese commoner clothing.

## 每幅內容
| 代號 | 故事 | 畫面 |
|---|---|---|
| empty_yard | 院子記得掃 | Courtyard of a small martial school at dawn, three children sweeping under an old locust tree, the smallest holding a broom upside down like a sword |
| goose_brocade | 半幅蜀錦 | An embroidery frame by a window holding a half-finished wild goose on blue-green brocade, a river ferry landing seen outside |
| seven_jars | 霍長風請 | Seven empty wine jars lined up on a blacksmith's counter beside an open blank ledger, warm forge light behind |
| aman_pole | 阿滿的渡船 | A teenage girl poling a small ferry between two narrow rock walls toward a small river town in spring |
| iron_mask | 摘了鐵面的人 | A tall man seen from behind mending a wooden balance scale at a riverside shed, a flattened iron mask hanging from the eave |
| ash_iron | 爐灰裡的鐵 | An old blacksmith's hands holding a small dark shard of iron above a pile of grey forge ash, a young apprentice working the bellows |
| missing_herb | 缺的那味藥 | A scorched sheet of paper on an herbalist's table beside a fresh plantain weed, a wall of small medicine drawers behind |
| blank_letter | 一張空箋 | A letter writer's table in an open tea stall, a wooden box full of sealed letters, one blank sheet hanging from the beam |
| two_clinics | 兩家藥鋪 | Two small clinics side by side joined by a long bamboo awning, two women physicians carrying trays, two lanterns lit at dusk |
| old_sandbag | 補過三遍的砂袋 | A much-patched sandbag hanging in a training yard, two ageing martial teachers sitting beneath it sewing it together |
| ferryman_son | 老鄭的舊船 | An old ferry boat turned upside down on the river bank, an old ferryman touching the keel with his open palm |
| locust_pit | 槐樹下的坑 | A young locust tree propped by wooden stakes, a small clay jar half buried among its roots, several bowls of wine on the ground |
| station_wall | 驛牆上的第三行 | A crumbling earthen wall of a mountain relay station covered in faint worn scratches, one brick tied with straw rope in front |
| empty_escort | 押一箱舊紙 | A lone escort guard walking a mountain road with one large sealed wooden chest on a handcart and a plain flag |
| broken_plaque | 裂成兩半的匾 | A half-ruined mountain temple gate under repair, people of all ages passing roof tiles in a line, four scabbards resting by the door |
| black_wind | 替人看馬的老寨主 | An old man with a crutch brushing a horse beside a mountain pass, a burnt-out stockade softened by spring grass behind |
| old_master | 師父的信 | An unopened old envelope on a wooden table, a heavy-set older man sweeping the courtyard seen through the open door |
| forger | 抄狀的人 | A thin old scribe at a low table teaching two children to hold a brush, pages of loose practice strokes drying on a line |
| pass_horse | 關外來的孩子 | A steppe boy resting his forehead against a horse's forehead at a misty ferry landing, an old man watching from a stone bridge |
| empty_sheath | 墳前的刀鞘 | An empty wooden scabbard standing upright in snow on a hillside, a small village with cooking smoke below |

## 交付後
Claude 會喺 `src/ui/inkAiCatalog.ts` 登記新圖，再改 `src/ui/aftermathBanner.ts` 對應表，並喺 320×568、390×844 檢查裁切。
