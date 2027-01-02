# Technical Preferences

<!-- Adopted for 江湖一生 · Jianghu Life Engine (Web) -->

## Engine & Language

- **Engine**: Web browser (Vite 6)
- **Language**: TypeScript (strict)
- **Rendering**: DOM + CSS（水墨主題）；無 WebGL 需求（MVP）
- **Physics**: N/A（人生模擬，非動作物理）

## Input & Platform

- **Target Platforms**: Web / Mobile browser (PWA)
- **Input Methods**: Touch, Mouse
- **Primary Input**: Touch
- **Gamepad Support**: None
- **Touch Support**: Full (420px phone frame)
- **Platform Notes**: GitHub Pages base path `/jianghu-life2/`；`VITE_BASE` for builds

## Naming Conventions

- **Types / Interfaces**: PascalCase（`LifeGameState`, `GameEvent`）
- **Variables / functions**: camelCase
- **Files**: camelCase or kebab for components（`InkPlayScreen.tsx`）
- **Events IDs**: snake_case（`life_birth`, `sect_recruit`）
- **Constants**: SCREAMING_SNAKE or exported const camelCase

## Performance Budgets

- **Target Framerate**: 60fps UI（無重模擬幀循環）
- **Bundle**: keep event catalog data-driven; avoid huge inline story strings in UI
- **Memory Ceiling**: browser tab（IndexedDB save size small）

## Testing

- **Framework**: Vitest
- **Minimum Coverage**: Event catalog Zod validation + engine determinism + requirements gates
- **Required Tests**: Seeded RNG, `applyChoice`, year advance, save roundtrip when changed

## Forbidden Patterns

- `Math.random()` inside simulation / event resolution（use `getRng()`）
- Hardcoding story branches in React components（use `data/events/catalog.ts`）
- Purple-glow generic AI landing aesthetics for branded surfaces（水墨方向）

## Allowed Libraries / Addons

- react, react-dom
- zustand
- zod
- vite, vitest
- @vitejs/plugin-react
- @supabase/supabase-js — 只限 `src/cloud/`（按需載入，見 `docs/architecture/adr-003-cloud-supabase.md`）
- animejs — DOM 介面動效，統一經 `src/ui/inkMotion.ts`（見 `docs/architecture/adr-004-anime-js-ui-motion.md`）
- three, gsap — 只限 `src/fx/highlight/`（按需載入，見 `docs/architecture/adr-002-highlight-fx-three-gsap.md`）

## Architecture Decisions Log

- Event-driven life engine (`core/life/*`) as V1 primary loop
- IndexedDB + localStorage fallback for saves
- ADR-002：高光時刻 3D 演出用 Three.js ＋ GSAP，lazy chunk

## Project-Specific Notes

- 五項屬性（根骨、悟性、福緣、魅力、膽識）已移除（2027-01-02）；`genGu` 等鍵名只係轉世天賦（氣血、內力、攻擊、防禦、暴擊）嘅存檔鍵
- Path aliases: `@core/*`, `@interfaces/*`, `@data/*`
