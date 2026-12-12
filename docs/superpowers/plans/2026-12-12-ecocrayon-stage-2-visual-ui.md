# Stage 2 Village Notebook UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the approved paper, ink and wax interface for Stage 2 in a separate `stage-2-visual-ui` checkpoint.

**Architecture:** Keep the DOM HUD and menus in `ui/`; use `app/screens.tsx` and `PanelHost.tsx` only for compositional changes. Share CSS-only notebook tokens, original inline SVG UI glyphs, and existing UI primitives; renderer palette, camera contracts and world remain unchanged.

**Tech Stack:** Existing React, TypeScript, CSS, Vitest/jsdom, Playwright/Chromium.

**Spec:** [Art direction](../../design/ART-DIRECTION.md), [design system](../../design/DESIGN-SYSTEM.md), [visual proposal](../../design/VISUAL-REFINEMENT.md) and its [mockups](../../design/mockups/index.html); [Stage 2 UX v2 amendment](../specs/2026-12-12-ecocrayon-stage-2-ux-v2-design.md) is authoritative for behavior.

## Global Constraints

- Existing `ecocrayon-stage-2` worktree. Preserve `stage-2`=`f17ab85`, `stage-2-ux`=`942b4da`, `stage-2-ux-v2`=`c6712e6`; no merge or Stage 3.
- No imports of external assets/fonts, dependencies, asset pipeline edits, 3D character, visual geometry, lighting, camera engine, collision, persistence or quest edits. Original inline SVG is UI code, no new shipped asset files. Keep existing palette exports and 3D asset registry intact.
- All player-facing Vietnamese stays in `src/game/data/copy.vi.ts`; guide lines ≤12 words. Keep existing strings except add Settings category labels `Âm thanh` and `Trò chơi` as approved. Use installed rounded/system font fallbacks.
- Preserve renderer freeze, Pointer Lock ownership and capture/confirm behavior, v1 settings, restart, proximity gating, minimap projection/cadence, accessibility names, and effective OS/saved reduced motion.
- Notebook controls remain native and styled. ≥56 px main targets; 3 px visible focus; ≥4.5:1 normal text and ≥3:1 meaningful non-text; no color-only state. Preserve existing regression assertions. Moving a control behind a tab can change how tests reach it, not what existing tests verify.

## Review Focus

1. Free-look while a HUD control is focused, lock release on panel open, subsequent Escape Pause; Task 1 checks capture markup without replacing the callback, Task 4 exercises real capture.
2. Hidden controls during modal wrapping, tab descriptor/ID consistency and preference writes; Task 2 exercises focus and storage bytes.
3. Movement/orbit reads and unlocked/locked prompt visibility with taller HUD; Task 1 checks equal-scale markers and existing shell regressions; Task 4 checks spatial clearance in Chromium.
4. Empty/filled bag, long Vietnamese nicknames, status text, and small viewports; Tasks 1, 3 and 4 verify meaningful labels and no overlap.
5. Avatar Enter/Escape and fallback held Enter return, including focus restoration; Task 3 preserves the existing shell keyboard assertions, Task 4 checks real browser.

## Task 1 — Notebook foundation, HUD and mouse-look

**Files:** `src/styles/base.css`, `src/styles/hud.css`, optional `src/styles/notebook.css` loaded from `main.tsx`; `src/app/screens.tsx`; `src/ui/common/NotebookIcon.tsx`; `src/ui/hud/{StatsBar,HudActions,ControlsReminder,InventoryStrip,MiniMap,InteractPrompt,ObjectiveBar,GuideBubble}.tsx`; `tests/unit/app/{shell,cameraHud}.test.tsx`.

**Interface:** `NotebookIcon({name, className?})` exports a typed set of original decorative inline glyphs (inventory, tool, map/lock, book, mouse, pause, arrow, and preset symbols) with `aria-hidden`; no label from icon. Preserve formatting exports in `StatsBar`/`InventoryStrip`, public map helpers, `.hud-camera` and current capture status messages. A shared inventory visual modifier may be used by Task 3.

- [x] Add failing shell/HUD assertions for an illustrated capture button with accessible unchanged name and an illustrated confirmed-lock status with an Esc keycap. Assert no extra live announcement and no capture in drag mode; keep actual requests, stale state and Escape assertions.
- [x] Run `npm test -- tests/unit/app/cameraHud.test.tsx tests/unit/app/shell.test.tsx tests/unit/ui/formatStats.test.ts`; observe missing visual semantics and retain the baseline tests.
- [x] Implement approved token system and shared restyled buttons/card/focus/keycaps. HUD: paper portrait and placard, right rewards/item cluster and one row of four tools, unobstructed center, low objective/prompt, labeled map with distinct player/locks, guide and compact keyboard row. Preserve normal canvas hits, action semantics, positive feedback, SVG projection/yaw/DOM ID and muted/fallback copy. Capture stays the same synchronous native button path (no new sound behavior). Use CSS-only spacing/adaptation and reduced motion.
- [x] Run focused suites, full `npm test`, typecheck/lint/diff. Capture a 1280×720 HUD preview for comparison, commit scoped code/tests, and obtain independent spec/code-quality review.

## Task 2 — Accessible notebook Settings tabs

**Files:** `src/ui/screens/Settings.tsx`, `src/styles/hud.css` or scoped Settings stylesheet, `src/game/data/copy.vi.ts`, `tests/unit/ui/settings.test.ts`, `tests/unit/app/shell.test.tsx`. Keep tabs local to Settings; use existing `PanelShell`/focus trap.

**Interface:** categories `Cách nhìn` (default), `Âm thanh`, `Trò chơi`; active tab maps via stable IDs to exactly one visible panel, with one sequential tab stop. Left/Right wrap, Home/End select/focus first/last (automatic activation). Native radio, range, and checkbox remain. Existing camera mode/sensitivity, mute/volume, motion, and restart behaviors unchanged. Close shared across tabs; restart confirm/cancel stay within `Trò chơi` and cannot fire from another tab.

- [ ] Add failing tests for default active tab and association; ArrowLeft/Right wrap and Home/End, focus staying visible, hidden controls absent from trap, no save write on tab navigation, existing close restoring opener. Update old test navigation only where categories move the same controls, preserve all save/reset/assertion coverage including app shell world pose.
- [ ] Run `npm test -- tests/unit/ui/settings.test.ts tests/unit/app/shell.test.tsx`; require expected red.
- [ ] Implement accessible categories in `Settings`, styled native toggles/sliders/radio cards and readouts; use current setters/dispatch methods, do not modify persistence or Pointer Lock. Visible keyboard focus and scrollable modal at zoom. Use the approved two new copy keys.
- [ ] Run focused and full suites, typecheck/lint/diff. Capture both sizes of Settings with all categories reachable; commit and independently review.

## Task 3 — Notebook menus and inventory

**Files:** `src/ui/screens/{BagPanel,Pause,Title,AvatarSetup}.tsx`, `src/ui/common/{PanelShell,AvatarBadge}.tsx`, original inline title illustration component under `src/ui/`, `src/app/PanelHost.tsx`, `src/styles/{base,hud}.css` or owned stylesheet, `tests/unit/app/shell.test.tsx` and `tests/unit/ui/settings.test.ts` as needed.

**Interface:** optional decorative stamp/variant on `PanelShell` without focus/close API changes. Bag preserves inventory, rewards and painting metadata. Title preserves one Start/Continue action; AvatarSetup preserves nickname, three IDs and native inputs. Match approved original cover illustration with inline self-authored code geometry, never a world/CSS screenshot/import or additional canvas.

- [ ] Add failing accessible/visible-state tests at real app entry points for distinctive preset/selected presentation or shared item slots and labelled dialogs, with existing Start/Continue, nickname and focus/return assertions unchanged.
- [ ] Run focused shell, UI and profile suites for expected red.
- [ ] Implement paper slot inventory with readable 0/1, distinct Pause and fallback stamp/return cards, split cover and three distinct original 2D portrait cards using shared glyphs and tokens. Preserve existing focus trap, auto-focused actions and repeated Enter guard; keep the built-in 3D presets untouched.
- [ ] Run focused and full suites, typecheck/lint/diff; compare at both desktop sizes, commit and independently review.

## Task 4 — Integrated acceptance and tag

**Files:** `docs/PROGRESS.md`, this plan, `docs/design/{ART-DIRECTION,DESIGN-SYSTEM,VISUAL-REFINEMENT}.md`; SDD ledger stores review and browser evidence. No unrelated test-harness/product additions.

- [ ] Capture matched Playwright screenshots of implemented and approved mockups at 1280×720 and 1920×1080 (HUD including guide/proximity, Settings tabs, free-look idle/active, minimap, bag, Pause, fallback, title/avatar). Compare composition, targets, glyphs, focus, readable text and stable layout in a **separate** visual-quality review; record measured discrepancies and disposition. Live 3D remains the original stage scene.
- [ ] Run trusted browser regressions for profile/reload and restart, unlocked fallback and lock denial, minimap movement/orbit, HUD menus and keyboard tabs, actual native Pointer Lock plus first/second Escape and reopen/no recapture, sensitivity, camera-relative movement/zoom and obstruction. Preserve current reduced-motion path. No synthetic-only proof for lock.
- [ ] Run `npm run verify`, `npm run audit:assets`, diff checks and whole-pass independent spec/code review. Resolve issues before tagging. No Stage 2 committed Playwright specs exist; don't substitute exploration for a future committed suite.
- [ ] Record approvals, checks, screenshots, limitations, and commits in plan/ledger/progress/design docs. Verify the existing tag SHAs, commit the checkpoint and create `stage-2-visual-ui` only if all gates pass. Preserve worktree for manual visual review.
