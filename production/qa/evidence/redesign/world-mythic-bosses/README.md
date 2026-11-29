# 神獸主題世界首領素材

![六隻神獸水墨剪影總覽](board.webp)

六隻神獸嘅剪影提案，以剪影形狀同動作區分主題。每隻有一張靜態基準同 11 格面左動作。圖檔用 616×788 透明 WebP，腳底基線對準畫布邊界 (308, 788)。六個主要姿勢按同一設計出稿，以固定比例、黑墨同薄朱砂邊輸出，再喺呼吸、起手同受擊回穩加細幅變化。

EA0.125.2 已將六隻神獸配入既有世界首領六週輪換。首領頁用靜態剪影，對打重播用同款逐格動作。沿用現有週次同首領 ID，單機同全服維持原結算。

| 神獸 | 剪影識別 | 動作設計 | 11 格對照板 |
| --- | --- | --- | --- |
| 蒼淵青龍 | 盤身、鹿角、鬚尾 | 先盤身抬首，伸頸探爪，再沿同一條身體弧線收返。 | [開啟對照板](azure_dragon-sheet.webp) |
| 霜脊白虎 | 缺耳、短毛、厚前掌 | 低身壓肩，最前一格向左伸爪，再放低身體。 | [開啟對照板](white_tiger-sheet.webp) |
| 燼翎朱雀 | 高冠、羽翅、三根長尾羽 | 起手展翅，出手兩格翅尖弧度同胸線分開，保持一爪着地。 | [開啟對照板](vermilion_bird-sheet.webp) |
| 沉岳玄武 | 山形甲殼、龜首、蜿蜒蛇尾 | 收腳壓低甲殼再伸首，蛇尾隨甲殼落勢。 | [開啟對照板](black_tortoise-sheet.webp) |
| 雲角麒麟 | 單角、分趾蹄、長鬃 | 昂角聚勢，再低頭前踏；角同蹄全程清楚。 | [開啟對照板](qilin-sheet.webp) |
| 白澤山君 | 雙角、長鬚、分岔尾 | 厚肩壓低，伸前掌再收返，尾巴跟住重心轉。 | [開啟對照板](baize-sheet.webp) |

[手機版首領頁同對打重播實畫](in-game.webp)

## 動作次序

| 格次 | 檔名尾段 | 動作 |
| ---: | --- | --- |
| 1 | `idle-0` | 待機 0 |
| 2 | `idle-1` | 待機 1 |
| 3 | `idle-2` | 待機 2 |
| 4 | `idle-3` | 待機 3 |
| 5 | `windup-0` | 起手 0 |
| 6 | `windup-1` | 起手 1 |
| 7 | `strike-0` | 出手 0 |
| 8 | `strike-1` | 出手 1 |
| 9 | `recover-0` | 收招 0 |
| 10 | `hit-0` | 受擊 0 |
| 11 | `hit-1` | 受擊 1 |

## 檔案同生成提示詞

承接 [上一批演武動作](../spar-frames/README.md) 嘅黑墨剪影同腳底基線。靜態基準沿用待機第一格，方便望圖同後續配對。

### 蒼淵青龍 · `world_azure_dragon`

- [靜態基準 `enemy-world_azure_dragon.webp`](../../../../../public/ink/spar/sil/enemy-world_azure_dragon.webp)
- [待機 0 · `enemy-world_azure_dragon-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-idle-0.webp)
- [待機 1 · `enemy-world_azure_dragon-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-idle-1.webp)
- [待機 2 · `enemy-world_azure_dragon-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-idle-2.webp)
- [待機 3 · `enemy-world_azure_dragon-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-idle-3.webp)
- [起手 0 · `enemy-world_azure_dragon-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-windup-0.webp)
- [起手 1 · `enemy-world_azure_dragon-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-windup-1.webp)
- [出手 0 · `enemy-world_azure_dragon-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-strike-0.webp)
- [出手 1 · `enemy-world_azure_dragon-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-strike-1.webp)
- [收招 0 · `enemy-world_azure_dragon-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-recover-0.webp)
- [受擊 0 · `enemy-world_azure_dragon-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-hit-0.webp)
- [受擊 1 · `enemy-world_azure_dragon-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_azure_dragon-hit-1.webp)

```text
Produce an original game-ready pose atlas for a fictional mythic guardian beast from a Chinese ink wuxia videogame. The attached existing image is a reference for graphic silhouette quality ONLY: clean fine dry-brush cut edges, strong ink shapes, graphic silhouette that reads on warm paper, no interior coloring or texture. Do not use human anatomy or feature any humanoid. Create exactly six poses of ONE IDENTICAL creature with exact same anatomy and proportions in a single UNLABELED sprite atlas. Alpha channel transparent from the generator, no beige pixels or checkerboard printed behind it. Landscape 3:2 canvas, precisely 3 columns by 2 rows of equal SQUARE invisible cells: pose image groups may not touch one another and have wide clear air gutters, preferably 11% empty margin on all four edges of each cell. Uniform fully opaque solid dark near-black (#171510) with clean anti-aliased cut-paper edge. No texture/eye mark/color in the silhouette, no external effects, no text, grid, strokes, scenery, floor, faded transparency or scenery, shadow, aura or motion smear. Show all anatomy including tail tip and paws uncropped. Ratio and camera consistent across all six poses: side-on with subtle natural three-quarter foreground read; the same creature always faces LEFT, needs to read cleanly at a mobile game scale. Front foot contact at y90% within each cell. Feet generally planted, at least one grounded paw at all times. Each animal must fit at most 80% of cell width and 72% of cell height; leave lots of space for the most extended pose and do not independently resize the creature; leave at least 10% clear margins. EXACT frame order: top-left calm grounded alert idle, top-center dramatically high anticipatory crouch/coil before extending, top-right decisive full leftward extension at normal scale with head visibly further left than other poses. Bottom-left different unmistakable low leftward follow-through with head and/or forelimbs cutting strongly down-left and limbs still grounded; bottom-center relaxed transition toward idle with same anatomy; bottom-right recoils toward RIGHT but head still faces LEFT and one back foot is planted. Animated stage choreography, no impacts, people or other subjects. Creature-specific details continue: Creature identity is AZURE DRAGON, a mythic Chinese Lóng depicted in uncolored ink. It has an expressive elongated tapered dragon muzzle with prominent upturned nose, two gently branching deer-like antlers, a small mane around its head and under jaw, exactly two understated long ink whiskers sweeping backward, exactly four small clawed limbs, one continuous long wingless serpentine trunk and a long thin tapering tail with a brush-shaped tuft. All six are the SAME neck/body length, same unbroken torso neck and tail proportion, same four feet and silhouette details. The front facing head is always at left, its tail at right. Chest slightly elevated, hips coiled. The long body curves S-like from head on left to tail on right in each pose; vary the coil curvature as if compressing a spring. Avoid circular composition and posing as a standing humanoid; no wings or additional tails. Ensure a single connected shape from head to tail at all times, wings forbidden. In wind-up pull the head back and arch the neck higher while gathering forelegs inward; in extension the long neck reaches far to the left, one front foot reaches low left and the back feet remain grounded; in follow-through sweep the same head downward-left and arch the left lower body; in recoil lift the head and fold the neck backward toward outer body, head still distinctly aimed left.
```

### 霜脊白虎 · `world_white_tiger`

- [靜態基準 `enemy-world_white_tiger.webp`](../../../../../public/ink/spar/sil/enemy-world_white_tiger.webp)
- [待機 0 · `enemy-world_white_tiger-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-idle-0.webp)
- [待機 1 · `enemy-world_white_tiger-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-idle-1.webp)
- [待機 2 · `enemy-world_white_tiger-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-idle-2.webp)
- [待機 3 · `enemy-world_white_tiger-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-idle-3.webp)
- [起手 0 · `enemy-world_white_tiger-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-windup-0.webp)
- [起手 1 · `enemy-world_white_tiger-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-windup-1.webp)
- [出手 0 · `enemy-world_white_tiger-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-strike-0.webp)
- [出手 1 · `enemy-world_white_tiger-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-strike-1.webp)
- [收招 0 · `enemy-world_white_tiger-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-recover-0.webp)
- [受擊 0 · `enemy-world_white_tiger-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-hit-0.webp)
- [受擊 1 · `enemy-world_white_tiger-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_white_tiger-hit-1.webp)

```text
Produce an original game-ready pose atlas for a fictional mythic guardian beast from a Chinese ink wuxia videogame. The attached existing image is a reference for graphic silhouette quality ONLY: clean fine dry-brush cut edges, strong ink shapes, graphic silhouette that reads on warm paper, no interior coloring or texture. Do not use human anatomy or feature any humanoid. Create exactly six poses of ONE IDENTICAL creature with exact same anatomy and proportions in a single UNLABELED sprite atlas. Alpha channel transparent from the generator, no beige pixels or checkerboard printed behind it. Landscape 3:2 canvas, precisely 3 columns by 2 rows of equal SQUARE invisible cells: pose image groups may not touch one another and have wide clear air gutters, preferably 11% empty margin on all four edges of each cell. Uniform fully opaque solid dark near-black (#171510) with clean anti-aliased cut-paper edge. No texture/eye mark/color in the silhouette, no external effects, no text, grid, strokes, scenery, floor, faded transparency or scenery, shadow, aura or motion smear. Show all anatomy including tail tip and paws uncropped. Ratio and camera consistent across all six poses: side-on with subtle natural three-quarter foreground read; the same creature always faces LEFT, needs to read cleanly at a mobile game scale. Front foot contact at y90% within each cell. Feet generally planted, at least one grounded paw at all times. Each animal must fit at most 80% of cell width and 72% of cell height; leave lots of space for the most extended pose and do not independently resize the creature; leave at least 10% clear margins. EXACT frame order: top-left calm grounded alert idle, top-center dramatically high anticipatory crouch/coil before extending, top-right decisive full leftward extension at normal scale with head visibly further left than other poses. Bottom-left different unmistakable low leftward follow-through with head and/or forelimbs cutting strongly down-left and limbs still grounded; bottom-center relaxed transition toward idle with same anatomy; bottom-right recoils toward RIGHT but head still faces LEFT and one back foot is planted. Animated stage choreography, no impacts, people or other subjects. Creature-specific details continue: The only subject is one single WHITE TIGER (Panthera tigris), plainly recognizable as a real tiger species by anatomy even without color. Robust dewlaps and hefty forelegs, wide squared prominent rounded muzzle, short blunt smooth cat face, two obviously rounded ears, minute V-shaped notch on near round ear, neat corners under cheek each bearing only one VERY short swept cheek-fur point. NO MANE, no neck ruff, no spiked hair, no shaggy fur on neck, shoulders or body. Short sleek tiger coat, smooth muscled broad shoulder contour and sculpted short-fur body. Natural tiger long broad low-slung torso, proper rectangular head bigger than that of a lion, ample stripe-like primary negative spaces between limbs, exact same crouch biomechanics at all sizes, long stiff curving tail tapering evenly to smooth blunt tip, no tail tuft, no collar or other stylization. Only the tiger's body forms the shadow. For clarification, render a recognizable short-furred tiger side-profile entirely in unbroken near-black shadow. Do not depict lion, mythical mane, dog-like shape, spikes, strips or inner details. Clear two ears in leftward silhouette. Keep unchanged proportions, very dignified shape and presence. Distinct recovery and recoil (weight shifts right/away, torso moves up) versus anticipatory crouch (weight shifts down and back), biggest horizontal reach in the top-right cell, lower head/forelimb in bottom-left.
```

### 燼翎朱雀 · `world_vermilion_bird`

- [靜態基準 `enemy-world_vermilion_bird.webp`](../../../../../public/ink/spar/sil/enemy-world_vermilion_bird.webp)
- [待機 0 · `enemy-world_vermilion_bird-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-idle-0.webp)
- [待機 1 · `enemy-world_vermilion_bird-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-idle-1.webp)
- [待機 2 · `enemy-world_vermilion_bird-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-idle-2.webp)
- [待機 3 · `enemy-world_vermilion_bird-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-idle-3.webp)
- [起手 0 · `enemy-world_vermilion_bird-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-windup-0.webp)
- [起手 1 · `enemy-world_vermilion_bird-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-windup-1.webp)
- [出手 0 · `enemy-world_vermilion_bird-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-strike-0.webp)
- [出手 1 · `enemy-world_vermilion_bird-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-strike-1.webp)
- [收招 0 · `enemy-world_vermilion_bird-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-recover-0.webp)
- [受擊 0 · `enemy-world_vermilion_bird-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-hit-0.webp)
- [受擊 1 · `enemy-world_vermilion_bird-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_vermilion_bird-hit-1.webp)

```text
Design the VERMILION BIRD, Zhuque, the mythic Chinese phoenix. Use a striking bird-of-prey silhouette with a proud and clearly visible narrow curved beak, a tall two-point curling crest, two articulate and richly layered graphic wings that read clearly, two clawed feet under a fairly slender body, and exactly THREE long plumes trailing to the right with tapered fork-like flicks. The expressive motion is in its wings, neck and tail. Keep the feather lengths, wing structure, anatomy, plumage pattern as seen in silhouette, crest and digit count exactly the same in all six panels. Do not add floating feathers or flames, colored light, flight debris, human features, scenery or crowns. The tail should trail behind the body without dominating the square, with the entire end visible at every pose.

One professional two-dimensional bitmap animation keyframe atlas for a fantasy game. Use the attached image only for the graphic technique of flat solid black Chinese fantasy ink silhouettes, with crisply controlled edges and a highly legible mobile-size contour. Do not use any human anatomy or human subjects from the reference. The whole canvas is LANDSCAPE 3:2, exactly THREE equally wide SQUARE cells across and TWO rows, exactly SIX individual figures on TRUE TRANSPARENT alpha. No paper, no ground line or shadows, no text, no labels, no border, no cells drawn, no frame, no marks, no watermarks, no glow. Paint the figures black and opaque except for antialiasing on their silhouette edges. Strong readable silhouettes and folded anatomy, not fine scratch textures. Maintain the same creature model, fixed view, body size, exact anatomy and viewing angle. All orientations are left-facing side three-quarter, no frontal or right-facing views. No detached fragments. Leave generous transparent gutters around each full silhouette, including all tail tips, wing tips, feet, and crest. Do not zoom and do not let any shape cross into a neighboring cell. Each row cell centers at 1/6, 1/2, and 5/6 of image width. Keep at least one foot at the baseline 90% down its own cell at all times, especially the last pose, with the contact at x=52% of its cell. Do not draw the baseline.

Use precisely this six-cell pose order:
TOP LEFT: calm grounded neutral idle, stable lean, torso and extremities visibly relaxed but alert.
TOP CENTER: anticipation, weight pulled to the right, body coils while head/crest and forelimbs angle high, ready to extend left.
TOP RIGHT: largest reach to the left, visibly extending head/neck, left shoulder or wing thrust, clearly stretched into a leftward stance, left-facing head, strong silhouette, grounded hind foot.
BOTTOM LEFT: distinct low leftward follow-through after the reach, head sweeping slightly lower, hips or wings trail, weight stays left.
BOTTOM CENTER: visibly recovering from low position toward idle, lifting head, drawing limbs back while body stays left-facing, smooth return.
BOTTOM RIGHT: gentle startled recoil washing through the torso toward the RIGHT, weight falling back and head slightly high, one foot planted, ALREADY remains facing LEFT throughout, NOT rotated to the right.

Wing posture varies in a grounded attack-like sequence: neutral wing half folded, high wing canopy, extended left-forward wing from visible shoulder, then low sweeping left-forward wing, then half fold, then high backward swept recoil. Wing anatomy remains identical. The hind talon stays on ground.
```

### 沉岳玄武 · `world_black_tortoise`

- [靜態基準 `enemy-world_black_tortoise.webp`](../../../../../public/ink/spar/sil/enemy-world_black_tortoise.webp)
- [待機 0 · `enemy-world_black_tortoise-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-idle-0.webp)
- [待機 1 · `enemy-world_black_tortoise-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-idle-1.webp)
- [待機 2 · `enemy-world_black_tortoise-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-idle-2.webp)
- [待機 3 · `enemy-world_black_tortoise-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-idle-3.webp)
- [起手 0 · `enemy-world_black_tortoise-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-windup-0.webp)
- [起手 1 · `enemy-world_black_tortoise-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-windup-1.webp)
- [出手 0 · `enemy-world_black_tortoise-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-strike-0.webp)
- [出手 1 · `enemy-world_black_tortoise-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-strike-1.webp)
- [收招 0 · `enemy-world_black_tortoise-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-recover-0.webp)
- [受擊 0 · `enemy-world_black_tortoise-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-hit-0.webp)
- [受擊 1 · `enemy-world_black_tortoise-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_black_tortoise-hit-1.webp)

```text
Design BLACK TORTOISE, Xuanwu, the mythic Chinese turtle-serpent hybrid. Extremely broad heavy body with a high faceted dome shell with three or four large angular ridges along its top silhouette, a clearly visible wedge-shaped turtle head to the LEFT on a short mobile neck, four strong stout rough legs and exactly ONE serpent tail curling up from the right-rear of the shell and looped over the shell, the same slim raised snake head facing LEFT each time. The snake tail has a clean gap between sections of its curve; it is attached only at the root at rear-right. Make the snake recognizably secondary and small, with the turtle shell, head and paws remaining the main silhouette. Keep the shell mass, deep jagged rim, four paws, and serpent anatomy identical throughout. Do not add spikes along the shell's perimeter, dragons, horns, text, effects, extra heads and snakes, human figures, or scenery.

One professional two-dimensional bitmap animation keyframe atlas for a fantasy game. Use the attached image only for the graphic technique of flat solid black Chinese fantasy ink silhouettes, with crisply controlled edges and a highly legible mobile-size contour. Do not use any human anatomy or human subjects from the reference. The whole canvas is LANDSCAPE 3:2, exactly THREE equally wide SQUARE cells across and TWO rows, exactly SIX individual figures on TRUE TRANSPARENT alpha. No paper, no ground line or shadows, no text, no labels, no border, no cells drawn, no frame, no marks, no watermarks, no glow. Paint the figures black and opaque except for antialiasing on their silhouette edges. Strong readable silhouettes and folded anatomy, not fine scratch textures. Maintain the same creature model, fixed view, body size, exact anatomy and viewing angle. All orientations are left-facing side three-quarter, no frontal or right-facing views. No detached fragments. Leave generous transparent gutters around each full silhouette, including all tail tips, wing tips, feet, and crest. Do not zoom and do not let any shape cross into a neighboring cell. Each row cell centers at 1/6, 1/2, and 5/6 of image width. Keep at least one foot at the baseline 90% down its own cell at all times, especially the last pose, with the contact at x=52% of its cell. Do not draw the baseline.

Use precisely this six-cell pose order:
TOP LEFT: calm grounded neutral idle, stable lean, torso and extremities visibly relaxed but alert.
TOP CENTER: anticipation, weight pulled to the right, body coils while head/crest and forelimbs angle high, ready to extend left.
TOP RIGHT: largest reach to the left, visibly extending head/neck, left shoulder or wing thrust, clearly stretched into a leftward stance, left-facing head, strong silhouette, grounded hind foot.
BOTTOM LEFT: distinct low leftward follow-through after the reach, head sweeping slightly lower, hips or wings trail, weight stays left.
BOTTOM CENTER: visibly recovering from low position toward idle, lifting head, drawing limbs back while body stays left-facing, smooth return.
BOTTOM RIGHT: gentle startled recoil washing through the torso toward the RIGHT, weight falling back and head slightly high, one foot planted, ALREADY remains facing LEFT throughout, NOT rotated to the right.

Use the turtle head and serpent tail's neck as expressive extensions. The shell stays rigid (it can tilt very slightly), and the silhouette of each foot remains anatomically legible. Top-center is a compact withdrawal of the turtle neck and high lifted serpent. The top-right reach extends the turtle neck to LEFT, and serpent reaches in same direction neatly over the dome. Bottom-left neck is long near ground; bottom-middle retracted halfway; bottom-right withdraws and raises the head while facing LEFT.
```

### 雲角麒麟 · `world_qilin`

- [靜態基準 `enemy-world_qilin.webp`](../../../../../public/ink/spar/sil/enemy-world_qilin.webp)
- [待機 0 · `enemy-world_qilin-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-idle-0.webp)
- [待機 1 · `enemy-world_qilin-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-idle-1.webp)
- [待機 2 · `enemy-world_qilin-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-idle-2.webp)
- [待機 3 · `enemy-world_qilin-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-idle-3.webp)
- [起手 0 · `enemy-world_qilin-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-windup-0.webp)
- [起手 1 · `enemy-world_qilin-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-windup-1.webp)
- [出手 0 · `enemy-world_qilin-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-strike-0.webp)
- [出手 1 · `enemy-world_qilin-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-strike-1.webp)
- [收招 0 · `enemy-world_qilin-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-recover-0.webp)
- [受擊 0 · `enemy-world_qilin-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-hit-0.webp)
- [受擊 1 · `enemy-world_qilin-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_qilin-hit-1.webp)

```text
Create one native raster sprite concept sheet of the same Chinese mythological qilin in six storyboard poses. Crisp, intricately cut almost-solid near-black ink silhouette as in the attached wuxia graphics reference; the reference is for ink pacing, negative space and edge style only, DO NOT draw any person, human body or costume. The qilin is an unmistakably four-legged lithe slender Chinese dragon-deer with exactly ONE long upright slightly swept horn dead center, sinuous flared flame-like mane over neck and cheeks, narrow low legs with cloven hooves, a sturdy narrow quadruped body with very few outward raised jagged scales along back and haunches, and ONE long curled graceful ribbon-like tail with a pointed brushy tip. Keep horn, mane shapes, tail form, leg and torso dimensions identical from pose to pose, same camera size and full body in each small separated cell. Strong recognizable clean flat contours and clear negative gaps between legs. Views all toward the LEFT, body mostly side-on, head aiming left, four legs only, no wings, no mammals' paws on this one. Keep at least one hoof planted at the same local baseline per frame. One horizontal landscape canvas, exactly 3 columns × 2 rows equal square cells, composition ratio 3:2. No visible grid, instruction words, numbers, caption, ground or shadow, sprays, effects, paper, background gradient, furniture, fog, props, or borders. TRUE transparent alpha behind and between the figures. Leave generous transparent margins within each cell, enough for whole hooves, horn and full tail in every pose, never crossing cell boundaries. Exactly six poses and no extra sheet elements. Top left grounded calm neutral idle, head raised modestly; top middle crouches chest into tension with head raised and curled neck retaining its upward horn; top right stretches max length forward and low toward LEFT with front hoof reaching and rear hoof planted; bottom left follows through lower with front half descending and neck extending toward LEFT, front hoof planted; bottom middle recovers toward the original centered idle as torso lifts again; bottom right leans/recoils with weight over rear hoof and head toward the LEFT, neck slightly raised. Non-contact solo theatrical animal movement reference, clear graphic silhouettes for mobile. Render the entire body and tail in flat black ink only; use no interior line art, color, dust or glowing effects. Reuse the exact same animal identity and anatomy in every panel.
```

### 白澤山君 · `world_baize`

- [靜態基準 `enemy-world_baize.webp`](../../../../../public/ink/spar/sil/enemy-world_baize.webp)
- [待機 0 · `enemy-world_baize-idle-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-idle-0.webp)
- [待機 1 · `enemy-world_baize-idle-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-idle-1.webp)
- [待機 2 · `enemy-world_baize-idle-2.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-idle-2.webp)
- [待機 3 · `enemy-world_baize-idle-3.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-idle-3.webp)
- [起手 0 · `enemy-world_baize-windup-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-windup-0.webp)
- [起手 1 · `enemy-world_baize-windup-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-windup-1.webp)
- [出手 0 · `enemy-world_baize-strike-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-strike-0.webp)
- [出手 1 · `enemy-world_baize-strike-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-strike-1.webp)
- [收招 0 · `enemy-world_baize-recover-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-recover-0.webp)
- [受擊 0 · `enemy-world_baize-hit-0.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-hit-0.webp)
- [受擊 1 · `enemy-world_baize-hit-1.webp`](../../../../../public/ink/spar/sil/frames/enemy-world_baize-hit-1.webp)

```text
Create one native raster sprite concept sheet of one and the same Chinese mythical Baize mountain guardian in six storyboard poses. Crisp intricately cut almost-solid near-black ink silhouette as in the attached wuxia graphic reference; the reference is for ink pacing, edge quality and robust silhouette readability only. Do not draw humans, humanoids, costumes, hats or weapons. Baize is an unmistakably four-legged lion-bovine mythical beast, heavy and low with broad muscular shoulders and bovine withers, short sturdy quadruped legs with large paws, exactly TWO distinct smoothly curved dark horns rising backward from a recognizable lion-bovine head, heavy forehead and short lionlike nose, a thick flowing beard and furry mane clumps on cheeks, neck and shoulder. It has one distinctly bifurcated tail, dividing clearly towards midpoint into two thick curved branches, each ending in a fluffy tuft. Keep both horns, exact beard and mane, bifurcated tail and same large heavy build and anatomy across all six poses. No scales, no deer anatomy, no hooves, no wings, no extra limbs or eeriness, only rich outlined ink texture at the edge. Strong clean flat contours, readable negative gaps between the legs. Every head, snout and body clearly oriented LEFT at a consistent mostly profile camera angle. Keep at least one paw planted near the same local invisible baseline in all frames. One horizontal landscape exactly 3:2 canvas, 3 columns × 2 rows of equal square cells. No visible grid, captions, text, borders, ground, shadow, effects, paper, gradient, objects, dust or scenery. TRUE transparent alpha behind and between the figures. Exactly six full-body figures with generous blank gutters within each square; never cut off horns, paws or either branch of tail, never cross invisible cell boundaries. Top left calm grounded neutral idle, head left; top middle crouches into a held pose with head and beard slightly raised; top right reaches full length toward LEFT with extended low forelimb and a back paw planted; bottom left clearly lower forward follow-through as chest and snout descend, front paw planted, tail rising; bottom middle settles toward original upright idle and draws the forelimb closer; bottom right leans/recoils over rear paw towards the right while head facing left and beard remains readable. Non-contact solo theatrical animal movement reference, clean graphic silhouettes for small mobile display. Render entire creature and tail in flat black ink, without interior details, secondary color or motion effects. All six pictures should unmistakably look like the exact same very heavy creature.
```
