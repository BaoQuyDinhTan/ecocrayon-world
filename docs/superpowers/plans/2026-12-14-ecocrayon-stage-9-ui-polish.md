# ECOCRAYON WORLD — Stage 9 detailed plan: UI/UX and visual polish

**Entry:** `stage-8` tag (`6b60fdd`). **Exit:** `stage-9` tag only after the
both-size visual review, functional regression, accessibility checks, and the
stage gate. **Worktree:** isolated `ecocrayon-stage-9`.

## 1. Goal and hard rules

Turn the structurally sound Village Notebook UI into a cohesive, intentional
children's game interface. No new mechanics, rewards, copy meaning, save fields,
dependencies, or engine/game contracts. UI reads through `useActiveSave`,
`useSession`, `useGame`; writes through `applyActive`/`applyActiveEvent` or an
explicit store action. Preserve focus trap, Escape, focus restore, native
controls, reduced motion, and existing Vietnamese copy. New copy is allowed only
for a UI state that has no existing key (for example a Clear confirmation) and
goes in `copy.vi.ts`.

## 2. Debt ownership

Resolve or explicitly accept every item in `docs/design/VISUAL-DEBT.md`:

- **Resolve:** VD-06, VD-07, VD-09, VD-14, VD-15, VD-16, VD-20, VD-23, VD-26,
  VD-27, VD-28, VD-29, VD-30, VD-31 and VD-32.
- **Accept with evidence/reason:** VD-08 (no external font approval; fallback
  stack), VD-11 (real screen-reader speech and subjective feel cannot be proven
  automatically), VD-12 (both-size review is evidence, not a committed
  pixel-diff suite), VD-13 (Stage 10 reference-machine report), VD-18/19/22/24
  where the fix would change the camera ladder/process contract; record the
  remaining presentation risk and verify it does not block the journey.

## 3. Tasks

### U1 — Design foundations, title and avatar

- Refine `base.css`, `menus.css` and the new panel styles: paper grain, stronger
  ink hierarchy, 24 px large-panel radius, consistent 14/18/24 radii, 4/8/12/16/
  24/32 spacing, one dominant action per surface, visible 3 px focus.
- Title: recompose the cover (larger storybook title, paper panel, stamp row,
  existing subtitle only), keep one start/continue action.
- Avatar: fit the setup card at 720p, make the three preset cards read by
  silhouette, keep native radios and the 16-grapheme validation.
- Typography: retain the installed rounded/system fallback (no external font);
  record VD-08 as accepted for MVP.

### U2 — HUD, prompts, inventory and map

- Rebalance the top cluster: compact portrait/stats, one inventory strip, a
  quieter location sign, four tools with labels.
- Put the objective and proximity prompt in one low-centre stack with reserved
  space; guide stays to the right; controls row remains scannable.
- Improve the minimap contrast/legend and keep north-up pose/facing.
- Keep every anchor, target size, aria-live region and keyboard path.

### U3 — Panels, menus and responsiveness

- School: 3-column lesson layout at desktop, compact cards at 720p, feedback
  inline and visible without scrolling; preserve all three lesson controls.
- Studio: responsive 3:2 canvas capped by viewport height, compact palette/
  tools, heading/canvas/tools/close fit at 720p and 1080p; keep coordinates and
  save contract. Add a friendly two-step Clear confirmation (new copy keys).
- Gallery: tighter hang action, frame composition, sample art; practice input
  read-only; keep title bounds and event routing.
- Achievements/certificate: stamp/typography polish; certificate remains name +
  body + date; remove the mutable newest-painting title from the certificate or
  show it only as an explicitly non-frozen caption.
- Pause: one primary `Chơi tiếp`, quieter achievements/certificate actions.
- Practice choice: real two-action layout with clear normal/practice hierarchy.
- Gallery practice/certificate: no durable writes; preserve all tests.

### U4 — Feedback, motion, accessibility and camera polish

- School: success chime (`correct` SFX), star flight/confetti, soft retry wobble;
  icon + text remains; reduced motion removes travel/wobble.
- Add a DOM reward flight when the factory box or a new badge/star lands, so
  hand-offs read from the 3D station to the HUD; reduced motion shows the final
  state instantly.
- Studio Clear confirmation; save status remains live.
- Reorder the world so CameraRig resolves the obstruction before Player hides
  (fix the one-frame avatar at the closest rung) without changing the ladder.
- Factory labels: smaller/lower/inward-aligned at 1280 so the HUD does not
  cover the current station; no station-point/collision change.
- Accessibility: verify tab order, focus trap/restore, labels, aria-live, 200%
  zoom, reduced motion; document accepted gaps (VD-11).

### U5 — Final both-size acceptance and exit

- Capture every screen/state at 1280×720 and 1920×1080: title, avatar, HUD,
  school, garden, factory, studio, gallery, achievements, certificate, pause,
  settings, bag, practice choice, reward feedback.
- Re-run `npm run verify`, full `chromium-hooks` E2E, `npm run audit:assets`,
  `git diff --check`; update debt register/PROGRESS/plan; independent whole-stage
  review; tag `stage-9`.

## 4. Acceptance checklist

- [x] No gameplay/reward/save/collider/anchor/camera-ladder/input change.
- [x] VD-06/07/09/14/15/16/20/23/26–32 resolved; remaining debt accepted with a
      reason and evidence.
- [x] Title/avatar, HUD, school, studio, gallery, achievements, certificate,
      pause, settings and bag fit both sizes without clipped primary actions.
- [x] Feedback includes sound + visible motion, with reduced-motion fallback.
- [x] Keyboard-only path, focus trap/restore, labels, live regions and 200% zoom
      checked; no console errors.
- [x] Unit/component/E2E/typecheck/lint/coverage/build/audit green.
- [x] Independent whole-stage review clean before the tag.
