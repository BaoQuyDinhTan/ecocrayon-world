# Stage 12 evidence — Step Into the Cover

All images are actual browser output from the repository, not fabricated
mockups. Desktop checks use 1280×720 and 1920×1080 with reduced motion; motion
sequences use normal motion. Screenshots are review evidence, not pixel-diff
gates or real-GPU performance certification.

## Capture methods

- **`before/human/`** — the eight human playtest screenshots supplied for Stage
  12, preserved by order: cloud, sun and leaf avatar hair close-ups; School and
  Garden signs; Factory corner; Studio clear confirmation; outdoor world.
- **`before/{world,characters,signs,factory,ui}/`** — the b41e667 production
  baseline set copied from the preserved Stage 11 post-RC captures so the
  landscape, character and UI comparisons use the same source revision.
- **`after/`** — `scripts/stage12-evidence.mjs` serves the production `dist/`
  build on `127.0.0.1:4198` and captures real browser output using Chromium with
  the repository's GPU flags. Saves only seed a valid starting zone, avatar,
  quest step or camera preference; all camera framing uses real mouse drag,
  movement uses real keys, Studio drawing uses real pointer strokes, and modal
  actions use real clicks/Escape. No test hooks or state mutation are used. The
  HUD is hidden through the DOM only for clean character, corner and close-up
  sign inspection; normal world/sign/Factory/Studio shots retain the live HUD.
  The capture was run in focused groups (`EVIDENCE_ONLY=world,signs,corner`,
  then `avatars,studio,ui`) to avoid a single long software-GL session.
- **`after/factory/factory-corner-reported-*`** — `scripts/stage12-corner-evidence.mjs`
  serves production on `127.0.0.1:4196` with the avatar east of the blue-barrel
  corner so the corner stays left of the avatar through six real-drag yaw steps
  and a wide view; both perpendicular faces and the opposite crates corner are
  captured at both sizes. `factory-corner-right-*` from the main script is the
  earlier centered framing.
- **`after/controls/`** — `scripts/stage12-controls-evidence.mjs` serves the
  production build on `127.0.0.1:4197`; a save with no camera preference enters
  through a real Continue click, records actual `document.pointerLockElement` and
  HUD status before/after browser Escape and Settings, and captures the
  free-look locked/idle and Settings look-tab states. It does not record camera
  yaw; rotation from locked mouse motion, stored-drag preservation, unsupported
  drag fallback and tutorial-completion capture are verified by the real-browser
  hooks-build `tests/e2e/look-controls.spec.ts` (results in the Stage 12 report).
- **`after/characters/`** — all eight still views at 1280×720, with representative
  gameplay-front/close-front/close-back views repeated at 1920×1080 (plus the
  leaf gameplay-three-quarter 1920 capture). **`sequences/`** holds full-body
  default-distance 1280×720 real-key strips: four walk frames and two run frames
  per avatar, captured by `scripts/stage12-motion-evidence.mjs` with normal
  motion at a three-quarter front angle.
- **Contact sheets** — `scripts/stage12-contact-sheets.py` composes
  `contact-world-{before,after}-1280x720.png`, `contact-signs-1280x720.png`,
  `contact-factory-corner-1280x720.png` and per-avatar character/motion sheets
  under `after/characters/`.
- **Matched world poses.** After world views repeat the Stage 11 landmark camera
  poses (plaza and five landmarks), so `before/world/*` and `after/world/*` are
  directly comparable. Camera preference is seeded to `drag` for deterministic
  evidence framing; browser-default free-look and pointer-lock behavior are
  verified separately by the real-browser tests and `after/controls/`.

## RC1 final-build evidence refresh (`after/final/`)

After the independent review's triangle-budget pass (lower cloud/terrain/tree/avatar
tessellation, fewer cloud clusters, torso-only avatar cast shadow), the
high-value screens were recaptured from the RC1 final production build into
`after/final/` using `scripts/stage12-final-evidence.mjs` (production port 4194,
real input, HUD hidden only for clean framing):

- `after/final/world/` — plaza and all five landmark compositions at both
  sizes, plus Factory interior.
- `after/final/characters/` — each avatar at normal gameplay distance (front and
  back, both sizes), close front/back (both sizes) and one close profile (1280).
- `after/final/signs/` — all five sign close-ups at 1280, School/Garden close-ups
  at 1920 and School/Garden normal-distance 1280 views.
- `after/final/factory/` — unobstructed reported blue-barrel corner wide at both
  sizes and an orbit step.
- `after/final/studio/` — final clear-confirmation alertdialog at both sizes.
- `after/characters/sequences/` — RC1 motion strips refreshed from the final
  build by `scripts/stage12-motion-evidence.mjs` (RC2 strips are under
  `after/rc2/characters/sequences/`).
- `after/controls/` — real production pointer-lock/status evidence refreshed
  from the RC1 final build by `scripts/stage12-controls-evidence.mjs`.

The broader `after/{world,characters,signs,factory,studio,ui}` stills and
contact sheets remain preserved as **pre-LOD Stage 12 evidence** captured at
commit `0aed4be`; they document the same geometry design and art direction but
not exact final cloud/tree/avatar tessellation or torso-only shadow. The
`after/final/` set is RC1 final-build evidence (`c871110`); **RC2 supersedes it
with `after/rc2/`** and the live RC2 build for final visual acceptance.

## Post-RC human-acceptance pass evidence (RC2, 2026-12-15)

Human playtesting after `stage-12-rc1` still rejected the avatar setup previews,
limb/shoe seams, hair naturalness and body cohesion, and left vegetation,
architecture and HUD cohesion unverified. That feedback and its screenshots are
the primary acceptance evidence for the RC2 pass; the RC1 self-assessment is
superseded for those areas.

- **`before/rc2/human/`** — the four newly supplied human reference screenshots
  (leaf, cloud and sun side views showing the reported sleeve/leg/boot faults,
  plus the avatar setup screen).
- **`before/rc2/build/`** — matched pre-RC2 captures from the preserved
  `c871110` (`stage-12-rc1`) production build before any RC2 source edits:
  setup at both sizes, all three avatars (full-body front/profile/back/
  three-quarter, closer portrait, gameplay three-quarter/back), clean landmark
  views and HUD. `scripts/stage12-rc2-evidence.mjs docs/design/evidence/stage12/before/rc2/build`
  used production `dist/` on port 4196, real mouse drag/wheel input and seeded
  drag camera framing; 32 images across 14 sessions, 0 console warnings/errors.
- **`after/rc2/`** — the same script against the final RC2 production build:
  32 images across 14 sessions, 0 console warnings/errors. Character
  full-body views use one zoom step so the shoes stay in frame, plus a closer
  portrait and normal-distance gameplay views; landmark views hide the HUD only
  for clean environment comparison; HUD captures keep the live HUD.
- **`after/rc2/characters/sequences/`** — 18 real-key walk (4) and run (2)
  frames per avatar from the final RC2 build using
  `scripts/stage12-motion-evidence.mjs docs/design/evidence/stage12/after/rc2/characters/sequences`
  (normal motion, default camera distance, three-quarter front angle, 0 console
  warnings/errors).
- **`after/rc2/contact-*.png`** — composed before/after sheets for setup cards,
  HUD, six world views and each avatar (front/profile/back/gameplay), plus a
  final-build four-frame walk montage, using
  `scripts/stage12-rc2-contact-sheets.py`.

**Provenance:** `after/`, `after/final/` and `after/characters/sequences/` are
preserved RC1 evidence (pre-RC2 geometry/clothing and pre-LOD sets as noted
above); files under `after/rc2/` are the final RC2 production-build evidence.
The RC2 pass changed only visual geometry/materials/CSS, added live 3D setup
previews and new unit/regression tests; gameplay, save schema, collision,
pointer-lock/camera behavior, signs, Factory corner and Studio dialog code were
not altered.

## Reported issue matrix

| Reported issue | Before evidence | After evidence | Notes |
|---|---|---|---|
| Avatar hair/hat/face integration and body construction | `before/human/01–03-avatar-*-hair.png`; `before/characters/*` | `after/characters/{leaf,cloud,sun}-*` and `sequences/` | All three sculpted avatars: gameplay back/front/three-quarter, close front/three-quarter/rear/both profiles at 1280×720 with representative 1920×1080 stills, plus 1280×720 real-key walk and run strips. Before close-ups show disconnected dark temple/forehead ovals and stacked primitive parts; after shows continuous hair caps/hairlines, swept fringe/side/nape locks, conforming hats, consistent brows/eyes/nose/cheeks/mouth, connected smock/vest/tunic bodies, cuffed arms, hip/shorts/leg/boot continuity and a distinct back emblem per identity. |
| Outdoor world dull/dark/foggy | `before/human/08-outdoor-world.png`; `before/world/*` | `after/world/*` | Matched plaza and five landmarks: clear blue gradient sky with stylized two-tone clouds, warm sun, sand bounce, fresh greens, colored distant hills, soft readable shadows, rounded instanced canopies and brighter landmark facades. `factory-interior-*` confirms the enclosed workshop stays warm and readable under its own light rig. |
| Factory exterior corner flicker/striping | `before/human/06-factory-corner.png`; `before/factory/factory-corner-*` | `after/factory/factory-corner-reported-frame-01..06-*`, `factory-corner-reported-wide-*`, `factory-corner-left-*`, `factory-corner-right-*` | The b41e667 corner pilaster front face and timber dado outer face shared `z = -hd - 0.04` across `y = 0.50..0.955`. The shell stack is now non-overlapping with real relief; the complete factory stack has a regression test. Six real-drag orbit frames cover both perpendicular faces at both sizes. |
| Signboards and Vietnamese diacritics | `before/human/04-school-sign.png`, `05-garden-sign.png`; `before/signs/*` | `after/signs/sign-{school,garden,factory,studio,gallery}-{normal,close}-*` | All five landmark signs at normal gameplay distance and HUD-hidden close-up, both sizes: complete stacked diacritics, optical centering by measured ink bounds, consistent frame padding, and no support/foliage occlusion. Self-hosted Nunito Vietnamese WOFF2 is loaded before the texture redraw. |
| Studio clear confirmation displaces layout | `before/human/07-studio-clear-confirm.png`; `before/ui/studio-ui-*` | `after/studio/studio-{open,clear-dialog,clear-cancel,clear-confirmed}-*` | Both sizes: centered viewport-fixed paper `alertdialog` with safe focused Hủy, distinct destructive Xóa hẳn, and unchanged canvas/header/footer rectangles. Confirmed cancel preserves the sketch and focus returns to Xóa tranh; confirm clears via the existing semantics. |
| Default mouse-look and pointer-lock lifecycle | No Stage 11 evidence (drag default) | `after/controls/*`; `tests/e2e/look-controls.spec.ts` results in `STAGE-12-REPORT.md` | Production browser log records real `pointerLockElement === CANVAS` on the trusted Continue entry, locked HUD copy, browser Escape release with no Pause, idle single-click prompt, Settings showing implicit free-look without save mutation, and no pointer lock after closing Settings. Real-browser hooks-build E2E additionally verifies locked mouse-motion rotation, explicit stored-drag preservation across reload, unsupported drag fallback and tutorial-completion capture (not recorded in the production log). |
| Overall interface cohesion | `before/world/*`, `before/ui/*` | `after/world/*`, `after/ui/{title,avatar-setup}-*` | Lighter secondary HUD chrome, compact camera reminder, dominant objective, shared Nunito type scale and redrawn avatar badges matching the three 3D characters. |

## Evidence limits

- Software-GL capture host: frame timing/FPS are not meaningful; real-GPU
  reference-machine certification remains pending.
- **Post-evidence budget LOD pass:** the broad `after/` still set was captured
  before the final triangle-budget optimization; `after/final/`, refreshed
  `sequences/` and refreshed `after/controls/` are the final-build evidence.
  Historical stills are explicitly labeled pre-LOD in this README and the Stage
  12 report; human review should use the live final build. Console capture filters the
  documented upstream `THREE.Clock` deprecation from R3F 9.8.2 and software-GL
  `ReadPixels` noise; any other warning/error is recorded in `capture-log.json`.
- The evidence capture scripts use seeded starting saves and drag-preferred
  camera mode for deterministic framing. Default entry capture and pointer-lock
  lifecycle are verified separately in the production browser build and E2E.
- Human aesthetic acceptance remains pending; contact sheets and these folders
  support that review rather than replacing it.
