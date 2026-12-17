# 背景音樂 · AI 出曲 prompt（2026-12-17）

播放系統已經寫好（`src/audio/bgm.ts`、`data/redesign/bgmParams.ts`）。音檔放入 `public/audio/bgm/` 對應檔名就自動生效，唔使改程式。
未放嘅曲會自動用後備：首領→交手→鎮居、野外→同遊→鎮居、交手／主線／同遊→鎮居。即係**最少放 `home.mp3` 就有音樂**。

## 通用規格（每首都要）

- 純器樂，**冇人聲、冇歌詞、冇唸白**。
- 長度 2–3 分鐘，**可以無縫循環**：結尾同開頭同一個調、同一個速度、同一個能量，唔好淡出收尾、唔好大結束和弦。
- MP3，44.1 kHz 立體聲，160–192 kbps；每首唔超過 5 MB。
- 響度大約 −16 LUFS（各首聽落差唔多大聲；有差別可以喺 `bgmParams.ts` 嘅 `gain` 微調）。
- 用有商業授權嘅 AI 服務／方案出（例如 Suno、Udio 嘅付費方案），保留出曲紀錄。
- **唔好**寫明模仿任何現有遊戲、電影、劇集或歌手嘅配樂；只描述風格同樂器。

## 六首曲

### 1. `home.mp3` · 鎮居掛機（最重要，最常聽）

```text
Instrumental only, no vocals. Calm traditional Chinese ambient for an idle wuxia life-sim town screen.
Solo guqin melody with gentle dizi flute answering phrases, soft pipa plucks, light water stream and distant birds texture.
Pentatonic (gong mode), slow 70 BPM, peaceful, warm morning light over a riverside town with stone bridges and lanterns.
Sparse and unobtrusive so it can loop for hours without fatigue. No drums, no big climax.
Seamless loop: ends in the same key, tempo and energy as it begins. 2:30 length.
```

### 2. `combat.mp3` · 交手（演武、事件戰鬥、多人對戰）

```text
Instrumental only, no vocals. Energetic traditional Chinese martial arts battle music.
Driving taiko and Chinese war drums, fast pipa tremolo riffs, sharp erhu lead, bamboo percussion hits, short guzheng glissandos.
Minor pentatonic, 140 BPM, tense and heroic, sword duel on a stone courtyard.
Steady intensity throughout (no long intro, no fade-out ending) so it loops seamlessly. 2:00 length.
```

### 3. `boss.mp3` · 世界首領

```text
Instrumental only, no vocals. Epic and ominous traditional Chinese boss battle music.
Deep low drums and gongs, heavy suona calls, aggressive erhu and pipa ostinato, low male-choir-like drone made from instruments only (no voices).
Dark minor mode, 130 BPM, a whole martial world uniting against a fearsome bandit warlord on a misty mountain fortress.
Powerful but loopable: keep the same intensity at the end as at the start, no final hit. 2:30 length.
```

### 4. `story.mp3` · 主線劇情（千燈鎮）

```text
Instrumental only, no vocals. Emotional, nostalgic traditional Chinese story theme.
Expressive erhu melody over slow guzheng arpeggios, soft xiao (vertical flute) countermelody, very light string pad.
Pentatonic, 66 BPM, bittersweet: an old swordmaster's secret, old friends meeting after twenty years under a lantern festival night.
Gentle, intimate, no drums. Seamless loop, same key and mood at start and end. 2:30 length.
```

### 5. `live.mp3` · 同遊江湖（安全頻道：千燈鎮、市集、竹林）

```text
Instrumental only, no vocals. Lively but relaxed traditional Chinese teahouse and market music.
Plucky pipa and yangqin melody, playful dizi, light wooden clappers and small hand drum, a warm bustling town feel.
Major pentatonic, 96 BPM, friendly gathering of travellers chatting in a teahouse.
Even energy, no big ending, loops seamlessly. 2:30 length.
```

### 6. `wild.mp3` · 同遊野外（山道、客棧、黑風寨，可開紅）

```text
Instrumental only, no vocals. Tense, wary traditional Chinese wilderness music.
Low guqin harmonics, sparse ominous drum pulses, wind through bamboo, sharp occasional pipa stabs, a lonely xiao line.
Minor pentatonic, 88 BPM, dangerous mountain road at dusk where bandits and rivals may strike at any moment.
Suspenseful but not full combat; steady tension, loops seamlessly. 2:30 length.
```

## 交付同接入（俾出曲嘅人／Codex）

1. 揀每首最順耳、循環位冇「跳」嘅版本，必要時喺結尾剪到小節線再接返開頭試聽。
2. 存做上面檔名放入 `public/audio/bgm/`。
3. `npm run build`，開遊戲撳一下畫面：鎮居播 home；打開主線卷軸換 story；演武事件戰鬥換 combat；世界首領換 boss；同遊江湖換 live／wild。
4. 設定頁「音樂」開關同音量即時生效；收埋分頁會暫停。
5. 某首太大聲／太細聲：改 `data/redesign/bgmParams.ts` 對應 `gain`（0–1）。
6. 升版本號、redesign-scope 加一項、上線。
