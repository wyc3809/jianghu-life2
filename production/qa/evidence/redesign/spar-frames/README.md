# 演武敵人逐格動作

世界首領按週輪換沿用各區首領 ID，所以第一批六套動作可以供兩邊評閱。第二批另有六套常見敵人。每套 11 格，合共 132 格。

遊戲檔案用 616×788 透明 WebP。角色向左，接地線貼畫布底，實墨落喺 y=786 左右，連描邊貼到 y=787，對應畫布邊界錨點 (308, 788)。同一人全部幀共用縮放比例、黑墨同約兩像素朱砂邊。對照板係 2372×334，11 格橫排，所有格以同一比例同一條腳底線展示。

六個主要姿勢按原剪影逐人出稿。四格呼吸、起手過渡同受擊回穩由相應主姿勢做細幅局部調整，腳底位置維持。裁切以連通輪廓為準，保留跨過母圖分格線嘅兵器。濃淡、朱砂邊同落腳校準喺同一個點陣輸出步驟處理。

參考來源係 [現行美術總覽](../../../../../design/art/CURRENT-STYLE.md)、[剪影指引](../../../../../design/art/SILHOUETTE-PROMPTS.md)、現有敵人待機、倒地同主角出招／步行圖。今次係出圖同評閱，主程式仍沿用既有演出及載入路徑。

## 動作條對照板

| 批次 | 敵人 | 剪影設計 | 對照板 |
| --- | --- | --- | --- |
| 首領 | 赤髮寨主 | 闊刃大刀、散髮同長破披，收肩後橫掃 | [`road_boss-sheet.webp`](road_boss-sheet.webp) |
| 首領 | 影門門主 | 垂繩斗笠、長袍同直劍，起手後長刺 | [`bamboo_boss-sheet.webp`](bamboo_boss-sheet.webp) |
| 首領 | 鐵面影魁 | 尖帽、飛帶同雙彎刃，交錯起手再低身拖刃 | [`inn_boss-sheet.webp`](inn_boss-sheet.webp) |
| 首領 | 鬼面頭陀 | 尖冠闊帽、重披同長叉槍，雙手擺槍直送 | [`gate_boss-sheet.webp`](gate_boss-sheet.webp) |
| 首領 | 黑風寨主 | 亂髮、破披同長柄彎刀，轉肩後大幅拖刃 | [`peak_boss-sheet.webp`](peak_boss-sheet.webp) |
| 首領 | 鎮上惡霸 | 束高馬尾、厚身短袍，徒手收拳再打左直拳 | [`town_boss-sheet.webp`](town_boss-sheet.webp) |
| 常見敵人 | 刀客 | 壓低斗笠、破披同彎刀，低身伸刀 | [`daoke-sheet.webp`](daoke-sheet.webp) |
| 常見敵人 | 女刺客 | 窄身蒙頭、飄髮同短彎匕首，前腳屈低伸刃 | [`nvcike-sheet.webp`](nvcike-sheet.webp) |
| 常見敵人 | 頭陀 | 光頭、沉重僧袍同禪杖，雙手推杖 | [`toutuo-sheet.webp`](toutuo-sheet.webp) |
| 常見敵人 | 鐵面 | 厚膊、鐵面同帶齒重棍，扛棍再低身拖棍 | [`tiemian-sheet.webp`](tiemian-sheet.webp) |
| 常見敵人 | 赤髮 | 尖長散髮同雙短斧，用雙斧定義輪廓 | [`chifa-sheet.webp`](chifa-sheet.webp) |
| 常見敵人 | 夜行雙刃 | 闊斗笠、低弓步同雙鉤形兵刃，開鉤再低掃 | [`inn_blades-sheet.webp`](inn_blades-sheet.webp) |

## 檔名同動作

下表每列對應每套對照板由左至右嘅格次。各敵人小節列出 11 個實際檔名，檔案全部位於 `public/ink/spar/sil/frames/`。

| 檔名尾段 | 動作 |
| --- | --- |
| `idle-0` | 待機起點 |
| `idle-1` | 胸口開始起，衣角順勢擺 |
| `idle-2` | 吸氣高點 |
| `idle-3` | 吐氣回落，循環接返第 0 格 |
| `windup-0` | 移重心、收肩 |
| `windup-1` | 蓄勢最高點，提起兵器或拳頭 |
| `strike-0` | 出手最前，向左伸兵器或拳頭 |
| `strike-1` | 揮過最前位置，保留身體拖勢 |
| `recover-0` | 收返兵器或雙手，準備回待機 |
| `hit-0` | 受擊後向右後仰 |
| `hit-1` | 上身回穩，腳底維持基線 |

## 每個敵人嘅檔案同生成提示詞

下面係每個敵人採用嘅關鍵姿勢母圖提示詞。

### 赤髮寨主 · `road_boss`

- [`enemy-road_boss-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-idle-0.webp)
- [`enemy-road_boss-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-idle-1.webp)
- [`enemy-road_boss-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-idle-2.webp)
- [`enemy-road_boss-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-idle-3.webp)
- [`enemy-road_boss-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-windup-0.webp)
- [`enemy-road_boss-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-windup-1.webp)
- [`enemy-road_boss-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-strike-0.webp)
- [`enemy-road_boss-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-strike-1.webp)
- [`enemy-road_boss-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-recover-0.webp)
- [`enemy-road_boss-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-hit-0.webp)
- [`enemy-road_boss-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_boss-hit-1.webp)

```text
Create an animation-ready raster silhouette atlas for the original wuxia game Jianghu. Use the attached alpha image as the actual character model sheet; improve posture, edges, shoulder silhouette and gesture clarity but redraw exactly the same recognizable person, with unchanged body build, clothing outline identity, footwear, weapon shape, weapon length and weapon count in all six poses. Fixed left-facing camera and fixed normal scale, no foreshortening outside normal side-on three-quarter shot. Weapon stays firmly in each grasp at its hilt. No disconnected smears or duplicate legs. All figures face LEFT (the opponent is out of screen on the left). Pure dark ink black #171513, distinctly cut edges with crisp anti-aliasing and occasional subtle dry brush notches at fabric hems, no grey background and no external outline yet. No color, white strokes, textures inside, or gradients. A true TRANSPARENT alpha atlas at LANDSCAPE 3:2, exactly THREE columns by TWO rows (six equal square sprite cells), figure in each cell entirely contained with breathing space, no grid lines, no text, labels, border, shadows, smoke, ink trails, scenery, loose decorative marks or registration features. The six equal cells are each local x 0-1 and y 0-1 with the center of the planted boot sole precisely at x .50 y .92, leave at least .07 in all other directions. Full body and weapon always entirely visible, keep stable body size and consistent foot contacts. Fill no more than 81% of the cell width/height at any pose, but never zoom or shrink the actor to fit a sword. Use restrained poses if necessary. Front foot can move slightly left or right BUT one boot remains planted in exactly the same location and y level. Panel order is rigid: TOP LEFT combat-ready braced neutral silhouette; TOP MIDDLE obvious anticipatory high windup, hips lower and shoulders pulled back to the right, same weapon drawn up with clearly visible bent arm; TOP RIGHT climactic full leftward reach, lead torso leans LEFT and weapon extends far to LEFT; BOTTOM LEFT decelerating follow-through, same weapon specifically carried LOWER and diagonally through that attack path with bent knees, no speed trail; BOTTOM MIDDLE upright recovery with elbows resetting and same boots planted, different silhouette from first pose; BOTTOM RIGHT unmistakable impact recoil with shoulder/head arch back to the RIGHT, one boot remains planted at the center and other shifts a small half step back to the RIGHT. No exaggeration that distorts scale or proportions. Keep ink edge, cloth and form consistent from panel to panel. Reference character-specific requirements: The reference is the ROAD BOSS, a roaming heavy-blade outlaw with the largest shoulders in the roster. Match his unbound wind-swept shaggy hair, his torn asymmetrical long cape, loose wide battle trousers, heavy square-toed boots, short tassel on hilt and SINGLE broad heavy rectangular cleaver (a thick almost slab-shaped blade, angular square cutoff at the tip, not a thin sword). No hat or hood. The same one cleaver is in contact with the hand(s) throughout. In the ready pose keep the cleaver braced over his right shoulder as in the reference, and weight centered between two boots.
```

### 影門門主 · `bamboo_boss`

- [`enemy-bamboo_boss-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-idle-0.webp)
- [`enemy-bamboo_boss-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-idle-1.webp)
- [`enemy-bamboo_boss-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-idle-2.webp)
- [`enemy-bamboo_boss-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-idle-3.webp)
- [`enemy-bamboo_boss-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-windup-0.webp)
- [`enemy-bamboo_boss-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-windup-1.webp)
- [`enemy-bamboo_boss-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-strike-0.webp)
- [`enemy-bamboo_boss-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-strike-1.webp)
- [`enemy-bamboo_boss-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-recover-0.webp)
- [`enemy-bamboo_boss-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-hit-0.webp)
- [`enemy-bamboo_boss-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_boss-hit-1.webp)

```text
Create an animation-ready raster silhouette atlas for the original wuxia game Jianghu. Use the attached alpha image as the actual character model sheet; improve posture, edges, shoulder silhouette and gesture clarity but redraw exactly the same recognizable person, with unchanged body build, clothing outline identity, footwear, weapon shape, weapon length and weapon count in all six poses. Fixed left-facing camera and fixed normal scale, no foreshortening outside normal side-on three-quarter shot. Weapon stays firmly in each grasp at its hilt. No disconnected smears or duplicate legs. All figures face LEFT (the opponent is out of screen on the left). Pure dark ink black #171513, distinctly cut edges with crisp anti-aliasing and occasional subtle dry brush notches at fabric hems, no grey background and no external outline yet. No color, white strokes, textures inside, or gradients. A true TRANSPARENT alpha atlas at LANDSCAPE 3:2, exactly THREE columns by TWO rows (six equal square sprite cells), figure in each cell entirely contained with breathing space, no grid lines, no text, labels, border, shadows, smoke, ink trails, scenery, loose decorative marks or registration features. The six equal cells are each local x 0-1 and y 0-1 with the center of the planted boot sole precisely at x .50 y .92, leave at least .07 in all other directions. Full body and weapon always entirely visible, keep stable body size and consistent foot contacts. Fill no more than 81% of the cell width/height at any pose, but never zoom or shrink the actor to fit a sword. Use restrained poses if necessary. Front foot can move slightly left or right BUT one boot remains planted in exactly the same location and y level. Panel order is rigid: TOP LEFT combat-ready braced neutral silhouette; TOP MIDDLE obvious anticipatory high windup, hips lower and shoulders pulled back to the right, same weapon drawn up with clearly visible bent arm; TOP RIGHT climactic full leftward reach, lead torso leans LEFT and weapon extends far to LEFT; BOTTOM LEFT decelerating follow-through, same weapon specifically carried LOWER and diagonally through that attack path with bent knees, no speed trail; BOTTOM MIDDLE upright recovery with elbows resetting and same boots planted, different silhouette from first pose; BOTTOM RIGHT unmistakable impact recoil with shoulder/head arch back to the RIGHT, one boot remains planted at the center and other shifts a small half step back to the RIGHT. No exaggeration that distorts scale or proportions. Keep ink edge, cloth and form consistent from panel to panel. Reference character-specific requirements: The reference is the BAMBOO BOSS, a notably tall lithe travelling swordsman. Keep the shallow, wide conical bamboo hat with two distinctive thin cords hanging from each end of the brim, slim trailing scarf, long torn lower robe and SINGLE slim rigid straight sword. No axe, hook, scabbard, armor, extra sash or cape flair. In ready pose his body is upright and the blade held back, angled down-right as in the reference. During the swing use controlled footwork and a long decisive forward thrust to the left.
```

### 鐵面影魁 · `inn_boss`

- [`enemy-inn_boss-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-idle-0.webp)
- [`enemy-inn_boss-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-idle-1.webp)
- [`enemy-inn_boss-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-idle-2.webp)
- [`enemy-inn_boss-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-idle-3.webp)
- [`enemy-inn_boss-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-windup-0.webp)
- [`enemy-inn_boss-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-windup-1.webp)
- [`enemy-inn_boss-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-strike-0.webp)
- [`enemy-inn_boss-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-strike-1.webp)
- [`enemy-inn_boss-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-recover-0.webp)
- [`enemy-inn_boss-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-hit-0.webp)
- [`enemy-inn_boss-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_boss-hit-1.webp)

```text
Create an animation-ready raster silhouette atlas for the original wuxia game Jianghu. Use the attached alpha image as the actual character model sheet; improve posture, edges, shoulder silhouette and gesture clarity but redraw exactly the same recognizable person, with unchanged body build, clothing outline identity, footwear, weapon shape, weapon length and weapon count in all six poses. Fixed left-facing camera and fixed normal scale, no foreshortening outside normal side-on three-quarter shot. Weapon stays firmly in each grasp at its hilt. No disconnected smears or duplicate legs. All figures face LEFT (the opponent is out of screen on the left). Pure dark ink black #171513, distinctly cut edges with crisp anti-aliasing and occasional subtle dry brush notches at fabric hems, no grey background and no external outline yet. No color, white strokes, textures inside, or gradients. A true TRANSPARENT alpha atlas at LANDSCAPE 3:2, exactly THREE columns by TWO rows (six equal square sprite cells), figure in each cell entirely contained with breathing space, no grid lines, no text, labels, border, shadows, smoke, ink trails, scenery, loose decorative marks or registration features. The six equal cells are each local x 0-1 and y 0-1 with the center of the planted boot sole precisely at x .50 y .92, leave at least .07 in all other directions. Full body and weapon always entirely visible, keep stable body size and consistent foot contacts. Fill no more than 81% of the cell width/height at any pose, but never zoom or shrink the actor to fit a sword. Use restrained poses if necessary. Front foot can move slightly left or right BUT one boot remains planted in exactly the same location and y level. Panel order is rigid: TOP LEFT combat-ready braced neutral silhouette; TOP MIDDLE obvious anticipatory high windup, hips lower and shoulders pulled back to the right, same weapon drawn up with clearly visible bent arm; TOP RIGHT climactic full leftward reach, lead torso leans LEFT and weapon extends far to LEFT; BOTTOM LEFT decelerating follow-through, same weapon specifically carried LOWER and diagonally through that attack path with bent knees, no speed trail; BOTTOM MIDDLE upright recovery with elbows resetting and same boots planted, different silhouette from first pose; BOTTOM RIGHT unmistakable impact recoil with shoulder/head arch back to the RIGHT, one boot remains planted at the center and other shifts a small half step back to the RIGHT. No exaggeration that distorts scale or proportions. Keep ink edge, cloth and form consistent from panel to panel. Reference character-specific requirements: The reference is the INN BOSS, an agile dual blade fighter with a distinctive pointed woven cloth hat (sharp left-facing triangular brim, high pointed crown, held in place with two very long hair tails flowing back to the right), ragged short shoulder mantle and forked long torn coat, boots. Exactly TWO short upward curved sabres and one in each hand (no third blade, axes, fans, scabbards, etc.). The ready stance crosses the two blades in front like the reference. For the strike reach one sabre straight out to the left while the second remains low at the torso, then show a different crossed follow-through lower down.
```

### 鬼面頭陀 · `gate_boss`

- [`enemy-gate_boss-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-idle-0.webp)
- [`enemy-gate_boss-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-idle-1.webp)
- [`enemy-gate_boss-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-idle-2.webp)
- [`enemy-gate_boss-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-idle-3.webp)
- [`enemy-gate_boss-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-windup-0.webp)
- [`enemy-gate_boss-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-windup-1.webp)
- [`enemy-gate_boss-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-strike-0.webp)
- [`enemy-gate_boss-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-strike-1.webp)
- [`enemy-gate_boss-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-recover-0.webp)
- [`enemy-gate_boss-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-hit-0.webp)
- [`enemy-gate_boss-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_boss-hit-1.webp)

```text
Create a clean professional game sprite sheet drawn all in absolutely pure flat black wuxia silhouette for subsequent raster inking. Match the attached original target boss silhouette as closely as possible. GATE BOSS from reference: lanky martial gate sentinel with a wide flat woven hat and tall pointed crown/crest, a few long ribbons hanging behind his right shoulder, a thick line of beads suggested by his coat perimeter, long ragged dark overcoat with roughly five jagged split tails, black ankle boots. The weapon is precisely ONE ornate two-handed trident spear with one tall tapered diamond blade flanked by its two smaller broadly curving secondary prongs and a straight wooden shaft. It is visibly the same recognizable blade, straight shaft, proportions, and prong count in all six cells. The blade end always aims toward left or top left, never at right. The other hand changes along the shaft and stays attached to it; there are no additional blades, spears or hands.

IMAGE FORMAT: The entire landscape atlas must be 3:2 with exactly THREE equal SQUARE cells per row and TWO rows, SIX SEPARATE FULL BODY FIGURES on real TRANSPARENT alpha. NO grid, no background/tone, no white rectangles, no labels, no letterforms, no caption, no cast shadow, no ground, no cast ink puddles, no particles, no fog, no scratch lines, no color and no effects. Paper backdrop in the reference is only to show the reference. Use solid opaque near-black with one smooth controlled antialiased edge as output. Use the same head and hair shape, hat profile, body mass, boots, costume outlines, precise weapon design/size, and camera throughout. Exactly the SAME person, not variations. All SIX poses face and act to the LEFT in 3/4 profile, with head profile looking LEFT and flowing cloth pointing to the RIGHT. Equal framing and camera zoom. The six canvas windows are fixed: x centers at 1/6, 1/2, 5/6 of sheet; y centers at 1/4, 3/4. Full head, boots and entire weapon must be comfortably visible within each individual square with substantial 9% clear gutters. Fit pose inside each fixed square by physical composition, not cropping or zooming from cell to cell. Use two visible anatomically sound legs and arms in every pose. Keep one planted boot at the exact same local horizontal coordinate 52% and an implied foot baseline 88% down every square; do not draw an actual baseline. In the strike reach, use clear negative space between forearm and face or between legs where possible. Nothing extends outside its own cell or touches another figure.

STRICT TIMELINE, EXACTLY THESE SIX CELL POSITIONS:
1 TOP LEFT: left-facing ready combat neutral, knees barely bent, recognizable clothes/head. Natural high guard where the reference weapon exists, fists tucked for the unarmed fighter.
2 TOP MIDDLE: left-facing loaded attack windup, weight rocked right but left-facing, notable raised weapon above shoulder without detached hands, or the unarmed fist cocked tight next to his right ear and other fist forward. Body stays linked, rear boot planted.
3 TOP RIGHT: maximum extension to the LEFT with front knee bent and rear leg straight, weight driven left in a strong side silhouette. Armed boss extends the same intact weapon tip to the LEFT using attached hands; unarmed brawler extends one horizontal lead punch at chest height, facing the target. No trails or impact effects.
4 BOTTOM LEFT: distinct continuation of the same blow. Same planted rear boot, lowered hips, torso turned through farther toward the LEFT, armed blade/shaft dips down past the previous strike line to low LEFT, unarmed fist lowers across the body. Clearly different from top-right maximum reach.
5 BOTTOM MIDDLE: recovery, half-upright, drawing the same weapon or fists back to guard; one front knee is still slightly bent and body softens. Left-facing head silhouette.
6 BOTTOM RIGHT: struck recoil, head and chest rock toward the RIGHT while remaining in left-facing profile, feet and sleeves clear, one boot remains on the implied baseline while the forward foot may lift a little. Armed boss retains the same spear/glaive fully and remains visibly gripping it; unarmed keeps two fists. This is an on-foot recoil, never a fall.
```

### 黑風寨主 · `peak_boss`

- [`enemy-peak_boss-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-idle-0.webp)
- [`enemy-peak_boss-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-idle-1.webp)
- [`enemy-peak_boss-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-idle-2.webp)
- [`enemy-peak_boss-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-idle-3.webp)
- [`enemy-peak_boss-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-windup-0.webp)
- [`enemy-peak_boss-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-windup-1.webp)
- [`enemy-peak_boss-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-strike-0.webp)
- [`enemy-peak_boss-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-strike-1.webp)
- [`enemy-peak_boss-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-recover-0.webp)
- [`enemy-peak_boss-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-hit-0.webp)
- [`enemy-peak_boss-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_boss-hit-1.webp)

```text
Create a clean professional game sprite sheet drawn all in absolutely pure flat black wuxia silhouette for subsequent raster inking. Match the attached original target boss silhouette as closely as possible. PEAK BOSS from reference: sturdy mountain warlord, distinctive jagged cloak and raised hood with a knot and a few ribbons trailing right, exposed long tapered hair wick shapes, layered skirt and sturdy black boots. One long broad curved glaive in both hands, with a smooth concave back and sharply upcurved point just like the SINGLE glaive in the reference, with the exact same weapon identity and broad blade size in all six cells. The blade always points to the left or top-left. Do not add anything to the hood. Keep the signature sweep of the cape but no overly enlarged mass or jagged splitting of the whole body.

IMAGE FORMAT: The entire landscape atlas must be 3:2 with exactly THREE equal SQUARE cells per row and TWO rows, SIX SEPARATE FULL BODY FIGURES on real TRANSPARENT alpha. NO grid, no background/tone, no white rectangles, no labels, no letterforms, no caption, no cast shadow, no ground, no cast ink puddles, no particles, no fog, no scratch lines, no color and no effects. Paper backdrop in the reference is only to show the reference. Use solid opaque near-black with one smooth controlled antialiased edge as output. Use the same head and hair shape, hat profile, body mass, boots, costume outlines, precise weapon design/size, and camera throughout. Exactly the SAME person, not variations. All SIX poses face and act to the LEFT in 3/4 profile, with head profile looking LEFT and flowing cloth pointing to the RIGHT. Equal framing and camera zoom. The six canvas windows are fixed: x centers at 1/6, 1/2, 5/6 of sheet; y centers at 1/4, 3/4. Full head, boots and entire weapon must be comfortably visible within each individual square with substantial 9% clear gutters. Fit pose inside each fixed square by physical composition, not cropping or zooming from cell to cell. Use two visible anatomically sound legs and arms in every pose. Keep one planted boot at the exact same local horizontal coordinate 52% and an implied foot baseline 88% down every square; do not draw an actual baseline. In the strike reach, use clear negative space between forearm and face or between legs where possible. Nothing extends outside its own cell or touches another figure.

STRICT TIMELINE, EXACTLY THESE SIX CELL POSITIONS:
1 TOP LEFT: left-facing ready combat neutral, knees barely bent, recognizable clothes/head. Natural high guard where the reference weapon exists, fists tucked for the unarmed fighter.
2 TOP MIDDLE: left-facing loaded attack windup, weight rocked right but left-facing, notable raised weapon above shoulder without detached hands, or the unarmed fist cocked tight next to his right ear and other fist forward. Body stays linked, rear boot planted.
3 TOP RIGHT: maximum extension to the LEFT with front knee bent and rear leg straight, weight driven left in a strong side silhouette. Armed boss extends the same intact weapon tip to the LEFT using attached hands; unarmed brawler extends one horizontal lead punch at chest height, facing the target. No trails or impact effects.
4 BOTTOM LEFT: distinct continuation of the same blow. Same planted rear boot, lowered hips, torso turned through farther toward the LEFT, armed blade/shaft dips down past the previous strike line to low LEFT, unarmed fist lowers across the body. Clearly different from top-right maximum reach.
5 BOTTOM MIDDLE: recovery, half-upright, drawing the same weapon or fists back to guard; one front knee is still slightly bent and body softens. Left-facing head silhouette.
6 BOTTOM RIGHT: struck recoil, head and chest rock toward the RIGHT while remaining in left-facing profile, feet and sleeves clear, one boot remains on the implied baseline while the forward foot may lift a little. Armed boss retains the same spear/glaive fully and remains visibly gripping it; unarmed keeps two fists. This is an on-foot recoil, never a fall.
```

### 鎮上惡霸 · `town_boss`

- [`enemy-town_boss-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-idle-0.webp)
- [`enemy-town_boss-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-idle-1.webp)
- [`enemy-town_boss-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-idle-2.webp)
- [`enemy-town_boss-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-idle-3.webp)
- [`enemy-town_boss-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-windup-0.webp)
- [`enemy-town_boss-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-windup-1.webp)
- [`enemy-town_boss-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-strike-0.webp)
- [`enemy-town_boss-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-strike-1.webp)
- [`enemy-town_boss-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-recover-0.webp)
- [`enemy-town_boss-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-hit-0.webp)
- [`enemy-town_boss-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_boss-hit-1.webp)

```text
Create a clean professional game sprite sheet drawn all in absolutely pure flat black wuxia silhouette for subsequent raster inking. Match the attached original target boss silhouette as closely as possible. TOWN BOSS from reference: brawny unarmed rough martial brawler with an especially broad torso, no hat or mask, short side profile with face turned LEFT, strong forehead and nose in silhouette, a HIGH TIED ponytail curving right and slightly up, solid wide-sleeved layered long jacket with several torn split cloth ends at waist, wrapped lower legs and thick flat ankle boots. Consistency of exact height, broad shoulders, ponytail and tunic. BOTH hands are plain clenched fists, not weapons. Keep two arms and two visible lower legs/boots, no weapons, staffs, sparks or extra limbs.

IMAGE FORMAT: The entire landscape atlas must be 3:2 with exactly THREE equal SQUARE cells per row and TWO rows, SIX SEPARATE FULL BODY FIGURES on real TRANSPARENT alpha. NO grid, no background/tone, no white rectangles, no labels, no letterforms, no caption, no cast shadow, no ground, no cast ink puddles, no particles, no fog, no scratch lines, no color and no effects. Paper backdrop in the reference is only to show the reference. Use solid opaque near-black with one smooth controlled antialiased edge as output. Use the same head and hair shape, hat profile, body mass, boots, costume outlines, precise weapon design/size, and camera throughout. Exactly the SAME person, not variations. All SIX poses face and act to the LEFT in 3/4 profile, with head profile looking LEFT and flowing cloth pointing to the RIGHT. Equal framing and camera zoom. The six canvas windows are fixed: x centers at 1/6, 1/2, 5/6 of sheet; y centers at 1/4, 3/4. Full head, boots and entire weapon must be comfortably visible within each individual square with substantial 9% clear gutters. Fit pose inside each fixed square by physical composition, not cropping or zooming from cell to cell. Use two visible anatomically sound legs and arms in every pose. Keep one planted boot at the exact same local horizontal coordinate 52% and an implied foot baseline 88% down every square; do not draw an actual baseline. In the strike reach, use clear negative space between forearm and face or between legs where possible. Nothing extends outside its own cell or touches another figure.

STRICT TIMELINE, EXACTLY THESE SIX CELL POSITIONS:
1 TOP LEFT: left-facing ready combat neutral, knees barely bent, recognizable clothes/head. Natural high guard where the reference weapon exists, fists tucked for the unarmed fighter.
2 TOP MIDDLE: left-facing loaded attack windup, weight rocked right but left-facing, notable raised weapon above shoulder without detached hands, or the unarmed fist cocked tight next to his right ear and other fist forward. Body stays linked, rear boot planted.
3 TOP RIGHT: maximum extension to the LEFT with front knee bent and rear leg straight, weight driven left in a strong side silhouette. Armed boss extends the same intact weapon tip to the LEFT using attached hands; unarmed brawler extends one horizontal lead punch at chest height, facing the target. No trails or impact effects.
4 BOTTOM LEFT: distinct continuation of the same blow. Same planted rear boot, lowered hips, torso turned through farther toward the LEFT, armed blade/shaft dips down past the previous strike line to low LEFT, unarmed fist lowers across the body. Clearly different from top-right maximum reach.
5 BOTTOM MIDDLE: recovery, half-upright, drawing the same weapon or fists back to guard; one front knee is still slightly bent and body softens. Left-facing head silhouette.
6 BOTTOM RIGHT: struck recoil, head and chest rock toward the RIGHT while remaining in left-facing profile, feet and sleeves clear, one boot remains on the implied baseline while the forward foot may lift a little. Armed boss retains the same spear/glaive fully and remains visibly gripping it; unarmed keeps two fists. This is an on-foot recoil, never a fall.
```

### 刀客 · `daoke`

- [`enemy-daoke-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-idle-0.webp)
- [`enemy-daoke-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-idle-1.webp)
- [`enemy-daoke-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-idle-2.webp)
- [`enemy-daoke-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-idle-3.webp)
- [`enemy-daoke-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-windup-0.webp)
- [`enemy-daoke-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-windup-1.webp)
- [`enemy-daoke-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-strike-0.webp)
- [`enemy-daoke-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-strike-1.webp)
- [`enemy-daoke-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-recover-0.webp)
- [`enemy-daoke-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-hit-0.webp)
- [`enemy-daoke-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-daoke-hit-1.webp)

```text
Make a transparently backed cartoon movement-reference sheet for a stylized traditional Chinese opera stage performer, who is practicing a solo dance with a single curved wooden stage prop. This is a harmless theatrical movement study. Use the attached sample specifically for the performer’s low broad angular douli hat, flowing scalloped fabric cape, broad build and the existing curved solid prop silhouette. Same person, clothes, hat, and wooden prop appear in every picture, without any variation in design, costume or proportions. All figures face LEFT. Pure uniform dark charcoal silhouettes with a very clear outline and negative spaces, on true transparent alpha. Do not use lettering, ground, scenery, cast shadow, texture, lines, staging, splashes or effects. Layout exactly 3 columns and 2 rows, landscape 3:2, six square cells with invisible boundaries and generous transparent gutters. Small separated full-body poses, feet near the same c​ell-relative horizontal guideline, leave clear margin below. Do not crop any cape, foot or prop. The study reads in this order: row 1 left, low comfortable ready stance with prop forward to the left; row 1 middle, upper body gently leaning to the right and arm lifts the prop above the hat; row 1 right, a pronounced long extension of arm, prop and bent front knee to the left; row 2 left, next dance movement with prop following through much below preceding pose and torso leaning forward; row 2 middle, draws the prop back close and settles into a low stance; row 2 right, theatrical lean backwards to the right with one boot planted and the curved prop held securely. Daoke's original oversized layered ink cloak and low triangular wide hat should unmistakably remain identifiable. No collisions, opponents, or real-world action, only isolated clean shapes for a dance cycle. Fit all six silhouettes in an evenly aligned grid. Transparent background.
```

### 女刺客 · `nvcike`

- [`enemy-nvcike-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-idle-0.webp)
- [`enemy-nvcike-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-idle-1.webp)
- [`enemy-nvcike-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-idle-2.webp)
- [`enemy-nvcike-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-idle-3.webp)
- [`enemy-nvcike-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-windup-0.webp)
- [`enemy-nvcike-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-windup-1.webp)
- [`enemy-nvcike-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-strike-0.webp)
- [`enemy-nvcike-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-strike-1.webp)
- [`enemy-nvcike-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-recover-0.webp)
- [`enemy-nvcike-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-hit-0.webp)
- [`enemy-nvcike-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-nvcike-hit-1.webp)

```text
Make a transparently backed cartoon movement-reference sheet of a stylized traditional Chinese opera stage performer practicing a solo ribbon dance with a single short curved solid wooden fan prop. This is a harmless theatrical movement study. Reference the attached game's actual nvcike silhouette specifically for her slim angular adult proportions, narrow fitted dark clothes and boots, close peaked dark hood from which a few wind-torn locks trail to the right, and overlapping split ragged cloak whose taper extends to the right. Same person, costume, hood and short curved wooden stage fan appear in every picture, with no variation in design, clothing, size or proportions. All face LEFT. Pure uniform dark charcoal silhouettes, with a clear outline and strong negative spaces between limbs, on true transparent alpha. Do not use lettering, ground, scenery, cast shadow, texture, lines, staging, splashes or effects. Layout exactly 3 columns and 2 rows, landscape 3:2, six square cells with invisible boundaries and generous transparent gutters. Small separated full-body poses, feet near the same cell-relative horizontal guideline, leave clear margin below. Do not crop any cape, foot or prop. The study reads in this order: row 1 left, comfortable ready stance with prop low to the left and front knee slightly bent; row 1 middle, upper body coils right and forearm lifts the prop high beside her hood; row 1 right, a pronounced low long extension of arm, prop and bent front knee to the left, showing both feet; row 2 left, next dance movement, the same prop follows through much below the preceding pose and shoulders tip left; row 2 middle, draws the prop back close and settles into low stance; row 2 right, theatrical lean backwards right with one boot planted and the curved prop held securely. No collisions, other performers or real-world action, only isolated clean shapes for a dance cycle. Fit all six silhouettes in evenly aligned grid. Transparent background.
```

### 頭陀 · `toutuo`

- [`enemy-toutuo-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-idle-0.webp)
- [`enemy-toutuo-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-idle-1.webp)
- [`enemy-toutuo-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-idle-2.webp)
- [`enemy-toutuo-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-idle-3.webp)
- [`enemy-toutuo-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-windup-0.webp)
- [`enemy-toutuo-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-windup-1.webp)
- [`enemy-toutuo-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-strike-0.webp)
- [`enemy-toutuo-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-strike-1.webp)
- [`enemy-toutuo-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-recover-0.webp)
- [`enemy-toutuo-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-hit-0.webp)
- [`enemy-toutuo-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-toutuo-hit-1.webp)

```text
Make a transparently backed cartoon movement-reference sheet of a stylized traditional Chinese opera stage performer practicing a solo dance with a single long staff made of wood. This is a harmless theatrical movement study. Use the attached sample specifically for the performer’s bald rounded profile, large slightly heavy adult body, weighty broad multilayered long monk robes with broad shoulders, a row of neat prayer beads around the neck, ragged rear drape/hem, broad flat boots, and a long vertical wooden stage staff with a decorative broad cylindrical layered top as in the sample. Same person, clothes, head and wooden prop appear in every picture, no changes in design, clothing, prop size or body proportions. All face LEFT. Pure uniform dark charcoal silhouettes, with a very clear outline and negative spaces, on true transparent alpha. Do not use lettering, ground, scenery, cast shadow, texture, lines, staging, splashes or effects. Layout exactly 3 columns and 2 rows, landscape 3:2, six square cells with invisible boundaries and generous transparent gutters. Small separated full-body poses, feet near a consistent cell-relative horizontal guideline, leave clear margin below. Do not crop any cloak, foot or staff. The study reads in this order: row 1 left, grounded ready stance with prop upright slightly diagonally to left and two hands ready; row 1 middle, upper body gently coiling to right as hands raise the staff high diagonally, keep its cylindrical layered top readable; row 1 right, deeply extends his hands, chest and stage staff far LEFT at shoulder height in a grounded long stance, with one boot planted; row 2 left, a lower sweeping dance movement leading the same cylindrical top below the preceding line with shoulders tilted; row 2 middle, draws the prop and body closer and settles back towards vertical; row 2 right, a theatrical lean backwards to the right with one boot planted, prop held securely and head clearly facing left. No collisions, opponents or real-world action; only isolated clean shapes for a dance cycle. Fit all six silhouettes in an evenly aligned grid. Transparent background.
```

### 鐵面 · `tiemian`

- [`enemy-tiemian-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-idle-0.webp)
- [`enemy-tiemian-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-idle-1.webp)
- [`enemy-tiemian-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-idle-2.webp)
- [`enemy-tiemian-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-idle-3.webp)
- [`enemy-tiemian-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-windup-0.webp)
- [`enemy-tiemian-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-windup-1.webp)
- [`enemy-tiemian-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-strike-0.webp)
- [`enemy-tiemian-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-strike-1.webp)
- [`enemy-tiemian-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-recover-0.webp)
- [`enemy-tiemian-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-hit-0.webp)
- [`enemy-tiemian-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-tiemian-hit-1.webp)

```text
Generate the production concept atlas for exactly ONE distinct wuxia character, an iron-faced heavymace brawler named Tiemian for whom the supplied cut-out is the on-model source. His identifying contour is a completely bald head, recognizably stocky thick-jawed body, heavy layered chenille tunic and coarse ragged cloth skirt, broad calves and wrapped boots. He always wields exactly one enormous broad long rectangular cudgel with short studs/spikes in the same half dozen places, gripping the short end. Keep that exact single weapon visibly continuous with his hands in every cell. Coat length, facial profile, head size, upper-body/leg ratios, cuff shape, spikes and weapon shape must MATCH exactly across all six action drawings; no added accessories. If the original reference transparency shows stray pixels, ignore them. Output an exact 3:2 landscape atlas 3 equal columns by 2 equal rows, each cell square, six characters ONLY, equal camera scale and reliable placement. No lines separating cells, no labels, no text, no border, no guides, no scenery, no ground, no floor. SOURCE MUST HAVE TRUE TRANSPARENT ALPHA surrounding silhouettes (no rendered checkerboard, no backdrop). Each whole pose including the weapon and both boots fits inside its own square with ample breathing room on every side, foot contact around 85% of cell height and planted center at 50% cell width within every cell. ALL figures face to the LEFT in side three-quarter view, with the nose directed toward frame left and back on frame right. The fully solid inky near-black silhouettes have dramatic readable exterior contours, no interior marks, no rendered outlines, no glow, no mist, no motion effects. Use a single continuous black surface for the torso/neck/arms/legs, with consistent ink hue. Row 1 left: settled fighting ready stance, heavy cudgel balanced obliquely on right shoulder in the same manner as the reference. Row 1 center: clear anticipation, both hands lift the cudgel behind the head and incline chest slightly right. Row 1 right: explosive swing, reach to extreme LEFT with the exact same cudgel now extended sideways, weight shifted left but rear foot planted. Row 2 left: distinct later follow-through, cudgel continues down LEFT while both arms and clothing draw forward, left side still the striking side. Row 2 center: settling recovery, bring the cudgel close to torso toward the original stance, knees unbending. Row 2 right: reacts to an invisible hit from LEFT, torso knocked a half-step to RIGHT, retract the cudgel defensively without switching grip, one boot still rooted. Distinct action silhouettes, animation key poses for the SAME character in one coherent ink style. No unrelated figures.
```

### 赤髮 · `chifa`

- [`enemy-chifa-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-idle-0.webp)
- [`enemy-chifa-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-idle-1.webp)
- [`enemy-chifa-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-idle-2.webp)
- [`enemy-chifa-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-idle-3.webp)
- [`enemy-chifa-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-windup-0.webp)
- [`enemy-chifa-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-windup-1.webp)
- [`enemy-chifa-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-strike-0.webp)
- [`enemy-chifa-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-strike-1.webp)
- [`enemy-chifa-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-recover-0.webp)
- [`enemy-chifa-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-hit-0.webp)
- [`enemy-chifa-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-chifa-hit-1.webp)

```text
Create SIX separate coherent game-animation key poses of the SAME ONE original Chinese wuxia raider CHIFA. ONE character design only: fierce stocky upper body, a distinctive swept crown of angular spiky LONG WILD HAIR fanning behind his head rightward, no hat, no helmet, short asymmetric ragged coat and waist sash, forearm bindings, wide trousers, flat cloth boots; one matching short axe per hand, exactly two axes. His distinctive compact short axes each have a clearly visible broad crescent axe head, a stout straight short handle, and the same silhouette in all cells. Keep axes continuously gripped, keep the head, neck and body all joined, never add a spear, staff, swords, or a cloak. The whole fabric/head/body shape and exact body measurements match in every panel. Render authentic black ink silhouette character sheets, crisp well-designed contour, pure solid near-black with no interior details, highlights or visible eye. This is a TRUE TRANSPARENT ALPHA production atlas, not a finished montage. Exactly 3 equal-width columns × 2 equal-height rows, six equal square cells, horizontal canvas aspect 3:2. Exactly one full head-to-toe person in each cell, generously inset from cell edges, no cross-cell overlap or cutoff. Relative scale and camera never change. Feet placed at a consistent floor line 86% cell height and planted center at 50% cell width. No ground or shadows, separator lines, guides, borders, lettering, prop sheets, scenic background, color, atmosphere, or motion effects. Everyone is the SAME fighter seen in three-quarter left-facing side profile; nose and torso direct toward LEFT, hair streams right. Top row left: neutral combat ready, bent knees and the two crescent axe heads separated and easy to read along his sides. Top row center: winds up with the pair of short axes raised apart behind his head, shoulders shifted right, knees bent, still looking LEFT. Top row right: the fierce raider strikes toward far LEFT, lead axe arm fully extends, second axe raised behind chest ready to follow. Bottom row left: later swing follow-through, both exact axe handles still in hands; first axe falls left and down, the other follows a higher path, keep both boots. Bottom row center: settling recovery, shoulders roll down, axes return toward torso toward neutral. Bottom row right: receives an invisible hit from LEFT, tilts back and shifts shoulders RIGHT, one boot planted, pulls both axes towards the torso without exchanging them. Do not use supersized weapons, there are two short axes in all six poses.
```

### 夜行雙刃 · `inn_blades`

- [`enemy-inn_blades-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-idle-0.webp)
- [`enemy-inn_blades-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-idle-1.webp)
- [`enemy-inn_blades-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-idle-2.webp)
- [`enemy-inn_blades-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-idle-3.webp)
- [`enemy-inn_blades-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-windup-0.webp)
- [`enemy-inn_blades-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-windup-1.webp)
- [`enemy-inn_blades-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-strike-0.webp)
- [`enemy-inn_blades-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-strike-1.webp)
- [`enemy-inn_blades-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-recover-0.webp)
- [`enemy-inn_blades-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-hit-0.webp)
- [`enemy-inn_blades-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_blades-hit-1.webp)

```text
Draw an exact six-key-pose animation atlas with ONE wuxia dual hook-blade assassin. The supplied cut-out establishes the original clothing, proportions and weapon design. Preserve the same low triangular angular douli hat with two short ties flowing behind toward the right, the same pointed woven straw shoulder cape, broad legs with wrapped boots, dark waist sash, two matching curved hook sabres with a visible hook at each blade tip and narrow tied handles. Each of the two blades is gripped firmly in one of the two hands in every cell, no extra blade or magic effect. Keep the SAME exact character throughout, with matching silhouette detail and camera scale. Body not broken at neck, sleeve shoulders, or hips. Style: completely opaque solid near-black water-ink silhouette, subtle character expressed solely by a crisply articulated exterior silhouette, no interior lines or red rim. Output highest resolution available, aspect ratio 3:2 landscape, EXACT 3 columns and 2 rows of equal square cells. True transparent alpha backdrop, no checkerboard. Nothing but six separate whole characters, no text, no numbers, no frames, no guides, no scenery, no floor line, no cast shadow or residual smoke. Within each cell keep body and both weapons inside with big clear gutters, no overlap. Maintain a locked camera and equal scale across all six drawings. Plant boots on same floor line at roughly 86% cell height, feet group centered around 50% cell width. EVERY silhouette looks towards LEFT, with nose and chest LEFT, back and hat ties to the RIGHT. TOP-LEFT: match original low running-ready stance, two hooked blades held separated and low. TOP-CENTER: anticipation, clearly raise both blades diagonally in preparation, lean shoulders slightly right while hat brim remains leftward. TOP-RIGHT: long attack reach to the LEFT, lead blade and wrist fully extended left, rear blade raised behind the body, left knee loaded, rear foot stable. BOTTOM-LEFT: distinct later follow-through; lead hand pulls the first hook downward and slightly across to LEFT, rear hand sweeps second hook behind shoulder; same clothes and stance. BOTTOM-CENTER: settling recovery, torso and arms return closer to original low stance, distinct silhouette of each of the two hooked blades. BOTTOM-RIGHT: flinch back toward RIGHT reacting to an invisible strike from LEFT with back lean, forearms drawn inward protectively, LEFT-facing head and one planted foot. No reflected or alternate characters.
```
