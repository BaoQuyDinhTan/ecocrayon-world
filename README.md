# ECOCRAYON WORLD

A desktop-first 3D educational web game for Vietnamese children aged 6–10.
One playthrough is 12–15 minutes: **School → Garden → Factory → Studio → Gallery**.
The child learns about a vegetable, grows and harvests it, turns it into an
ECOCRAYON box, draws a picture, and exhibits it to receive a certificate.

This is a pitch demo with a production-shaped foundation. There are no accounts,
no backend, and no personal-data collection. The approved scope and deferrals
are in `docs/superpowers/specs/2026-12-10-ecocrayon-world-design.md` §2.1.

## Requirements

- Node 20, 22, or 24+
- npm
- Chromium (installed by Playwright for E2E)

## Install and run

```bash
npm ci
npm run dev        # local development
npm run build      # production build in dist/
npm run preview    # preview the production build
```

## Controls

- **WASD / arrows** — walk; **Shift** — run
- **E / Enter** — interact or confirm
- **Mouse drag / wheel** — orbit / zoom the camera; settings can enable mouse-look
- **Esc** — close a panel or pause
- **Tab / arrows / Enter** — menus, lessons, studio tools
- **Space** — stamp while the studio canvas is focused

The whole journey is keyboard-completable, including the studio's keyboard stamp
mode. Only freehand drawing needs a pointer.

## Verification

```bash
npm run verify             # typecheck + lint + coverage + production build
npm run test               # unit/component tests
npx playwright test        # hooks project + production-hooks project
npm run audit:assets       # registry/licence/SHA-256 audit
npm run check:bundle       # 6 MB gzip / 1.5 MB GLB budgets
npm run benchmark          # writes docs/perf-report.md
```

The test profile uses `prefers-reduced-motion: reduce`; the UI keeps a visible,
non-animated reduced-motion path. The production project (`production` on 4174)
asserts that `window.__ECOCRAYON__` and the dev panel are absent. CI runs the
same `verify` gate plus both Playwright projects and uploads traces, screenshots
and the HTML report on failure.

## Assets and credits

Every shipped generated descriptor is in `src/assets/registry.json` with author,
source, licence, and SHA-256. `src/assets/CREDITS.md` is generated from the
registry and is also shown in the in-game **Ghi công** screen. No external
model, texture, font, or audio file is imported; the 3D world is project-authored
code geometry. The internal `PROJECT-OWNED-UNLICENSED` designation grants no
external permission and is not an open-source licence.

## Known limitations

- Frame-time/FPS numbers in `docs/perf-report.md` are headless software-GL samples,
  not reference-machine certification. The final sample records 96 village / 86
  factory draw calls; both exceed the 80-call warning by design-accepted debt, so
  they are reported and never fail CI. See the report for the decision and
  candidate reductions.
- A few camera/framing items are accepted in `docs/design/VISUAL-DEBT.md`
  (factory doorway close arm, garden-gate practice framing, centre mix pot,
  per-station particles).
- Real screen-reader speech and subjective child feel require manual acceptance.
- The reference-machine performance targets in spec §10.1 were not measured in
  this environment; the automation reports budgets and warnings instead.
