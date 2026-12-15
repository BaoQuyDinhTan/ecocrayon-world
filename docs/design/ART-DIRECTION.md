# Art direction: The Village Notebook

**Cozy Eco Adventure · approved UI foundation.** Stage 2 UX v2 (`c6712e6`) is the functional baseline; `stage-2-visual-ui` (`ec88deb`) is the accepted presentation checkpoint. The 3D art brief and external asset candidates remain proposals outside the approved UI pass.

**2026-12-14 status:** Stage 8 is implemented. The player, village, five landmarks, garden, factory, materials, lighting and shadows now ship as project-authored merged/instanced primitives under this brief. Evidence and the asset map are in [STAGE8-ASSET-MAP.md](STAGE8-ASSET-MAP.md) and [evidence/stage8](evidence/stage8). No external asset was imported; the Kenney/Quaternius candidates remain unimported because that requires separate approval. Stage 9 completed the UI/UX polish layer; [VISUAL-DEBT.md](VISUAL-DEBT.md) records the small accepted camera/framing/manual items for Stage 10.

## Visual audit

Inspected Stage 2 UX v2 in Chromium at **1280×720** and **1920×1080**. The [comparison prototype](mockups/index.html) pairs proposed screens with actual captures. The school fallback uses the verified Stage 2 UX v2 capture; the other states were inspected in the running app. Camera active refers to the real lock state in the baseline, not a simulated screenshot.

| Surface | What reads unfinished | What to keep |
|---|---|---|
| HUD, map and prompts | Cream capsules of similar weight compete with the scene. The prominent yellow map selection reads like a primary action, while the actual objective is low in the frame. A tiny plotted map gives limited landmark recognition, and a wide sentence-like controls strip becomes less scannable beside the guide. | Existing anchors, visible item hand-offs, live north-up position and facing, the map toggle, persistent controls, high-contrast `E` and polite proximity status. |
| Camera activation | An unstyled rectangular button sits inside the reminder. When locked it becomes one quiet line in the same strip, easy to miss in peripheral vision. | Explicit activation, browser-owned status, exact Escape guidance, drag fallback and existing focus/input lifecycle. |
| Settings, Pause, bag, fallback | A shared cream card is useful structurally, but it offers little context. At 720p, Settings is a long single column of stock checkboxes/radios/ranges; restart and close sit at the same level. The bag is a list of labels and sentences rather than identifiable objects. The fallback communicates safely but looks like a system alert. | Native controls, modal focus/trap and return, short copy, confirmed restart, clear dismissal. |
| Title, avatar, typography and icons | The generic gradient and small flower don't introduce the village or its craft. Three near-identical badges communicate preset choice mostly by hue. System fonts are legible but lack a voice; emoji, text symbols and SVG badges create inconsistent visual weight. Uniform corner radii and shadows flatten the hierarchy. | Short setup, nickname and three presets; no new customization or extra setup step. Preserve visible focus and quiet/reduced motion. |
| 3D village | The box-shaped avatar is readable but stiff; trees repeat one silhouette. Cream walls repeat even where building silhouettes differ. Saturated sky, a hard horizon, large flat grass, straight paths, and limited ground contact make forms look placed on a test plane. The project deliberately uses shadow-free ambient/directional lighting, flat rendering, Lambert surfaces and simple geometry; the screenshots do not establish FPS. | Stable path/door geometry, instant low-poly readability, warm daylight, landmark identities and clear approach lanes. |

## Direction choice

| Approach | Benefit | Trade-off |
|---|---|---|
| **Illustrated village notebook (recommended)** | Cream paper, dark green ink, wax-color stamps and wooden-sign shapes connect the HUD, wayfinding and the crayon story. | Needs a disciplined icon vocabulary and contrast checks against varied sky/grass. |
| Toy diorama | Strong toy-like silhouettes, dimensional buttons and colorful forms. | Easy to overdo the depth; greater mesh and lighting cost before the educational journey is playable. |
| Wildlife field guide | Quiet wayfinding, small specimen-style illustrations and clear observation. | Can make the factory, studio and painting finale feel secondary to nature collecting. |

**Reference principles:** take approachable scale and welcoming home-like landmarks from *Animal Crossing*; readable paths, sunlit landscape layers and local environmental details from *Alba: A Wildlife Adventure*; one short action and encouraging feedback from children's learning games. No borrowed assets, characters, type treatments, HUD layouts or recognizable icon silhouettes.

**Art rules:** paper is an interface material; wax color is a signal. Use quiet matte terrain, richer color on buildings and the strongest accent on the next action. Give every landmark one silhouette and one original stamp. Put subtle paper tooth into borders, illustrations or large surfaces; keep controls and glyphs clean. Favor warmth, not a beige wash: retain the approved leaf/sun/sky/carrot identities, with coordinated light/dark companions. Use textures and decorations where they teach, identify a destination, or add depth.

The Stage 2 UI implementation adds an original inline SVG cover, reused as the backdrop for avatar setup. The cover and the HUD's leaf, cloud and sun portraits are flat illustrations; the runtime village and 3D presets retain the Stage 2 art.

## 3D art brief

Use the original [v0.4 specification](../superpowers/specs/2026-12-10-ecocrayon-world-design.md) §§6, 10–11 and the [Stage 2 UX v2 amendment](../superpowers/specs/2026-12-12-ecocrayon-stage-2-ux-v2-design.md) as constraints. The SVG in the prototype is an original color-and-shape study, not a proposed world layout or a 3D render.

| Layer | Proposed treatment | Boundary |
|---|---|---|
| Player | Round head and cheeks, shorter rounded cuboid limbs, chunky shoes, cap brim and a small pigment patch visible from behind. Distinguish existing Mầm xanh / Mây xanh / Mặt trời via leaf/cloud/sun shapes as well as color. The objective of the later art pass is to match badge, preview and rear-facing costume; the 2D pass can ship against the current three 3D presets. | Render shell within the present gameplay envelope; keep capsule, eye target, pose, reduced-motion facing and bob contracts. Three presets only. |
| School and garden | School: book-shaped sign below the bell silhouette, warm plaster, tiled overhang and blue door trim. Garden: seed stamp, timber/trellis rhythm, raised beds and compact watering props. | Keep door/gate openings, sign/camera blockers, trigger centers and sightlines. Keep the locked gate visibly closed. |
| Factory, studio, gallery | Factory: wide chimney with pigment bands, crate stack and wax batch sign; no smoke plume. Studio: easel silhouette, paint swatch pennant or sketch-board sign. Gallery: prominent inset frame, warm entrance and simple bench set back. | No new entry, station, collectibles or NPCs. Reuse the same landmark glyph on map and signage. Bevel/recess within existing collision and camera-blocker coverage. |
| Terrain and decor | Sand-colored gently edged paths with occasional short stone inlays. Two low foliage heights; group flowers and stones beside, not across, routes. Use taller canopy clusters outside prompt and camera corridors; stagger patch sizes and avoid a uniform ring of identical trees. | Preserve navigation and bounds. Keep set dressing non-solid and low enough to avoid misleading collisions; no heightfield, new traversable terrain, or simulation. |
| Lighting and surfaces | Warm soft key and sky fill, slightly warmer ground bounce, blue-gray distance haze, restrained near-contact grounding under feet/props. Matte colored plaster, timber end-grain accents and opaque paper-like paint; tone accents down in peripheral objects. | First evaluate flat contact decals; Stage 8 may test the approved single tight 1024 shadow map. Avoid mandatory AO/postprocessing, animated noise, dense transparency, real-time reflections or a new quality setting. |
| Storytelling | Repeat seed → carrot → wax → artwork through signs, quiet prop groups and path junction stamps. Test recognition in grayscale and from normal player framing. | No extra reward, unlock, readable wall of text or separate progression track. Share art with later zones only as their approved gameplay arrives. |

## Asset pipeline and candidates

- **Current pipeline:** `src/assets/registry.json` registers five generated landmark descriptors and `generated.player`. `HeroBuilding`, `Player`, `Village` and instanced tree batches are the runtime starting point; `worldLayout`, collision and camera blockers remain authoritative. Prefer project-authored geometry and a shared palette. Keep DOM overlays outside the canvas and per-frame changes out of React state.
- **Preferred external trial, only if approved:** [Kenney Nature Kit](https://kenney.nl/assets/nature-kit), publisher-listed CC0. Try one shrub or stone family and a restrained recolor; reject any model whose silhouette competes with routes or adds material slots without a visible benefit.
- **Alternative:** [Quaternius Ultimate Nature Pack](https://quaternius.com/packs/ultimatenature.html), publisher-listed CC0, FBX/OBJ/Blend. Useful for alternate canopy and flower silhouettes; entails a conversion/scale/material pass. Select single props, not a complete environment. Verify exact redistribution terms on the downloaded release; neither pack was imported.
- For approved imports: keep origin/version/license and author, optimize and export only selected variants, record size/triangle/material totals, register each shipped artifact with SHA-256 and attribution metadata, regenerate credits with the existing script and run `npm run audit:assets`. Originals use the project designation only for project-authored descriptors. The docs-only SVG is not a shipped game asset.
- Budget: **≤6 MB gzipped total, ≤1.5 MB/GLB**. Preserve instancing, batch repeated materials and compare draw calls with baseline; >80 is a warning. Stage 8 records asset cost while replacing presentation; Stage 10 certifies the frame-time, visible-triangle and memory targets on the reference machine. Screenshot runs are not performance certification.

See [design system](DESIGN-SYSTEM.md), [proposal and implementation priorities](VISUAL-REFINEMENT.md), and the [visual debt register](VISUAL-DEBT.md).


## Stage 8 implementation outcome (2026-12-14)

- **Player:** rounded head/cheeks/face, leaf/cloud/sun silhouettes, jointed limbs, back pigment patch, walk/idle/cheer animation; head and face batched. Presets verified front/back at both sizes.
- **Village:** layered meadow, themed plaza cobbles and medallion, sand walkways with edging/inlays, three tree families, instanced bushes/flowers/stones/grass, distant tree line/hills, fog, aligned fence, one tight 1024 shadow map.
- **Landmarks:** authored school (gabled roof/bell tower/flag), garden (picket fence/gate arch/beds/trellis/watering props), factory (ochre mass, banded chimney, pipes, crates, wax sign), studio (rooftop easel/canvas, skylight, brush/paint props), gallery (deep-green trim, inset sample frame, columns, bench).
- **Garden:** authored bed, richer mound/sprout/leafy/ready stages, carrot shoulder/flower, sway/pop, up-right harvest arc; reduced motion snaps and removes travel.
- **Factory:** layered interior, runner/hazard marks, high windows/process band, practical lamps, eight distinct station machines, vertical dry gauge, mix/pour/pack composition.
- **Budgets:** hooks-build renderer report: village **77 draw calls / ~35k triangles**, factory **67 draw calls / ~4.2k triangles**, under the 80-call warning and 150k-triangle target. Production build CSS 6.62 kB gzip and JS ~377 kB gzip (before the final UI stages). No GLB/texture transfer.
- **Evidence:** [before/after village, landmarks, garden stages, factory stations and player presets](evidence/stage8). The screenshots are visual acceptance evidence, not reference-machine performance certification.

## Stage 12 outcome (2026-12-15) — Step Into the Cover

Approved design and evidence index: [Stage 12 design](../superpowers/specs/2026-12-15-ecocrayon-stage-12-design.md) and [Stage 12 evidence](evidence/stage12/README.md).

- **Identity anchor:** the existing title illustration's paper/ink/wax palette, rounded storybook forms and sunny hills became the 3D target rather than a separate UI skin.
- **Light and sky:** the `flat`/`NoToneMapping` world was replaced by calibrated `NeutralToneMapping`, a scene-specific village rig (warm high sun, cool fill, sand-tinted hemisphere bounce, tight 1024 shadow map), gradient sky dome with sun glow, instanced two-tone cloud clusters and short blue-tinted horizon fog. The enclosed Factory uses its own warm-neutral interior rig instead of exterior fog/sun.
- **Terrain and vegetation:** the single smooth vertex-colored meadow, layered colored hills/tree line, rounded multi-clump instanced canopies and layered poplars/pines replace flat circular patches and crystalline foliage. Landmark identities stay within the original footprints, routes, anchors and colliders.
- **Characters:** three original sculpted code-generated avatars replace primitive part stacks. Continuous lofted faces/torsos, hairline-conforming hair caps with swept/sculpted locks, conforming hat crowns/brims, mitten hands, profile-extruded boots and distinct back emblems are baked into one vertex-colored mesh per rigid joint (existing hierarchical rig preserved). Mầm Xanh (leaf field cap, chestnut swept fringe, cream bib/crayon smock), Mây Xanh (cloud beret, clustered curls, sunny neckerchief, cream rolled sleeves) and Mặt Trời (wide sun hat, auburn bob, painter smock/satchel, freckles) share a child-explorer design language without copying reference-game characters.
- **Typography:** self-hosted Nunito (OFL 1.1, Vietnamese/latin-ext/latin WOFF2 subsets) now supplies the UI and canvas sign lettering. Signboards fit/centre by measured ink bounds including stacked diacritics and redraw when the font is ready.
- **Interface:** Village Notebook remains; HUD secondary chrome is lighter/translucent, the objective stays dominant, controls are compact, avatar portraits match the 3D characters, Studio clear confirmation is a centered paper alertdialog, and free mouse-look is the default with pointer-lock lifecycle + drag fallback.

Remaining artistic limitations: human aesthetic acceptance is pending; low-poly faceted trees remain an intentional style choice; character joint transitions are solved with overlapping garment volumes rather than skin deformation; software-GL/FPS numbers are not real-GPU certification.

## Stage 12 RC2 post-human-acceptance refinement (2026-12-15)

Human playtesting of `stage-12-rc1` still rejected the setup previews, limb/shoe
seams, hair naturalness and block-assembled character read, and left trees,
architecture and HUD harmony unverified. RC2 treats those as blocking visual
issues and keeps the existing storybook village identity:

- **Character construction:** fixed the inverted winding on descending-ring
  loft meshes (the root cause of hollow/see-through limbs and joints), revolved
  limb/hand/hair/shoe forms into cohesive volumes, re-centred the extruded boots
  under each leg with a tapered ankle shaft and visible toe cap, added cleaner
  rolled sock/cuff transitions, and replaced the sun avatar's hanging locks with
  a continuous chin-length auburn bob shell. Cloud curls are fewer, larger fused
  lobes; leaf keeps a swept fringe, short temple locks and layered nape tufts.
  Outfits keep their identities (leaf bib/crayons/back leaf, cloud neckerchief/
  pockets/back cloud, sun painter pouch/strap/sunburst) with slimmer conforming
  appliqués; the sun satchel moved to a small front-left hip pouch instead of
  overlapping the arm.
- **Setup previews:** the flat miniature setup icons were replaced by live
  studio-lit 3D portraits of the actual rigged avatars inside pastel sun/hill
  cards, so the preview is no longer a downgraded thumbnail. `AvatarBadge`
  remains the HUD portrait.
- **Vegetation:** smooth-shaded vertex-coloured canopy geometry replaced faceted
  primitives: four-lobe broadleaf crowns, soft three-tier lathe firs, single
  teardrop poplars and two-lobe bushes, with baked upper-light/lower-shade
  gradients and per-tree colour variation. Tree colliders and placement are
  unchanged.
- **Architecture:** cohesive painted-louver shutter motif on School and Studio
  (sage) and Factory (blue), a warm sun/wax medallion above the Factory sign,
  and stone plinths, cream post collars and a lintel line on the Garden arch.
  Footprints, custom properties, signs and camera blockers are untouched.
- **HUD:** the right-side stats and four actions now share one compact
  translucent paper panel; location chip, player card, minimap, objective
  ribbon, controls reminder and Factory rail were softened/reduced in weight
  while keeping all information, native controls, focus and reduced-motion
  behavior.

Remaining limits: human aesthetic acceptance and real-GPU certification remain
pending; geometry is still intentionally stylized smooth-shaded code-generated
art with rigid garment-overlap joints rather than skinned/cloth simulation.
