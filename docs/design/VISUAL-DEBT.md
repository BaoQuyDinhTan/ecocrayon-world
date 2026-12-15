# Visual debt register

**Status:** Stages 8 and 9 are complete. The 3D world and the Village Notebook
UI are the settled presentation baseline; Stage 10 owns demo/hardening and the
final reference-machine performance report. Accepted items below are explicit,
not silent omissions.

**Sequencing:** Stage 8 is the 3D asset and art-direction overhaul. Stage 9 is
the UI/UX and visual polish stage. Stage 10 is the original demo/hardening stage
and reruns the final functional, accessibility, performance, and asset gates.

The approved stage map and amendment live in the
[master plan](../superpowers/plans/2026-12-10-ecocrayon-world-plan.md). The art
target is in [ART-DIRECTION.md](ART-DIRECTION.md); interface foundations are in
[DESIGN-SYSTEM.md](DESIGN-SYSTEM.md); the completed Stage 2 checkpoint is in
[VISUAL-REFINEMENT.md](VISUAL-REFINEMENT.md).

## Debt policy

- A new visual finding gets an ID, date, surface, evidence, player impact, and an
  owning stage. It does not reopen a completed stage.
- Fix in place only when the issue blocks comprehension, accessibility, the
  approved journey, or a functional acceptance criterion. Otherwise defer.
- Stage 8 and Stage 9 must close every item or record an explicit acceptance
  with a reason. Stage 10 confirms the final presentation on the completed
  journey.
- No visual item may change `src/game/**` contracts, rewards, copy, save schema,
  INV1–INV11, collider geometry, zone anchors, input mapping, or the camera
  ladder. Replace presentation, not behavior.

## Accepted placeholder baselines

These are deliberate temporary choices. Their presence is not a regression and
does not block Stages 3–7.

| ID | Surface | Current state | Why accepted | Owner |
|---|---|---|---|---|
| VD-01 | Player character | The box-shaped avatar is readable but stiff. The 3D presets read mostly by colour; the 2D portraits use leaf/cloud/sun shapes, and the in-world costume does not yet match the portrait. | The visual UI checkpoint intentionally left the 3D character and presets unchanged. | Stage 8, A2 |
| VD-02 | Village massing and landmarks | Repeated tree silhouettes, cream wall treatment on different buildings, large flat grass, a hard horizon, straight paths, and limited ground contact make some forms read as placed on a test plane. | Functional layout, collision, camera blockers, and landmark identities are stable and tested. | Stage 8, A3–A4 |
| VD-03 | Lighting and surfaces | Lighting is shadow-free ambient/directional with Lambert surfaces and simple materials. Contact grounding is limited; no shadow map or atmospheric depth treatment ships yet. | The project deliberately froze cheap, stable rendering while gameplay is unfinished. | Stage 8, A4 |
| VD-04 | Vegetation and props | Instanced trees reuse one silhouette; foliage, stones, flowers, and path-edge detail are primitive and not yet composed as a coherent environmental set. | Stops short of adding assets or draw-call cost before the journey is complete. | Stage 8, A4 |
| VD-05 | Zone-specific visuals | Garden, factory, studio, and gallery will ship their functional interactions on primitive geometry first. Authored station models, process effects, growth/harvest animation, and final gallery presentation are not built yet. | The functional stages must prove the mechanics before the art pass replaces the presentation. | Stage 8, A5; Stages 4–7 build the functional baseline |
| VD-06 | UI foundation | The Village Notebook checkpoint passed its Stage 2 review but remains a structural placeholder. Final composition, icon polish, and presentation consistency are not closed. | The user-approved freeze prioritizes the remaining gameplay stages. | Stage 9, U1–U2 |

## Known deferred visual defects

| ID | Surface | Observation | Evidence | Disposition |
|---|---|---|---|---|
| VD-07 | Title and avatar cover | The live title caps display type at 80 px and uses flat inline SVG without the mockup's paper grain or tagline. Mockup helper sentences were not added as copy. | `docs/superpowers/plans/2026-12-12-ecocrayon-stage-2-visual-ui.md`; accepted differences at the `stage-2-visual-ui` checkpoint. | Stage 9, U2. Any new tagline/helper copy needs approval and a `copy.vi.ts` key. |
| VD-08 | Typography | The design system proposes Nunito; the build uses installed rounded/system fallbacks. A locally hosted Roman VF subset with Vietnamese coverage needs separate approval, licence, registry entry, and self-hosting. | `docs/design/DESIGN-SYSTEM.md` typography section. | Stage 9, U1. The fallback stack remains viable if the font is not approved. |
| VD-09 | Close camera and avatar | The avatar can remain visible for one frame when the camera reaches its closest rung because `Player` runs before `CameraRig`. | Task 9 review note in `docs/PROGRESS.md`; deferred by design. | Stage 9, U3. Fix only within the existing camera contract; do not hide the avatar in normal play. |
| VD-10 | World boundary | The visual fence at ±30.2 can be overlapped by about 0.29 m because the player centre clamps at ±30. There is no wall penetration; the effect is cosmetic. | Task 8 review note in `docs/PROGRESS.md`. | Stage 8, A3. Align the visual fence without changing `WORLD_BOUNDS` or collision. |
| VD-14 | Practice choice dialog | `PracticeChoice` wraps the notice card's two actions in an unstyled `.practice-actions` div, so the existing `.notice-card > button` spacing rule no longer matches and the two-button composition has no dedicated layout rule. | Task 13A review note; `src/ui/screens/PracticeChoice.tsx:27`. | Stage 9, U2. Add a real two-action layout and verify the dialog at both desktop sizes. |
| VD-15 | School panel at 1280×720 | The three stacked lesson cards exceed the dialog's 672 px content height, so the silhouette card and the in-panel feedback/exit row begin below the fold. The dialog scrolls, focus reaches every control, and all cards are present. | Task 14 visual acceptance; `.playwright-mcp/task14-school-1280x720.png`. | Stage 9, U2. Rebalance the card layout at 720p; do not restyle the notebook system during the functional stages. |
| VD-16 | School success and failure feedback | Spec §8 asks for a success chime, a star flight to the counter, confetti, and a soft failure wobble. The functional panel ships icon + text only: a check/arrow glyph beside a polite status line, with no sound, star travel, confetti, or wobble. | Task 14 final review; `src/ui/zones/SchoolPanel.tsx:47-53,76-83`. | Stage 9, U2–U3. Add the motion and sound while preserving the icon + text meaning and the reduced-motion path. |
| VD-17 | Garden plot and growth | The functional bed uses the existing dark soil block with primitive mound/sprout/leafy/ready meshes and a short scale pop; the planting seed and harvest carrot are simple palette primitives, and the harvest arc leaves the bed rather than travelling to the HUD. | Stage 4 acceptance screenshots in `/tmp/opencode/stage4-shots/`; `src/engine/village/GardenPlot.tsx`. | Stage 8, A5. Replace the placeholders with authored growth/harvest presentation; keep the pure `growthStage`/reducer contracts. |
| VD-18 | Practice camera at the garden gate | Entering panel-free garden practice from the gate leaves the follow camera pressed close to the gate/fence, producing a large close-up of the avatar/fence behind the HUD. The `Thoát luyện tập` control remains visible and the exit restores the gate pose. | Stage 4 two-viewport acceptance, `1280x720-07-practice.png` and `1920x1080-07-practice.png`. | Stage 9, U3 (camera/avatar polish); verify in Stage 8 A3 if the gate massing changes. |
| VD-19 | Factory entry camera | The approved spawn sits 0.6 m inside the door wall, so the third-person arm starts on the close/first rung at the doorway and expands to third-person as the player walks in. The room is otherwise clear and the camera never enters geometry. | Task 18 visual acceptance: `/tmp/opencode/task18-entry-1280x720.png`, `task18-walk-1280x720.png`, and the 1920×1080 pair. | Stage 9, U3; revisit with the factory door alcove in Stage 8 A5. Do not move `FACTORY_SPAWN` or change the camera ladder in a functional task. |
| VD-20 | Factory station labels at spawn | At 1280×720 the leftmost station label sits outside the initial camera framing; its stand and current glow remain visible. Labels are Drei Html DOM projected outside three visibility, so they mount only while the factory is the active scene. | Task 19 visual acceptance: `/tmp/opencode/factory-visual-1280.png`; review fix recheck at 1280 and 1920. | Stage 8, A5; Stage 9, U3. Rebalance the station line/framing without moving station points or collision. |
| VD-21 | Factory dry progress bar | The placeholder 3D bar sits at the dry station's front edge; in the default third-person view the avatar's head covers its left end. The dark track and growing orange fill stay readable. | Task 21 visual acceptance: `/tmp/opencode/task21-1280x720-dry-bar-{early,}.png`. | Stage 8, A5; Stage 9, U3. Rework the bar as part of the final station machine art. |
| VD-22 | Factory mix pots and vat | The three colour pots and the colour-tinted vat share the station centre, so in the default third-person view the avatar's head can hide the middle pot and part of the vat. The outer pots, the selected-pot highlight, and the vat colour remain visible. | Task 22 visual acceptance: `/tmp/opencode/task22-1280x720-mix-{choose,selected}.png`. | Stage 8, A5; Stage 9, U3. Recompose the station-6 machine art; do not change the transient colour contract. |
| VD-23 | Factory pack hand-off | Pack closes the box lid and the HUD box count appears immediately, but there is no authored arc from the station to the HUD; the box simply changes state. | Task 23 visual acceptance: `/tmp/opencode/task23-shots/task23-1280x720-pack-{before,after,bag}.png` and `task23-1920x1080-pack-after.png`. | Stage 9, U3; revisit with the Stage 8 A5 box model. Keep the functional HUD update. |
| VD-24 | Factory process effects and station framing | Task 24 ships the functional education line and accepted-press SFX, but the planned particle systems and per-station camera framing are not built. The third-person arm stays on the shared follow camera while walking the eight-station line, and station feedback remains a single click rather than authored sparks, powder, spray, or pour effects. | Stage 5 Task 24 scope ruling; education line and 8/8 completion evidence at `/tmp/opencode/task24-shots/task24-{1280,1920}-{cut-education,after-pack}.png`. | Stage 8, A5 for station/process effects; Stage 9, U3 for station camera framing. Do not change station points, collision, the camera ladder, or process order in a later polish task. |
| VD-25 | Factory mix red pot | The red wax pot uses `#E5484D`, which sits outside the shared palette. It is an accepted placeholder for the authored red wax/pot material; the pot remains readable and the transient colour contract is unchanged. | Task 22 mix acceptance; `src/game/data/factoryProcess.ts:88`; Stage 5 final review note. | Stage 8, A5. Replace with an approved palette or authored material; do not change `FACTORY_COLOURS` ids, keys, or the transient selection contract. |
| VD-26 | Studio panel and canvas chrome | The functional studio ships a flat 900×600 canvas with simple swatch buttons, text tool buttons, a thin keyboard-cursor ring, and notebook placeholder chrome. There is no easel composition, brush preview, or authored drawing feedback. | Stage 6 Task 27/28 acceptance; `src/ui/zones/StudioPanel.tsx`, `src/ui/zones/studio/{StudioCanvas,Toolbar}.tsx`; screenshots in `/tmp/opencode/stage6-shots/`. | Stage 9, U2–U3. Keep the drawing contract, canvas coordinate space, controls, and copy unchanged while restyling. |
| VD-27 | Studio palette tokens | Two of the eight swatches use derived shades (`#2E7D32`, `#1E5F8C`) rather than shared palette tokens, and the red `#E5484D` repeats the factory's accepted placeholder. The eight colours remain readable and distinct. | Stage 6 Task 27; `src/ui/zones/studio/palette.ts:17-23`; Stage 6 Task 27 review note. | Stage 9, U1–U2. Promote to audited tokens if the final design keeps these shades; do not change the drawing contract or colour-selection behaviour. |
| VD-28 | Studio Clear is irreversible | `Clear` wipes the sketch and its undo history immediately. The approved functional contract requires Clear and Undo but does not require Clear itself to be undoable; for a 6–10-year-old, an accidental tap loses the drawing. | Stage 6 Task 26 review note; `src/ui/zones/studio/strokes.ts:169-175`; `src/ui/zones/studio/Toolbar.tsx:69-71`. | Stage 9, U3. Consider a friendly confirm or a recoverable pre-clear snapshot without changing the stroke/undo contract or save schema. |
| VD-29 | Studio panel height at 720p and 1080p | The functional studio panel (heading, 900×600 canvas at full width, hint, toolbar, status and close) is taller than the viewport. At 1280×720, focusing the canvas on open scrolls the heading out of view and the toolbar sits below the fold; at 1920×1080 the bottom Close button is partially clipped. The dialog scrolls, focus reaches every control, Escape/Close work, and the committed E2E passes at both sizes. | Stage 6 Task 27/28 two-viewport acceptance; `/tmp/opencode/stage6-shots/studio-{1280x720,1920x1080}-{empty,drawn,saved}.png`. | Stage 9, U2. Rebalance the studio composition so heading, canvas, tools and close fit at both sizes; do not change the canvas coordinate space, controls, or save contract. |
| VD-30 | Gallery, achievements and certificate chrome | The functional panels ship paper cards with clear hierarchy, but the gallery wall samples are flat inline SVG studies, the title form's primary action stretches the full row, and the certificate seal/typography are still placeholder. Focus, live status, practice-inert hang and both-size reachability are verified and are not debt. | Stage 7 Task 30B acceptance; `/tmp/opencode/stage7-shots/{1280x720,1920x1080}-{gallery-pre-hang,gallery-hung-confetti,certificate,achievements}.png`. | Stage 9, U2–U3. Refine frame composition, sample art, action width and certificate stamping without changing gallery rules, title bounds, copy keys or focus semantics. |
| VD-31 | Pause action hierarchy | The pause card now stacks `Chơi tiếp`, `Thành tích` and, when earned, `Giấy chứng nhận`. All are full-width bordered actions with similar weight, so the resume action does not read as the single primary choice. | Stage 7 Task 30B screenshot evidence; `src/ui/screens/Pause.tsx`, `src/styles/gallery.css`. | Stage 9, U2. Rebalance the actions while keeping every target ≥56 px and the existing navigation paths. |
| VD-32 | Practice gallery form and certificate title | In gallery practice the required disabled `Luyện tập — không treo` action keeps the title form visible, and the input remains editable even though nothing is saved; a completed practice save also shows the existing hung status. The certificate displays the newest painting title, so saving another painting after completion can change the displayed title while the fixed date remains. No state writes or duplicate grants occur. | Stage 7 whole-stage review minors; `src/ui/zones/GalleryPanel.tsx`, `src/ui/screens/Certificate.tsx`; gallery component and E2E evidence. | Stage 9, U3. Make practice input read-only and decide whether the certificate should show a frozen existing title, the newest title, or no title. Do not add a save field without approval. |

## Stage 8 resolution (2026-12-14)

| ID | Disposition | Evidence |
|---|---|---|
| VD-01 | Addressed — rounded player with silhouette presets, face, pigment patch, jointed motion and cheer. | `evidence/stage8/after-player-*` |
| VD-02 | Addressed — authored village massing, distinct hero silhouettes, layered terrain and paths. | `evidence/stage8/after-village-*` |
| VD-03 | Addressed — hemisphere/key/fill lighting, one tight 1024 shadow map, fog, contact decal under the avatar. | `after-village-*` |
| VD-04 | Addressed — three instanced tree families, bushes, flowers, stones, grass, distant tree line and hills. | `after-village-*` |
| VD-05 | Addressed — authored garden, factory and landmark visuals; no gameplay contract changed. | `after-garden-*`, `after-factory-*`, `after-village-*` |
| VD-10 | Addressed — boundary fence aligned to the player body edge. | `after-village-1920-garden.png` |
| VD-17 | Addressed — authored bed/crops, visible carrot and up-right harvest arc. | `after-garden-*-stage*`, `after-garden-*-harvest.png` |
| VD-21 | Addressed — dry gauge is a vertical station-side display, visible in the running state. | `after-factory-1280-dry.png` |
| VD-25 | Addressed — factory red promoted to the audited `waxRed` token. | `src/theme.ts`, materials test |
| VD-19 | Remains Stage 9 — the doorway is now visually open and the room is visible at spawn, but the entrance camera still starts close and hides the avatar; no camera-ladder change. | `after-factory-1280-spawn.png` |
| VD-20 | Remains Stage 9 — labels 6–8 can collide with the HUD at the initial 1280 framing; accessible progress remains in the HUD. | `after-factory-1280-spawn.png` |
| VD-22 | Partly addressed — pots/vat are recomposed; the centre pot can still sit behind the avatar from the default stance. | `after-factory-1280-mix.png` |
| VD-23 | Remains Stage 9 — the pack-to-HUD arc is not authored; the functional HUD update remains. | `after-factory-1280-pack.png` |
| VD-24 | Partly addressed — eight authored station bodies (including the drying rack) and the dry gauge shipped; per-station camera framing and richer particle systems remain Stage 9. | `after-factory-*` |
| VD-26–29 | Remain Stage 9 — studio UI/canvas chrome, palette tokens, clear confirmation and panel height. | Stage 6 evidence |
| VD-30–32 | Remain Stage 9 — gallery chrome, pause hierarchy, practice form/certificate title. | Stage 7 evidence |

Stage 8 did not reopen any resolved functional contract. The remaining items are
presentation, framing, UI polish or explicitly accepted proof gaps and are owned
by Stage 9/10.

## Verification and acceptance debt

| ID | Gap | Why it remains open | Owner |
|---|---|---|---|
| VD-11 | Real screen-reader speech and subjective control feel | Automated tests and visual reviews cannot establish actual assistive-technology speech or how the controls feel to a child. | Stage 9, U3–U4 |
| VD-12 | Final both-size visual acceptance on the complete journey | The Stage 2 review covered the then-available screens and states. Garden, factory, studio, gallery, certificate, credits, and late-game feedback do not exist yet, and no committed visual-regression suite exists. | Stage 9, U4; Stage 10 final gates |
| VD-13 | Final performance and asset certification | Headless software-GL samples are not valid frame-time evidence. Draw calls, triangles, transfer, GLB sizes, and heap are certified on the reference machine only after final assets. | Stage 10; report in `docs/perf-report.md` |

## Explicitly not debt

- The avatar keyboard-focus ring is present at both desktop sizes. The later
  pixel-only claim that it was missing was refuted and is not a defect.
- Mockup helper text is illustrative. Existing approved copy remains
  authoritative; missing mockup-only sentences are not a defect.
- The hooks-only dev panel's scroll position is developer tooling, not
  player-facing presentation.
- The intended Stage 4–7 mechanics are not visual debt. Their functional
  absence is tracked by the plan's unchecked tasks, not by this register.

## Change log

| Date | Change |
|---|---|
| 2026-12-13 | Register created with the functional-first sequencing amendment. Current UI and 3D accepted as placeholders. |
| 2026-12-13 | Registered VD-16 for the missing school success/failure effects; the functional panel keeps icon + text. |
| 2026-12-13 | Registered VD-17 for the functional garden plot placeholders and VD-18 for the close practice camera at the garden gate. |
| 2026-12-13 | Registered VD-19 for the close third-person arm at the factory doorway; the arm expands normally inside the room. |
| 2026-12-13 | Registered VD-20 for the clipped leftmost factory station label at the initial 1280 spawn framing. |
| 2026-12-13 | Registered VD-21 for the dry progress bar's partial avatar occlusion in the default third-person view. |
| 2026-12-13 | Registered VD-22 for the station-6 mix pots/vat sharing the avatar-occluded station centre. |
| 2026-12-13 | Registered VD-23 for the missing authored pack-to-HUD arc; the functional box count update ships. |
| 2026-12-13 | Registered VD-24 for the deferred factory process particles and per-station camera framing; the education line and accepted-press SFX ship. |
| 2026-12-13 | Registered VD-25 for the accepted `#E5484D` red wax-pot placeholder; station art remains frozen until Stage 8. |
| 2026-12-13 | Registered VD-26 for the functional studio panel/canvas chrome, VD-27 for the derived studio palette shades, and VD-28 for irreversible Clear; drawing, storage, and progression stay frozen. |
| 2026-12-13 | Registered VD-29 for the studio panel exceeding 720p/1080p height; scrolling, focus, Escape and committed E2E remain functional, so the composition fix stays in Stage 9. |
| 2026-12-14 | Registered VD-30 for functional gallery/achievements/certificate chrome and VD-31 for the pause action hierarchy after the Stage 7 gate; gallery rules, focus, live status and both-size reachability are verified. |
| 2026-12-14 | Registered VD-32 for the editable practice gallery form and the certificate's live newest-painting title; both are semantic/UX polish with no state-write risk. |
| 2026-12-14 | Stage 8 resolved VD-01–05, VD-10, VD-17, VD-21 and VD-25; VD-19/20/22/23/24 and all UI debt remain Stage 9 with updated evidence. |

## Stage 9 resolution (2026-12-14)

| ID | Disposition | Evidence |
|---|---|---|
| VD-06 | Addressed — paper/ink design layer, title/avatar cover, HUD hierarchy, panel composition and responsive rules. | `evidence/stage9/` |
| VD-07 | Addressed — title recomposed around the existing subtitle and one action; avatar card fits 720p. | `after-title-*`, `after-avatar-*` |
| VD-09 | Addressed — CameraRig now resolves the obstruction before Player reads `hidePlayer`. | engine order + E2E |
| VD-14 | Addressed — practice choice is a real two-action grid with a primary `Vào`. | `after-practice-*` |
| VD-15 | Addressed — desktop school is three compact columns; close is sticky and visible at 720p. | `after-school-*` |
| VD-16 | Addressed — correct/retry SFX, star burst, soft wobble and icon+text feedback; reduced motion removes travel/wobble. | `after-school-feedback-*` |
| VD-20 | Addressed — labels sit below the HUD; the two outer signs hide up to 2000 px so no labels collide, while all eight progress dots and the proximity prompt remain. | `after-factory-*` |
| VD-23 | Addressed — a short DOM reward token flies to the HUD on box/badge hand-offs; reduced motion skips it. | `after-reward-*`, component timer test |
| VD-26 | Addressed — studio chrome, responsive canvas, compact palette/tools and sticky close. | `after-studio-*` |
| VD-27 | Addressed — studio derived shades now use audited `waxGreen`/`waxBlue`/`waxRed` tokens. | palette + materials test |
| VD-28 | Addressed — two-step Clear confirmation with cancel/confirm. | unit/E2E |
| VD-29 | Addressed — heading, canvas, tools, status and close fit at 720p and 1080p. | `after-studio-*` |
| VD-30 | Addressed — inline hang action, shorter frames at 720p, responsive gallery, certificate without a mutable title. | `after-gallery-*`, `after-certificate-*` |
| VD-31 | Addressed — one accent `Chơi tiếp`, quieter achievements/certificate actions. | `after-pause-*` |
| VD-32 | Addressed — practice title is read-only; certificate no longer shows the live newest-painting title. | component tests |
| VD-12 | Addressed for the MVP — both-size screenshots now cover the completed school, garden, factory, reward hand-off and 640×360 (200%) title; no pixel-diff suite is added. | `evidence/stage9/` |
| VD-08 | Accepted for MVP — no external font approval; the installed rounded/system fallback remains, with Vietnamese marks checked in every capture. | Stage 9 review |
| VD-11 | Accepted — automated evidence cannot prove real screen-reader speech or subjective child feel; manual acceptance remains in the handoff. | Stage 10 report |
| VD-13 | Deferred to Stage 10 — release frame-time certification requires the reference machine; hooks samples remain budget evidence only. | Stage 10 |
| VD-18 | Accepted — the garden-gate practice camera stays on the approved ladder/controls; the visible exit and functional E2E remain. | Stage 4/9 evidence |
| VD-19 | Accepted — the factory doorway now shows the room; the entrance arm still starts in close/first mode and hides the avatar until the player walks in, preserving the camera ladder. | `after-factory-*` (Stage 8/9) |
| VD-22 | Accepted — mix pots/vat were recomposed; the centre pot can still sit behind the avatar from the default stance, while the outer pots and prompt stay visible. | `evidence/stage8/after-factory-1280-mix.png` |
| VD-24 | Accepted — eight station bodies and the dry gauge ship; per-station camera framing and richer particle systems are not added because they would change the approved camera/process presentation without a functional need. | Stage 9 review |

No functional contract was reopened. The remaining accepted items are explicitly
listed above and passed to Stage 10/manual acceptance.


## Stage 10 hardening (2026-12-14)

| Item | Disposition | Evidence |
|---|---|---|
| Credits screen | Added from pause, registry-backed, responsive; first view records `creditsSeen` once. | `evidence/stage10/after-credits-1280.png`, `after-credits-1920.png`, `after-credits-640.png` |
| Pause action hierarchy after adding Credits | Three equal secondary rows; resume remains the single accent. | `after-pause-1280.png`, `after-pause-1920.png` |
| Approved badge names | Restored `Nhà thông thái`, `Nhà nông nhí`, `Nhà sáng tạo màu sắc`, `Họa sĩ nhí`, `Bậc thầy ECOCRAYON`; copy regression test added. | `after-achievements-1280/1920.png` |
| Certificate name | Restored `Nhà sáng tạo ECOCRAYON` above the child name; mutable painting title remains absent. | `after-certificate-1280/1920.png` |
| Studio target size | Palette/tools raised to the 56 px minimum. | CSS + studio E2E |
| 200% coverage | Title (Stage 9) and credits (Stage 10) have 640×360 captures; other screens remain responsive-review only. | `after-credits-640.png` |
| Draw calls | 96 village / 86 factory are above the 80-call warning; accepted for the demo, recorded as optimization debt, never a CI failure. | `docs/perf-report.md` |
| Main-save write failure | The persistence adapter still swallows a sustained write failure without a banner; documented as a hardening limitation. | `docs/OVERNIGHT-REPORT.md` §8 |

## Stage 11 resolution (2026-12-14)

- Resolved: school gable/roof holes, factory open ceiling/sky, entrance step
  alignment, prop collider/render mismatch, factory camera escape, persistent
  factory labels, three-column school, small studio canvas, generic gallery and
  contradictory gallery practice.
- Remaining human/visual items: character/animation polish beyond proportions
  and existing motion; deeper material/lighting art direction; reference-machine
  frame-time/FPS/heap certification; real screen-reader speech and subjective
  child feel. Cosmetic factory storage/trim and other residual prop intersections
  stay tracked here for Stage 12/human review.

## Stage 11H refinement outcome (2026-12-15)

| Area | Outcome | Evidence / notes |
|---|---|---|
| Character (VD-01) | Improved — warm skin/hair, brighter face with highlights/brows/nose, refined leaf/cloud/sun hats, shirt sleeves with bare forearms, apron straps/crayon pocket, back pigment patch, rounded shoes with visible protruding soles, grounded distance-aware walk/idle/turn/cheer. | `evidence/stage11/after/player/*`, `evidence/stage11/after/sequences/H1-player-walk-*`, `tests/unit/engine/playerMotion.test.ts`. Three presets and `PLAYER_HEAD_HEIGHT` contract preserved. |
| Village materials, lighting and shadows (VD-02/03) | Improved — calmer audited ground tokens, warmer key/fill balance, tighter shadow bias/normal bias, two-layer player contact decal, fuller varied broadleaf canopy. Still primitive-based stylised art rather than textured foliage. | `evidence/stage11/after/landmarks/*`; materials/motion tests; draw calls recorded in `docs/perf-report.md`. |
| Landmark architecture and signage (VD-02/20) | Resolved for Stage 11 scope — five canvas-text signboards from `COPY` keys (`LỚP HỌC`, `KHU VƯỜN`, `XƯỞNG BÚT MÀU`, `XƯỞNG VẼ`, `PHÒNG TRANH`), visible window glass with crossbars, panelled doors, school gable oculus/fascia, factory string course/pilasters/downpipes, studio fascia/pennants, gallery lintel/frieze/storybook mural, garden pitched arbor/vines/signpost. | `evidence/stage11/after/E01-*`, `after/landmarks/*`; `tests/unit/game/signage.test.ts`; no collision, anchor or gameplay-model behavior changes (render-only door-head box added). |
| HUD and panels (VD-06/26/29/30/31) | Improved — dominant sun-paper objective, quieter grouped map/controls/player card, single connected 56 px action toolbar, small station glyphs with done checks, classroom-board school header, easel-framed studio canvas with fully visible footer at 720p, exhibition-wall gallery. | `evidence/stage11/after/E03-*`, `E08-*`, `E11-*`, `E13-*`, `E14-*`; unit and a11y E2E suites. |
| Runtime warnings | Fixed `PCFSoftShadowMap` removal warning by using R3F `shadows="percentage"`; fixed `MachineFx` key warning root cause in the jsdom mock; no project-generated browser console warnings. Upstream `THREE.Clock` deprecation from `@react-three/fiber` 9.8.2 against three r187 remains. | `scripts/stage11-evidence.mjs` clean console capture; `tests/unit/engine/factory/MachineFx.test.tsx`. |
| Draw-call budget | Still over the 80-call warning: 106 village / 101 factory on the completed-save sample (software GL). Not a CI failure; no visual quality rollback taken. | `docs/perf-report.md`. Candidate follow-up: atlas sign/mural textures, simplify player detail meshes, batch more static props. |
| Character/motion art beyond Stage 11 | Deferred — hand-authored mesh/cloth/hair detail, richer foot IK/contact, expression variety, and personality animation remain future polish beyond the current code-generated primitives. | Human aesthetic acceptance pending. |
| Real-GPU certification and human acceptance | Unverified — software-GL samples are not FPS/frame-time certification, and automated tests cannot establish child feel or screen-reader speech. | `docs/MANUAL-ACCEPTANCE.md`, `docs/STAGE-11-REPORT.md`. |
| Residual prop/trim intersections | Deferred — some factory storage/trim overlap and low-poly vegetation silhouettes remain cosmetic; no gameplay or camera blocker regression. | Recorded for Stage 12/human review. |


**Post-review corrections (2026-12-15):** the independent audit caught and the release candidate fixes: the factory exit-door wall head is now closed from door top to ceiling (no sky from inside); the misplaced gallery trim bar crossing the doorway was removed and facade trims inset; school targets meet ≥64/≥160 px with wrong-colour retry, happy face and visible lesson/completion focus; studio reaches 900×600 with a 19 rem rail at 1920; evidence E01 framing, factory-chapter fixture, E14 visitor naming and stale collision screenshots were corrected. Deferred items above (draw calls, deeper art/character polish, real-GPU/human sign-off) remain open.

## Post-RC human-acceptance fix round (2026-12-15)

| Item | Disposition | Evidence / residual debt |
|---|---|---|
| Character body continuity and hairstyle | Addressed for the reported silhouette issues — shared rig proportions (`src/engine/player/rig.ts`) add a pelvis/shorts/belt mass overlapping the thigh tops, refine torso/arm/leg/shoe proportions, and replace hidden fringe tufts with a full hair shell, swept fringe, temple locks and side tufts visible under leaf/cloud/sun hats. Idle/walk/turn/cheer behavior, presets (`PLAYER_HEAD_HEIGHT` 1.21) and collision capsule unchanged. | `evidence/stage11/before/postrc/character/*` vs `after/postrc/character/*`; `tests/unit/engine/playerRig.test.ts`, `playerMotion.test.ts`. Deeper hand-authored mesh/cloth/hair/foot-IK animation remains future visual polish, not a reported defect. |
| School roof/gable closure and rear protrusion | Resolved — `schoolRoof.ts` rebuilds two Z-ridge roof slabs flush with the existing gable triangles plus eave/gable overhang, ridge cap, closed oculus layers and roof-anchored flagpole; old front-to-back slabs, eave strips, soffit slab and mismatched protrusions removed. Classroom band widened to clear corner-board planes. | `before/postrc/school-*` vs `after/postrc/school-*`; `E01` refreshed; `tests/unit/engine/postrcVisualFixes.test.ts`. |
| Garden signboard geometry and typography | Resolved for reported defects — signpost post is slimmer/inset and ends at the panel bottom, stray protruding leaf box removed; signboards use a Vietnamese-capable heavy fallback stack (`Nunito`/`Baloo 2`/`Quicksand`/`Trebuchet MS`/`Adwaita Sans`/`Noto Sans`) with larger lettering, letter spacing and aspect-matched canvas widths; arch foliage moved clear of the board. No external font or asset added. | `before/postrc/garden-{signpost,arch}-*` vs `after/postrc/garden-{signpost,arch}-*`; `tests/unit/game/signage.test.ts`; VD-08 remains accepted no-external-font policy. |
| Factory/Studio/world edge flicker | Resolved at identified root causes — door descriptor split into frame border, recessed leaf and raised panels/handle; window glass and mullions staggered in depth; barrel body inset so hoops/rim stand proud; factory roof deck/parapet heights aligned and parapet corners abutted; string-course side runs span the full outer depth with front/back runs butting into their inner faces and pilasters/brackets shifted proud of the shell corner; gallery frame posts stay full-height with horizontal bars inset 1 cm in depth; school classroom band wraps clear of corner boards; factory interior door-head render box starts at the door top; gallery lintel lowered off the cornice top plane. Render-only changes; collision/model solids unchanged. | `before/postrc/factory-*`, `studio-door-*` vs `after/postrc/*` and `after/postrc/sequences/*`; coplanar/barrel/door/head/roof/trim unit tests in `postrcVisualFixes.test.ts`. Deeper low-poly prop intersections and station machine art remain Stage 12/human-review polish. |
| Studio typography and canvas layout | Resolved — rail widened to 19 rem at both target sizes; group labels, swatch/brush names, action buttons, hint and status enlarged with bolder weights; canvas remains 690×460 at 720p (≥640×427) and 900×600 at 1080p with footer visible and no dialog scroll. | `before/postrc/studio-ui-*` vs `after/postrc/studio-ui-*`, `E11-*` refreshed; studio E2E layout/font-size assertions. |
| Restart/New Game avatar and name selection | Resolved — Title keeps `Tiếp tục` as primary and adds `Chơi ván mới`; New Game and Settings `Bắt đầu lại` route through prefilled avatar setup; confirmation clears progress/paintings and preserves sound/motion/camera settings; Back/Quay lại preserves the old save and painting bytes; no SaveState schema change. | `before/postrc/restart-*` vs `after/postrc/restart-*`; unit shell/store/settings tests and persistence E2E reset/New Game tests. |
| Human acceptance and real-GPU certification | Still pending — the post-RC evidence and automated local gates are review inputs only; human aesthetic sign-off at 1280×720 and 1920×1080 and reference-machine FPS/frame-time/heap certification remain open. | `docs/MANUAL-ACCEPTANCE.md`; `docs/perf-report.md`. |

**Post-RC review-driven corrections:** the independent review found no Critical
issues and no functional/invariant defects. Its single Important finding
(evidence/docs readiness) was closed by completing the production capture and
reconciling the report, acceptance guide and evidence index. Four Minor findings
were fixed: gallery frame corners (full-height posts and inset horizontal bars
with outer bounds preserved), signboard canvas aspect distortion (exact aspect
width), school oculus layer gaps (overlapping depth layers), and manual
step-2/Back-flow wording. Geometry regressions are covered by
`tests/unit/engine/postrcVisualFixes.test.ts`, `tests/unit/game/signage.test.ts`
and the E2E studio/persistence suites.

## Stage 12 resolution (2026-12-15)

- **Fixed:** primitive-stack avatars replaced by sculpted code-generated meshes with hairline-conforming hair, conforming hats and continuous clothing volumes; outdoor flat sky/muddy light replaced by calibrated Neutral tone mapping, scene-specific lighting, gradient sky, two-tone clouds, vertex-colored meadow, rounded canopies and short non-gray fog; factory base-trim/pilaster coplanarity removed and certified against the full shell stack; signboards fitted by actual Vietnamese ink bounds with self-hosted OFL Nunito; Studio clear confirmation moved to a fixed alertdialog (no layout shift, inert background, focus management); free-look default with explicit pointer-lock lifecycle and preserved stored drag preference; secondary HUD chrome/control reminder compacted and avatar badges matched to 3D characters.
- **Remaining debt / limits:** human aesthetic acceptance and real-GPU frame-time certification are pending; canopies remain deliberately low-poly/faceted rather than high-detail sculpts; character joint continuity uses intentional garment overlaps on the hierarchical rig rather than skinned deformation; cloud clusters are lightweight instanced volumes; draw-call warning status and software-GL limits are reported in `docs/perf-report.md`; no claim of commercial indie quality is made.

## Stage 12 RC2 post-human-acceptance outcome (2026-12-15)

Human playtesting after `stage-12-rc1` left character previews, limb/shoe
seams, hair naturalness, body cohesion, environment polish and HUD harmony as
unverified/blocking. RC2 addressed them as a focused visual pass without
reopening gameplay, save, camera/pointer-lock, signboard, Factory-corner or
Studio-dialog systems.

| Item | Outcome | Evidence / notes |
|---|---|---|
| Inverted limb/clothing lofts (`loftGeometry`) | Root cause fixed — descending-ring lofts (arms, cuffs, legs, shins, socks) had inward-facing winding, producing hollow/see-through/cut-out joints and false seam highlights. Signed-volume orientation now guarantees outward-facing shells; regression test covers every limb/elbow/leg/knee part. | `src/engine/player/character/geometry.ts`; `tests/unit/engine/characterGeometry.test.ts` (outward-volume test); `before/rc2/` vs `after/rc2/characters/{leaf,cloud,sun}-*`. |
| Avatar setup previews | Replaced flat thumbnail icons in the setup cards with live studio-lit 3D portraits of the actual rigged avatars in pastel sun/hill cards; kept native radios/focus/selected check and HUD badge portraits. | `src/engine/player/CharacterPreview.tsx`, `src/app/screens.tsx`, `src/ui/screens/AvatarSetup.tsx`, `src/styles/stage12.css`; `before/rc2/human/04-avatar-setup.png`, `before/rc2/build/setup/` vs `after/rc2/setup/` and `contact-setup-before-after.png`; shell test updated to assert distinct live preview canvases per preset. |
| Character seams / block assembly / shoes | Rebuilt arms into rounded sleeves with rolled cuffs and continuous elbow-to-mitten limbs; rounded shorts hems; cleaner rolled sock cuffs and wider boot collars; re-centred and tapered extruded boots under each leg with palette-matched toe caps. Fixed inverted winding removed the hollow see-through look. | `src/engine/player/character/avatars.ts`; regression tests for shoe centre x and outward solid volumes; `after/rc2/contact-{leaf,cloud,sun}-before-after-1280x720.png`, `after/rc2/characters/` and `sequences/`. |
| Hair naturalness | Leaf keeps swept chestnut fringe, short temple locks and layered nape tufts (removed floating behind-ear pods); Cloud uses fewer, larger fused curls all around; Sun uses one continuous chin-length auburn bob shell with side-swept fringe and short temple strands instead of hanging banana locks. | `after/rc2/characters/{leaf,cloud,sun}-{front,profile,back,portrait}-1280x720.png`; before variants in `before/rc2/human/01–03-*` and `before/rc2/build/characters/`. |
| Trees and architecture | Smooth vertex-coloured four-lobe broadleaf crowns, three-tier lathe firs, teardrop lathe poplars and two-lobe bushes with baked top-light gradients and per-tree variation; School/Studio sage louver shutters, Factory blue shutters + sun/wax medallion, Garden arch stone plinths/cream collars/lintel. Tree colliders, footprints and signs untouched. | `src/engine/village/props/canopyGeometry.ts`, `Tree.tsx`, `School.tsx`, `Factory.tsx`, `Studio.tsx`, `Garden.tsx`; `tests/unit/engine/canopyGeometry.test.ts`; `after/rc2/contact-world-before-after-1280x720.png`. |
| HUD harmony/compactness | Top-right stats + four actions unified into one translucent paper panel; quiet location pill/player card/minimap; lighter objective ribbon; compact but readable controls reminder retaining the approved 56 px capture/guide/action targets; restyled Factory rail. Preserved all information, labels, live regions and wrapping. | `src/styles/stage12.css`; `before/rc2/build/hud/` vs `after/rc2/hud/` and `contact-hud-before-after-1280x720.png`; targeted `look-controls`/`full-journey`/`persistence` E2E and full verify. |
| Triangle budget | Canopy optimizations kept the final village sample within the ≤60k target: final benchmark **village 97 draw calls / 58,680 triangles**, **Factory 98 / 7,474**; production transfer **492.4 kB gzip**; over-80 draw-call warning remains documented optimization debt. | `docs/perf-report.md`; `npm run benchmark`, `npm run check:bundle`. |
| Human acceptance / real-GPU certification | **Still pending** — human aesthetic approval at 1280×720 and 1920×1080 and reference-machine FPS/frame-time/heap certification remain required. `stage-12-rc2` is a verified release candidate checkpoint, not human sign-off. | `docs/MANUAL-ACCEPTANCE.md` §9–§10; `docs/STAGE-12-REPORT.md` §12. |
| Residual artistic limits | Characters remain intentionally stylized rigid-rig children with overlapping garment joints (no skinned/cloth simulation or foot IK); sun bob back is smooth/clean rather than individually sculpted strands; cloud curls remain stylized fused lobes; trees/buildings are code-generated smooth-shaded storybook forms rather than hand-sculpted/textured assets; eyes still protrude slightly in strict profile. | Honest self-assessment; no claim of exceptional hand-sculpted fidelity. |
