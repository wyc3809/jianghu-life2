---
name: tap-feel
description: "江湖未央點擊手感標準：加新掣、改按鍵回饋、做連撳玩法（修煉、抽卡、收成等）時用。講明邊類掣用邊級回饋、聲效、濺墨、飄字、連擊同頓悟點做，同埋唔准做嘅嘢。"
argument-hint: "[要加手感嘅畫面或掣]"
user-invocable: true
allowed-tools: Read, Glob, Grep, Write, Edit, Bash
---

# 點擊手感（玩家定案 2026-12-26，揀咗試玩版 C「爽快」）

參考點擊／放置類手遊：**每一下都即刻有回饋、數字會飄、連撳有節奏、隔一陣有一下大獎**。
但聲同畫面要守水墨宣紙風：古琴、木魚、墨跡，唔用電子聲、螢光、彩色粒子。

## 三級回饋（全遊戲自動套用）

全局由 `src/ui/pressFeedback.ts` 接管所有 `button`／`[role=button]`；等級由 `src/ui/pressPlan.ts` 判斷。

| 等級 | 幾時用 | 效果 |
|---|---|---|
| 輕（small） | 分頁、清單行、細字掣 | 壓暗、一點墨，唔縮放 |
| 一般（normal） | 大部分掣 | 縮到 .92，放手壓扁再拉長回正（squash & stretch），木魚聲 |
| 主要（firm） | 主要掣 `.ink-btn--primary`、抽卡、確認、`data-ink-weight="firm"` | 縮到 .9，彈到 1.05，聲較實，震動較強 |

- 彈性用 CSS 變數 `--ink-key-scale`、`--ink-key-sx`、`--ink-key-sy`（`src/ui/inkMotion.ts` `inkControlPress`），唔好自己寫 keyframes。
- 唔想郁嘅掣（地圖、演武台）加 `data-ink-stationary`。

## 連撳玩法（修煉同類）

用 `usePracticeJuice`（`src/components/ink/usePracticeJuice.ts`）＋ `src/ui/practiceJuice.ts`：

1. 掣加 `data-ink-juice`（全局就唔再疊木魚聲），`onPointerDown={juice.onPointerDown}`，`onClick={e => juice.tap(id, e.currentTarget, opts)}`。
2. 每下：指尖濺墨（`tap-core`／`tap-speck` 點陣圖）＋古琴短撥弦（`playInkPracticeNote(combo)`，按五聲音階隨連練逐粒升）。
3. store 結算完出 `practiceBurst`，飄字：數值合併（`mergeDeltaLines`，「武學＋2」「武學＋1」→「武學＋3」），扣錢細灰字。
4. 連練 1.4 秒內算一連（`PRACTICE_COMBO_WINDOW_MS`），畫面右邊顯示「×N 連練」。
5. 每 10 連（`PRACTICE_INSIGHT_EVERY`）＝**頓悟**：大印「悟」、卡片輕震、升階撥弦（`playInkAscend('rank')`）、收穫雙倍只收一次錢（核心 `insight` 參數）。
6. 唔彈結果卡；受傷、升階、學新武學、開戰等大事先至彈 `InkResultCard`。

## 規矩

- **唔准** SVG、canvas 畫粒子、螢光、彩色漸變、電子聲。墨跡一律用 `public/ink/art/fx/` 點陣圖。
- 特效圖層 `position:fixed; pointer-events:none`（`.ink-juice-layer`），**唔准推動版面**（見 `no-layout-shift.md`）。
- 減少動態（`motionReduced()`）時：唔濺墨、唔震、唔彈，只留飄字同聲。
- 遊戲數值只可以經 store 指令改；手感程式只做表現。
- 數字改喺 `data/redesign/practiceParams.ts`，唔好寫死喺組件。
- 改完要喺 320×568、390×844 連撳十下截圖，確認冇重疊、冇橫向捲動、頓悟印唔遮住「收下」掣以外嘅必要資訊。
