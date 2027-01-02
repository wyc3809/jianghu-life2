# 開局事件插畫（20 幅）

揀法：`scripts/balance/firstEvents.mts` 模擬 200 個新角色頭 10 個月，揀最常出現嘅 13 件事同 7 位人物到訪。每幅可以獨立交。

## 規格
- 1536×811 橫幅 WebP，每幅 220 KB 以下；存 `public/ink/art/events/first/<代號>.webp`。
- 風格跟 `public/ink/ai/banners/banner-courtyard.webp`、`banner-rain-inn.webp`：明亮宣紙、水墨淡彩、有顏色有景物，四邊自然化入紙色。唔好畫成大半幅空白。
- 手機會裁走上下，主體放中間三分一高；左右邊緣唔放重要物件。
- 畫面唔寫任何文字、印章、簽名。人物用側面、背影或者遠景，衣著五代十國平民。二十幅嘅構圖同主色要睇得出分別。
- 唔用 SVG、螢光、紫色、暗黑底、血腥畫面。

## 共用開頭（每幅都加）
Traditional Chinese ink-and-wash illustration with clear light mineral colours on bright warm xuan paper, soft daylight, detailed scene filling the middle of the frame, only the outer edges fading into paper texture, wide horizontal composition, main subject in the middle third, no text, no seal, no signature, tenth-century Chinese commoner clothing.

## 每幅內容
| 代號 | 事件 | 畫面 |
|---|---|---|
| mad_monk | 瘋癲僧 | A ragged laughing monk sitting under the altar table of a ruined temple, three wine bowls in a row, a wooden fish drum pushed aside, one open palm held out |
| well_echo | 古井回音 | An old keeper pointing at a worn smooth stone on the rim of a dry village well at dusk, bare tree beside it |
| first_lesson | 第一課 | An elderly teacher gently straightening the hand of a youth seated cross-legged on a mat in a sunlit study |
| herb_seller | 藥販的參鬚 | A herb seller at the edge of a crowded market, ginseng rootlets laid out along his own carrying pole because every stall is taken |
| stake_stand | 木樁馬步 | Seven wooden stakes before a martial school gate, a youth holding a horse stance on the lowest one, one stick of incense smoking at its foot |
| bandit_pass | 剪徑劫匪 | A felled cedar across a mountain road, a rough man sitting on the trunk counting copper coins, green pines behind |
| escort_raid | 鏢旗告急 | An escort cart stuck in the road, left wheel raised, a guard bracing the cart rail with his shoulder, plain flag leaning, dust rising |
| tea_stall | 茶棚耳語 | A tea master pouring water while lowering a bamboo blind, a distant figure in red seen through the gap |
| night_stalker | 夜路尾隨 | A lone walker stopped beneath an unlit lantern in a narrow lane, a ripple in a puddle by the wall behind, pale blue moonlight, still bright paper |
| iron_wheel | 官道鐵輪 | Merchants leading a cart with a broken axle, a helper carrying a good iron-rimmed wheel on his shoulder |
| rival_spar | 道上切磋 | A young swordsman at a crossroads saluting with clasped hands, thumb resting on the sword guard, a stone post and open flat ground |
| masked_ambush | 林蔭伏擊 | Two masked men on a shaded forest path, one in front and one behind a lone traveller, short blades, green sunlight through leaves |
| drunk_challenge | 醉漢叫陣 | A drunkard with one foot on a three-legged table outside a wine shop, holding up three fingers, cheerful street |
| shen_clinic | 沈暮晴到訪 | A woman physician wrapping a patient's wrist in her clinic, a roll of white cloth unrolling across the floor toward the viewer |
| lu_ink | 陸硯生到訪 | A scholar tracing the same character shape with a brush on old paper in a tea shed, an empty chair opposite him, strokes blurred and unreadable |
| bu_herbs | 卜長生到訪 | An old herb gatherer squatting at a cliff edge lifting a dewdrop from a leaf tip, basket on his back, morning mist below |
| liu_embroidery | 柳靜姝到訪 | A woman at an embroidery frame drawing back its cover, her finger resting on half-finished flames in orange and red silk |
| gong_door | 龔守義到訪 | A weathered traveller standing respectfully at a family gate with his hat held in both hands, warm courtyard behind |
| tian_field | 田守拙到訪 | An old farmer beside a field ridge with his hoe set down, drinking water, one unturned strip of brown earth left beside green rows |
| pang_armour | 龐鐵衣到訪 | A broad old soldier sitting by a city gate laying iron armour plates in the sun to dry |

## 交付後
Claude 將代號加入 `src/ui/eventArt.ts` 嘅 `READY`，並喺 320×568、390×844 檢查裁切。
