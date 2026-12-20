# 分工（玩家規則，2026-12-20）

- **Claude Code**：數值、系統、遊戲邏輯、平衡、存檔、伺服器、測試同上線流程。
  介面只做接駁同排版（例如直達入口、統一樣式），唔自己畫圖。
- **Codex**：美術（插畫、人物、武學卷軸、圖示等 AI 生圖）。
  需要新圖時，Claude 寫 prompt 交 Codex（放 `production/prompts/`），圖到手後先由 Claude 接入遊戲。
- 唔好用程式畫圖代替美術（見 `no-svg-game-art.md`）。
