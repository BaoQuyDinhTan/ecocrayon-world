# Stage 11 evidence

## Physical gameplay (11A.6)

The `before` images are the human-acceptance screenshots supplied with the Stage
11 brief; `*-1280x720.png` and `*-1920x1080.png` are review-scaled crops of those
same captures. The `after` images were captured by the real keyboard/mouse
Playwright routes in `tests/e2e/collision.spec.ts` and `tests/e2e/steps.spec.ts`
at 1280×720 and 1920×1080. No hook teleport or state mutation was used for the
contact movement; segment saves stage only the starting zone.

**Controller ruling:** exact same-pose recapture from the Stage 10 build is
waived. The supplied human screenshots are the acceptance evidence and the
Stage 10 build lacks the post-fix contact/step test hooks needed to reproduce
the same contact poses; the after set is the authoritative post-fix evidence.

| Defect | Before | After (both sizes) |
|---|---|---|
| E02 school entrance step | `before/E02-school-door-step-1280x720.png`, `before/E02-school-door-step-1920x1080.png` (source `E02-school-door-step.png`) | `after/E02-school-door-step-1280x720.png`, `after/E02-school-door-step-1920x1080.png` |
| E04 garden can/container | `before/E04-garden-watering-can-1280x720.png`, `before/E04-garden-watering-can-1920x1080.png` (source `E04-garden-watering-can.png`) | `after/E04-garden-watering-can-1280x720.png`, `after/E04-garden-watering-can-1920x1080.png` |
| E05 factory exterior crate | `before/E05-factory-crate-1280x720.png`, `before/E05-factory-crate-1920x1080.png` (source `E05-factory-crate.png`) | `after/E05-factory-crate-1280x720.png`, `after/E05-factory-crate-1920x1080.png` |
| E09 factory wall penetration | `before/E09-factory-wall-1280x720.png`, `before/E09-factory-wall-1920x1080.png` (source `E09-factory-wall.png`) | `after/E09-factory-wall-1280x720.png`, `after/E09-factory-wall-1920x1080.png` |
| E10 studio bench | `before/E10-studio-bench-1280x720.png`, `before/E10-studio-bench-1920x1080.png` (source `E10-studio-bench.png`) | `after/E10-studio-bench-1280x720.png`, `after/E10-studio-bench-1920x1080.png` |
| E12 gallery bench | `before/E12-gallery-bench-1280x720.png`, `before/E12-gallery-bench-1920x1080.png` (source `E12-gallery-bench.png`) | `after/E12-gallery-bench-1280x720.png`, `after/E12-gallery-bench-1920x1080.png` |

The source human images are ~1600×970 (E09 1316×694); the scaled and after pairs
are at the required desktop sizes. Screenshots are review evidence, not a
pixel-diff gate.
