# ECOCRAYON WORLD — Stage 12 design: Step Into the Cover

**Status:** approved by the human partner on 2026-12-15 for autonomous execution.
**Authority:** `docs/superpowers/prompts/STAGE-12-MASTER-PROMPT.md` remains the
normative scope. This record fixes the approved artistic and technical choices.
**Baseline:** `ecocrayon-stage-11` at `b41e667` (Stage 11 tag preserved at
`2785249`).

## Intent

Make the 3D game feel like walking inside the existing title illustration.
Preserve the verified gameplay architecture, data integrity, collision, camera
envelopes and the Village Notebook interface while replacing the primitive
3D presentation with intentional, sunny, original storybook art.

## Direction: Step Into the Cover

- Chunky, readable silhouettes over surface noise; matte storybook volumes.
- Warm golden key light, cool sky fill, warm sand bounce and softly held
  shadows. No gray haze, neon saturation or washed highlights.
- Layered composition: foreground flowers/path edges, clear midground
  landmarks, colored hills and stylized clouds behind.
- One family across title art, 3D world, signs, avatars, badges and HUD:
  cream paper, forest ink, wax accents, rounded forms and Vietnamese-capable
  rounded type.
- Quality references are principles only (Alba, A Short Hike, Lil Gator Game).
  No borrowed assets, characters, layouts or distinctive treatments.

Starting palette (calibrated in browser rendering, not frozen constants):
sky `#56B4EC → #9AD6F3 → #FFEBC4`; clouds `#FFFDF6 / #C6E2F3`; grass
`#6BB558` with `#9BCC68` sunlit meadow; canopy `#388650 / #5CAE5C / #8BC96A`;
plaster `#F7E4BD / #EFCB8B`; roof `#D26541`; timber `#8B5A3C`; ink `#263B2D`;
accents leaf `#4CAF50`, sky `#4FB3E8`, sun `#FFC93C`, carrot `#F58220`; warm
key `#FFF2CF`, cool fill `#D3ECFF`, bounce `#E5C99B`.

## Characters

Approach: sculpted code-generated BufferGeometry merged by material within the
existing hierarchical joint groups. No GLB, Blender, external character assets
or new dependency. Rigid joints must be covered by intentional garment volumes;
if evidence shows disconnected transitions, the geometry or deformation method
will be revisited within the same lightweight/original constraints.

- **Mầm Xanh:** moss field cap with asymmetric two-leaf sprout, warm tan skin,
  tousled chestnut crop with swept fringe and sideburn locks, leaf-green smock
  with cream bib/pocket and crayon stubs, moss shorts, tan boots, leaf back
  stamp. Boxy explorer silhouette.
- **Mây Xanh:** puffy sky-blue beret with cream cloud badge and short bill,
  warm brown skin, short clustered curls around sides and nape, sky-blue vest
  over cream rolled-sleeve shirt, sand shorts, navy boots, cloud-swirl back
  stamp. Round silhouette.
- **Mặt Trời:** wide golden sun hat with terracotta band and sun charm,
  golden-tan skin with subtle freckles, auburn bob/tied-back tufts with
  side-swept fringe, sunny yellow smock with orange trim, rolled trousers,
  terracotta boots, paint pouch, sunburst back stamp. Wide silhouette.

Freeze existing preset ids, save schema, collision bounds, foot origin,
gameplay proportions and camera anchors. `AvatarBadge` portraits are redrawn to
match. One complete Mầm Xanh prototype must pass rendered review before the
other two are produced.

## World, light and atmosphere

- Scene-specific environment: village sun/sky/fog; calibrated warm-neutral
  Factory interior. No exterior fog/sky blindly applied indoors.
- Lightweight gradient sky dome plus instanced stylized white/blue cloud
  clusters outside playable bounds; subtle drift, disabled by reduced motion.
- Evaluate tone mapping visually (Neutral preserves midtone hue/saturation
  better than ACES for this palette); keep `flat` removed for calibrated tone
  mapping and check highlight clipping.
- Colored distant hills and tree lines; no gray wash. Fog is short and blends
  into a light warm horizon without removing depth.
- Vertex-colored meadow variation, refreshed rounded instanced canopies,
  richer path edges/flower groups and modest landmark accents within existing
  footprints and non-colliding decor.
- HUD keeps Village Notebook and flows; quieter secondary chrome, one dominant
  objective/primary action, palette shared with the 3D scene.

## Reported defect resolutions

### Factory corner

Confirmed root cause: rear corner pilasters in `factoryTrimBoxes` have front
faces at `z = -hd - 0.04`, identical to the timber base band's rear face, with
overlapping height `y = 0.50..0.955`. Resolve the corner as an explicit
non-overlapping vertical trim stack with distinct relief planes. No
polygonOffset/renderOrder masking. Extend the coplanar test to the whole
factory shell stack (plinth, wall, dado, deck, parapets, trim) and audit related
door/window/barrel/frame junctions.

### Signboards and Vietnamese typography

Replace baseline-offset text placement with a pure fit function using actual
ink bounds (including diacritics and letter spacing) inside a text rectangle,
with a separate accent-dot zone and deterministic shrink. Match canvas aspect,
wait for loaded font readiness and redraw, keep a fallback, cache/dispose
textures, inset boards from frames and clear supports/foliage from faces.

Self-hosted **Nunito** Vietnamese WOFF2 is approved, subject to verified OFL
1.1 licensing, bundled license file, registry entry with SHA-256, generated
credits and asset audit. No remote font service.

### Art Studio clear confirmation

Replace the inline confirmation with a fixed viewport-centered paper-card
`alertdialog` over a dimmed desk. Background workspace is `inert` and Studio
input handlers are disabled. Focus defaults to cancel, focus is trapped,
Escape cancels and stops propagation, focus returns to `Xóa tranh`. Buttons are
large, 56 px minimum, and destructive action is distinguished by label, icon,
fill and edge relief. No layout shift or scroll; drawing and history remain
untouched until confirm; confirm preserves existing clear semantics.
All copy is in `copy.vi.ts`.

### Default mouse-look and pointer lock

- New and missing camera preferences resolve to `free-look`; stored
  `{ mode: 'drag' }` remains drag. Legacy implicit-drag writes are
  indistinguishable and stay drag (documented). No `SaveState` schema change.
- Track preferred mode separately from capture state, and actual ownership from
  `pointerlockchange`/`pointerlockerror` with Promise/legacy request support.
- Request only during transient user activation; never from timers; never
  immediately recapture after a browser Escape unlock.
- Arm a one-shot ephemeral entry intent from trusted Title/Continue/Avatar
  gestures. Attempt once when the canvas is ready and activation is active;
  otherwise show a quiet single-click capture prompt. Intro tutorial keeps
  input until its final button, where capture can be attempted.
- Release/invalidate for all panels, map/bag/settings/pause, Studio/Gallery,
  certificate, restart/title, world changes, blur and visibility loss. Escape
  unlock does not open Pause by race. Drag fallback remains functional in all
  unlocked states; wheel/sensitivity/Factory camera enclosure are preserved.

## Technical boundaries

- `src/engine/**` owns three.js, geometry, lighting, sky, camera input,
  animation and canvas sign rendering; it never imports UI or calls reducers.
- `src/game/**` owns copy, camera preference types/defaults, pure state and
  ephemeral session intent; no three/R3F imports, no SaveState additions.
- `src/ui/**` owns dialog/HUD/settings CSS-DOM; no three/R3F/engine imports.
- `src/app/**` wires entry intent and screens without game rules.
- All player-facing Vietnamese lives in `src/game/data/copy.vi.ts`.

## Performance and quality budgets

Baseline at Stage 11: 106 village / 101 factory draw calls; 47,326 / 7,970
triangles; 389.3 kB gzip production JS+CSS; one 1024 shadow map; DPR clamp 2.
Targets: no net draw-call increase over baseline (aim below 80), visible
triangles ≤60k village / ≤15k factory, production transfer ≤450 kB gzip
without font or ≤600 kB with approved font. No postprocessing, new quality
setting or per-frame allocations. Keep one shadow map, soft contact decals and
reduced-motion behavior. FPS and real-GPU certification remain pending until
measured on reference hardware.

## Visual acceptance

Actual browser output on production build (hooks only for seeded poses) at
1280×720 and 1920×1080: matched before/after plaza and five zones; per-avatar
front, profiles, rear, 3/4 views, gameplay distance, close-ups and
idle/walk/run/turn frames; Factory corner close-up and multi-angle orbit;
signs close-up/normal after cold load/reload/production; Studio dialog before/
open/cancel/confirm with unchanged canvas rects; pointer-lock lifecycle in a
real browser; rubric target level 4 with honest weaknesses and pending human
acceptance.

## Asset policy and release constraints

All new character/world geometry is original project-authored code; no external
art assets. Generated descriptors (`generated.player`,
`generated.stage.lighting`) are updated to the new methods with refreshed
registry hashes and generated credits. Only the approved Nunito font is a new
third-party asset. Run focused tests per WP and one final integrated gate;
commit locally in verified checkpoints; preserve `stage-11`; create
`stage-12-rc1` only after gates pass. Do not trigger Actions, change billing,
force-push, rewrite history or merge main; push only if the approved CI cost
policy permits after read-only verification.
