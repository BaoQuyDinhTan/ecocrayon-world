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
| 1 | Title | Read the cover; press **Bắt đầu** | Title/cover, no clipped text, one primary action |
| 2 | Avatar | Type a name (e.g. `Bin`), choose a preset, press **Vào làng** | Name and avatar persist; tutorial starts |
| 3 | Tutorial | Advance three cards with **Tiếp theo** / **Đã hiểu** | Tutorial closes; plaza HUD is visible |
| 4 | Plaza → School | Walk to the school, press **E** | School panel opens |
| 5 | School | Lesson 1: choose the carrot. Lesson 2: colour match orange. Lesson 3: choose the carrot shape | Each correct answer grants 2 stars; feedback is visible; all three grant the seed and the Scholar badge |
| 6 | School → Garden | Close the panel, walk through the garden gate | Gate opens; garden objective |
| 7 | Garden | Press **E** at the bed to plant; press **E** three times at the watering can; press **E** at the bed to harvest | Seed consumed; three green points; one carrot; Gardener badge; factory unlocked |
| 8 | Plaza → Factory | Walk to the factory door, press **E** | Factory scene loads; 0/8 steps |
| 9 | Factory | Station 1 **Nhận nguyên liệu**, 2 **Rửa**, 3 **Cắt**, 4 **Sấy** (press E, wait for the two-second bar), 5 **Xay & lọc**, 6 **Trộn sáp** (press 1/2/3 to choose a colour, then E), 7 **Đổ khuôn & nguội**, 8 **Đóng gói** | Carrot consumed once; fixed prefix 1→8; box, Maker badge, studio unlocked |
| 10 | Factory → Plaza | Walk to the factory exit, press **E** | Back in the plaza; objective points to the studio |
| 11 | Studio | Press **E** at the studio door; draw with the pointer or focus the canvas and press **Space** + **ArrowRight**; press **Lưu tranh** | Painting saved as WebP; Artist badge; gallery unlocked |
| 12 | Gallery | Press **E** at the gallery door; enter a title (≤24 characters); press **Treo tranh** | Master badge; certificate issued once; 18 stars |
| 13 | Certificate | Press **Xem giấy chứng nhận** | Dated certificate, child name, **Nhà sáng tạo ECOCRAYON**; seen flag |
| 14 | Pause | Press **Tạm dừng** → **Ghi công** | Credits show the registry IDs, authors, licences and sources; first view sets `creditsSeen` once |
| 15 | Pause | **Thành tích** and **Giấy chứng nhận** | Five badges with approved names; certificate is readable; no clipped text |
| 16 | Revisit | Approach a completed zone and choose **Luyện tập**; replay; exit with **Thoát luyện tập** | Durable save is byte-identical, exit pose restored, studio/gallery save/hang inert |
| 17 | Reset | Settings → **Bắt đầu lại** → **Xác nhận** | Fresh save, plaza, painting key cleared |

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
      diacritics, one primary action, no clipping, focus visible.
- [ ] **Plaza/HUD:** name/level, stars/green points, inventory strip, objective,
      minimap, controls, pause; no overlap at either size.
- [ ] **School:** three lesson columns, answer feedback, seed/badge hand-off,
      sticky close, no covered feedback.
- [ ] **Garden:** gate, bed, can, watering feedback, harvest, inventory; prompts
      do not overlap the HUD.
- [ ] **Factory:** exterior sign/door, room, eight stations, progress dots,
      prompt, dry bar, mix colours, education line; outer labels stay clear.
- [ ] **Studio:** canvas, eight-colour palette, three brushes, eraser, undo,
      two-step Clear, Save, keyboard stamp; 56 px targets; no panel overflow.
- [ ] **Gallery:** three frames, two samples, newest painting, title input,
      Hang, certificate; no mutable painting title on the certificate.
- [ ] **Achievements:** five approved badge names, dates, no clipped rows.
- [ ] **Certificate:** approved name, child name, date, seal, readable at 720p.
- [ ] **Pause/settings/bag/credits/practice choice:** hierarchy, focus, close,
      credits list readable and scrollable; reduced-motion path stable.
- [ ] **Both sizes:** no horizontal scroll, no overlap, no untranslated text,
      no broken images/placeholders in shipped screens.

Screenshot evidence:

- Stage 8 3D overhaul: `docs/design/evidence/stage8/` (71 captures)
- Stage 9 UI/UX polish: `docs/design/evidence/stage9/` (33 captures)
- Stage 10 pause/credits/achievements/certificate:
  `docs/design/evidence/stage10/` (9 captures:
  `after-pause-1280/1920`, `after-credits-1280/1920/640`,
  `after-achievements-1280/1920`, `after-certificate-1280/1920`)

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
- [ ] Reset returns to the plaza, starts a fresh save and clears the painting
      key.
- [ ] Invalid/unknown saves fall back to a fresh save without throwing.
- [ ] Practice leaves the durable save byte-identical for all gameplay fields;
      explicit settings changes are allowed.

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

- **Draw calls:** the final sample records 96 village / 86 factory, above the
  80-call warning. Accepted for the pitch demo; candidate reductions are more
  static batching and a simpler player mesh. CI warns, never fails.
- **Reference-machine perf:** not run; see §5. Automated FPS values are
  software-GL evidence only.
- **Accepted camera/particle debt:** factory doorway close arm, garden-gate
  practice framing, centre mix pot, per-station particles
  (`docs/design/VISUAL-DEBT.md`).
- **Manual accessibility:** automated checks cannot prove real screen-reader
  speech or subjective child feel.
- **200% coverage:** title and credits have 640×360 captures; other screens are
  responsive-reviewed but not all captured at 200%.
- **Main-save write failure:** the persistence adapter swallows a sustained
  write failure without the plan's "progress will not be saved" banner.
- No accounts, backend, telemetry or personal-data collection.

## 7. Sign-off

| Area | How verified | Status |
|---|---|---|
| Automated gates | `npm run verify`, `npx playwright test`, `npm run audit:assets`, `npm run check:bundle`, `git diff --check` | Green: 757 tests / 66 files; 29/29 E2E in 22.4 min; audit 0; bundle 377.0 kB gzip; diff clean |
| Human aesthetics | §3 checklist at 1280×720 and 1920×1080 | **Requires your approval** |
| Real-hardware performance | §5 on the reference machine | **Not certified** |

Record the reviewer, date, machine/GPU and any new cosmetic issues in this file
or `docs/design/VISUAL-DEBT.md`. Do not announce release certification from the
headless sample alone. The automated gates and `stage-10` tag are a release
candidate, not the human aesthetic or real-GPU sign-off requested here.

## 8. Stage 11 human testing route (one pass)

1. Open the production demo at 1280×720 and repeat at 1920×1080.
2. Title → avatar → tutorial → walk to the School. Walk into the entrance step: the avatar should step up/over the riser without sinking; open the School.
3. School: confirm only one lesson is visible, progress reads `Bài 1/3`, audio plays the carrot pronunciation (if available), answer the English word, click Next, fill the uncoloured carrot by clicking Cam, click Next, choose the carrot silhouette (no visible answer names), finish, see the completion stamp and close.
4. Leave School; walk the school roof silhouette from the plaza: the front/back gables should be closed (no sky/attic hole).
5. Enter the Garden via the gate; walk into the watering can/bed/fence: the avatar stops/slides outside them; plant, water three times, harvest using the bed/can prompts; leave via the north dogleg.
6. Walk to the Factory; test sprinting diagonally into the exterior crate/barrel and doorway step; enter. Inside, rotate the camera 360° at the door, corners and stations: the camera must stay inside the room, below the ceiling and never show the exterior void. Confirm no floating station labels obscure the machines; the left `Quy trình 8 bước` rail highlights the current station and shows its short education line while all eight steps work.
7. Complete the eight factory steps, return to the plaza; check the factory exterior roof/wall shell and step.
8. Enter the Studio: canvas should be substantially larger; check the three labelled tool groups, brush dots, selected colour check, eraser active state, undo, clear confirmation and save success/failure. Draw with the mouse and with keyboard arrows + Space; save; confirm the painting appears.
9. Walk to the Gallery; confirm the exhibition wall, prominent player painting, two clearly labelled sample frames and no duplicate “Tranh của em”; title and hang the painting, confirm the completion status and open the certificate.
10. Revisit the completed Gallery: confirm the prompt says `Tham quan phòng tranh`, E opens a read-only visitor wall (no practice choice, no hang form, no `Luyện tập — không treo`), and the durable save/rewards do not change.
11. Revisit another completed zone (e.g. School): practice choice, `Luyện tập`, exit pose restore and durable byte-identity still work.
12. Pause → Settings → reset; verify fresh plaza/save; reload mid-zone and confirm saved progress; check reduced-motion path, console clean, and both desktop sizes.

Record real GPU/FPS/heap numbers separately on the reference machine; automated software-GL results are not certification.
