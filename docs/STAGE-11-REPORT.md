# ECOCRAYON WORLD — Stage 11 report

**Status:** Stage 11 post-RC human-acceptance fix round complete on the branch;
local automated gates green, human aesthetic acceptance and real-GPU
performance certification remain pending.
**Branch/worktree:** `ecocrayon-stage-11` in
`/home/asamai/.local/share/opencode/worktree/stage-11/ecocrayon-stage-11`.
**Baseline:** `stage-10` (`983cc56`), backed up to private GitHub
`https://github.com/BaoQuyDinhTan/ecocrayon-world` before Stage 11 started.
**Release action:** the original Stage 11 RC commit (`2785249`) and lightweight
tag `stage-11` are preserved. Post-RC fixes are committed locally as new
commit(s) on `ecocrayon-stage-11`; the existing draft PR into `main`
(`https://github.com/BaoQuyDinhTan/ecocrayon-world/pull/1`) remains open and
unmerged. Repository Actions is active while the monthly free-minutes quota is
nearly exhausted, so the branch push/PR update is withheld to avoid triggering
automatic CI runs until the quota allows; no workflow was manually triggered,
edited or disabled and history was not rewritten.

## 1. Outcome summary

| Area | Status | Notes |
|---|---|---|
| 11A collision/movement | Completed | Model-derived solids/walkables/steps, substepped solver, derived Y, route BFS, debug overlay, real-input browser contact/step tests. |
| 11B camera | Completed | Model blockers + factory keep-inside/ceiling, 3-ray finite radius/clearance, avatar hide, enclosure grid + 360° browser tests. |
| 11C geometry | Completed | Closed school gables/soffit, opaque factory ceiling/beams/skylights, raised exterior shell matching interior. |
| 11D school UX | Completed | One lesson at a time, 1/3–3/3 progress, large carrot art, direct colour fill, unlabelled silhouette choices with accessible names, completion stamp. |
| 11E factory UX | Completed | No persistent Drei Html labels; compact 3D beacons; left contextual 8-row process board with station glyphs/checks and current education line. |
| 11F studio UX | Completed | Large wooden-framed responsive 3:2 canvas, 19 rem grouped tool rail at both target sizes after post-RC, labelled 4×2 colours, brush dots, eraser/undo/clear, footer visible at 720p without scroll. |
| 11G gallery UX | Completed | Exhibition wall with dominant player frame/ribbon/plaque and smaller labelled samples; completed gallery opens read-only visitor mode. |
| 11H visual refinement | Completed for approved scope | Character, materials/lighting, landmark facades, canvas-text signage, vegetation, HUD hierarchy/icons/panel chrome implemented, reviewed and evidenced. |
| Post-RC human-acceptance fixes | Completed on branch | Character continuity/hair, school roof/gable closure, garden signboard/typography, door/window/barrel/factory-corner/studio-door edge glitches, studio text readability, and Continue vs New Game/restart avatar selection. Local gates green; human/real-GPU acceptance pending. |
| Evidence E01–E14 | Completed | All 14 defects have supplied before evidence and final after evidence at 1280×720 and 1920×1080 (see §2). |
| Automated gates | Completed | Final results in §5. |
| Human aesthetic acceptance | Unverified | Requires human review of the demo/evidence at both desktop sizes. |
| Real-GPU performance certification | Unverified | Software-GL sample recorded in `docs/perf-report.md`; reference-machine run still required. |

All approved functional constraints remain intact: save key/schema v1 unchanged
(`positions.*.y` stays 0; runtime Y derived), painting key/WebP/limits unchanged,
rewards via `award`/`advance` only, practice isolation byte-identical for
school/garden/factory/studio, gallery visitor mode read-only, no new dependency,
asset, font or external file, all Vietnamese copy in `src/game/data/copy.vi.ts`.

## 1.1 Post-RC human-acceptance fix round (2026-12-15)

The focused post-RC round addresses only the six human-reported issue groups.
The `stage-11` tag and commit `2785249` remain untouched as the prior RC
checkpoint; all fixes below are additional commits on `ecocrayon-stage-11`.

| Issue group | Root cause and fix | Regression coverage and evidence |
|---|---|---|
| 1. Character body continuity, hairstyle, idle/walk | Torso ellipsoid ended above the hip joints with tiny thigh overlap and no pelvis/shorts mass; hair was limited to small tufts mostly hidden by hats. Added `src/engine/player/rig.ts` shared proportions (pelvis/shorts/belt overlapping thigh tops, rounded shirt hem/neck, refined arm/leg/shoe chains) and a full hair shell, swept fringe, temple locks and side tufts visible under all three preset hats. Head pivot (`PLAYER_HEAD_HEIGHT` 1.21), presets, grounded motion/cheer and collision capsule unchanged. | `tests/unit/engine/playerRig.test.ts`, `playerMotion.test.ts`; before/after front/side/rear-3/4 idle and real-key walk at both sizes in `evidence/stage11/{before,after}/postrc/character/`. |
| 2. School roof/gable holes and protruding rear geometry | Old roof slabs were pitched along Z while the gable triangles face ±Z, crossing at the ridge and leaving side/rear gaps with mismatched soffit/eave strips and a flagpole floating above the new roof. Added `schoolRoof.ts` deriving two roof slabs from the gable triangle slope (ridge along Z, closed underside, eave and gable overhang, ridge cap), removed old slabs/soffit/eaves, rebuilt the bell tower on the ridge, layered the gable oculus in depth and anchored the flagpole on the roof surface. Classroom band widened slightly to clear corner-board planes. Entrance steps/collision untouched. | `tests/unit/engine/postrcVisualFixes.test.ts`; before/after school front/side/rear both sizes; refreshed `E01`. |
| 3. Garden signboard geometry and typography | Signpost post overlapped the board bottom with identical 12 cm width and a decorative green box protruded through the board face. Post is now slim/inset and ends at the panel bottom; stray box removed. Typography moved to a Vietnamese-capable heavy fallback stack (no external font asset), larger letter-spacing/display weight, exact aspect-matched signboard canvas widths (`signCanvasWidth`; no stretch/squash) and arch foliage moved clear of the board. | `tests/unit/game/signage.test.ts`, signpost/barrel/descriptor coplanar tests; before/after signpost/arch both sizes. |
| 4. Factory/barrel/building-corner/studio-door edge flicker | Identified overlapping same-facing/coplanar surfaces: door frame/leaf shared the exact outer face with panels 13 mm behind and handle 2 mm proud; window glass/mullions nearly coplanar; barrel body and hoops shared radius; parapets overlapped roof deck and each other at corners; factory string-course side runs overlapped front/back runs and corner pilasters shared the wall's x-plane; factory interior door-head box overlapped the door top; gallery lintel shared the cornice top plane. Split doors into border frame/recessed leaf/raised panels/handle, staggered window layers, inset barrel body under proud hoops/rims, seated parapets on the deck with abutted corners (`factoryRoof.ts`), rebuilt string-course runs so front/back butt into full-depth side runs and pilasters/brackets sit proud of the shell corner (`factoryTrim.ts`), restored full-height gallery frame posts with inset horizontal bars, started the render-only door head at 2.45 m, and lowered the gallery lintel. Collision/model solids and all original outer bounds unchanged. | Coplanar/geometry tests in `postrcVisualFixes.test.ts`; multi-angle before/after door/angle/barrel/corner/interior/studio-door stills and 6-frame real-drag orbit sequences at both sizes under `after/postrc/sequences/`. |
| 5. Studio small text | Rail labels were 8–11 px at 720p/1080p. Widened the rail to 19 rem at both target sizes and raised group labels, swatch/brush names, action buttons, hint and status type/weights; canvas remains 690×460 at 720p (≥640×427) and 900×600 at 1080p, footer visible without scroll. | Studio E2E layout/font-size assertions; refreshed `E11` plus before/after `studio-ui` at both sizes. |
| 6. Restart/New Game allowing avatar/name reselection | Title previously had only Continue when a profile existed; Settings restart called `restartAdventure()` preserving the old profile. Title now keeps Continue primary and adds `Chơi ván mới`; New Game and confirmed Settings restart route through `AvatarSetup` prefilled from the save; submit commits a fresh adventure via `restartAdventure({name, preset})` + `resetWorld`, preserving sound/motion/camera settings and clearing progress/paintings; Back/Quay lại clears the request without writing the old save/paintings. No SaveState schema change; map visibility kept in ephemeral session state across restart. | Unit shell/store/settings/session tests and persistence E2E reset/New Game tests; before/after restart title/settings/avatar/continue evidence at both sizes. |

**E2E navigation diagnosis (no gameplay regression):** During the round, shared
`tests/e2e/helpers/walk.ts` was temporarily modified while investigating low-FPS
software-GL navigation; the shared helper was restored byte-for-byte to the
known-good `2785249` baseline. An independent real-keyboard browser reproduction
confirmed the Studio entrance, door trigger and panel open correctly; baseline
helper persistence 5/5 and Studio layout both pass. No production movement,
collision or camera code was changed for this investigation (the factory door
head change is a render-only box).

## 2. E01–E14 resolution matrix

| ID | Defect | Resolution | Before → After evidence |
|---|---|---|---|
| E01 | School open roof/gable | Closed triangular gable ends and Z-ridge roof matching the gable slopes, ridge cap, front roof oculus, corner boards, warm facade; `LỚP HỌC` signboard (post-RC roof rebuilt from `schoolRoof.ts`). | `before/E01-school-roof-gable.png` → `after/E01-school-roof-gable-{1280x720,1920x1080}.png`; post-RC `after/postrc/school-{front,side,rear}-*` |
| E02 | School entrance step clipping | Two-riser walkable stack aligned to door; real step traversal. | `before/E02-school-door-step*.png` → `after/E02-school-door-step-{1280x720,1920x1080}.png` |
| E03 | Three-column school UI | Sequential single lesson, progress `Bài 1/3`–`3/3`, large carrot, direct colour fill, unlabelled silhouettes/aria labels, completion stamp; classroom-board header. | `before/E03-school-three-columns.png` → `after/E03-school-{lesson1,lesson2,lesson3,complete}-{1280x720,1920x1080}.png` |
| E04 | Garden container/can clipping | Descriptor solid matches body/spout; approach anchor and route verified by real input. | `before/E04-garden-watering-can*.png` → `after/E04-garden-watering-can-{1280x720,1920x1080}.png` |
| E05 | Factory exterior crate clipping | Descriptor solid + exact render; route/contact proof. | `before/E05-factory-crate*.png` → `after/E05-factory-crate-{1280x720,1920x1080}.png` |
| E06 | Open factory roof/sky | Opaque ceiling, timber beams, frosted skylights; exterior roof deck/wall raised to 4 m; opaque wall head closes the gap above the exit door to the ceiling; camera ceiling matches shell. | `before/E06-factory-open-roof.png` → `after/E06-factory-ceiling-{1280x720,1920x1080}.png` |
| E07 | Camera escapes factory/void | Model-derived blockers, factory keep-inside volume/ceiling, fully closed door wall head, 3-ray radius + clearance, 360° orbit/pitch tests and frame sequences. | `before/E07-factory-camera-outside.png` → `after/E07-factory-camera-enclosure-{1280x720,1920x1080}.png`; `after/sequences/E07-camera-orbit-{1280x720,1920x1080}/frame-01..08.png` |
| E08 | Eight persistent labels | Removed all Drei Html station labels; compact 3D rings; left contextual 8-step rail with station glyphs, done checks, `aria-current`, one polite live region and current lesson line. | `before/E08-factory-labels.png` → `after/E08-factory-labels-{1280x720,1920x1080}.png` (coherent factory-chapter 3/8 save) |
| E09 | Factory wall penetration | Model wall solids, interior clamp and door stop; real contact route. | `before/E09-factory-wall*.png` → `after/E09-factory-wall-{1280x720,1920x1080}.png` |
| E10 | Studio bench clipping | Descriptor paintbench/planter aligned; real contact route. | `before/E10-studio-bench*.png` → `after/E10-studio-bench-{1280x720,1920x1080}.png` |
| E11 | Small studio canvas/flat tools | Large framed 3:2 canvas, 19 rem grouped rail at both sizes with larger readable labels after post-RC, labelled 4×2 colours with selected check, brush dots/labels, semantic eraser/bin icons, pinned save/close footer fully visible at 720p without scroll. | `before/E11-studio-canvas.png` → `after/E11-studio-canvas-{1280x720,1920x1080}.png`; `after/E11-studio-drawing-{1280x720,1920x1080}.png`; `after/postrc/studio-ui-*` |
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
  workspace to a wider rail with a 900×600 canvas (later 19 rem at both target sizes) and added its bounding-box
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

## 5. Verification against the final post-RC source

- **Unit/integration:** 80 files / 875 tests passed
  (`NODE_OPTIONS=--no-experimental-webstorage npm test`).
- **`npm run verify` (final source):** typecheck, lint, coverage and production
  build passed; coverage 99.1% statements / 96.83% branches / 100% functions /
  99.86% lines; production build JS 387.55 kB gzip, CSS 10.78 kB gzip.
- **Focused browser gates (local, final source):** Studio 10/10 in 3.8 min (including both-size canvas/rail/footer fit and new readable font-size assertions); persistence 5/5, garden 2/2 and journey-school 1/1 in a combined 8/8 run in 2.6 min (including reset/New Game avatar selection and real keyboard routes).
- **Full Playwright (local, final source):** 48/48 passed in 13.8 min
  (46 `chromium-hooks` + 2 `production`; full-journey starts clean; run with
  `ECOCRAYON_CHROMIUM_CHANNEL=chromium CAPTURE_EVIDENCE=1 npx playwright test
  --reporter=list --trace off`). No source/test/config file changed after this
  run; `test-results/.last-run.json` is `passed`.
- **Evidence capture:** `scripts/stage11-evidence.mjs` completed cleanly from
  the final production build (`captured 32 page sessions cleanly`; GPU mode via
  `ECOCRAYON_CHROMIUM_CHANNEL=chromium`), refreshing the E01–E14 after set,
  landmarks/player sets, `after/postrc/` sets and both orbit sequences. The
  preserved `2785249` baseline build produced the 42-image `before/postrc/`
  set; the final tree contains 72 `after/postrc/` PNGs (48 stills + 24
  six-frame sequence frames) at 1280×720 and 1920×1080.
- **Asset audit:** `npm run audit:assets` → `ok: 0 errors`.
- **Bundle check:** `npm run check:bundle` → 389.3 kB gzip total (budget 6 MB).
- **Benchmark (`docs/perf-report.md`, regenerated on final source):** software
  GL village 106 draw calls / 47,326 triangles, factory 101 draw calls / 7,970
  triangles; hooks-build transfer 394.7 kB gzip, production 389.3 kB gzip; over
  the 80-call warning (accepted debt), **not** real-GPU certification. The
  final software-GL FPS sample (1.2 / 2.1) was taken under heavy unrelated host
  CPU load (load average ~27, >12 cores busy) and is not meaningful; draw-call,
  triangle and transfer budgets were stable across runs.
- **Diff check:** `git diff --check` clean.
- **Independent review:** post-RC reviewer pass completed with no Critical
  issues and no functional/invariant defects. The one Important finding
  (evidence/docs claims before final capture and reconciliation) is closed by
  the completed capture above and this report update. Four Minor findings were
  fixed: gallery frame corners (full-height posts + inset horizontal bars,
  outer bounds unchanged), signboard canvas aspect distortion (exact aspect
  width), school oculus layer gaps (overlapping Z layers), and manual step
  numbering/Back-flow wording. Regression tests cover the geometry changes.

## 6. Known limitations and remaining debt

- **Human acceptance pending:** subjective child feel, aesthetic sign-off and
  real screen-reader speech require a human reviewer; see
  `docs/MANUAL-ACCEPTANCE.md` §8 and the post-RC before/after evidence.
- **GitHub Actions quota / pending push:** repository Actions is active
  (`enabled: true`, workflow `CI` active) and prior runs exist, but monthly free
  Actions minutes are nearly exhausted. All verification was performed locally;
  the verified post-RC commit is preserved locally on `ecocrayon-stage-11`, and
  push/PR update is withheld to avoid triggering automatic paid/CI runs until
  the quota permits. `stage-11` remains at `2785249`; PR #1 remains open and
  unmerged.
- **Real-GPU performance pending:** the benchmark is headless software-GL;
  reference-machine frame time/FPS/heap/draw-call certification has not been
  performed.
- **Draw calls over 80 warning:** 106 village / 101 factory; recorded in
  `VISUAL-DEBT.md` and `docs/perf-report.md`; candidate reductions are sign/mural
  texture atlasing, player detail mesh simplification and deeper static batching.
- **Character/art polish beyond Stage 11 scope:** reported body continuity/hair
  silhouette issues are addressed in the post-RC round; deeper hand-authored
  mesh/cloth/hair/foot-IK animation, richer material/lighting art direction and
  deeper stylised station/prop detail remain future polish.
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
`ecocrayon-stage-11`; the `stage-11` tag and draft PR #1 into `main` are
preserved (tag at RC `2785249`). The post-RC verified commit is ready locally;
push/PR update awaits the GitHub Actions quota restriction. Do not merge the PR
until human acceptance and real-GPU certification are complete.
