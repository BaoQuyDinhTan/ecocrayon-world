# ECOCRAYON WORLD — Stage 12 report

**Status:** Stage 12 RC2 completed on `ecocrayon-stage-11` after the post-RC
human-acceptance fix pass (see §12) and accepted by the project owner for
project handoff on 2026-12-16. RC1 history in §§1–11 is preserved. Automated
gates are recorded with their exact source revision. **No standardized
reference-machine real-GPU benchmark certification was collected in this
environment; software-GL figures remain non-certification samples.** This
report does not claim commercial indie-game quality; it records what was built,
what the browser renders show, and what remains limited.

**Baseline:** `b41e667` (preserved Stage 11 tag `stage-11` at `2785249`).
**Approved design:** `docs/superpowers/specs/2026-12-15-ecocrayon-stage-12-design.md`.
**Checklist:** `docs/superpowers/plans/2026-12-15-ecocrayon-stage-12-checklist.md`.
**Evidence index:** `docs/design/evidence/stage12/README.md`.

## 1. Outcome summary

| Work package | Status | Summary |
|---|---|---|
| WP0 Baseline recovery/evidence | Completed | Confirmed the Stage 11 worktree/branch baseline; preserved all eight human screenshots under `before/human/` plus the b41e667 production baseline set; wrote approved design and checklist before production edits. |
| WP1 Geometry / Factory corner | Completed | Confirmed pilaster-vs-dado coplanarity; rebuilt the corner stack with real relief; added full-shell coplanar regression test; captured corner stills/orbit frames. |
| WP2 Rendering, light, sky, atmosphere | Completed | Neutral tone mapping; village/factory scene-specific rigs; gradient sky dome, two-tone clouds, short blue horizon fog, vertex-colored meadow, rounded canopies, colored hills; HUD-free/FOV-calibrated evidence at both sizes. |
| WP3 Character overhaul & animation | Completed | Replaced primitive stacks with sculpted vertex-colored BufferGeometry; prototype-first leaf avatar refined before cloud/sun; hair/hat/face/outfit identity trios; grounded motion/reduced-motion preserved; badges redrawn. |
| WP4 Signs & Vietnamese typography | Completed | Self-hosted OFL Nunito Vietnamese/latin-ext/latin subsets registered and audited; ink-bounds fit/centering; font-ready texture refresh; all five landmark signs inspected close-up/normal. |
| WP5 Studio confirmation dialog | Completed | Centered fixed `alertdialog`; inert workspace; safe default focus/trap/Escape/focus return; cancel/confirm semantics preserved; no layout shift; E2E and evidence. |
| WP6 Mouse-look / pointer-lock lifecycle | Completed | Free-look default for missing preferences; stored drag preserved; ephemeral entry intent + canvas-ready callback; explicit click prompt; Escape/native-unlock guard; map/visibility/panel releases; drag fallback; real production browser verification. |
| WP7 Storybook environment & HUD cohesion | Completed | Brighter palette, rounded instanced vegetation, warm readable Factory interior, compact/lighter HUD secondary chrome and camera reminder, shared Nunito, matching avatar badges. |
| WP8 Review, verification & handoff | Completed | One independent integrated review (no Critical; 5 Important + 2 Minor addressed); full local gates green on final source/test revision; final-build evidence refresh, docs, credits/audit, perf report, local commit/tag. Remote synchronization follows the Actions cost policy. |

## 2. Baseline diagnosis and confirmed root causes

The Stage 11 post-RC build was functionally mature but visually read as
primitives plus a separate UI skin. Confirmed root causes from source and human
screenshots:

- **Avatars:** `PlayerModel.tsx` built hair from separate spheres/tufts around a
  head sphere over stacked torso/limb primitives, producing dark disconnected
  temple/forehead ovals and visible part seams.
- **World:** `Canvas flat` selected `NoToneMapping`; the background was a single
  flat color; fog started at 36 m with a pale gray-green color while distant
  scenery used desaturated tones; the hemisphere ground color was grass green;
  terrain was one flat plane plus circle patches; vegetation used flat-shaded
  icosahedra/cones. The title illustration's paper/ink/wax warmth was absent
  from the 3D scene.
- **Factory corner:** `factoryTrim.ts` corner pilaster front faces sat at
  `z = -hd - 0.04`, exactly coplanar with the timber dado's outer face across
  `y = 0.50..0.955`. The previous geometry test compared trim with the wall body
  only, not the dado/plinth/deck stack.
- **Signs:** `drawSignBoard` positioned text with nominal `textBaseline='middle'`
  and a fixed vertical offset while checking width only; stacked Vietnamese
  diacritics exceeded the top padding, and the named Nunito font was not bundled
  so metrics varied by machine.
- **Studio clear confirmation:** the confirmation was an inline block in normal
  flow below the canvas column, adding height and pushing the panel into scroll;
  it was an `alert`, not a modal, and focused a non-interactive container.
- **Mouse-look:** `DEFAULT_CAMERA_SETTINGS.mode` was `drag`; Title/Avatar entry
  never attempted capture; every fallback selected drag. A later real-browser
  check also confirmed an architectural timing issue: R3F `<Canvas>` mounts its
  children in a separate root, so a parent `WorldScreen` effect can run before
  `CameraRig` has bound canvas input (fixed with the one-shot `onCameraReady`
  callback).

## 3. Character system

### Technique and why

The approved baseline choice was sculpted code-generated meshes with the
existing hierarchical rig, not a GLB conversion. The new geometry library bakes
continuous lofted volumes, swept tapered locks/straps/smiles, extruded rounded
panels/brims/boots and face details into **one vertex-colored mesh per rigid
joint group**, preserving `PlayerPartRefs` and `PLAYER_HEAD_HEIGHT = 1.21`,
collision bounds, movement timing and camera anchors. No Blender/bpy or
external mesh asset was available, and a GLB made from the same authored shapes
would add loader/skinning overhead without creating better art; pre-made packs
would risk identity clash and licensing scope. Rigid joints remain covered by
overlapping garment volumes (sleeve/cuff/forearm/gusset, shorts/shin/sock/boot)
rather than skin deformation.

- **Prototype gate:** Mầm Xanh was implemented first, rendered under the new
  light, revised (raised field cap/brim to reveal fringe and brows, shortened
  fringe locking, added bib leaf stamp, thinned protruding bib, enlarged leaf
  back emblem), then the other two were authored.
- **Hair/hat integration:** each character has a continuous hairline-conforming
  cap (crown→nape) plus deeply rooted locks: leaf has swept chestnut fringe,
  sideburn and nape locks under a field cap with two curved sprout leaves; cloud
  has clustered short curls around hairline/temples/nape under a slouchy
  two-tone beret with cream cloud badge and stalk; sun has side-swept auburn
  fringe, chin-length side/back bob under a wide sun-hat brim, terracotta band
  and cream sun charm. Hats sit above the hairline; brows use a distinct dark
  brown and remain separated from fringe.
- **Face/body:** lofted heads with jaw/cheek/crown rings, tucked ears, glossy
  dark eyes with one highlight, soft flush cheeks hugging the face, button nose,
  curved smile sweep; cloud/sun have distinct skin/hair palettes and sun has
  subtle freckles. Bodies use lofted smock/vest/tunic silhouettes, cream collars,
  hip/shorts mass, puffed sleeves with cuffs, tapered forearms, mitten hands
  with thumbs, shorts legs, skin shins, cream socks, sculpted side-profile boots
  with separate soles. Outfit details: leaf bib/pocket/three crayons/leaf back
  emblem; cloud vest pockets, sunny neckerchief, cloud back emblem, rolled cream
  sleeves; sun smock pocket/sun, diagonal satchel strap, soft rounded hip
  satchel, sunburst back emblem.
- **Badges:** `AvatarBadge` portraits were redrawn to match the three 3D outfits,
  hair/skin colours, hats and silhouettes in AvatarSetup and HUD.
- **Known residual limits:** eye ellipsoids protrude in strict profile; shoulder
  sleeve creases remain intentionally garment-like but are still rigid; hands
  are stylized mittens; no skinned deformation/cloth simulation. These are
  documented rather than claiming exceptional hand-sculpted fidelity. RC2
  (§12) subsequently fixed inverted limb winding, recentred/tapered boots,
  rebuilt the sun hair as a continuous bob shell, fused/reduced cloud curls,
  and added live 3D avatar setup previews.

## 4. Rendering, environment and HUD decisions

- `World.tsx` now uses `NeutralToneMapping` with calibrated exposure, passing
  controls to a scene-specific `<Lights scene>`; village has a high warm sun,
  cool fill and sand-tinted hemisphere bounce with a single 1024 shadow map;
  Factory has a separate warm-neutral hemisphere/ambient/directional rig and no
  exterior fog/sky, keeping the workshop readable.
- `SkyDome` is one inverted gradient shader dome (zenith blue → horizon pale blue
  / warm glow, sun disc/halo) with no postprocessing. `Clouds` are instanced
  white volumes with blue-shaded undersides, no shadows/fog, drifting slowly
  around the sky ring (disabled by reduced motion). Fog range is 50–132 with a
  blue-tinted color; hills/tree line use colored green/teal/blue-green layers.
- Terrain is a vertex-painted 110×110 meadow plane (one draw call) replacing the
  flat plane plus circular patches; paths/plaza keep their geometry and warmer
  palette. Trees/bushes retain collision spots and instancing. RC2 replaced the
  initial canopy/tree meshes with smooth vertex-coloured four-lobe broadleaf
  crowns, soft three-tier lathe firs, single teardrop lathe poplars and
  two-lobe bushes (see §12); flowers/tufts are slightly fuller and brighter.
- Factory interior uses the revised palette and warm light rig; its station
  machines, floor runner, ceiling/skylights and 8-step rail remain clear.
- HUD chrome was softened in `stage12.css`: translucent paper secondary cards,
  thinner edges/softer shadows, compact camera row with a 56 px capture target
  and one-line idle prompt; objective bar stays the dominant primary surface.
  Avatar badges and UI typography were unified through `AvatarBadge` and
  self-hosted Nunito.

## 5. Resolution matrix

| Issue | What changed | Tests | Evidence |
|---|---|---|---|
| Factory corner flicker | Non-overlapping pilaster shaft/capital above dado/course with real relief; wall/dado seams separated; course intersections intact | `postrcVisualFixes.test.ts` full factory shell stack includes plinth/wall/dado/deck/cornice/parapets/trim; targeted geometry 11/11 | `before/human/06-factory-corner.png`, `before/factory/*`; `after/factory/factory-corner-reported-frame-01..06-*`, `factory-corner-reported-wide-*`, opposite crates corner frames `factory-corner-left-*` |
| Signboards / Vietnamese type | `fitSignText` measures actual ink bounds incl. diacritics/spacing, centres ink, shrinks for long text, reserves dot footer; clean board drawing; font-ready redraw; Nunito vendored/registered | `signage.test.ts` 4/4; asset audit; real-browser cold/reload via production evidence + E2E | `before/human/04–05-*`, `before/signs/*`; `after/signs/sign-{school,garden,factory,studio,gallery}-{normal,close}-*` |
| Studio clear confirmation | Viewport-fixed paper `alertdialog` sibling, scrim, icon/label/edge destructive button, safe focused Huy, Escape cancel, trap, focus return, inert/aria-hidden workspace, existing clear semantics | `studioPanel.test.tsx` 10/10; new Studio E2E no-shift/blocked-input/focus/state both sizes; E2E evidence | `before/human/07-studio-clear-confirm.png`; `after/studio/studio-{open,clear-dialog,clear-cancel,clear-confirmed}-*` |
| Default mouse-look | Missing preference -> free-look; stored drag preserved; one trusted entry intent (Title/Continue/Avatar/tutorial completion) attempted when canvas input is ready only if transient activation is active; explicit click capture; Escape native-unlock suppression/no recapture; releases for panel/map/blur/visibility/world/mode; drag fallback remains functional | New `cameraPreference.test.ts`, expanded `worldControls.test.tsx` (29), `cameraHud.test.tsx` (10), `settings.test.ts`; new real-browser `look-controls.spec.ts`; production probe/controls evidence | `after/controls/*` and `capture-log.json`; E2E results below |
| Avatar hair/face/body | Sculpted geometry system, three original designs, previews, motion continuity | `characterGeometry.test.ts` (finite/non-indexed/vertex-colored/distinct/envelopes/cache); existing motion/rig tests; browser stills/motion | `before/human/01–03-*`, `before/characters/*`; `after/characters/{leaf,cloud,sun}-*`, sequences and contact sheets |
| Outdoor atmosphere | Tone mapping, scene lighting, sky/clouds/fog, meadow, canopies/hills, HUD chrome | Existing navigation/camera/visibility tests; benchmark/report; visual evidence | `before/world/*`, `before/human/08-outdoor-world.png`; `after/world/*`, contact-world sheets |

## 6. Mouse-look migration and lifecycle details

- No `SaveState` version/schema change. `settings.camera` remains optional: absent
  resolves to `free-look`; a stored `{ mode: 'drag' }` is treated as the user's
  deliberate drag preference and preserved across load/restart. Legacy saves
  where moving the sensitivity slider implicitly wrote `drag` cannot be
  distinguished and remain drag; this limitation is documented rather than
  guessing intent.
- Preferred mode is separate from capture status. Real ownership comes from
  `document.pointerLockElement` plus `pointerlockchange`/`pointerlockerror`;
  Promise-returning and legacy void `requestPointerLock` calls are handled.
- Entry intent is ephemeral session state (`lookEntryRequested`), armed only by
  trusted Title/Continue/Avatar/restart-avatar handlers. `WorldScreen` requests
  once when `CameraRig` reports canvas input ready and the document still has
  transient activation, unless the onboarding tutorial or non-free-look mode
  owns input. No timer retries happen. If not acquired, the clickable capture
  control and idle prompt are shown.
- Clicking the scene canvas (or the labelled button) while free-look is idle
  requests capture in that gesture. Once locked, mouse movement rotates without
  a held button. Opening panels, map, settings, pause, practice/focus panels,
  Studio/Gallery, restart/title, world changes, blur, hidden visibility or
  changing mode releases/invalidates capture. Browser Escape releases the lock
  without opening Pause via a short-lived native-unlock flag, and never
  recaptures automatically. Denied/unsupported states keep drag working; drag
  mode never requests capture.
- Real production-browser verification (headless Chromium with the repository's
  launch flags) confirmed actual `pointerLockElement === CANVAS` after Continue,
  locked/idle HUD status, browser Escape release with no Pause, and Settings
  showing free-look without writing it (`after/controls/capture-log.json`).
  Real-browser hooks-build E2E (`look-controls.spec.ts`) additionally verified
  camera rotation from mouse motion while locked, explicit stored-drag
  preservation across reload, unsupported drag fallback and trusted
  tutorial-completion capture; those scenarios are not recorded in the
  production log. A headed-browser manual pass remains in the human checklist;
  no claim is made that headless automation replaces it.

## 7. Assets, provenance and licensing

- New 3D characters, sky shader, clouds, vertex-colored terrain, materials and
  scene changes are original project-authored code; no external models,
  textures, reference-game assets or AI-generated images were imported.
- `generated.player` and `generated.stage.lighting` descriptors were updated to
  the new methods/parts with refreshed SHA-256 and retrieved date; credits
  regenerated with `node scripts/credits.mjs`.
- **Nunito** is the only third-party runtime asset: official upstream OFL 1.1
  license text (`src/assets/fonts/OFL.txt`) and WOFF2 subsets fetched from the
  Google Fonts CSS API v32 for Vietnamese, latin-ext and latin. Registry entries
  `font.nunito.*` record source URLs, author `The Nunito Project Authors`,
  license `OFL-1.1`, retrieved date and SHA-256. `scripts/audit-assets.ts` now
  accepts `OFL-1.1` as an imported license while retaining unknown-license and
  project-owned-source checks. `npm run audit:assets` result is in §10 (RC1) and §12 (RC2).
- Font bytes: Vietnamese 13.10 kB (12.8 gzip), latin-ext 35.59 kB (34.8 gzip),
  latin 39.13 kB (38.2 gzip); OFL text 4.39 kB (1.9 gzip). The license file is
  included in the build output alongside the subsets.

## 8. Evidence and qualitative self-review

Evidence is organized under `docs/design/evidence/stage12/`; capture methods and
limits are in its `README.md`. Contact sheets:
`contact-world-before-1280x720.png`, `contact-world-after-1280x720.png`,
`contact-signs-1280x720.png`, `contact-factory-corner-1280x720.png`,
`after/characters/contact-{leaf,cloud,sun}-*.png`.

**Evidence provenance split:** the broad `after/{world,characters,signs,factory,studio,ui}`
set and motion strips were captured from the Stage 12 production build at
`0aed4be` *before* the review-driven triangle-budget LOD/shadow pass. They are
preserved as historical Stage 12 evidence, not as exact final-LOD pixels. The
`after/final/` set (world plaza + five landmarks + Factory interior, all three
avatars at gameplay distance and close-up including a profile, all five signs,
the reported corner, and the Studio confirmation dialog at both sizes) and the
refreshed `after/characters/sequences/` motion strips were captured from the
final production build. Production mouse-look state evidence in
`after/controls/` was also refreshed from the final build.

**RC2 evidence:** the post-RC human-acceptance pass captured a fresh matched
set under `before/rc2/` (human references + preserved `c871110` build) and
`after/rc2/` (final RC2 production build), including final motion sequences
and contact sheets; see §12 and the evidence `README.md`.

Self-review against the approved rubric (a subjective aid, **not** proof or
human sign-off):

- **Avatar identity/silhouette/outfit cohesion:** strong improvement over the
  b41e667 primitive stacks; three distinct, readable silhouettes and costumes at
  normal distance and zoom. Front/three-quarter charm approaches level 4;
  strict-profile eye protrusion and rigid shoulder/sleeve creases keep the
  system short of exceptional hand-sculpted quality.
- **Animation/continuity:** grounded idle/walk/run frames show connected cuffs,
  hips, shorts/legs, socks/boots and hats; limbs remain attached with the
  preserved hierarchical rig. Motion remains stylized/limited rather than
  bespoke skinned character animation.
- **Daylight/color harmony:** clear improvement from flat blue/olive/gray to
  gradient sky, warm readable highlights, colored clouds/hills and fresh greens
  without harsh clipping or gray haze in inspected views.
- **Composition/architecture:** rounded vegetation, layered horizon and warmer
  landmark accents make ordinary gameplay visibly more inviting; architecture
  remains intentionally simple low-poly/storybook forms rather than detailed
  sculpted sets.
- **Typography/Studio UX:** Nunito + ink-bounds sign fitting resolve clipping
  and align UI/sign voice; Studio clear dialog is a clear modal improvement.
- **Cohesion:** HUD, badges, signs, shell/UI font and 3D palette now read as one
  family; the HUD is quieter while retaining all required information/targets.

## 9. Independent review and resolution

One fresh independent integrated review covered characters, rendering,
geometry, typography/fonts, Studio dialog, camera/pointer-lock, tests and asset
provenance. It found **no Critical issues**. All Important and Minor findings
were addressed:

| Review finding | Resolution |
|---|---|
| **Important — village triangle budget exceeded** (estimated ~119k after initial cloud/avatar/shadow work vs ≤60k target) | Capped character tessellation (lofts/sweeps/ellipsoids/bevels; avatar ≤10k tris, asserted in `characterGeometry.test.ts`), lowered cloud sphere segments/cluster count, terrain segments, distant-hill/poplar segments, broadleaf detail; torso-only avatar shadow. Final benchmark: **village 58,772 triangles / 97 calls**, **Factory 7,474 / 98 calls** — within the approved ≤60k/≤15k targets and draw calls below the 106/101 Stage 11 baseline. |
| **Important — StrictMode dev entry capture lost** | `WorldScreen` now defers the one-shot entry attempt by one microtask (coalesced), so React StrictMode setup/cleanup/setup and R3F canvas input binding settle before one request. Production `after/controls` log re-confirmed `pointerLockElement === CANVAS` from Continue. |
| **Important — saved reduced-motion setting did not stop Studio dialog animation** | Added `.app-shell[data-reduced-motion='true']` rule disabling the dialog/scrim animations in addition to the OS media query. |
| **Important — Studio zoom/intermediate coverage claimed without proof** | Extended the E2E case to 1280×720, 1366×768, 1920×1080 and 640×360 (200%-zoom-equivalent CSS viewport). Verified the fixed dialog fits the viewport and opening it does not move/scroll layout. While testing this, fixed two real modal bugs: scrim clicks now keep focus on safe cancel, and Escape is captured at window level so it always cancels the dialog instead of closing the whole Studio when focus has left. **Limit:** at the 640×360 zoom equivalent the underlying Studio panel must scroll to reach off-screen tools, but the confirmation dialog itself fits and requires no viewport scroll. |
| **Important — report/evidence overclaiming** | This report now records actual final gate results; stale preview-server reuse and the pre-LOD evidence set are explicitly identified; production controls evidence claims are limited to fields actually logged (actual pointer lock/status/Escape/Settings), with rotation/drag/unsupported/tutorial assigned to real-browser E2E; `after/final/` refreshes high-value screenshots from the final build. |
| **Minor — avatar top exceeded 1.7 m collision envelope; stale rig-only assertions** | Trimmed the leaf sprout so `headY + head.max.y ≤ 1.7`; added baked-geometry assertions for the 1.7 m envelope, sole ground contact and per-avatar triangle budget. |
| **Minor — sign horizontal centring used advance width when wider than ink** | `fitSignText` now centres on `actualBoundingBoxLeft + actualBoundingBoxRight`; added a normal-metrics asymmetric-bearing test asserting equal visible ink margins. |

## 10. RC1 final verification and performance (historical, `stage-12-rc1`)

**Final source/test revision:** commit `0aed4be` plus the verified final working
changes committed as the Stage 12 final commit (see §12); production application
source did not change after the passing `verify`, benchmark and controls evidence
runs (remaining edits were E2E harness/tests, scripts and documentation).

### Automated gates (final source revision)

- **`NODE_OPTIONS=--no-experimental-webstorage npm run verify`** — exit 0:
  typecheck + lint + **82 test files / 891 unit/integration tests passed**,
  coverage **99.1% statements / 96.85% branches / 100% functions / 99.86% lines**,
  production build passed. Production bundle from that build: JS
  `index-DhKB5t_b.js` **398.76 kB gzip** (1,418.99 kB raw), CSS
  `index-Dt61HIJq.css` **11.97 kB gzip** (64.31 kB raw).
- **Full Playwright suite** (`ECOCRAYON_CHROMIUM_CHANNEL=chromium npx playwright test --reporter=list --trace off`, no pre-existing preview server)
  — exit 0: **53/53 passed in 9.5 min** (51 `chromium-hooks` + 2 `production`),
  including full journey, persistence/restart, collision, steps, camera,
  Studio dialog at four viewport/zoom-equivalent sizes, and the four default
  mouse-look lifecycle tests.
- **Step-traversal repeatability:** the previously intermittent factory-door
  step test passed 5/5 focused repeats and the whole `steps.spec.ts` group
  passed 8/8 with `--repeat-each=2` before the final suite. Root cause of the
  prior failure was test-harness synchronization, not gameplay: `driveToward`
  could read the pre-first-frame SPAWN pose `(0,0,0)` before the hydrated saved
  pose was published, and an investigation run had reused a manual preview
  server on 4173. Fixed by waiting for the first published `cameraPosition().y`
  (not `cameraDistance`, which is legitimately 0 at obstructed doors) before
  movement; collision/step architecture untouched. A separate E2E helper fix
  made the shared `holdToward` approach distance-based instead of a fixed
  20-frame burst after the renderer became faster.
- **`npm run audit:assets`** — exit 0: `ok: 0 errors` (includes three Nunito
  WOFF2 subsets and OFL license plus refreshed generated descriptors/hashes).
- **`npm run check:bundle`** — exit 0: **489.1 kB gzip total** (max 6 MB):
  JS 389.4 kB + Nunito latin 38.2 kB + latin-ext 34.8 kB + Vietnamese 12.8 kB +
  CSS 11.7 kB + OFL 1.9 kB + HTML 0.3 kB. JS+CSS alone = **401.1 kB gzip**;
  font assets = **85.8 kB gzip**. Stage 11 production transfer was 389.3 kB gzip
  with no fonts; the increase is almost entirely the approved self-hosted font.
- **`npm run benchmark`** — regenerated `docs/perf-report.md` from the final
  build: **Village 97 draw calls / 58,772 visible triangles** (29 frames/4.0 s,
  7.2 software-GL FPS sample); **Factory 98 calls / 7,474 triangles** (49/4.0 s,
  12.2 software-GL FPS sample). Stage 11 baseline was 106 calls / 47,326
  triangles village and 101 / 7,970 Factory, production transfer 389.3 kB gzip.
  Draw calls improved by 9 village / 3 Factory, both still above the 80-call
  warning (documented optimization debt; no CI failure). Triangles are within
  the approved Stage 12 targets (village ≤60k, Factory ≤15k) and well below the
  150k spec ceiling.
- **`git diff --check`** — clean.
- **Browser/runtime warnings:** evidence capture scripts reported 0 console
  warnings/errors after filtering the documented upstream R3F 9.8.2
  `THREE.Clock` deprecation and software-GL `ReadPixels` noise.
- **Limitation:** all numbers above are local headless Chromium with software
  rendering. Real-GPU frame time/FPS, heap and first-interactive certification
  remain unverified and must be measured on the reference machine.

### Performance comparison (comparable benchmark procedure)

| Metric | Stage 11 baseline | Stage 12 final | Note |
|---|---:|---:|---|
| Village draw calls | 106 | 97 | −9; still >80 warning |
| Village visible triangles | 47,326 | 58,772 | within ≤60k target; +11,446 for new characters/clouds/terrain |
| Factory draw calls | 101 | 98 | −3; still >80 warning |
| Factory visible triangles | 7,970 | 7,474 | within ≤15k target |
| Production transfer | 389.3 kB gzip | 489.1 kB gzip | JS+CSS 401.1 kB; fonts 85.8 kB; OFL 1.9 kB |
| Production JS / CSS | 387.55 kB / 10.78 kB gzip (from Stage 11 report) | 398.76 kB / 11.97 kB gzip (raw build output) | `check:bundle` reports JS 389.4 + CSS 11.7 gzip |
| Software-GL FPS sample | not meaningful (host load) | 7.2 village / 12.2 Factory | not real-GPU certification |

## 11. RC1 repository state, launch and human checklist (historical)

**RC2 current state:** see §12 for the post-RC commit, tag, verification, evidence and human checklist.

- Worktree: `/home/asamai/.local/share/opencode/worktree/stage-11/ecocrayon-stage-11`
- Branch: `ecocrayon-stage-11`; baseline `b41e667`; implementation checkpoint `0aed4be`; final verified source + tests + docs committed as the commit tagged **`stage-12-rc1`**. Original tag `stage-11` preserved at `2785249`.
- **Remote synchronization:** read-only authenticated API check of repository Actions returned `enabled:false` before pushing, so per the approved CI-cost policy no workflow can be triggered by the sync. The verified final commit and `stage-12-rc1` tag were pushed to `origin/ecocrayon-stage-11` (no force-push) and existing Draft PR #1 was updated with the handoff summary; `main` was not modified or merged. Exact final hashes are in the session handoff.
- Launch:
  ```bash
  npm ci
  npm run build
  npm run preview -- --port 4174 --host 127.0.0.1
  # open http://127.0.0.1:4174
  ```
- Targeted human checklist: `docs/MANUAL-ACCEPTANCE.md` §9 and §3, including
  all three avatars at both sizes/moving, all five signs, factory corner orbit
  and opposite corner, sunny outdoor atmosphere + warm Factory interior, Studio
  confirmation before/after/focus/cancel/confirm, default mouse-look lifecycle
  + explicit drag + Escape/panels/focus loss, restart/continue/persistence, full
  journey, credits/license entries and real-GPU FPS sanity. Human aesthetic and
  real-hardware sign-off remain pending by design.

## 12. Post-RC human-acceptance fix pass (RC2, 2026-12-15)

Human playtesting of `stage-12-rc1` rejected the setup previews, visible
limb/shoe seams, hair naturalness and block-assembled character read, and left
trees/architecture and HUD harmony unverified. RC2 treated those as blocking
visual issues and did not reopen gameplay, save schema, collision, step/camera
or pointer-lock behavior, signboards, the Factory corner fix or the Studio
delete-confirmation dialog. `stage-12-rc1` (`c871110`) and `stage-11`
(`2785249`) remain preserved; RC2 is a successor candidate, not human aesthetic
or real-GPU sign-off.

### 12.1 Root causes and visual fixes

| Reported blocker | What was wrong / what changed | Tests and evidence |
|---|---|---|
| Limb seams / see-through / disconnected-looking arms and legs | **Root cause:** every descending-ring `loftGeometry` call (sleeves, cuffs, elbows/hands, shorts legs, shins, socks) was generated inside-out, so front-side culling exposed hollow inner shells and false seam highlights. `loftGeometry` now orients closed lofts outward by signed volume; regression test asserts positive outward volume for every limb/elbow/leg/knee geometry. Arms use rounded sleeves with rolled cuffs and one continuous elbow-to-mitten limb; shorts legs have turned-in hems; socks have clean rolled cuffs; boot collars wrap the sock without jagged intersection. | `src/engine/player/character/geometry.ts`, `avatars.ts`; `tests/unit/engine/characterGeometry.test.ts` (outward-volume test); `before/rc2/` vs `after/rc2/characters/*` and `sequences/`. |
| Shoes offset / detached | The boot/sole extrusion was shifted `+0.07 m` sideways after rotation. Boots and soles are now recentred under each leg, the ankle shaft is tapered relative to toe/sole, the collar is boot-shade, and the toe cap uses each avatar palette. | `avatars.ts`; new regression test checks both knees' bounding-box centre x < 0.012 m for all presets; `after/rc2/contact-{leaf,cloud,sun}-before-after-1280x720.png`. |
| Hair unnatural / three characters not distinct/attractive | Leaf: kept side-swept chestnut fringe, shortened temple locks and layered nape tufts (removed behind-ear pods). Cloud: replaced the bead-ring with fewer, larger same-colour fused curls around fringe/temples/nape. Sun: replaced hanging banana locks with one continuous chin-length bob shell (rolled hairline edge) plus side-swept fringe and short temple strands. Hats/sprouts/beret/cloud badge/sun charm and colour identities remain. | `after/rc2/characters/{leaf,cloud,sun}-{front,profile,back,portrait}-1280x720.png`; `before/rc2/human/01–03-*`. |
| Avatar setup previews not appealing | Flat mini-vector setup icons replaced with live studio-lit 3D portraits of the actual rigged avatars inside pastel sun/hill cards (app injects engine `CharacterPreview` via `renderPreview`; UI boundary preserved). Cards keep native radios, selected outline/check and reduced-motion handling; `AvatarBadge` stays the HUD portrait/fallback. | `src/engine/player/CharacterPreview.tsx`, `AvatarSetup.tsx`, `app/screens.tsx`, `stage12.css`; shell test asserts three distinct `.character-preview` canvases; `before/rc2/human/04-avatar-setup.png` vs `after/rc2/setup/` and `contact-setup-before-after.png`. |
| Block-assembled body / clothing trim | Slimmer conforming bib/pocket panels, continuous torso shoulder slopes, puffed sleeves/rolled cuffs, rounded shorts hems and solid wrist/hand forms; cloud neckerchief uses fabric tails; sun satchel moved from arm-overlapping hip blob to a small front-left pouch attached to the diagonal strap. | `after/rc2/characters/*`; `contact-{leaf,cloud,sun}-before-after-1280x720.png`. |
| Trees/architecture still rough | Smooth vertex-coloured canopies replace faceted primitives: 4-lobe broadleaf crowns, soft three-tier lathe firs, single teardrop lathe poplars, two-lobe bushes with baked top-light gradients and per-tree colour/rotation variation. Added sage louver shutters (School, Studio), blue shutters + sun/wax medallion (Factory), Garden arch plinths/cream collars/lintel. Colliders, footprints, signs and camera blockers untouched. | `canopyGeometry.ts`, `Tree.tsx`, `School.tsx`, `Studio.tsx`, `Factory.tsx`, `Garden.tsx`; `tests/unit/engine/canopyGeometry.test.ts`; `before/rc2/build/world/` vs `after/rc2/world/` and `contact-world-before-after-1280x720.png`. |
| HUD harmony/compactness | Stats and four actions unified into one translucent paper panel; quieter location pill/player/minimap; lighter dominant objective ribbon; compact readable controls reminder; restyled Factory rail. Retains all labels/live regions, 56 px interactive HUD targets and unclipped focus outlines. | `src/styles/stage12.css`; `before/rc2/build/hud/` vs `after/rc2/hud/` and `contact-hud-before-after-1280x720.png`. |

### 12.2 RC2 evidence

- `before/rc2/human/` — the four newly supplied human reference screenshots.
- `before/rc2/build/` — matched captures from preserved `c871110` production
  `dist/` before RC2 source edits: **32 images / 14 sessions / 0 console
  warnings/errors**.
- `after/rc2/` — same capture against final RC2 production build: **32 images /
  14 sessions / 0 console warnings/errors**; setup both sizes (all three live
  previews), each avatar full-body front/profile/back/three-quarter + closer
  portrait + gameplay three-quarter/back, six HUD-hidden landmark views, HUD
  1280×720/1920×1080 and Factory HUD.
- `after/rc2/characters/sequences/` — final RC2 real-key motion strips: **18
  frames** (4 walk + 2 run per avatar), 0 console warnings/errors, spawn offset
  inside the open plaza so all run frames remain unobstructed.
- `after/rc2/contact-*.png` — composed before/after comparison sheets for setup,
  HUD, world and each character, plus final walk montage.
- Provenance: `after/`, `after/final/`, old sequences and `after/controls/` are
  preserved RC1 evidence; final RC2 acceptance uses `after/rc2/` and the live
  RC2 build. `docs/design/evidence/stage12/README.md` records the split.

### 12.3 Final RC2 verification and performance

- **`NODE_OPTIONS=--no-experimental-webstorage npm run verify` — exit 0:**
  typecheck + lint + **83 test files / 894 tests passed**, coverage **99.1%
  statements (890/898) / 96.85% branches (586/605) / 100% functions / 99.86%
  lines (745/746)**, production build passed. Build output: JS
  `index-yj6QR4Dm.js` **400.67 kB gzip** (1,424.97 kB raw), CSS
  `index-uR7OPvBA.css` **13.41 kB gzip** (74.32 kB raw).
- **`npm run check:bundle` — exit 0:** **492.4 kB gzip total** (max 6 MB):
  JS 391.3 + Nunito latin 38.2 + latin-ext 34.8 + Vietnamese 12.8 + CSS 13.1 +
  OFL 1.9 + HTML 0.3 kB gzip. JS+CSS = 404.4 kB gzip; fonts = 85.8 kB gzip.
- **`npm run benchmark` — regenerated `docs/perf-report.md`:** **Village 97
  draw calls / 58,680 visible triangles** (28 frames/4.0 s, 6.9 software-GL FPS
  sample); **Factory 98 / 7,474** (48/4.1 s, 11.7 FPS sample). Approved village
  ≤60k / Factory ≤15k targets met; draw calls remain above the 80 warning
  (documented debt, not a CI failure); FPS samples are software rendering and
  not real-GPU certification.
- **Targeted Playwright (fresh servers, `ECOCRAYON_CHROMIUM_CHANNEL=chromium`):**
  **10/10 passed in 2.1 min** — 5 persistence (including reset/New Game through avatar setup and preserved saves), 4 `look-controls` lifecycle tests, and 1 clean-start `full-journey` test through title → avatar setup → tutorial → all zones → certificate → credits — plus **2/2 production** smoke tests (`prod-hooks`, 6.2 s). Servers were fresh (no pre-existing preview server) and no gameplay shortcuts/sleeps were added. The historical RC1 full suite remains 53/53; RC2 touched only visual geometry/CSS, setup previews and tests, and these targeted specs exercise the changed setup/HUD surfaces end to end.
- **`npm run audit:assets` — exit 0:** `ok: 0 errors`.
- **`git diff --check`** — clean.
- **Runtime/evidence console:** RC2 evidence and motion scripts recorded 0
  warnings/errors after the documented upstream R3F/software-GL filters.

| Metric | Stage 11 baseline | RC1 final (`c871110`) | RC2 final |
|---|---:|---:|---:|
| Village draw calls | 106 | 97 | 97 |
| Village visible triangles | 47,326 | 58,772 | **58,680** |
| Factory draw calls | 101 | 98 | 98 |
| Factory visible triangles | 7,970 | 7,474 | **7,474** |
| Production transfer | 389.3 kB gzip | 489.1 kB gzip | **492.4 kB gzip** |
| Production JS / CSS raw build | 387.55 / 10.78 kB gzip | 398.76 / 11.97 kB gzip | **400.67 / 13.41 kB gzip** |

### 12.4 Repository state and remaining limits

- Worktree `/home/asamai/.local/share/opencode/worktree/stage-11/ecocrayon-stage-11`,
  branch `ecocrayon-stage-11`. Final RC2 commit and tag `stage-12-rc2` are
  recorded in the session handoff; `stage-12-rc1` (`c871110`), `stage-11`
  (`2785249`) and `main` are preserved/untouched.
- **Remote synchronization:** read-only authenticated API check returned
  `enabled:false` for repository Actions before pushing, so the approved
  CI-cost policy permits syncing without triggering workflows. The verified RC2
  commit and `stage-12-rc2` tag are pushed to `origin/ecocrayon-stage-11`
  (no force-push), and Draft PR #1 is updated with the RC2 handoff comment;
  `main` is not modified or merged.
- **Project handoff:** the project owner manually reviewed Stage 12 RC2 and
  accepted the game for project handoff on 2026-12-16; the approved branch was
  merged into `main` through Draft PR #1. Reference-machine real-GPU
  FPS/frame-time/heap certification numbers were not separately collected;
  software-GL figures remain budget samples only.
- Honest residual limits: characters remain stylized rigid-rig children with
  overlapping garment volumes (no skin deformation, cloth simulation or foot
  IK); eyes still protrude slightly in strict profile; the sun bob is a clean
  smooth shell rather than individually sculpted strands and cloud curls remain
  stylized fused lobes; vegetation/buildings are smooth-shaded code-generated
  storybook forms rather than hand-sculpted/textured assets. No claim of
  exceptional hand-sculpted or commercial indie quality is made.
