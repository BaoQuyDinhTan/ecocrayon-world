# Stage 8 asset map — generated 3D overhaul

**Status:** execution record. Every shipped Stage 8 visual is original
project-authored code geometry; no external model, texture, font, or audio file
is imported. The internal registry designation `PROJECT-OWNED-UNLICENSED`
applies only to these descriptors and grants no external permission.

**Licence/source:** each descriptor records `ECOCRAYON WORLD`,
`PROJECT-OWNED-UNLICENSED`, a `project:` source in the Stage 8 plan, and its
SHA-256 in `src/assets/registry.json`. `src/assets/CREDITS.md` is generated.
Run `npm run audit:assets` after any change.

| Asset ID | File | Runtime owner | Replaces | Stage | Acceptance owner |
|---|---|---|---|---|---|
| `generated.player` | `generated/player.json` | `src/engine/player/Player.tsx` | Box avatar and colour-only presets | T2 | Visual review T2 |
| `generated.stage.village` | `generated/stage-village.json` | `src/engine/village/Village.tsx` (getAsset) | Flat plane, cream box paths, plain plaza | T3 | Visual review T3 |
| `generated.props.vegetation` | `generated/props-vegetation.json` | `src/engine/village/props/Tree.tsx` via `Village.tsx` (getAsset) | One repeated tree, no ground detail | T3 | Visual review T3 |
| `generated.stage.garden` | `generated/stage-garden.json` | `src/engine/village/GardenPlot.tsx` (getAsset), garden massing | Primitive bed/crop placeholders | T5 | Visual review T5 |
| `generated.stage.factory` | `generated/stage-factory.json` | `src/engine/factory/FactoryRoom.tsx` (getAsset), `Station.tsx`, `MachineFx.tsx` | Black station blocks and plain room | T6 | Visual review T6 |
| `generated.stage.lighting` | `generated/stage-lighting.json` | `src/engine/Lights.tsx` (getAsset), `World.tsx` | Flat ambient/directional lighting | T3/T7 | Visual review T3/T7 |
| `generated.hero.school` | `generated/hero-school.json` | `src/engine/village/buildings/School.tsx` via `HeroBuilding.tsx` | Cream school box | T4 | Visual review T4 |
| `generated.hero.garden` | `generated/hero-garden.json` | `src/engine/village/buildings/Garden.tsx` | Primitive fence/beds | T4/T5 | Visual review T4/T5 |
| `generated.hero.factory` | `generated/hero-factory.json` | `src/engine/village/buildings/Factory.tsx` | Cream factory box and chimney | T4 | Visual review T4 |
| `generated.hero.studio` | `generated/hero-studio.json` | `src/engine/village/buildings/Studio.tsx` | Cream studio box and easel | T4 | Visual review T4 |
| `generated.hero.gallery` | `generated/hero-gallery.json` | `src/engine/village/buildings/Gallery.tsx` | Cream gallery box and frame | T4 | Visual review T4 |

## External candidates

The approved art direction names Kenney Nature Kit and Quaternius Ultimate
Nature Pack as optional CC0 trials. Neither was imported: external assets
require explicit approval, and the authorized overnight scope prohibits
purchasing or importing assets without that approval. The project-generated
pipeline was used instead. If a future pass imports one, it must record the
exact release, author, licence, attribution, SHA-256, and a conversion/scale/
material report before shipping.

## Gameplay boundaries

- No new collider, anchor, door, station point, input, camera-ladder, save
  field, reward, copy, or `src/game/**` contract is part of this map.
- Decoration is non-solid, low, and clear of walkways, landmarks, anchors and
  tree colliders.
- Generated geometry may be replaced by a future authored asset only through
  the same registry and audit path.


## Stage 8 evidence and outcome

Final both-size captures are in [evidence/stage8](evidence/stage8):

- `before-village-{1280,1920}-{spawn,school,garden,factory,studio,gallery}.png` from the stage-7 checkpoint.
- `after-village-{1280,1920}-{spawn,school,garden,factory,studio,gallery}.png` from the final Stage 8 build.
- `after-garden-{1280,1920}-stage{0,1,2,3}.png` and `after-garden-{1280,1920}-harvest.png`.
- `before-factory-1280-line.png` and `after-factory-{1280,1920}-{spawn,receive,dry,mix,pack,complete,dry-running,...}.png`.
- `after-player-{leaf,cloud,sun}-{1280,1920}-{front,behind}.png`.
- `before-garden-1280-stage3.png`.

Renderer evidence (hooks build, headless Chromium): village **77 calls / 34,962 triangles**; factory **67 calls / 4,242 triangles** at 1920. The factory 1280 station run measured 54 calls / 3,668 triangles. 69 evidence images, including stage-7 before captures at the same camera and both-size player/garden/factory coverage, are committed in `docs/design/evidence/stage8/`. These are budget samples in the test environment, not release frame-time certification. Every `generated.*` descriptor is referenced through `getAsset` by its owning runtime component (or by `Village.tsx` for the terrain/vegetation pair), and `npm run audit:assets` passes at the Stage 8 gate.
