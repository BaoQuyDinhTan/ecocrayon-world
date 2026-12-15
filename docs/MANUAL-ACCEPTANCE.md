# ECOCRAYON WORLD — manual acceptance guide

This guide is for the human release candidate review. It separates three kinds
of evidence:

1. **Automated verification** — commands run by CI/agents; repeatable, but not
   an aesthetic judgement.
2. **Human aesthetic approval** — the visual/UX checklist below; must be signed
   off by a person at the two required desktop sizes.
3. **Real-hardware performance certification** — frame-time/FPS on the stated
   reference machine; **not performed** in the automated environment and not
   claimed by this candidate.

## 1. Launch the production demo

From the repository root:

```bash
npm ci
npm run build
npm run preview -- --port 4173 --host 127.0.0.1
```

Open **http://127.0.0.1:4173**. Use Chrome/Chromium stable, 1280×720 or
1920×1080, with hardware acceleration enabled for the real-GPU pass. The
production build exposes no test hooks; do not use the hooks build for the
manual aesthetic review.

For the automated hook build used by the E2E suite:

```bash
VITE_TEST_HOOKS=1 npm run build:e2e
npm run preview -- --outDir dist-e2e --port 4173 --host 127.0.0.1
```

## 2. Complete gameplay walkthrough

| Step | Where | Action | Expected |
|---|---|---|---|
| 1 | Title | Read the cover; press **Bắt đầu** on a clean browser. With an existing profile, verify **Tiếp tục** resumes and **Chơi ván mới** opens avatar setup | No clipped text; Continue preserves the existing save; New Game allows reselecting name/avatar; Back keeps the old save and returns to Title |
| 2 | Avatar | Type a name (e.g. `Bin`), choose a preset, press **Vào làng**. On New Game/restart the previous name/preset is prefilled and editable | Name and avatar persist; a New Game/restart clears progress and paintings, keeps sound/motion/camera settings, and starts the tutorial; Back preserves the old save |
| 3 | Tutorial | Advance three cards with **Tiếp theo** / **Đã hiểu** | Tutorial closes; plaza HUD is visible |
| 4 | Plaza → School | Walk to the school, press **E** | School panel opens |
| 5 | School | Lesson 1: choose the carrot. Lesson 2: click a wrong colour (fill returns to outline, retry shown), then orange. Lesson 3: choose the carrot shape | Each correct answer grants 2 stars; feedback is visible; focus moves to each new lesson and completion; all three grant the seed and the Scholar badge |
| 6 | School → Garden | Close the panel, walk through the garden gate | Gate opens; garden objective |
| 7 | Garden | Press **E** at the bed to plant; press **E** three times at the watering can; press **E** at the bed to harvest | Seed consumed; three green points; one carrot; Gardener badge; factory unlocked |
| 8 | Plaza → Factory | Walk to the factory door, press **E** | Factory scene loads; 0/8 steps |
| 9 | Factory | Station 1 **Nhận nguyên liệu**, 2 **Rửa**, 3 **Cắt**, 4 **Sấy** (press E, wait for the two-second bar), 5 **Xay & lọc**, 6 **Trộn sáp** (press 1/2/3 to choose a colour, then E), 7 **Đổ khuôn & nguội**, 8 **Đóng gói** | Carrot consumed once; fixed prefix 1→8; box, Maker badge, studio unlocked |
| 10 | Factory → Plaza | Walk to the factory exit, press **E** | Back in the plaza; objective points to the studio |
| 11 | Studio | Press **E** at the studio door; check the large framed canvas, grouped rail and footer; draw with the pointer or focus the canvas and press **Space** + **ArrowRight**; press **Lưu tranh** | Canvas ≥640×427 at 720p / 900×600 at 1080p; painting saved as WebP; Artist badge; gallery unlocked |
| 12 | Gallery | Press **E** at the gallery door; view the exhibition wall/player frame/sample frames; enter a title (≤24 characters); press **Treo tranh** | Master badge; certificate issued once; 18 stars |
| 13 | Certificate | Press **Xem giấy chứng nhận** | Dated certificate, child name, **Nhà sáng tạo ECOCRAYON**; seen flag |
| 14 | Pause | Press **Tạm dừng** → **Ghi công** | Credits show the registry IDs, authors, licences and sources; first view sets `creditsSeen` once |
| 15 | Pause | **Thành tích** and **Giấy chứng nhận** | Five badges with approved names; certificate is readable; no clipped text |
| 16 | Revisit | School/garden/factory/studio: choose **Luyện tập**, replay, exit with **Thoát luyện tập**. Completed gallery: press **E** at `Tham quan phòng tranh` | Practice zones restore pose and keep durable save byte-identical; gallery opens the read-only visitor wall with no practice choice, hang form or durable write |
| 17 | Reset | Settings → **Bắt đầu lại** → **Xác nhận**; verify prefilled avatar setup opens; **Quay lại** returns to Title with the old save/paintings intact (press **Chơi ván mới** again or reopen Settings → **Bắt đầu lại** to reselect), then reselect and submit | Fresh save at the plaza with the newly chosen name/avatar; painting key cleared; settings preserved |

### Expected reward/progression table

| Hand-off | Stars | Green | Badges | Items / unlocks |
|---|---:|---:|---|---|
| Start | 0 | 0 | — | Level 1; school unlocked |
| School complete | 6 | 0 | Scholar | Seed 1; garden unlocked; level 2 |
| Garden harvest | 9 | 3 | Scholar, Gardener | Carrot 1; factory unlocked |
| Factory pack | 13 | 3 | + Maker | Crayon box 1; studio unlocked; level 3 |
| Studio save | 16 | 3 | + Artist | Gallery unlocked; painting metadata/image |
| Gallery hang | 18 | 3 | + Master | Certificate `cert.maker`; level 4 |

The certificate is issued once, at the hang; the card displays the approved
name **Nhà sáng tạo ECOCRAYON** and the child's name. It does not show the
mutable newest-painting title.

## 3. Visual acceptance checklist (human aesthetic approval)

Review each item at **1280×720** and **1920×1080**. For the title and credits,
also review the 640×360 capture as a 200% check. Record any new cosmetic issue in
`docs/design/VISUAL-DEBT.md`; do not reopen approved gameplay.

- [ ] **Title/avatar/tutorial:** cover composition, readable Vietnamese
      diacritics; one primary action (Continue or Start) with a clear secondary
      New Game action when a profile exists; avatar form prefilled on New Game,
      no clipping, focus visible.
- [ ] **Plaza/HUD:** refined child avatar with connected hips/torso/legs,
      full hair silhouette under every hat, grounded idle/walk; one dominant sun-paper objective,
      grouped 56 px action toolbar, quieter player/rewards/map/controls, station
      glyphs in the factory rail; no overlap or clipped text at either size.
- [ ] **School:** classroom-board header; one sequential lesson at a time
      (`Bài 1/3`–`3/3`); word/colour targets ≥64 px and silhouette targets
      ≥160 px at 1280; a wrong colour fills briefly then returns to the outline
      (snaps under reduced motion), correct orange reveals the happy face;
      focus moves visibly to each new lesson and the completion status; seed/
      badge hand-off; close always reachable.
- [ ] **Garden:** `KHU VƯỜN` arch and signpost typography and clean post/board
      join, arbor/vines, gate, bed, can, watering feedback, harvest, inventory;
      prompts do not overlap the HUD.
- [ ] **Factory:** `XƯỞNG BÚT MÀU` sign and facade; clean door frame/panel/
      handle, roof-deck/parapet seat, string-course corners and pilasters,
      inset barrel body with readable hoops; opaque ceiling/beams/
      skylights and closed wall above the exit door (no sky from inside); eight
      stations with compact 3D beacons and no persistent labels; left
      contextual eight-row process rail with glyphs/checks/education line;
      prompt, dry bar, mix colours; camera stays inside across 360°.
- [ ] **Studio:** `XƯỞNG VẼ` facade and clean door layers; wooden-framed canvas
      ≥640×427 at 720p and 900×600 at 1080p; 19 rem rail at both sizes with
      readable group/swatch/brush/action/hint/status text; labelled 4×2 colours with
      clear selected check; brush dots/labels; eraser/undo/two-step Clear;
      pinned Save/Close footer visible at 720p without scrolling; 56 px
      targets; keyboard stamp.
- [ ] **Gallery:** `PHÒNG TRANH` plaque/mural; exhibition wall with dominant
      player frame/ribbon/plaque and two smaller labelled sample frames; title
      input, Hang, certificate; completed revisit opens the read-only visitor
      wall (`Tham quan phòng tranh`) with no form; no mutable painting title on
      the certificate.
- [ ] **Achievements:** five approved badge names, dates, no clipped rows.
- [ ] **Certificate:** approved name, child name, date, seal, readable at 720p.
- [ ] **Pause/settings/bag/credits/practice choice:** hierarchy, focus, close,
      credits list readable and scrollable; reduced-motion path stable.
- [ ] **Both sizes:** no horizontal scroll, no overlap, no untranslated text,
      no broken images/placeholders in shipped screens; review the E01–E14 and
      post-RC before/after matrices and orbit/walk frame sequences under
      `docs/design/evidence/stage11/`.

Screenshot evidence:

- Stage 8 3D overhaul: `docs/design/evidence/stage8/` (71 captures)
- Stage 9 UI/UX polish: `docs/design/evidence/stage9/` (33 captures)
- Stage 10 pause/credits/achievements/certificate:
  `docs/design/evidence/stage10/` (9 captures:
  `after-pause-1280/1920`, `after-credits-1280/1920/640`,
  `after-achievements-1280/1920`, `after-certificate-1280/1920`)
- Stage 11 post-RC human-acceptance fixes:
  `docs/design/evidence/stage11/before/postrc/` (42 PNGs) and
  `docs/design/evidence/stage11/after/postrc/` (72 PNGs: character
  front/side/rear-3/4 idle+walk, school front/side/rear, garden signpost/arch,
  factory/studio door/barrel/corner, studio UI, restart/Continue flow, all at
  1280×720 and 1920×1080; plus 24 `after/postrc/sequences/{factory-orbit,
  studio-door-orbit}-*` six-frame camera-motion frames)

The new captures are a review aid, not a replacement for the human pass.

## 4. Camera, movement, interaction, accessibility and persistence

### Camera and movement

- [ ] WASD and arrow keys move; Shift runs; the avatar faces its movement.
- [ ] Mouse drag orbits, wheel zooms; the approved camera ladder/obstruction
      behaviour does not flash the avatar through walls.
- [ ] Building, fence, tree and factory-stand collisions block movement; no
      pass-through at doorways or stand corners.
- [ ] Scene transitions to/from the factory place the avatar at the saved spawn;
      practice exit restores the entry pose.
- [ ] Interaction prompts appear only within the 2.2 m reach and 90° facing
      cone; the nearest station/door wins; E/Enter acts once.

### Accessibility

- [ ] The journey is keyboard-only: title, avatar, tutorial, school, studio and
      gallery; only freehand drawing needs a pointer.
- [ ] Focus ring is visible (3 px), focus is trapped in dialogs, and Escape/
      close restores focus to the opener.
- [ ] Objective changes announce through `aria-live="polite"`; icon-only
      actions have labels.
- [ ] Reduced motion (`prefers-reduced-motion: reduce`) suppresses the reward
      flight and moving feedback, with no loss of state.
- [ ] 200% title and credits captures show no cut-off primary actions.

### Persistence

- [ ] Reload mid-garden: planted/watering counts and the saved village position
      survive.
- [ ] Reload mid-factory: scene and fixed step prefix survive.
- [ ] Painting metadata survives reload; image data stays in
      `ecocrayon-paintings-v1`, never in `ecocrayon-save`.
- [ ] Reset opens prefilled avatar setup; Back/Quay lại preserves the old save
      and painting key; confirming with reselected name/avatar returns to the
      plaza with a fresh save, preserved settings, and the painting key cleared.
- [ ] Invalid/unknown saves fall back to a fresh save without throwing.
- [ ] Practice leaves the durable save byte-identical for all gameplay fields;
      explicit settings changes are allowed. Completed gallery revisits open a
      read-only visitor wall without practice clone, hang form or durable write.

## 5. Real-GPU performance measurement (not certified here)

The automated `docs/perf-report.md` is a **headless software-GL sample**. It is
not release certification. To certify on the reference machine:

1. Use Chrome stable on the reference laptop/GPU with hardware acceleration on,
   on AC power, with no other heavy tabs; record the machine/GPU/driver and
   Chrome version.
2. Build/preview as in §1.
3. Open the plaza, then the factory. Use Chrome DevTools → Performance, record
   ~60 s of idle gameplay in each view at 1280×720 (and optionally 1920×1080).
4. Record median frame time, p95 frame time, average FPS, visible draw calls and
   triangles, JS heap, first interactive, panel-open time and long tasks
   (>200 ms).
5. Compare with spec §10.1: median ≤16.7 ms, p95 ≤20 ms, average ≥55 FPS,
   draw calls ≤80, visible triangles ≤150k, JS heap <150 MB, first interactive
   ≤3 s, panel open ≤300 ms, no long task >200 ms.

Repeatable sampler (factory route):

```bash
# while the app is running and the factory is open, export the envelope
# localStorage.getItem('ecocrayon-save') to /tmp/factory-save.json
PERF_URL=http://127.0.0.1:4173 PERF_SAVE=/tmp/factory-save.json \
  PERF_SECONDS=60 PERF_OUT=perf-report.json node scripts/perf-sample.mjs
```

The sampler is headless Chromium; use Chrome DevTools on the same machine for
the real-GPU certification. `scripts/perf-sample.mjs` never presses gameplay
keys or writes the save.

## 6. Known limitations and remaining optimization debt

- **Draw calls:** the post-RC final sample records 106 village / 101 factory
  (47,326 / 7,970 visible triangles), above the 80-call warning. Accepted for the pitch demo; candidate reductions
  are atlasing sign/mural textures, more static batching and simpler player
  detail meshes. CI warns, never fails, and real-GPU certification still needs
  the reference-machine measurement in §5.
- **Reference-machine perf:** not run; see §5. Automated FPS values are
  software-GL evidence only.
- **Accepted camera/particle debt:** factory doorway close arm, garden-gate
  practice framing, centre mix pot, per-station particles
  (`docs/design/VISUAL-DEBT.md`).
- **Manual accessibility:** automated checks cannot prove real screen-reader
  speech or subjective child feel.
- **Upstream warning:** `@react-three/fiber` 9.8.2 uses `THREE.Clock`, deprecated
  in three r187; this warning is upstream until a dependency update is approved.
  The project-generated `PCFSoftShadowMap` warning is fixed with
  the supported R3F `shadows="percentage"` map.
- **200% coverage:** title and credits have 640×360 captures; other screens are
  responsive-reviewed but not all captured at 200%.
- **Main-save write failure:** the persistence adapter swallows a sustained
  write failure without the plan's "progress will not be saved" banner.
- No accounts, backend, telemetry or personal-data collection.

## 7. Sign-off

| Area | How verified | Status |
|---|---|---|
| Automated gates | `NODE_OPTIONS=--no-experimental-webstorage npm run verify`, `npx playwright test`, `npm run audit:assets`, `npm run check:bundle`, `git diff --check` | Green on post-RC final source: 80 files / 875 tests; 48/48 E2E in 13.8 min; coverage 99.1/96.83/100/99.86; audit 0 errors; production bundle 389.3 kB gzip; diff clean (human sign-off still separate) |
| Human aesthetics | §3 checklist at 1280×720 and 1920×1080 | **Requires your approval** |
| Real-hardware performance | §5 on the reference machine | **Not certified** |

Record the reviewer, date, machine/GPU and any new cosmetic issues in this file
or `docs/design/VISUAL-DEBT.md`. Do not announce release certification from the
headless sample alone. The automated gates and `stage-11` tag are a release
candidate, not the human aesthetic or real-GPU sign-off requested here.

## 8. Stage 11 human testing route (one pass)

1. Open the production demo at 1280×720 and repeat at 1920×1080. Confirm the refined child avatar (full hair shell/fringe under leaf/cloud/sun hats, connected shirt/hips/shorts/legs, apron pocket/crayons, back pigment patch, rounded shoes, grounded idle/walk) and calmer HUD hierarchy: one warm objective bar, grouped action toolbar, quieter map/controls. Compare `before/postrc/character` and `after/postrc/character`.
2. Title → avatar → tutorial → walk to the School. With an existing profile, check Continue vs Chơi ván mới, Back preserving the save, and Settings restart routing through avatar selection. Walk into the entrance step: the avatar should step up/over the riser without sinking; open the School.
3. School: confirm only one lesson is visible, progress reads `Bài 1/3`, audio plays the carrot pronunciation (if available), answer the English word, click Next, fill the uncoloured carrot by clicking Cam, click Next, choose the carrot silhouette (no visible answer names), finish, see the completion stamp and close.
4. Leave School; view the school from the front, side/east and rear: the Z-ridge roof must sit flush on the closed front/back gable triangles with no sky gaps, floating slabs, gaps at the eaves or rear protrusions; check the circular attic window layers and roof-anchored flagpole. Windows should show pale-blue glass with cream crossbars, not solid dark slabs.
5. Enter the Garden via the gate; check the pitched green arbor, vines and `KHU VƯỜN` typed signs on the arch and signpost (clear post/panel join, no protruding green dot/flicker, uniform readable heavy lettering with Vietnamese diacritics, foliage clear of the board). Walk into the watering can/bed/fence: the avatar stops/slides outside them; plant, water three times, harvest using the bed/can prompts; leave via the north dogleg.
6. Walk to the Factory; check the `XƯỞNG BÚT MÀU` signboard, cream string course corners, pilasters/downpipes and banded chimney while orbiting the camera: no z-fighting at door frame/panel/handle, roof parapets, trim corners or the barrel body/hoops. Test sprinting diagonally into the exterior crate/barrel and doorway step; enter. Inside, rotate the camera 360° at the door, corners and stations: the camera must stay inside the room, below the opaque ceiling/beams/skylights and never show the exterior void/sky. Confirm no floating station labels obscure the machines; the left `Quy trình 8 bước` rail uses station glyphs with check marks, highlights the current station and shows its short education line while all eight steps work.
7. Complete the eight factory steps, return to the plaza; check the factory exterior roof/wall shell and step.
8. Check the `XƯỞNG VẼ` signboard, clean door frame/panel/handle, fascia and wax-colour pennants, then enter the Studio. Confirm the wooden-framed canvas is at least 640×427 at 720p and 900×600 at 1920×1080, the 19 rem rail at both sizes groups Màu sáp / Cỡ cọ / Công cụ with larger readable labels, labelled 4×2 swatches show a clear check on the selected colour, brush dots/labels and eraser active state work, and the save/close footer is fully visible without scrolling at 720p. Draw with mouse and keyboard arrows + Space; test undo, clear confirmation and save success/failure; confirm the painting appears.
9. Walk to the Gallery; check the `PHÒNG TRANH` plaque, columns/frieze and large storybook mural. Confirm the warm exhibition wall, prominent player painting, ribbon/plaque and two clearly labelled sample frames with no duplicate “Tranh của em”; title and hang the painting, confirm the completion status and open the certificate.
10. Revisit the completed Gallery: confirm the prompt says `Tham quan phòng tranh`, E opens a read-only visitor wall (no practice choice, no hang form, no `Luyện tập — không treo`), and the durable save/rewards do not change.
11. Revisit another completed zone (e.g. School): practice choice, `Luyện tập`, exit pose restore and durable byte-identity still work.
12. Pause → Settings → reset: after Xác nhận, confirm avatar setup opens with the old name/preset prefilled and Back/Quay lại returns to Title with the old save/paintings preserved (press Chơi ván mới again or repeat Settings → Bắt đầu lại to resume reselection); then change name/preset and Vào làng to verify a fresh plaza/save with settings preserved and the painting key cleared. Reload mid-zone and confirm saved progress; check the reduced-motion path, console clean apart from the documented upstream THREE.Clock deprecation from @react-three/fiber 9.8.2, both desktop sizes, and the post-RC before/after evidence plus orbit sequences in `docs/design/evidence/stage11/README.md`.

Record real GPU/FPS/heap numbers separately on the reference machine; automated software-GL results are not certification.

## 9. Stage 12 human aesthetic acceptance route (one pass)

Use the production preview (`npm run build && npm run preview -- --port 4174 --host 127.0.0.1`, open `http://127.0.0.1:4174`) at **1280×720** and **1920×1080** with hardware acceleration. This route is about what you see and feel; automated results are recorded in `docs/STAGE-12-REPORT.md` and are not aesthetic proof.

1. **Opening impression.** Title → avatar setup: the three character cards now show live studio-lit 3D portraits of the actual rigged models (Mầm Xanh with green sprout cap/cream bib, Mây Xanh with blue beret/curls/neckerchief, Mặt Trời with wide sun hat/auburn bob) in pastel sun-and-hill frames. Cards must look charming, clean, distinct and matched to the in-game characters; selection radio/check/outline must be clear. The shared Nunito Vietnamese lettering is rounded, consistent and unclipped. Compare `before/rc2/human/04-avatar-setup.png`, `before/rc2/build/setup/` and `after/rc2/setup/`.
2. **Outdoor light and world.** Enter the plaza. Expected: clear blue gradient sky, visible white/blue stylized clouds, warm golden daylight, fresh green meadow with soft color variation, smooth rounded multi-lobe broadleaf canopies, soft three-tier firs, teardrop poplars, rounded bushes, colored distant hills, readable shadows and warm cream/timber buildings with coherent trim (school/studio green louver shutters, factory blue shutters + sun/wax medallion, garden arch plinths/cream collars/lintel). Walk/orbit toward all five landmarks and compare with `before/rc2/build/world/` and `after/rc2/world/` plus `after/rc2/contact-world-before-after-1280x720.png`.
3. **All three avatars.** At normal camera distance, zoomed full-body and close portrait, inspect Mầm Xanh, Mây Xanh and Mặt Trời from front, three-quarter, both profiles and rear. Check: clearly different natural hairstyles (leaf swept chestnut fringe/short crop, cloud dark curly crop under beret, sun smooth chin-length auburn bob with side-swept fringe); hats seated on hair; friendly face; limbs are solid with no see-through/hollow seams; puffed sleeves/rolled cuffs/forearms/hands connect cleanly; smocks/vests, hips/shorts hems, shins, ruffled socks and tapered boots read as cohesive children's clothing; both boots sit centred under their legs and stay attached (no sideways offset); back emblems readable. Walk, run and turn each character and watch elbows, cuffs, hips, knees, socks/boots and hat. Compare `before/rc2/human/01–03-*`, `before/rc2/build/characters/` and the old `after/characters/sequences/` with `after/rc2/characters/` and `after/rc2/characters/sequences/`.
4. **Factory exterior corner and facade.** Walk to the Factory from the plaza; look at the blue-barrel front corner (the reported corner), the opposite crates corner and the door/sign/barrel/awning/shutters while orbiting continuously. Expected: no stripes, flicker or depth sparkle at the base band/pilaster/cornice, clean window/door/barrel layers, closed roof/wall shell, coherent blue shutters and wax-seal medallion. Compare with `after/rc2/world/factory-world-1280x720.png`, `after/factory/` and `before/rc2/human/06-factory-corner.png`.
5. **Factory interior.** Enter and rotate 360° at the door/corners/stations. Expected: camera stays inside, opaque ceiling/beams/skylights, warm readable workshop lighting separate from the exterior, station machines and 8-step rail legible without floating labels. Check the Factory HUD capture `after/rc2/hud/factory-hud-1280x720.png`.
6. **Signs and Vietnamese type.** Visit `LỚP HỌC`, `KHU VƯỜN`, `XƯỞNG BÚT MÀU`, `XƯỞNG VẼ`, `PHÒNG TRANH` at normal distance and close-up, after reload. Expected: complete diacritics, optical centering, even padding, no support/leaf/trim covering the face, consistent Nunito lettering.
7. **Studio clear confirmation.** In Studio, draw a stroke, press **Xóa tranh**. Expected: centered paper dialog appears without shrinking, moving or scrolling the canvas/header/footer; safe **Hủy** is focused first; clicking the canvas behind does nothing; **Hủy**/Escape keep the drawing and restore focus to **Xóa tranh**; **Xóa hẳn** clears it, disables Save and shows the empty message. Check both desktop sizes.
8. **Default mouse-look and pointer lock.** With a clean/legacy save (no stored camera mode), press **Tiếp tục** (or finish the tutorial from **Bắt đầu**): mouse-look should engage from that trusted gesture; moving the mouse alone rotates the camera. Press **Esc**: the cursor returns, no Pause panel opens by accident, and moving the mouse does not recapture. Click the scene or **Bật nhìn bằng chuột** to resume. Open Pause/Settings/Bag/School/Garden/Factory UI/Studio/Gallery and confirm the cursor is free and never recaptures while drawing. In Settings → Cách nhìn, choose **Kéo chuột** explicitly, reload, and confirm drag stays selected and never captures. If the browser denies/unsupported pointer lock, the message should explain that drag still works. Also check focus loss (switch window/tab) releases capture.
9. **HUD harmony and compactness.** At 1280×720 and 1920×1080 in village and Factory, confirm the top-right stats + actions form one compact translucent paper panel with clear hierarchy, the location chip is a quiet pill, the player card and minimap are light, the objective stays the dominant warm ribbon, the controls reminder is compact but legible (keycaps readable, capture/lock controls clearly visible), and the Factory 8-step rail remains readable. Compare `before/rc2/build/hud/` with `after/rc2/hud/` and `after/rc2/contact-hud-before-after-1280x720.png`; also check 640×360 responsive sanity for overflow.
10. **Full journey preservation and persistence.** Play or spot-check School lessons, Garden plant/water/harvest, all 8 Factory steps, Studio draw/undo/save, Gallery hang/visitor mode, certificate, New Game/restart/Continue, reload and practice exit. Gameplay rules, collisions, steps, camera enclosure, save compatibility and rewards must remain as in Stage 11.
11. **Performance sanity (not certification).** On the reference machine, record approximate FPS/responsiveness in village and Factory, compare with `docs/perf-report.md`, and note any visual stutter. Do not treat headless/software-GL numbers as hardware certification.

## 10. Stage 12 sign-off status

| Area | How verified | Status |
|---|---|---|
| Automated gates (RC2 final source) | `NODE_OPTIONS=--no-experimental-webstorage npm run verify`; targeted Playwright (persistence, look-controls, clean-start full journey, production smoke); `npm run audit:assets`; `npm run check:bundle`; `npm run benchmark`; `git diff --check` | **Green on RC2 final source:** 83 files / 894 tests, coverage 99.1 / 96.85 / 100 / 99.86; targeted Playwright 10/10 chromium-hooks (2.1 min) + 2/2 production; audit 0 errors; bundle 492.4 kB gzip (JS 391.3 + CSS 13.1 + Nunito 85.8 + OFL 1.9 + HTML 0.3); benchmark village 97 calls / 58,680 tris, Factory 98 / 7,474; diff clean. |
| RC1 independent review (historical) | One fresh integrated review at `stage-12-rc1` | No Critical; 5 Important + 2 Minor addressed (budget LOD, StrictMode entry capture, saved reduced-motion modal animation, intermediate/200%-zoom Studio coverage, truthful handoff/evidence, avatar envelope/tests, sign ink centring). |
| RC2 human-reported visual blockers | Focused visual pass + matched evidence comparison: `before/rc2/human/` + `before/rc2/build/` vs `after/rc2/` and contact sheets | Addressed at code/evidence level: outward-wound solid limbs/joints, recentred tapered boots/socks, rebuilt distinct hairstyles (sun bob shell, fused cloud curls, leaf fringe/temple/nape), live 3D setup preview cards, smooth gradient canopies + facade shutters/arch trim, unified compact HUD with 56 px targets. **Requires your visual approval** (not self-certified). |
| Human aesthetics (Stage 12) | §9 route + `docs/design/evidence/stage12/after/rc2/` (RC2 final build; `after/`, `after/final/` are historical RC1; `before/rc2/` matched baseline/human refs) | **Approved** — project owner manually reviewed Stage 12 RC2 and accepted the game for project handoff on 2026-12-16. |
| Real-hardware performance | Manual review + `docs/perf-report.md` | Project owner accepted the manually reviewed build for handoff; automated reference-machine FPS/frame-time/heap figures were not separately collected (software-GL samples only; draw-call >80 warning documented). |

`stage-12-rc2` was manually accepted for project handoff and merged into `main`
through PR #1 on 2026-12-16. `stage-12-rc1` (`c871110`) and `stage-11`
(`2785249`) remain preserved.
