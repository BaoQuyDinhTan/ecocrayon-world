# Stage 11 evidence

## Capture methods

- **Before set (`before/`).** `E01`–`E14` source images are the human-acceptance
  screenshots supplied with the Stage 11 brief. The `*-1280x720.png` and
  `*-1920x1080.png` files are review-scaled crops of the same human captures.
  The seven `11H-*` files are pre-refinement captures taken during Stage 11
  (11G baseline before the 11H character/environment/HUD pass) for visual
  comparison; they are labelled by task rather than by defect. The approved
  same-pose recapture waiver applies to the Stage 10-posed E01–E14 pairs.
- **After set (`after/`).** `scripts/stage11-evidence.mjs` serves the production
  `dist/` build on `127.0.0.1:4199` and captures E01/E03/E06/E07/E08/E11/E13/E14,
  the landmark/player sets, the post-RC fix sets and sequences at 1280×720 and
  1920×1080 with reduced motion. It seeds only a coherent starting segment save (valid
  `ecocrayon-save` v1 envelope, including a factory-chapter 3/8-step save for
  E06/E07/E08, or a real WebP painting image for the gallery fixtures); all
  interaction, drawing, camera orbit and player walking use real mouse/keyboard
  input. No test hook or state mutation is used.
- **Dynamic evidence (`after/sequences/`).** Representative frame sequences:
  - `E07-camera-orbit-{1280x720,1920x1080}/frame-01..08.png` — eight 45° orbit
    steps inside the factory at both desktop sizes.
  - `H1-player-walk-{1280x720,1920x1080}/frame-01..06.png` — six frames of the
    real `W` walk cycle with normal motion at both sizes.
- **Post-RC human-acceptance before/after sets (`before/postrc/`,
  `after/postrc/`).** The `before/postrc/` set (42 PNGs) was recreated at both
  desktop sizes from the preserved RC baseline commit `2785249` (`stage-11`)
  production build; the `after/postrc/` set (72 PNGs: 48 stills + 24 sequence
  frames) is captured by `scripts/stage11-evidence.mjs` from the post-RC
  production build. Both use real keyboard/mouse input, HUD hidden only for
  the character turntable framing, and no test hooks or state mutation.
- **Camera-motion evidence (`after/postrc/sequences/`).** Six-frame real-drag
  orbit sequences at both sizes:
  `factory-orbit-{1280x720,1920x1080}/frame-01..06.png` around the factory
  exterior door/barrel/corner trim and
  `studio-door-orbit-{1280x720,1920x1080}/frame-01..06.png` around the studio
  door facade.
- **Physical collision/step evidence (`after/E02`, `E04`, `E05`, `E09`, `E10`,
  `E12`).** Captured from the final build with `CAPTURE_EVIDENCE=1` through the
  real keyboard/mouse Playwright routes in `tests/e2e/collision.spec.ts` and
  `tests/e2e/steps.spec.ts`; segment saves stage only the starting zone.
- **Post-fix capture waiver.** Exact same-pose recapture from the Stage 10 build
  is waived by the approved controller ruling: the Stage 10 build lacks the
  post-fix contact/step hooks to reproduce those contact poses, so the supplied
  human screenshots remain the "before" acceptance evidence and the after set
  is the authoritative post-fix evidence.

## E01–E14 resolution matrix

| Defect | Before | After (1280×720 and 1920×1080) | Evidence notes |
|---|---|---|---|
| E01 School roof/gable | `before/E01-school-roof-gable.png` | `after/E01-school-roof-gable-{1280x720,1920x1080}.png` | Wider slightly raised front view showing the closed Z-ridge roof matching the gable triangles, ridge cap, bell tower, gable oculus, glass windows and `LỚP HỌC` signboard. Additional post-RC front/side/rear views: `after/postrc/school-{front,side,rear}-*`. |
| E02 School entrance step | `before/E02-school-door-step-{1280x720,1920x1080}.png` | `after/E02-school-door-step-{1280x720,1920x1080}.png` | Authored two-riser stack + real step traversal route. |
| E03 School three columns | `before/E03-school-three-columns.png` | `after/E03-school-{lesson1,lesson2,lesson3,complete}-{1280x720,1920x1080}.png` | One lesson at a time, `Bài 1/3`–`3/3`, direct colour-fill and silhouette choices. |
| E04 Garden watering can/container | `before/E04-garden-watering-can-{1280x720,1920x1080}.png` | `after/E04-garden-watering-can-{1280x720,1920x1080}.png` | Descriptor solid matching body/spout; real contact route. |
| E05 Factory exterior crate | `before/E05-factory-crate-{1280x720,1920x1080}.png` | `after/E05-factory-crate-{1280x720,1920x1080}.png` | Descriptor solid + exact render; real contact route. |
| E06 Factory open roof/sky | `before/E06-factory-open-roof.png` | `after/E06-factory-ceiling-{1280x720,1920x1080}.png` | Factory-chapter 3/8 save; opaque ceiling, beams, frosted skylights and closed wall head above the exit door; upward camera view shows no sky void. |
| E07 Factory camera outside/void | `before/E07-factory-camera-outside.png` | `after/E07-factory-camera-enclosure-{1280x720,1920x1080}.png`; both orbit sequences | Factory-chapter 3/8 save; 8-frame 360° orbit stays inside the fully closed room (walls, ceiling, door wall head); blocker/ceiling/keep-inside volume. |
| E08 Eight persistent labels | `before/E08-factory-labels.png` | `after/E08-factory-labels-{1280x720,1920x1080}.png` | Factory-chapter 3/8 save; no world-space text labels; compact 3D beacons + left contextual 8-row rail with station glyphs/checks and current education line. |
| E09 Factory wall penetration | `before/E09-factory-wall-{1280x720,1920x1080}.png` | `after/E09-factory-wall-{1280x720,1920x1080}.png` | Model wall solids + interior clamp + door stop; real contact route. |
| E10 Studio exterior bench | `before/E10-studio-bench-{1280x720,1920x1080}.png` | `after/E10-studio-bench-{1280x720,1920x1080}.png` | Descriptor bench/planter aligned; real contact route. |
| E11 Studio drawing interface | `before/E11-studio-canvas.png` | `after/E11-studio-canvas-{1280x720,1920x1080}.png`; `after/E11-studio-drawing-{1280x720,1920x1080}.png`; `after/postrc/studio-ui-*` | Framed 3:2 canvas (≥640×427 at 720p, 900×600 at 1080p), 19 rem grouped rail at both sizes with larger readable labels, labelled 4×2 colours, brush dots, eraser/undo/clear, pinned save/footer visible at both sizes without scrolling. |
| E12 Gallery exterior bench | `before/E12-gallery-bench-{1280x720,1920x1080}.png` | `after/E12-gallery-bench-{1280x720,1920x1080}.png` | Descriptor bench/planter/columns aligned; real contact route. |
| E13 Gallery generic modal | `before/E13-gallery-modal.png` | `after/E13-gallery-modal-{1280x720,1920x1080}.png` | Warm exhibition wall, dominant player frame/ribbon/plaque, two smaller labelled sample frames, certificate/action hierarchy. |
| E14 Gallery practice contradiction | `before/E14-gallery-practice.png` | `after/E14-gallery-visitor-{1280x720,1920x1080}.png`; `after/E14-gallery-visit-prompt-{1280x720,1920x1080}.png` | Visitor prompt `Tham quan phòng tranh`, read-only visitor wall (`E14-gallery-visitor-*`) with no hang form or practice clone. |

## Additional 11H visual evidence

- `after/landmarks/{village-plaza,school,garden,factory,studio,gallery}-{1280x720,1920x1080}.png`
  — both-size plaza and five-landmark overview after materials, lighting,
  facade and canvas-text signboard refinement.
- `after/player/{player-front,player-back,player-walk}-{1280x720,1920x1080}.png`
  — revised child silhouette (warm skin/hair, cap presets, apron/crayon pocket,
  back pigment patch, shoes) and grounded walk pose.
- `after/sequences/H1-player-walk-*` — representative normal-motion walk frames;
  reduced-motion snapping is covered by unit tests.

## Post-RC human-acceptance fix evidence (2026-12-15)

| Issue group | Before (`before/postrc/`) | After (`after/postrc/`) | Notes |
|---|---|---|---|
| Character body/hair/idle/walk | `character/character-{front,side,rear34}-{idle,walk}-{1280x720,1920x1080}.png` | same paths under `after/postrc/` | Full-body turntable with HUD hidden for framing; front/side/rear-3/4 idle and real-key walk frames at both sizes. |
| School roof/gable/rear | `school-{front,side,rear}-{1280x720,1920x1080}.png` | same paths under `after/postrc/` | Front, side/east and rear-3/4 views; old mismatched roof slabs/protruding flag geometry replaced by closed Z-ridge roof with aligned gables. |
| Garden signboard/typography | `garden-signpost-*`, `garden-arch-*` | same paths under `after/postrc/` | Signpost post/board repair, removed overlay glitch, uniform-aspect canvas signboards, larger heavy typography with Vietnamese fallback, arch foliage clear of text. |
| Factory/Studio/world edge flicker | `factory-door-{front,angle}-*`, `factory-barrel-*`, `factory-corner-*`, `factory-interior-door-*`, `studio-door-{front,angle}-*` | same paths under `after/postrc/`; `sequences/factory-orbit-*`, `sequences/studio-door-orbit-*` | Layered door/window/panel depths, inset barrel body with proud hoops/rim, roof deck/parapet seating, factory trim corner/pilaster offsets, door-head alignment; stills plus real-drag orbit frames at both sizes. |
| Studio readability/layout | `studio-ui-{1280x720,1920x1080}.png` | `studio-ui-{1280x720,1920x1080}.png` | 19 rem rail at 720p and 1080p, larger group/swatch/brush/action/hint/status type, canvas 690×460 at 720p and 900×600 at 1080p, footer visible with no scroll. |
| Restart/New Game/Continue | `restart-title-*`, `restart-settings-confirm-*` | `restart-title-*`, `restart-settings-confirm-*`, `restart-avatar-newgame-*`, `restart-avatar-from-settings-*`, `restart-continue-world-*` | Before shows only Continue on the title and the old direct reset prompt. After shows Continue + `Chơi ván mới`, avatar reselection prefilled from the save, settings confirmation routing through avatar setup, and Continue-without-write behavior. |

## Known evidence limits

- Screenshots are review evidence, not a pixel-diff gate or real-GPU
  performance certification. Frame-time/FPS/heap numbers still require the
  reference machine.
- The browser console warning captured in the Stage 10 baseline
  (`PCFSoftShadowMap has been removed`) is fixed by selecting the supported
  R3F `shadows="percentage"` map. The remaining `THREE.Clock` deprecation is an
  upstream `@react-three/fiber` 9.8.2 internal warning against three r187 and is
  not emitted by project code; it is recorded as an upstream limitation.
- The React key warning seen in `MachineFx` unit output was caused by the test's
  JSX-dev mock marking static children as non-static, not by missing keys in
  `MachineFx`; the mock now preserves `isStaticChildren` and asserts no console
  error. No browser console key warning is emitted.
