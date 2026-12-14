# ECOCRAYON WORLD — Stage 11 report

**Status:** Stage 11 release candidate; automated acceptance gates green, human
aesthetic acceptance and real-GPU performance certification remain pending.
**Branch/worktree:** `ecocrayon-stage-11` in
`/home/asamai/.local/share/opencode/worktree/stage-11/ecocrayon-stage-11`.
**Baseline:** `stage-10` (`983cc56`), backed up to private GitHub
`https://github.com/BaoQuyDinhTan/ecocrayon-world` before Stage 11 started.
**Release action:** after the final automated gate the release commit is
pushed to `ecocrayon-stage-11`, tagged `stage-11`, and opened as a draft PR into
`main`; the PR must not be merged.

## 1. Outcome summary

| Area | Status | Notes |
|---|---|---|
| 11A collision/movement | Completed | Model-derived solids/walkables/steps, substepped solver, derived Y, route BFS, debug overlay, real-input browser contact/step tests. |
| 11B camera | Completed | Model blockers + factory keep-inside/ceiling, 3-ray finite radius/clearance, avatar hide, enclosure grid + 360° browser tests. |
| 11C geometry | Completed | Closed school gables/soffit, opaque factory ceiling/beams/skylights, raised exterior shell matching interior. |
| 11D school UX | Completed | One lesson at a time, 1/3–3/3 progress, large carrot art, direct colour fill, unlabelled silhouette choices with accessible names, completion stamp. |
| 11E factory UX | Completed | No persistent Drei Html labels; compact 3D beacons; left contextual 8-row process board with station glyphs/checks and current education line. |
| 11F studio UX | Completed | Large wooden-framed responsive 3:2 canvas, 18 rem grouped tool rail, labelled 4×2 colours, brush dots, eraser/undo/clear, footer visible at 720p. |
| 11G gallery UX | Completed | Exhibition wall with dominant player frame/ribbon/plaque and smaller labelled samples; completed gallery opens read-only visitor mode. |
| 11H visual refinement | Partially completed | Character, materials/lighting, landmark facades, canvas-text signage, vegetation, HUD hierarchy/icons/panel chrome implemented, reviewed and evidenced; deeper art polish/character animation and residual cosmetic intersections remain recorded debt. |
| Evidence E01–E14 | Completed | All 14 defects have supplied before evidence and final after evidence at 1280×720 and 1920×1080 (see §2). |
| Automated gates | Completed | Final results in §5. |
| Human aesthetic acceptance | Unverified | Requires human review of the demo/evidence at both desktop sizes. |
| Real-GPU performance certification | Unverified | Software-GL sample recorded in `docs/perf-report.md`; reference-machine run still required. |

All approved functional constraints remain intact: save key/schema v1 unchanged
(`positions.*.y` stays 0; runtime Y derived), painting key/WebP/limits unchanged,
rewards via `award`/`advance` only, practice isolation byte-identical for
school/garden/factory/studio, gallery visitor mode read-only, no new dependency,
asset, font or external file, all Vietnamese copy in `src/game/data/copy.vi.ts`.

## 2. E01–E14 resolution matrix

| ID | Defect | Resolution | Before → After evidence |
|---|---|---|---|
| E01 | School open roof/gable | Closed triangular gable ends, soffit, front roof oculus, corner boards, warm facade; `LỚP HỌC` signboard. | `before/E01-school-roof-gable.png` → `after/E01-school-roof-gable-{1280x720,1920x1080}.png` |
| E02 | School entrance step clipping | Two-riser walkable stack aligned to door; real step traversal. | `before/E02-school-door-step*.png` → `after/E02-school-door-step-{1280x720,1920x1080}.png` |
| E03 | Three-column school UI | Sequential single lesson, progress `Bài 1/3`–`3/3`, large carrot, direct colour fill, unlabelled silhouettes/aria labels, completion stamp; classroom-board header. | `before/E03-school-three-columns.png` → `after/E03-school-{lesson1,lesson2,lesson3,complete}-{1280x720,1920x1080}.png` |
| E04 | Garden container/can clipping | Descriptor solid matches body/spout; approach anchor and route verified by real input. | `before/E04-garden-watering-can*.png` → `after/E04-garden-watering-can-{1280x720,1920x1080}.png` |
| E05 | Factory exterior crate clipping | Descriptor solid + exact render; route/contact proof. | `before/E05-factory-crate*.png` → `after/E05-factory-crate-{1280x720,1920x1080}.png` |
| E06 | Open factory roof/sky | Opaque ceiling, timber beams, frosted skylights; exterior roof deck/wall raised to 4 m; opaque wall head closes the gap above the exit door to the ceiling; camera ceiling matches shell. | `before/E06-factory-open-roof.png` → `after/E06-factory-ceiling-{1280x720,1920x1080}.png` |
| E07 | Camera escapes factory/void | Model-derived blockers, factory keep-inside volume/ceiling, fully closed door wall head, 3-ray radius + clearance, 360° orbit/pitch tests and frame sequences. | `before/E07-factory-camera-outside.png` → `after/E07-factory-camera-enclosure-{1280x720,1920x1080}.png`; `after/sequences/E07-camera-orbit-{1280x720,1920x1080}/frame-01..08.png` |
| E08 | Eight persistent labels | Removed all Drei Html station labels; compact 3D rings; left contextual 8-step rail with station glyphs, done checks, `aria-current`, one polite live region and current lesson line. | `before/E08-factory-labels.png` → `after/E08-factory-labels-{1280x720,1920x1080}.png` (coherent factory-chapter 3/8 save) |
| E09 | Factory wall penetration | Model wall solids, interior clamp and door stop; real contact route. | `before/E09-factory-wall*.png` → `after/E09-factory-wall-{1280x720,1920x1080}.png` |
| E10 | Studio bench clipping | Descriptor paintbench/planter aligned; real contact route. | `before/E10-studio-bench*.png` → `after/E10-studio-bench-{1280x720,1920x1080}.png` |
| E11 | Small studio canvas/flat tools | Large framed 3:2 canvas, 18 rem grouped rail, labelled 4×2 colours with selected check, brush dots/labels, semantic eraser/bin icons, pinned save/close footer fully visible at 720p. | `before/E11-studio-canvas.png` → `after/E11-studio-canvas-{1280x720,1920x1080}.png`; `after/E11-studio-drawing-{1280x720,1920x1080}.png` |
| E12 | Gallery bench/planter clipping | Descriptor bench/planter/columns aligned; real contact route. | `before/E12-gallery-bench*.png` → `after/E12-gallery-bench-{1280x720,1920x1080}.png` |
| E13 | Generic gallery modal | Warm exhibition wall, large framed player work/ribbon/plaque, two smaller labelled samples, compact form/actions, gallery facade mural/plaque/lintel. | `before/E13-gallery-modal.png` → `after/E13-gallery-modal-{1280x720,1920x1080}.png` |
| E14 | Gallery practice contradiction | Completed gallery prompt `Tham quan phòng tranh` opens read-only visitor wall directly (no practice choice, hang form or durable write). | `before/E14-gallery-practice.png` → `after/E14-gallery-visit-prompt-{1280x720,1920x1080}.png`, `after/E14-gallery-visitor-{1280x720,1920x1080}.png` |

Additional 11H evidence: `after/landmarks/` (plaza + five landmarks both sizes),
`after/player/` (front/back/walk both sizes),
`after/sequences/H1-player-walk-{1280x720,1920x1080}/frame-01..06.png`.
Full matrix, capture method, waiver and limits:
`docs/design/evidence/stage11/README.md`.

## 3. Stage 11H visual refinement detail

- **Character:** warm skin/shade/hair tokens; refreshed face (eye highlights,
  brows, cheeks, nose, smile); refined leaf/cloud/sun hats and fringe; shirt
  sleeves with bare forearms/hands; apron straps/crayon pocket; back pigment
  patch; rounded shoes with soles; pure `motion.ts` walk/idle/turn/cheer with
  grounded stance compensation and reduced-motion snap; two-layer contact
  decal. Presets and `PLAYER_HEAD_HEIGHT` contract preserved.
- **Environment/materials/lighting/signage:** calmer audited ground/meadow
  tokens, warmer key/fill balance and adjusted shadow bias/normal bias; fuller
  varied broadleaf canopies; visible pale-blue window glass with cream
  crossbars and panelled doors; school gable oculus/corner/soffit trim; factory
  string course/pilasters/downpipes; studio fascia/wax pennants; gallery
  lintel/frieze/storybook canvas mural; garden pitched arbor/vines/signpost;
  code-generated copy-key signboards `LỚP HỌC`, `KHU VƯỜN`, `XƯỞNG BÚT MÀU`,
  `XƯỞNG VẼ`, `PHÒNG TRANH`. No collision/anchor/model changes.
- **HUD/icons/panels:** dominant sun-paper objective, connected 56 px action
  toolbar, quieter map/controls/player card, 18/24/32 hierarchy; original
  station glyphs (tray/drop/knife/sun/grind/mix/mould/box) in rail and prompts
  plus eraser/bin/speaker icons replacing mismatched glyphs; classroom-board
  school header, easel/paper studio with framed canvas and fully visible footer
  at 720p, process-board rail, exhibition-wall gallery.
- **Review-driven corrections:** closed the factory wall head above the exit
  door to the ceiling; removed an 11H gallery bar that crossed the doorway and
  inset facade trim protrusions; fixed school button-size specificity
  (≥64 px word/colour, ≥160 px silhouette targets), added the human-colour
  wrong-answer fill/retry/snap-back and happy face, moved focus to each new
  lesson and completion status with visible focus rings; widened the 1920 studio
  workspace to a 19 rem rail with a 900×600 canvas and added its bounding-box
  E2E; recaptured E01 from a wider raised pose, refreshed E02/E04/E05/E09/E10/
  E12 from the final build, used a coherent factory-chapter 3/8 save for
  E06/E07/E08, captured moving walk evidence, renamed E14 visitor output, and
  staged persistence/revisit garden/factory routes around the solids.
- **Runtime warnings:** `PCFSoftShadowMap` removal warning fixed with
  `shadows="percentage"` (maps to supported `THREE.PCFShadowMap`). The
  `MachineFx` key warning root cause was the jsdom test's JSX-dev mock marking
  static children as non-static; the mock now preserves `isStaticChildren` and
  asserts zero console errors. Browser evidence capture logs no project
  warnings. Remaining `THREE.Clock` deprecation comes from
  `@react-three/fiber` 9.8.2 internals against three r187 (upstream; no
  dependency change approved).

## 4. Root causes and architectural decisions

- Approved spec:
  `docs/superpowers/specs/2026-12-14-ecocrayon-stage-11-design.md`.
- Plan:
  `docs/superpowers/plans/2026-12-14-ecocrayon-stage-11-plan.md`.
- Root-cause analysis:
  `docs/superpowers/plans/2026-12-14-ecocrayon-stage-11-root-cause-analysis.md`.
- Key approved decisions: engine-owned model as collision/camera authority;
  derived Y with no save schema change; direct colour click instead of drag;
  gallery visitor semantics for completed revisits; reopened Stage 8/9 visual
  baseline for Stage 11H; no new assets/dependencies/fonts; canvas-text signs
  from copy keys.

## 5. Verification against the final source

- **Unit/integration:** 78 files / 857 tests passed
  (`NODE_OPTIONS=--no-experimental-webstorage npm test`).
- **`npm run verify`:** typecheck, lint, coverage and production build passed;
  coverage 99.09% statements / 96.82% branches / 100% functions / 99.86% lines;
  production build JS 385.94 kB gzip, CSS 10.67 kB gzip.
- **Full Playwright:** 47/47 passed in 28.2 min on the final source (45
  `chromium-hooks` + 2 `production`, including `prod-hooks.spec.ts`); one worker,
  software GL, including full journey, collision/steps/camera, practice/visitor
  isolation, persistence, accessibility, studio both-size fit and production
  hook isolation.
- **Focused browser suites:** studio 10/10 (including both-size canvas/rail/
  footer fit), persistence 4/4, journey-school 1/1, revisit 1/1, collision+
  steps 14/14 (recapture run with `CAPTURE_EVIDENCE=1`), camera 2/2, gallery
  2/2, factory 4/4, garden 2/2, full journey 1/1. The final full-suite run
  above re-executes every scenario on the final source.
- **Evidence capture:** `scripts/stage11-evidence.mjs` captured 15 production
  sessions cleanly with zero project console warnings, including E01/E03/E06/
  E07/E08/E11/E13/E14 both-size after sets, landmark/player overview sets and
  E07/H1 frame sequences; collision/steps E2E refreshed E02/E04/E05/E09/E10/E12
  from the final build.
- **Asset audit:** `npm run audit:assets` → `ok: 0 errors`.
- **Bundle check:** `npm run check:bundle` → 387.6 kB gzip total (budget 6 MB).
- **Benchmark (`docs/perf-report.md`):** software GL village 108 draw calls /
  46,794 triangles, factory 101 draw calls / 7,970 triangles; hooks-build
  transfer 393.0 kB gzip, production 387.6 kB gzip; over the 80-call warning
  (accepted debt), **not** real-GPU certification.
- **Final checks after evidence refresh:** `npm run verify` (78/857),
  `npm run audit:assets` (0 errors), `npm run check:bundle` (387.6 kB gzip)
  and `git diff --check` all clean.
- **Independent review:** a fresh reviewer audited the whole Stage 11 branch
  and found 1 Critical + Important issues in the first 11H pass (factory sky
  hole above the exit door, gallery doorway bar, school target/retry/focus,
  studio 1920 size, evidence freshness/framing/fixture, doc accuracy, route
  staging). All were fixed, affected unit/focused E2E/evidence rerun, and the
  same reviewer's re-check confirmed C1 and I1–I4/I6 resolved with only docs
  lines remaining, which were then corrected. No open Critical/Important
  findings remain.

## 6. Known limitations and remaining debt

- **Human acceptance pending:** subjective child feel, aesthetic sign-off and
  real screen-reader speech require a human reviewer; see
  `docs/MANUAL-ACCEPTANCE.md` §8.
- **Real-GPU performance pending:** the benchmark is headless software-GL;
  reference-machine frame time/FPS/heap/draw-call certification has not been
  performed.
- **Draw calls over 80 warning:** 108 village / 101 factory; recorded in
  `VISUAL-DEBT.md` and `docs/perf-report.md`; candidate reductions are sign/mural
  texture atlasing, player detail mesh simplification and deeper static batching.
- **Character/art polish beyond Stage 11 scope:** deeper hand-authored mesh/
  cloth/hair/foot-IK animation, richer material/lighting art direction and some
  residual cosmetic factory trim/storage overlaps remain future polish.
- **Node 26 local environment:** plain `npm test` needs
  `NODE_OPTIONS=--no-experimental-webstorage` for jsdom/localStorage in this
  host; CI Node 22 is unaffected.
- **Software-GL E2E adjustments:** longer wall-clock ceilings and `trace: off`
  for collision/steps/camera avoid host timeouts/teardown races without
  weakening assertions; route staging does not bypass collision checks.
- **Upstream warning:** `THREE.Clock` deprecation from R3F 9.8.2 against three
  r187 remains until a dependency update is approved.
- **Evidence waiver:** exact same-pose Stage 10 recapture waived (Stage 10 lacks
  post-fix hooks); supplied human before screenshots remain authoritative.

## 7. How to run

```bash
npm ci
npm run dev
npm run build
npm run preview
NODE_OPTIONS=--no-experimental-webstorage npm run verify
npx playwright test
npm run audit:assets
npm run check:bundle
npm run benchmark
npm run build && node scripts/stage11-evidence.mjs
```

GitHub: https://github.com/BaoQuyDinhTan/ecocrayon-world (private). Work is on
`ecocrayon-stage-11`; the `stage-11` tag and draft PR into `main` are published
after the final gate. Do not merge the PR until human acceptance and real-GPU
certification are complete.
