# Stage 11 evidence

## Physical gameplay (11A.6)

The `before` images are the human-acceptance screenshots supplied with the Stage
11 brief. The `after` images were captured by the real keyboard/mouse Playwright
routes in `tests/e2e/collision.spec.ts` and `tests/e2e/steps.spec.ts` at
1280×720 and 1920×1080. No hook teleport or state mutation was used for the
contact movement; segment saves stage only the starting zone.

| Defect | Before | After (both sizes) |
|---|---|---|
| E02 school entrance step | `before/E02-school-door-step.png` | `after/E02-school-door-step-1280x720.png`, `after/E02-school-door-step-1920x1080.png` |
| E04 garden can/container | `before/E04-garden-watering-can.png` | `after/E04-garden-watering-can-1280x720.png`, `after/E04-garden-watering-can-1920x1080.png` |
| E05 factory exterior crate | `before/E05-factory-crate.png` | `after/E05-factory-crate-1280x720.png`, `after/E05-factory-crate-1920x1080.png` |
| E09 factory wall penetration | `before/E09-factory-wall.png` | `after/E09-factory-wall-1280x720.png`, `after/E09-factory-wall-1920x1080.png` |
| E10 studio bench | `before/E10-studio-bench.png` | `after/E10-studio-bench-1280x720.png`, `after/E10-studio-bench-1920x1080.png` |
| E12 gallery bench | `before/E12-gallery-bench.png` | `after/E12-gallery-bench-1280x720.png`, `after/E12-gallery-bench-1920x1080.png` |

The `before` source images are ~1600×970; the `after` pairs are the required
desktop sizes. Screenshots are review evidence, not a pixel-diff gate.
