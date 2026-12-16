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
