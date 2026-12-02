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

## 第三批 · 十三隻敵人

第三批有 143 張 616×788 透明 WebP。每條對照板由左至右係原剪影，再跟 11 格動作，用同一條腳底線。共用黑墨同約兩像素朱砂邊；六個主要姿勢出稿，呼吸、起手同受擊回穩加細幅變化。

待機第一格以原位圖輪廓定位。雙鉤客同影子原圖分別沿用刀客同鐵面，今次改為雙鉤同蒙面長袍，並對齊原取景範圍。影子同雙鉤客沿用各自原圖嘅實際腳底高度，令舊圖切入新圖唔會跳高或跌低。

| 敵人 | 動作對照板 |
| --- | --- |
| 開山力士 | [`road_brute-sheet.webp`](road_brute-sheet.webp) |
| 寨中刀頭 | [`road_captain-sheet.webp`](road_captain-sheet.webp) |
| 影門血衛 | [`bamboo_bloodguard-sheet.webp`](bamboo_bloodguard-sheet.webp) |
| 影門血姬 | [`bamboo_bloodmaid-sheet.webp`](bamboo_bloodmaid-sheet.webp) |
| 分影刺客 | [`inn_twin-sheet.webp`](inn_twin-sheet.webp) |
| 鐵骨僧兵 | [`gate_ironbone-sheet.webp`](gate_ironbone-sheet.webp) |
| 金剛護法 | [`gate_vajra-sheet.webp`](gate_vajra-sheet.webp) |
| 黑風狂刀 | [`peak_berserk-sheet.webp`](peak_berserk-sheet.webp) |
| 黑風先鋒 | [`peak_vanguard-sheet.webp`](peak_vanguard-sheet.webp) |
| 鐵衫打手 | [`town_bruiser-sheet.webp`](town_bruiser-sheet.webp) |
| 惡霸護院 | [`town_guard-sheet.webp`](town_guard-sheet.webp) |
| 雙鉤客 | [`gouke-sheet.webp`](gouke-sheet.webp) |
| 影子 | [`shadow-sheet.webp`](shadow-sheet.webp) |

### 開山力士 · `road_brute`

- [待機 0 · `enemy-road_brute-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-idle-0.webp)
- [待機 1 · `enemy-road_brute-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-idle-1.webp)
- [待機 2 · `enemy-road_brute-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-idle-2.webp)
- [待機 3 · `enemy-road_brute-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-idle-3.webp)
- [起手 0 · `enemy-road_brute-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-windup-0.webp)
- [起手 1 · `enemy-road_brute-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-windup-1.webp)
- [出手 0 · `enemy-road_brute-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-strike-0.webp)
- [出手 1 · `enemy-road_brute-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-strike-1.webp)
- [收招 0 · `enemy-road_brute-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-recover-0.webp)
- [受擊 0 · `enemy-road_brute-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-hit-0.webp)
- [受擊 1 · `enemy-road_brute-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_brute-hit-1.webp)

```text
The ROAD BRUTE, exactly as reference. Sturdy wide silhouette with little round high topknot, clearly leftward angular nose, a ragged shoulder cape and split battle skirt, wind-ruffled hair along neck and torn robe panels streaming to RIGHT, chunky boot heels. The unmistakable prop is ONE big two-headed fantasy axe, one long straight shaft and paired opposing deep crescent axe faces, always attached to the character's two hands. Entire blade remains visible in all frames. Avoid adding helmet, cape drapery or changing the blade design/count. His high stance from the reference is the visual anchor, grounded with right boot rather than stepping out of range.

Create a refined 2D game-art stage choreography sprite atlas in flat solid ink, exactly six clean full-body poses of ONE wuxia character, based closely on the attached ORIGINAL reference. Keep its exact distinctive silhouette, size, clothes, weapon and hair. Reference background exists just to reveal the silhouette. The delivered sheet must be a true TRANSPARENT alpha PNG, landscape 3:2, exactly THREE equal square cells horizontally × TWO rows. No drawn grids, no captions, no letters, no floor line, cast shadows, background, clouds, strokes, splashes, speed marks, smear, colored marks, outlines, muzzle effects or optional elements. A opaque flat near-black silhouette with controlled antialiased outer edge. Always full body, all weapons and hands fully visible. Exactly three subjects per row, whole body parts in their own cells and ample continuous transparent separation around them. Pose cell x-centers at 1/6, 1/2, and 5/6 of the atlas width, y-centers 1/4 and 3/4, with an implicit baseline at 88% of each cell height. Keep equivalent body height between frames and keep planted rear foot exactly at its implied coordinate, x≈58% of the cell; do not shrink body for wider poses, instead leave horizontal clearance and let the wide pose lower slightly. Not a close-up. Same fixed camera, three-quarter side orientation. Every pose looks LEFT. Hair and loose cloth trail toward the RIGHT and remain connected. Silhouette anatomy simple and legible, two simultaneous planted feet or one rear planted foot with one raised toe in each frame.

In precise pose order:
TOP LEFT idle combat guard, matches reference expression, normal shoulders, lightly flexed knees, props in guard.
TOP CENTER distinct high loaded anticipation: weight rocked back right, weapon/fists lifted in guard, one foot planted, head left, visible triangular negative space under elbows; no actual contact.
TOP RIGHT furthest LEFT extension of same theatrical gesture, extended attached lead arms/prop to LEFT, widened left stance, shoulder extends without changing size; still clear daylight around the LEFT tip and right cape.
BOTTOM LEFT separate low LEFT follow-through: torso leans and weapon arm sweeps lower past horizon; distinct knee bend; retain identical props, all remain attached, keep cape tail and foot separate.
BOTTOM CENTER returning toward guard: rises slightly and pulls weapon back, pose relaxed relative to follow-through and anticipatory guard.
BOTTOM RIGHT stagger recoil toward RIGHT while still facing LEFT, head raised with one planted rear boot, front toe can lift. Keep props and costume attached; no air, sparks, impacts or any effects.
```

### 寨中刀頭 · `road_captain`

- [待機 0 · `enemy-road_captain-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-idle-0.webp)
- [待機 1 · `enemy-road_captain-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-idle-1.webp)
- [待機 2 · `enemy-road_captain-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-idle-2.webp)
- [待機 3 · `enemy-road_captain-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-idle-3.webp)
- [起手 0 · `enemy-road_captain-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-windup-0.webp)
- [起手 1 · `enemy-road_captain-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-windup-1.webp)
- [出手 0 · `enemy-road_captain-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-strike-0.webp)
- [出手 1 · `enemy-road_captain-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-strike-1.webp)
- [收招 0 · `enemy-road_captain-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-recover-0.webp)
- [受擊 0 · `enemy-road_captain-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-hit-0.webp)
- [受擊 1 · `enemy-road_captain-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-road_captain-hit-1.webp)

```text
The ROAD CAPTAIN, exactly as reference. Leaner agile military wanderer with round tied-up topknot and two long tied cloth ribbons streaming to the RIGHT. Keep his cape's especially distinctive wide ripped split end and short flaring layered skirt. One long substantial, slightly curved single-edged dao saber with small crossguard, held in ONE hand throughout, other hand is free for counterbalance. Same hilt/curvature/blade width all six panels. Preserve foot shape, hair bun, ribbon count, outfit and body proportions. No shoulder pins, armor, hat, other prop or extra blades.

Create a refined 2D game-art stage choreography sprite atlas in flat solid ink, exactly six clean full-body poses of ONE wuxia character, based closely on the attached ORIGINAL reference. Keep its exact distinctive silhouette, size, clothes, weapon and hair. Reference background exists just to reveal the silhouette. The delivered sheet must be a true TRANSPARENT alpha PNG, landscape 3:2, exactly THREE equal square cells horizontally × TWO rows. No drawn grids, no captions, no letters, no floor line, cast shadows, background, clouds, strokes, splashes, speed marks, smear, colored marks, outlines, muzzle effects or optional elements. A opaque flat near-black silhouette with controlled antialiased outer edge. Always full body, all weapons and hands fully visible. Exactly three subjects per row, whole body parts in their own cells and ample continuous transparent separation around them. Pose cell x-centers at 1/6, 1/2, and 5/6 of the atlas width, y-centers 1/4 and 3/4, with an implicit baseline at 88% of each cell height. Keep equivalent body height between frames and keep planted rear foot exactly at its implied coordinate, x≈58% of the cell; do not shrink body for wider poses, instead leave horizontal clearance and let the wide pose lower slightly. Not a close-up. Same fixed camera, three-quarter side orientation. Every pose looks LEFT. Hair and loose cloth trail toward the RIGHT and remain connected. Silhouette anatomy simple and legible, two simultaneous planted feet or one rear planted foot with one raised toe in each frame.

In precise pose order:
TOP LEFT idle combat guard, matches reference expression, normal shoulders, lightly flexed knees, props in guard.
TOP CENTER distinct high loaded anticipation: weight rocked back right, weapon/fists lifted in guard, one foot planted, head left, visible triangular negative space under elbows; no actual contact.
TOP RIGHT furthest LEFT extension of same theatrical gesture, extended attached lead arms/prop to LEFT, widened left stance, shoulder extends without changing size; still clear daylight around the LEFT tip and right cape.
BOTTOM LEFT separate low LEFT follow-through: torso leans and weapon arm sweeps lower past horizon; distinct knee bend; retain identical props, all remain attached, keep cape tail and foot separate.
BOTTOM CENTER returning toward guard: rises slightly and pulls weapon back, pose relaxed relative to follow-through and anticipatory guard.
BOTTOM RIGHT stagger recoil toward RIGHT while still facing LEFT, head raised with one planted rear boot, front toe can lift. Keep props and costume attached; no air, sparks, impacts or any effects.
```

### 影門血衛 · `bamboo_bloodguard`

- [待機 0 · `enemy-bamboo_bloodguard-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-idle-0.webp)
- [待機 1 · `enemy-bamboo_bloodguard-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-idle-1.webp)
- [待機 2 · `enemy-bamboo_bloodguard-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-idle-2.webp)
- [待機 3 · `enemy-bamboo_bloodguard-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-idle-3.webp)
- [起手 0 · `enemy-bamboo_bloodguard-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-windup-0.webp)
- [起手 1 · `enemy-bamboo_bloodguard-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-windup-1.webp)
- [出手 0 · `enemy-bamboo_bloodguard-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-strike-0.webp)
- [出手 1 · `enemy-bamboo_bloodguard-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-strike-1.webp)
- [收招 0 · `enemy-bamboo_bloodguard-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-recover-0.webp)
- [受擊 0 · `enemy-bamboo_bloodguard-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-hit-0.webp)
- [受擊 1 · `enemy-bamboo_bloodguard-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodguard-hit-1.webp)

```text
The BAMBOO BLOODGUARD from reference. Distinct tall slim body, round-topped low broad pointed bamboo hat with long soft streamers flowing RIGHT, sleeves, a low sash and bushy long torn travel coat with separated pointed strips, lightweight boots, strong bent-knee stance. Preserve the one single long two-handed crescent glaive, a straight long shaft with a large thin upward-curved sickle-like blade and narrow flared base like reference. Blade same length/shape/count and shaft straight in every panel, two hands visibly attached. Clearly different from a trident or mace; no added props, helmet, spikes or flying fabric fragments.

Create a refined 2D game-art stage choreography sprite atlas in flat solid ink, exactly six clean full-body poses of ONE wuxia character, based closely on the attached ORIGINAL reference. Keep its exact distinctive silhouette, size, clothes, weapon and hair. Reference background exists just to reveal the silhouette. The delivered sheet must be a true TRANSPARENT alpha PNG, landscape 3:2, exactly THREE equal square cells horizontally × TWO rows. No drawn grids, no captions, no letters, no floor line, cast shadows, background, clouds, strokes, splashes, speed marks, smear, colored marks, outlines, muzzle effects or optional elements. A opaque flat near-black silhouette with controlled antialiased outer edge. Always full body, all weapons and hands fully visible. Exactly three subjects per row, whole body parts in their own cells and ample continuous transparent separation around them. Pose cell x-centers at 1/6, 1/2, and 5/6 of the atlas width, y-centers 1/4 and 3/4, with an implicit baseline at 88% of each cell height. Keep equivalent body height between frames and keep planted rear foot exactly at its implied coordinate, x≈58% of the cell; do not shrink body for wider poses, instead leave horizontal clearance and let the wide pose lower slightly. Not a close-up. Same fixed camera, three-quarter side orientation. Every pose looks LEFT. Hair and loose cloth trail toward the RIGHT and remain connected. Silhouette anatomy simple and legible, two simultaneous planted feet or one rear planted foot with one raised toe in each frame.

In precise pose order:
TOP LEFT idle combat guard, matches reference expression, normal shoulders, lightly flexed knees, props in guard.
TOP CENTER distinct high loaded anticipation: weight rocked back right, weapon/fists lifted in guard, one foot planted, head left, visible triangular negative space under elbows; no actual contact.
TOP RIGHT furthest LEFT extension of same theatrical gesture, extended attached lead arms/prop to LEFT, widened left stance, shoulder extends without changing size; still clear daylight around the LEFT tip and right cape.
BOTTOM LEFT separate low LEFT follow-through: torso leans and weapon arm sweeps lower past horizon; distinct knee bend; retain identical props, all remain attached, keep cape tail and foot separate.
BOTTOM CENTER returning toward guard: rises slightly and pulls weapon back, pose relaxed relative to follow-through and anticipatory guard.
BOTTOM RIGHT stagger recoil toward RIGHT while still facing LEFT, head raised with one planted rear boot, front toe can lift. Keep props and costume attached; no air, sparks, impacts or any effects.
```

### 影門血姬 · `bamboo_bloodmaid`

- [待機 0 · `enemy-bamboo_bloodmaid-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-idle-0.webp)
- [待機 1 · `enemy-bamboo_bloodmaid-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-idle-1.webp)
- [待機 2 · `enemy-bamboo_bloodmaid-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-idle-2.webp)
- [待機 3 · `enemy-bamboo_bloodmaid-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-idle-3.webp)
- [起手 0 · `enemy-bamboo_bloodmaid-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-windup-0.webp)
- [起手 1 · `enemy-bamboo_bloodmaid-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-windup-1.webp)
- [出手 0 · `enemy-bamboo_bloodmaid-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-strike-0.webp)
- [出手 1 · `enemy-bamboo_bloodmaid-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-strike-1.webp)
- [收招 0 · `enemy-bamboo_bloodmaid-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-recover-0.webp)
- [受擊 0 · `enemy-bamboo_bloodmaid-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-hit-0.webp)
- [受擊 1 · `enemy-bamboo_bloodmaid-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-bamboo_bloodmaid-hit-1.webp)

```text
The BAMBOO BLOODMAID from reference. Recognizable slim tall feminine martial artist in exact same narrow high topknot, angled nose and left-facing bangs, long tied hair of two flowing main strands unfurling RIGHT, wide airy sleeves with clear cutouts and flowing split ribbonlike skirt panels; lower legs and both light shoes visible separately from the halter ribbons. Both props present always: two small matching straight pointed daggers with short guard, one in each hand (same exact silhouette and length). Left/front hand exercises the gesture, other keeps second dagger close for balance. Do not add bow, long sword, cape, headdress or any extra hand or prop.

Create a refined 2D game-art stage choreography sprite atlas in flat solid ink, exactly six clean full-body poses of ONE wuxia character, based closely on the attached ORIGINAL reference. Keep its exact distinctive silhouette, size, clothes, weapon and hair. Reference background exists just to reveal the silhouette. The delivered sheet must be a true TRANSPARENT alpha PNG, landscape 3:2, exactly THREE equal square cells horizontally × TWO rows. No drawn grids, no captions, no letters, no floor line, cast shadows, background, clouds, strokes, splashes, speed marks, smear, colored marks, outlines, muzzle effects or optional elements. A opaque flat near-black silhouette with controlled antialiased outer edge. Always full body, all weapons and hands fully visible. Exactly three subjects per row, whole body parts in their own cells and ample continuous transparent separation around them. Pose cell x-centers at 1/6, 1/2, and 5/6 of the atlas width, y-centers 1/4 and 3/4, with an implicit baseline at 88% of each cell height. Keep equivalent body height between frames and keep planted rear foot exactly at its implied coordinate, x≈58% of the cell; do not shrink body for wider poses, instead leave horizontal clearance and let the wide pose lower slightly. Not a close-up. Same fixed camera, three-quarter side orientation. Every pose looks LEFT. Hair and loose cloth trail toward the RIGHT and remain connected. Silhouette anatomy simple and legible, two simultaneous planted feet or one rear planted foot with one raised toe in each frame.

In precise pose order:
TOP LEFT idle combat guard, matches reference expression, normal shoulders, lightly flexed knees, props in guard.
TOP CENTER distinct high loaded anticipation: weight rocked back right, weapon/fists lifted in guard, one foot planted, head left, visible triangular negative space under elbows; no actual contact.
TOP RIGHT furthest LEFT extension of same theatrical gesture, extended attached lead arms/prop to LEFT, widened left stance, shoulder extends without changing size; still clear daylight around the LEFT tip and right cape.
BOTTOM LEFT separate low LEFT follow-through: torso leans and weapon arm sweeps lower past horizon; distinct knee bend; retain identical props, all remain attached, keep cape tail and foot separate.
BOTTOM CENTER returning toward guard: rises slightly and pulls weapon back, pose relaxed relative to follow-through and anticipatory guard.
BOTTOM RIGHT stagger recoil toward RIGHT while still facing LEFT, head raised with one planted rear boot, front toe can lift. Keep props and costume attached; no air, sparks, impacts or any effects.
```

### 分影刺客 · `inn_twin`

- [待機 0 · `enemy-inn_twin-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-idle-0.webp)
- [待機 1 · `enemy-inn_twin-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-idle-1.webp)
- [待機 2 · `enemy-inn_twin-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-idle-2.webp)
- [待機 3 · `enemy-inn_twin-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-idle-3.webp)
- [起手 0 · `enemy-inn_twin-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-windup-0.webp)
- [起手 1 · `enemy-inn_twin-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-windup-1.webp)
- [出手 0 · `enemy-inn_twin-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-strike-0.webp)
- [出手 1 · `enemy-inn_twin-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-strike-1.webp)
- [收招 0 · `enemy-inn_twin-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-recover-0.webp)
- [受擊 0 · `enemy-inn_twin-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-hit-0.webp)
- [受擊 1 · `enemy-inn_twin-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-inn_twin-hit-1.webp)

```text
Make an authentic traditional-Chinese ink silhouette movement-reference sheet for a harmless solo stage choreography dance, not a scene. Use the attached game's existing silhouette as the same exact identity, costume, cloth details, stage prop proportions and ink-cut look in all six panels. Closely trace its distinctive profile in the first idle panel except when grounding the feet. Use incredibly readable dark outline shapes and disciplined negative spaces; the cloth edges can be subtly combed but solid. Absolutely flat near-black ink body and clothes plus wooden theatrical prop, only black shapes without any colored edges, eyes, shading, inner gray pile, or highlights. Exact landscape 3:2 layout, 3 equal-width columns and 2 equal-height rows, six equal square cells with no drawn grid. Each cell has one all-black fully in-frame adult full body of the same character in the same costume proportions and same size as the first panel, from same profile-side camera; in every single frame the face/head direction must be LEFT. Keep whole props, fabric edges, head and feet away from cell boundaries by 8% or more, generous gutters behind and between poses. Keep the boot contact points near a consistent invisible baseline inside each cell. True transparent alpha around all silhouettes. No floor, scenery, background color, background paper, ground line or shadows, no letters or text, no framing or effects. Exactly one person and one attached stage prop in each square. Sequence left to right then top to bottom: upper-left, neutral ready rehearsal pose matching attached profile and costume; upper-middle, clear lifted theatrical anticipation pose, shoulders turn slightly right as arm lifts the prop high, looking LEFT; upper-right, arms and prop and leading foot extend maximally to LEFT with a clearly different change of stance; lower-left, sharply lower waist/arms and prop follow through diagonally down-left, following the same pose direction and holding the same prop; lower-middle, arms draw close and body recovers toward first stance, keeping feet and prop distinct; lower-right, upper body recoils back toward RIGHT in theatrical balance with the head still clearly pointing LEFT and one planted boot, keeping securely held prop drawn close. No interaction and no other people. No opaque marking near feet. Specific identity requirements: A slim, traditionally clothed Chinese opera heroine with a low, broad angular douli hat, her very distinctive very high ponytail sweeping to the right, two separate ribbon streamers swept to the right, a compact close-fitting split tunic, slim leggings and pointed boots. Her ONE small pointed wooden dance prop with a disk hilt is shown in the reference behind her right hand; no second prop. In the first panel echo the distinctive pointed rear leg and raised bent front knee while maintaining one visibly planted boot. Keep same skirt tabs and hat outline. In maximal forward pose, show an extended arm and a particularly low forward curve, ponytail remains lower than row boundary. Fit all six silhouettes evenly, with invisible margins, and preserve all identifying costume edges. True transparent alpha.
```

### 鐵骨僧兵 · `gate_ironbone`

- [待機 0 · `enemy-gate_ironbone-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-idle-0.webp)
- [待機 1 · `enemy-gate_ironbone-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-idle-1.webp)
- [待機 2 · `enemy-gate_ironbone-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-idle-2.webp)
- [待機 3 · `enemy-gate_ironbone-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-idle-3.webp)
- [起手 0 · `enemy-gate_ironbone-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-windup-0.webp)
- [起手 1 · `enemy-gate_ironbone-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-windup-1.webp)
- [出手 0 · `enemy-gate_ironbone-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-strike-0.webp)
- [出手 1 · `enemy-gate_ironbone-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-strike-1.webp)
- [收招 0 · `enemy-gate_ironbone-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-recover-0.webp)
- [受擊 0 · `enemy-gate_ironbone-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-hit-0.webp)
- [受擊 1 · `enemy-gate_ironbone-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_ironbone-hit-1.webp)

```text
Make an authentic traditional-Chinese ink silhouette movement-reference sheet for a harmless solo stage choreography dance, not a scene. Use the attached game's existing silhouette as the same exact identity, costume, cloth details, stage prop proportions and ink-cut look in all six panels. Closely trace its distinctive profile in the first idle panel except when grounding the feet. Use incredibly readable dark outline shapes and disciplined negative spaces; the cloth edges can be subtly combed but solid. Absolutely flat near-black ink body and clothes plus wooden theatrical prop, only black shapes without any colored edges, eyes, shading, inner gray pile, or highlights. Exact landscape 3:2 layout, 3 equal-width columns and 2 equal-height rows, six equal square cells with no drawn grid. Each cell has one all-black fully in-frame adult full body of the same character in the same costume proportions and same size as the first panel, from same profile-side camera; in every single frame the face/head direction must be LEFT. Keep whole props, fabric edges, head and feet away from cell boundaries by 8% or more, generous gutters behind and between poses. Keep the boot contact points near a consistent invisible baseline inside each cell. True transparent alpha around all silhouettes. No floor, scenery, background color, background paper, ground line or shadows, no letters or text, no framing or effects. Exactly one person and one attached stage prop in each square. Sequence left to right then top to bottom: upper-left, neutral ready rehearsal pose matching attached profile and costume; upper-middle, clear lifted theatrical anticipation pose, shoulders turn slightly right as arm lifts the prop high, looking LEFT; upper-right, arms and prop and leading foot extend maximally to LEFT with a clearly different change of stance; lower-left, sharply lower waist/arms and prop follow through diagonally down-left, following the same pose direction and holding the same prop; lower-middle, arms draw close and body recovers toward first stance, keeping feet and prop distinct; lower-right, upper body recoils back toward RIGHT in theatrical balance with the head still clearly pointing LEFT and one planted boot, keeping securely held prop drawn close. No interaction and no other people. No opaque marking near feet. Specific identity requirements: Lean tall traditional Chinese opera sage, shallow wide conical douli hat with small round ornament atop it, a distinctly narrow neck and shoulders, fine-long cloth ties blown RIGHT behind the neck, draping split long coat in 3 long panels and a wide-legged stance. Preserve one plain very long wood staff with a single rounded end on both extremities (not two props, no spear point). In primary pose hold the staff low across the body with its left end angled up, as supplied reference. In high pose a diagonal behind and above the head, and in forward one the pole extends LEFT without the right end leaving its cell. Keep both hands attached where appropriate. Fit all six silhouettes evenly, with invisible margins, and preserve all identifying costume edges. True transparent alpha.
```

### 金剛護法 · `gate_vajra`

- [待機 0 · `enemy-gate_vajra-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-idle-0.webp)
- [待機 1 · `enemy-gate_vajra-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-idle-1.webp)
- [待機 2 · `enemy-gate_vajra-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-idle-2.webp)
- [待機 3 · `enemy-gate_vajra-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-idle-3.webp)
- [起手 0 · `enemy-gate_vajra-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-windup-0.webp)
- [起手 1 · `enemy-gate_vajra-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-windup-1.webp)
- [出手 0 · `enemy-gate_vajra-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-strike-0.webp)
- [出手 1 · `enemy-gate_vajra-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-strike-1.webp)
- [收招 0 · `enemy-gate_vajra-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-recover-0.webp)
- [受擊 0 · `enemy-gate_vajra-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-hit-0.webp)
- [受擊 1 · `enemy-gate_vajra-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gate_vajra-hit-1.webp)

```text
Make an authentic traditional-Chinese ink silhouette movement-reference sheet for a harmless solo stage choreography dance, not a scene. Use the attached game's existing silhouette as the same exact identity, costume, cloth details, stage prop proportions and ink-cut look in all six panels. Closely trace its distinctive profile in the first idle panel except when grounding the feet. Use incredibly readable dark outline shapes and disciplined negative spaces; the cloth edges can be subtly combed but solid. Absolutely flat near-black ink body and clothes plus wooden theatrical prop, only black shapes without any colored edges, eyes, shading, inner gray pile, or highlights. Exact landscape 3:2 layout, 3 equal-width columns and 2 equal-height rows, six equal square cells with no drawn grid. Each cell has one all-black fully in-frame adult full body of the same character in the same costume proportions and same size as the first panel, from same profile-side camera; in every single frame the face/head direction must be LEFT. Keep whole props, fabric edges, head and feet away from cell boundaries by 8% or more, generous gutters behind and between poses. Keep the boot contact points near a consistent invisible baseline inside each cell. True transparent alpha around all silhouettes. No floor, scenery, background color, background paper, ground line or shadows, no letters or text, no framing or effects. Exactly one person and one attached stage prop in each square. Sequence left to right then top to bottom: upper-left, neutral ready rehearsal pose matching attached profile and costume; upper-middle, clear lifted theatrical anticipation pose, shoulders turn slightly right as arm lifts the prop high, looking LEFT; upper-right, arms and prop and leading foot extend maximally to LEFT with a clearly different change of stance; lower-left, sharply lower waist/arms and prop follow through diagonally down-left, following the same pose direction and holding the same prop; lower-middle, arms draw close and body recovers toward first stance, keeping feet and prop distinct; lower-right, upper body recoils back toward RIGHT in theatrical balance with the head still clearly pointing LEFT and one planted boot, keeping securely held prop drawn close. No interaction and no other people. No opaque marking near feet. Specific identity requirements: The exact seated-looking but standing traditional bald muscular Chinese opera monk from the supplied reference: strong rounded hairless head, bare rounded shoulder line, prominent string of beads around one shoulder, close-fitting trousers, flat boots and a broad stiff layered waist sash with ragged long tassels flowing right. Preserve the single unusual elongated ceremonial vajra stage scepter held in front: tall straight shaft, small ornamental openwork flame loop toward short end, very large openwork flame leaf lattice ornament, like a rounded sculpted finial, at the other end. Make both end finials distinct and the same size and relative positions in all poses. In idle, the elaborate large finial points down while the other small end is elevated like the reference, keeping its bottom tip level with planted feet. In extensions rotate the single long prop with unified length; fit the complete finials in each cell. Fit all six silhouettes evenly, with invisible margins, and preserve all identifying costume edges. True transparent alpha.
```

### 黑風狂刀 · `peak_berserk`

- [待機 0 · `enemy-peak_berserk-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-idle-0.webp)
- [待機 1 · `enemy-peak_berserk-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-idle-1.webp)
- [待機 2 · `enemy-peak_berserk-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-idle-2.webp)
- [待機 3 · `enemy-peak_berserk-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-idle-3.webp)
- [起手 0 · `enemy-peak_berserk-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-windup-0.webp)
- [起手 1 · `enemy-peak_berserk-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-windup-1.webp)
- [出手 0 · `enemy-peak_berserk-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-strike-0.webp)
- [出手 1 · `enemy-peak_berserk-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-strike-1.webp)
- [收招 0 · `enemy-peak_berserk-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-recover-0.webp)
- [受擊 0 · `enemy-peak_berserk-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-hit-0.webp)
- [受擊 1 · `enemy-peak_berserk-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_berserk-hit-1.webp)

```text
Make an authentic traditional-Chinese ink silhouette movement-reference sheet for a harmless solo stage choreography dance, not a scene. Use the attached game's existing silhouette as the same exact identity, costume, cloth details, stage prop proportions and ink-cut look in all six panels. Closely trace its distinctive profile in the first idle panel except when grounding the feet. Use incredibly readable dark outline shapes and disciplined negative spaces; the cloth edges can be subtly combed but solid. Absolutely flat near-black ink body and clothes plus wooden theatrical prop, only black shapes without any colored edges, eyes, shading, inner gray pile, or highlights. Exact landscape 3:2 layout, 3 equal-width columns and 2 equal-height rows, six equal square cells with no drawn grid. Each cell has one all-black fully in-frame adult full body of the same character in the same costume proportions and same size as the first panel, from same profile-side camera; in every single frame the face/head direction must be LEFT. Keep whole props, fabric edges, head and feet away from cell boundaries by 8% or more, generous gutters behind and between poses. Keep the boot contact points near a consistent invisible baseline inside each cell. True transparent alpha around all silhouettes. No floor, scenery, background color, background paper, ground line or shadows, no letters or text, no framing or effects. Exactly one person and one attached stage prop in each square. Sequence left to right then top to bottom: upper-left, neutral ready rehearsal pose matching attached profile and costume; upper-middle, clear lifted theatrical anticipation pose, shoulders turn slightly right as arm lifts the prop high, looking LEFT; upper-right, arms and prop and leading foot extend maximally to LEFT with a clearly different change of stance; lower-left, sharply lower waist/arms and prop follow through diagonally down-left, following the same pose direction and holding the same prop; lower-middle, arms draw close and body recovers toward first stance, keeping feet and prop distinct; lower-right, upper body recoils back toward RIGHT in theatrical balance with the head still clearly pointing LEFT and one planted boot, keeping securely held prop drawn close. No interaction and no other people. No opaque marking near feet. Specific identity requirements: The exact low, broad, heavy-set traditional Chinese opera figure in the attached reference: very low jagged broad downward-pointed douli straw hat with ragged shallow edge, rough jagged flowing robes, many long pointed torn streamers extending to the right behind him and oversized sweeping taper. Holds one large curved leaf-shaped wooden stage prop with a cloth ribbon tied by a ring at hilt, originally held high behind the character pointing diagonally up and right in the ready position like the supplied silhouette. Preserve that characteristic profile, fit the full curved prop and hilt ring, maintain the wide deeply bent leg stance. Holds same one prop securely all six panels, not a new design. Fit all six silhouettes evenly, with invisible margins, and preserve all identifying costume edges. True transparent alpha.
```

### 黑風先鋒 · `peak_vanguard`

- [待機 0 · `enemy-peak_vanguard-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-idle-0.webp)
- [待機 1 · `enemy-peak_vanguard-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-idle-1.webp)
- [待機 2 · `enemy-peak_vanguard-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-idle-2.webp)
- [待機 3 · `enemy-peak_vanguard-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-idle-3.webp)
- [起手 0 · `enemy-peak_vanguard-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-windup-0.webp)
- [起手 1 · `enemy-peak_vanguard-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-windup-1.webp)
- [出手 0 · `enemy-peak_vanguard-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-strike-0.webp)
- [出手 1 · `enemy-peak_vanguard-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-strike-1.webp)
- [收招 0 · `enemy-peak_vanguard-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-recover-0.webp)
- [受擊 0 · `enemy-peak_vanguard-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-hit-0.webp)
- [受擊 1 · `enemy-peak_vanguard-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-peak_vanguard-hit-1.webp)

```text
Make an authentic traditional-Chinese ink silhouette movement-reference sheet for a harmless solo stage choreography dance, not a scene. Use the attached game's existing silhouette as the same exact identity, costume, cloth details, stage prop proportions and ink-cut look in all six panels. Closely trace its distinctive profile in the first idle panel except when grounding the feet. Use incredibly readable dark outline shapes and disciplined negative spaces; the cloth edges can be subtly combed but solid. Absolutely flat near-black ink body and clothes plus wooden theatrical prop, only black shapes without any colored edges, eyes, shading, inner gray pile, or highlights. Exact landscape 3:2 layout, 3 equal-width columns and 2 equal-height rows, six equal square cells with no drawn grid. Each cell has one all-black fully in-frame adult full body of the same character in the same costume proportions and same size as the first panel, from same profile-side camera; in every single frame the face/head direction must be LEFT. Keep whole props, fabric edges, head and feet away from cell boundaries by 8% or more, generous gutters behind and between poses. Keep the boot contact points near a consistent invisible baseline inside each cell. True transparent alpha around all silhouettes. No floor, scenery, background color, background paper, ground line or shadows, no letters or text, no framing or effects. Exactly one person and one attached stage prop in each square. Sequence left to right then top to bottom: upper-left, neutral ready rehearsal pose matching attached profile and costume; upper-middle, clear lifted theatrical anticipation pose, shoulders turn slightly right as arm lifts the prop high, looking LEFT; upper-right, arms and prop and leading foot extend maximally to LEFT with a clearly different change of stance; lower-left, sharply lower waist/arms and prop follow through diagonally down-left, following the same pose direction and holding the same prop; lower-middle, arms draw close and body recovers toward first stance, keeping feet and prop distinct; lower-right, upper body recoils back toward RIGHT in theatrical balance with the head still clearly pointing LEFT and one planted boot, keeping securely held prop drawn close. No interaction and no other people. No opaque marking near feet. Specific identity requirements: The exact strong traditional Chinese opera vanguard silhouette from the provided reference: wide low guarding stance and powerful legs, distinct wolf-headed traditional costume hood and protruding pointed animal-muzzle silhouette, a high sweeping loose cloth crest or tied ponytail, wind-blown fur-shoulder mantle with rugged jagged edge, long split robe and two very long skinny strips trailing to the right. One long straight wooden theatrical staff with a pointed decorative finial and tasselled junction clearly visible in the original. Keep its length and tassel spot consistent; hold it laterally in the reference first pose and keep it in two hands as appropriate. No extra props or limbs. All views left like the reference; hood must not become a hat or horns. Fit all six silhouettes evenly, with invisible margins, and preserve all identifying costume edges. True transparent alpha.
```

### 鐵衫打手 · `town_bruiser`

- [待機 0 · `enemy-town_bruiser-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-idle-0.webp)
- [待機 1 · `enemy-town_bruiser-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-idle-1.webp)
- [待機 2 · `enemy-town_bruiser-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-idle-2.webp)
- [待機 3 · `enemy-town_bruiser-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-idle-3.webp)
- [起手 0 · `enemy-town_bruiser-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-windup-0.webp)
- [起手 1 · `enemy-town_bruiser-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-windup-1.webp)
- [出手 0 · `enemy-town_bruiser-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-strike-0.webp)
- [出手 1 · `enemy-town_bruiser-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-strike-1.webp)
- [收招 0 · `enemy-town_bruiser-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-recover-0.webp)
- [受擊 0 · `enemy-town_bruiser-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-hit-0.webp)
- [受擊 1 · `enemy-town_bruiser-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_bruiser-hit-1.webp)

```text
Create a game animation sprite-atlas of six clear key poses of this ONE original wuxia fighter. The 3×2 array is exactly three equal square columns by two equal square rows, a 3:2 landscape canvas. One whole figure per cell, carefully leave strong transparent gutters between both rows and across all columns including outer margins. Use the same camera and body scale in every cell; clear feet and weapons fully inside every cell, two feet roughly along a common placement line near 88% of each cell height, stance midpoint at cell center. The character ALWAYS faces LEFT in side-profile three-quarter view with nose and sternum directed LEFT and the back and billowing fabric toward RIGHT. The identity, body height, head/leg/shoulder ratios, clothing, belt, ties, weapon number and shape must stay absolutely consistent while only the pose changes. Solid opaque almost-black silhouette rendered in restrained Chinese ink, with a clean alpha anti-aliased edge and distinctive angular exterior. No eye highlights, inner shading, accent lines, cast shadows, ground, effects, streaks, cell outlines, text, lettering, numbering, or scenery. TRUE cut-out transparent alpha everywhere around the six silhouettes, no painted white background or imitated checkerboard. Order poses exactly as follows.
TOP LEFT: Ready, weight balanced and weapon(s) held naturally, always face LEFT.
TOP CENTER: High charge anticipation, clear gathering of arms and rising weapon(s), lean back a little toward RIGHT, planted knees bend, face LEFT.
TOP RIGHT: The moment of full reach, clear main hand and actual weapon silhouette going as far LEFT as possible with torso lunging a little LEFT and rear boot planted.
BOTTOM LEFT: Meaningfully distinct follow-through lower toward LEFT, shoulder past strike line, relative weapon(s) lowered and torso compressing, rear boot planted; no collision with the neighbouring cell.
BOTTOM CENTER: Recovery, hands and weapon(s) retract closer to body, weight settling back toward ready.
BOTTOM RIGHT: A recoil toward the RIGHT from an imagined off-screen impact coming from LEFT, body rocks back while one foot remains planted. Head still faces to LEFT, keep exactly the same held equipment.

Design lock from attached cutout: tall narrow-waisted street bruiser with an angular wide straw hat, distinct long loose ponytail streaming behind toward the right, split torn ankle-length hard cloth coat, thick cuffs and soft wrapped boots. One single right-hand curved saber, the same thickness, shape and size in every panel. The forward off-hand has no other blade; a brief visibly distinct short chain bracelet with two or three chunky dangling links hangs from that wrist and remains attached in all the drawings. Keep the same coat layers, mid-calf tail splits and head/cuff silhouette throughout. Do not add another blade or make him a hooded thief. The primary attack is a long saber forehand and lower carry-through.
```

### 惡霸護院 · `town_guard`

- [待機 0 · `enemy-town_guard-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-idle-0.webp)
- [待機 1 · `enemy-town_guard-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-idle-1.webp)
- [待機 2 · `enemy-town_guard-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-idle-2.webp)
- [待機 3 · `enemy-town_guard-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-idle-3.webp)
- [起手 0 · `enemy-town_guard-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-windup-0.webp)
- [起手 1 · `enemy-town_guard-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-windup-1.webp)
- [出手 0 · `enemy-town_guard-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-strike-0.webp)
- [出手 1 · `enemy-town_guard-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-strike-1.webp)
- [收招 0 · `enemy-town_guard-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-recover-0.webp)
- [受擊 0 · `enemy-town_guard-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-hit-0.webp)
- [受擊 1 · `enemy-town_guard-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-town_guard-hit-1.webp)

```text
Create a game animation sprite-atlas of six clear key poses of this ONE original wuxia fighter. The 3×2 array is exactly three equal square columns by two equal square rows, a 3:2 landscape canvas. One whole figure per cell, carefully leave strong transparent gutters between both rows and across all columns including outer margins. Use the same camera and body scale in every cell; clear feet and weapons fully inside every cell, two feet roughly along a common placement line near 88% of each cell height, stance midpoint at cell center. The character ALWAYS faces LEFT in side-profile three-quarter view with nose and sternum directed LEFT and the back and billowing fabric toward RIGHT. The identity, body height, head/leg/shoulder ratios, clothing, belt, ties, weapon number and shape must stay absolutely consistent while only the pose changes. Solid opaque almost-black silhouette rendered in restrained Chinese ink, with a clean alpha anti-aliased edge and distinctive angular exterior. No eye highlights, inner shading, accent lines, cast shadows, ground, effects, streaks, cell outlines, text, lettering, numbering, or scenery. TRUE cut-out transparent alpha everywhere around the six silhouettes, no painted white background or imitated checkerboard. Order poses exactly as follows.
TOP LEFT: Ready, weight balanced and weapon(s) held naturally, always face LEFT.
TOP CENTER: High charge anticipation, clear gathering of arms and rising weapon(s), lean back a little toward RIGHT, planted knees bend, face LEFT.
TOP RIGHT: The moment of full reach, clear main hand and actual weapon silhouette going as far LEFT as possible with torso lunging a little LEFT and rear boot planted.
BOTTOM LEFT: Meaningfully distinct follow-through lower toward LEFT, shoulder past strike line, relative weapon(s) lowered and torso compressing, rear boot planted; no collision with the neighbouring cell.
BOTTOM CENTER: Recovery, hands and weapon(s) retract closer to body, weight settling back toward ready.
BOTTOM RIGHT: A recoil toward the RIGHT from an imagined off-screen impact coming from LEFT, body rocks back while one foot remains planted. Head still faces to LEFT, keep exactly the same held equipment.

Design lock from attached cutout: broad-shouldered stout street strongman with shaven neck, one recognizably round elevated topknot and two narrow neck ties flowing behind to the right, split waistcloth, broad tucked pants and simple wrapped boots. Carries exactly one short heavy knobbly baton with blunt tip and slim braided wrist tassel, same shape and length throughout. Off-hand empty. This is a short handled baton, not a sword or spear. Physically keep the exact same baton gripped through all key poses. Use solid body masses and strong clear stance, no change of hat or clothing identity. Primary attack is a sweeping forehand baton extension, then a visibly lower through-pass.
```

### 雙鉤客 · `gouke`

- [待機 0 · `enemy-gouke-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-idle-0.webp)
- [待機 1 · `enemy-gouke-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-idle-1.webp)
- [待機 2 · `enemy-gouke-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-idle-2.webp)
- [待機 3 · `enemy-gouke-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-idle-3.webp)
- [起手 0 · `enemy-gouke-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-windup-0.webp)
- [起手 1 · `enemy-gouke-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-windup-1.webp)
- [出手 0 · `enemy-gouke-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-strike-0.webp)
- [出手 1 · `enemy-gouke-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-strike-1.webp)
- [收招 0 · `enemy-gouke-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-recover-0.webp)
- [受擊 0 · `enemy-gouke-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-hit-0.webp)
- [受擊 1 · `enemy-gouke-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-gouke-hit-1.webp)

```text
Create a game animation sprite-atlas of six clear key poses of this ONE original wuxia fighter. The 3×2 array is exactly three equal square columns by two equal square rows, a 3:2 landscape canvas. One whole figure per cell, carefully leave strong transparent gutters between both rows and across all columns including outer margins. Use the same camera and body scale in every cell; clear feet and weapons fully inside every cell, two feet roughly along a common placement line near 88% of each cell height, stance midpoint at cell center. The character ALWAYS faces LEFT in side-profile three-quarter view with nose and sternum directed LEFT and the back and billowing fabric toward RIGHT. The identity, body height, head/leg/shoulder ratios, clothing, belt, ties, weapon number and shape must stay absolutely consistent while only the pose changes. Solid opaque almost-black silhouette rendered in restrained Chinese ink, with a clean alpha anti-aliased edge and distinctive angular exterior. No eye highlights, inner shading, accent lines, cast shadows, ground, effects, streaks, cell outlines, text, lettering, numbering, or scenery. TRUE cut-out transparent alpha everywhere around the six silhouettes, no painted white background or imitated checkerboard. Order poses exactly as follows.
TOP LEFT: Ready, weight balanced and weapon(s) held naturally, always face LEFT.
TOP CENTER: High charge anticipation, clear gathering of arms and rising weapon(s), lean back a little toward RIGHT, planted knees bend, face LEFT.
TOP RIGHT: The moment of full reach, clear main hand and actual weapon silhouette going as far LEFT as possible with torso lunging a little LEFT and rear boot planted.
BOTTOM LEFT: Meaningfully distinct follow-through lower toward LEFT, shoulder past strike line, relative weapon(s) lowered and torso compressing, rear boot planted; no collision with the neighbouring cell.
BOTTOM CENTER: Recovery, hands and weapon(s) retract closer to body, weight settling back toward ready.
BOTTOM RIGHT: A recoil toward the RIGHT from an imagined off-screen impact coming from LEFT, body rocks back while one foot remains planted. Head still faces to LEFT, keep exactly the same held equipment.

Design lock: this is the Twin Hooks Traveller, distinct from masked inn assassins. Clean articulated outline of a broad and low angular square conical hat, one prominent corner pointed left, shaggy long tattered cloak with distinct broad leaf-shaped splits trailing right, long wrapped sleeves, flat short boots, a relatively tall standing stance. Then there are exactly two matching long Chinese hook swords, one per hand. Each long blade is a slender straight shaft ending in a small clearly recognizable inward curved pointed hook, its hilt plain and without elaborate decorations. Keep the exact two straight-shaft hooks, the same cape lengths, shape of his hat, head size, footwear and clothing identity through all poses. On main attack the lead hook and forearm reach decisively LEFT and the second hook remains readily recognizable above or behind his body. Base this character's proportions and cloak on the cutout reference, but draw the two hook swords specified here instead of the existing generic single saber. Empty transparent holes around waist, weapons and hands, no highlights or internal light-colored geometry.
```

### 影子 · `shadow`

- [待機 0 · `enemy-shadow-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-idle-0.webp)
- [待機 1 · `enemy-shadow-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-idle-1.webp)
- [待機 2 · `enemy-shadow-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-idle-2.webp)
- [待機 3 · `enemy-shadow-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-idle-3.webp)
- [起手 0 · `enemy-shadow-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-windup-0.webp)
- [起手 1 · `enemy-shadow-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-windup-1.webp)
- [出手 0 · `enemy-shadow-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-strike-0.webp)
- [出手 1 · `enemy-shadow-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-strike-1.webp)
- [收招 0 · `enemy-shadow-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-recover-0.webp)
- [受擊 0 · `enemy-shadow-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-hit-0.webp)
- [受擊 1 · `enemy-shadow-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-shadow-hit-1.webp)

```text
Create a game animation sprite-atlas of six clear key poses of this ONE original wuxia fighter. The 3×2 array is exactly three equal square columns by two equal square rows, a 3:2 landscape canvas. One whole figure per cell, carefully leave strong transparent gutters between both rows and across all columns including outer margins. Use the same camera and body scale in every cell; clear feet and weapons fully inside every cell, two feet roughly along a common placement line near 88% of each cell height, stance midpoint at cell center. The character ALWAYS faces LEFT in side-profile three-quarter view with nose and sternum directed LEFT and the back and billowing fabric toward RIGHT. The identity, body height, head/leg/shoulder ratios, clothing, belt, ties, weapon number and shape must stay absolutely consistent while only the pose changes. Solid opaque almost-black silhouette rendered in restrained Chinese ink, with a clean alpha anti-aliased edge and distinctive angular exterior. No eye highlights, inner shading, accent lines, cast shadows, ground, effects, streaks, cell outlines, text, lettering, numbering, or scenery. TRUE cut-out transparent alpha everywhere around the six silhouettes, no painted white background or imitated checkerboard. Order poses exactly as follows.
TOP LEFT: Ready, weight balanced and weapon(s) held naturally, always face LEFT.
TOP CENTER: High charge anticipation, clear gathering of arms and rising weapon(s), lean back a little toward RIGHT, planted knees bend, face LEFT.
TOP RIGHT: The moment of full reach, clear main hand and actual weapon silhouette going as far LEFT as possible with torso lunging a little LEFT and rear boot planted.
BOTTOM LEFT: Meaningfully distinct follow-through lower toward LEFT, shoulder past strike line, relative weapon(s) lowered and torso compressing, rear boot planted; no collision with the neighbouring cell.
BOTTOM CENTER: Recovery, hands and weapon(s) retract closer to body, weight settling back toward ready.
BOTTOM RIGHT: A recoil toward the RIGHT from an imagined off-screen impact coming from LEFT, body rocks back while one foot remains planted. Head still faces to LEFT, keep exactly the same held equipment.

Design lock: the Shadow is a new unique slim masked wuxia assassin, completely different from a hammer brawler. Taut featureless close hood and lower face mask, a slim and elegant upright torso, one trailing ankle-length split long cloak, oversized pair of long bell-shaped sleeves smoothly connected to the cloth torso, tight slim calves with wrapped ankle boots. The assassin conceals bare hands inside sleeves. There are ZERO weapons or props in any key pose; don't add any knife, pole, bare skin line, or glowing eye. Preserve exact hood, mask, cloak hem and body proportions throughout. In windup the two joined sleeves rise and gather at the chest. In strike the lead bell sleeve extends straight left, trailing sleeve folded by ribs. In follow-through the extended bell sleeve sweeps visibly lower. In recovery and recoil both sleeves draw in and obscure the hands. Body and clothes have enough separated contour to understand pose, with a distinctly eerie quiet silhouette.
```
