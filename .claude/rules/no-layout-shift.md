# Opening something must never move anything else (player rule, 2026-12-16)

The player has asked for this more than once. It is a hard rule:

- Any expandable detail, popover, menu, tooltip, sheet or panel the player opens
  must be a **popup** (`InkModal` / portal overlay, `position: fixed` / `absolute`
  above the page). It must NOT be an in-flow expansion (`<details>`, height
  toggles, inserted rows) inside the home screen, task dock, person panel or any
  persistent layout.
- Opening or closing it must not resize, shrink, push, bounce or re-layout the
  spar stage (演武台), icons, bars, buttons, character or equipment slots.
- Verify by comparing bounding boxes of the surrounding elements before and
  after opening (Playwright `boundingBox()` at 320×568, 390×844, 430×932).

## Page zoom is forbidden (player rule, 2026-12-20)

The game must never zoom, shrink or offset like a web page on a phone.

- Keep the viewport meta `maximum-scale=1, user-scalable=no` in `index.html`.
- Keep `installNoZoom()` (`src/ui/noZoom.ts`) running: it blocks iOS pinch gestures.
- Every `input`, `textarea` and `select` must render at 16px or larger, or iOS zooms on focus.
  Do not override the global 16px floor in `src/styles.css`.
- Never add pinch-to-zoom features to the game.
