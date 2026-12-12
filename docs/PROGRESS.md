# Implementation progress

## 2026-12-11 — Stage 1 preflight

- Read `AGENTS.md`, the original brief, the approved v0.4 design, the Stage 1 plan, and the correction report. Starting point: `83a643c` on `master`, clean documentation-only checkout, no stage tags.
- Blocker: Task 1 requires `npm run lint`, and Task 4 requires `npm run verify` and UI import-boundary enforcement. The plan first creates `eslint.config.js` in Task 5.
- Proposed correction: create the working ESLint configuration with its scoped layer rules in Task 1; keep the rule probes and CI workflow in Task 5. Preserve every verification gate.
- The Context7 ESLint lookup returned `ECONNREFUSED`; dependency compatibility is still unverified.
- No implementation or verification commands ran; no task checkbox, commit, or tag was created.
- Resume after approval: create the isolated Stage 1 worktree, verify Task 1 dependency compatibility, and dispatch the Task 1 implementer for the red/green cycle and checkpoint.

## 2026-12-11 — Stage 1 resumed

- User approved the plan correction. The plan now puts ESLint setup and scoped rules in Task 1 and keeps probes and CI in Task 5.
- Isolated branch `ecocrayon-stage-1` created. The original checkout's uncommitted progress log and ignored ledger were copied and left intact.
- Context7 retry returned `ECONNREFUSED`. Fallback sources: [ESLint flat config](https://eslint.org/docs/latest/use/configure/configuration-files), [typescript-eslint compatibility](https://typescript-eslint.io/users/dependency-versions/), [Vite Node requirements](https://vite.dev/guide/), [Vitest coverage configuration](https://vitest.dev/config/coverage), [React Three Fiber installation](https://r3f.docs.pmnd.rs/getting-started/installation), and public npm registry `engines` and `peerDependencies` metadata. Select compatible pinned ranges and verify the installed tree before the Task 1 checkpoint.

## 2026-12-11 — Stage 1 Task 1

- Bootstrapped the React entry point, TypeScript/Vite/Vitest configuration, scoped ESLint layer rules, shared version-1 save and event types, and `levelFor`.
- Used the approved official-docs/registry fallback above, plus [React `createRoot`](https://react.dev/reference/react-dom/client/createRoot), [TypeScript 6.0](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html), and [npm overrides](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#overrides). Verified resolved versions and peers with `npm view` and `npm ls --all`.
- An engine-strict check on Node 20.19.0 found that Drei's default `camera-controls@3.1.2` requires Node 22. A Drei-scoped override selects `3.1.0`, within its requested range. On Node 20.19.0 / npm 10.8.2, `npm ci --engine-strict` and `npm run verify` passed on the final lockfile. Install reported zero vulnerabilities and a jsdom transitive deprecation (`whatwg-encoding@3.1.1`).
- Red: `npm run test -- tests/unit/game/level.test.ts` failed with `Cannot find module '../../../src/game/level'` before implementation. Green on Node 22.23.5: focused and full unit suites each passed all four tests; typecheck, lint, and both build variants passed. The Node 20.19.0 verification also reported 100% coverage for the executable game code present.
- No Task 1 blockers. Next: begin Task 2 with its failing persistence test. Task 3 owns the asset audit implementation; Task 4 owns browser acceptance; Task 5 owns the architectural lint probes and CI.

## 2026-12-11 — Stage 1 Task 1 review fixes

- Replaced fixed-depth cross-layer import patterns with depth-independent globs. The original nested game-to-engine import passed lint (exit 0); it now reports `no-restricted-imports` (exit 1). Transient stdin checks covered seven blocked cases and four allowed cases across all three layers. Formal probes remain Task 5.
- Corrected the Node 20.19.0 minimum from the first checkpoint. The original `npm ci --dry-run --engine-strict` failed on Node 20.0.0 with `EBADENGINE`. On the final lockfile, both Node 20.0.0 / npm 9.6.4 and Node 22.23.5 / npm 12.2.3 passed `npm ci --engine-strict`, focused and full unit suites (4/4 each), `npm run verify` (including lint, typecheck, and coverage), and both build variants.
- Approved fallback sources: [Vite 6 guide](https://v6.vite.dev/guide/), [ESLint 8.57.1 rule source](https://github.com/eslint/eslint/blob/v8.57.1/lib/rules/no-restricted-imports.js), [typescript-eslint 7.18.0 TypeScript support](https://github.com/typescript-eslint/typescript-eslint/blob/v7.18.0/packages/typescript-estree/src/parseSettings/warnAboutTSVersion.ts), and npm registry engine/peer/dependency metadata. The final versions are Vite 6.4.6, ESLint 8.57.1, typescript-eslint 7.18.0, TypeScript 5.5.4 and Drei 10.4.4 with camera-controls 2.10.1; the camera-controls override was removed.
- Full npm audit lists 12 moderate dev-only entries in the compatible lint toolchain; `npm audit --omit=dev` reports zero. npm 12 warns that it skipped esbuild's install script; both builds passed with the installed platform package. Next: controller reviews the Task 1 fix checkpoint.

## 2026-12-11 — Stage 1 Task 2

- Added fresh version-1 save defaults, snapshot and durable transition assertions, a validating storage adapter with memory fallback, and the durable store. Missing or invalid data hydrates a fresh `initialSave()` even on manual rehydrate. Reset clears the main key after updating state; Task 27 owns painting storage and its reset hook.
- Context7 returned `ECONNREFUSED` on the original Zustand lookup and approved retry. Used the official [Zustand `persist` reference](https://zustand.docs.pmnd.rs/reference/middlewares/persist) and verified direct dependency `zustand@5.1.0` via `npm ls zustand`, `node_modules/zustand/package.json`, `middleware/persist.d.ts`, and `esm/middleware.mjs`. The installed implementation passes `undefined` to `merge` when storage returns no usable data and writes after store setters.
- Baseline: 4/4 game tests. Both initial red commands failed on the missing Task 2 modules. A second red run caught lost fallback data when browser storage became unreadable and a watering-count regression; both passed after their fixes. Final focused and full unit runs: 78/78 each. Standalone typecheck/lint and `npm run verify` passed on Node 22.23.5; game coverage reached 100% statements/functions/lines and 99.07% branches.
- No Task 2 blockers. Next: controller reviews this checkpoint; if accepted, begin Task 3 (asset registry and audit) with its failing tests.

## 2026-12-11 — Stage 1 Task 2 review fixes

- Validated the exact save shape before publishing normal store updates in both environments; painting metadata carrying an image is rejected without changing live state or storage. Updaters work on an isolated draft and unchanged saves skip notifications and disk writes.
- Durable snapshots require an open plaza and a recorded carrot grant after receive. Dev transition checks additionally require a held seed for planting and the matching new grant and point for each watering. Pure snapshot checks remain usable for practice and synthetic fixtures.
- Pending writes and removals now retry on storage access. Memory-only changes still cannot survive closing/reloading the tab before a retry succeeds.
- Regression red: the three affected suites produced 9 failures and 72 passes; green: 81/81 before the final production-mode and sparse-array cases. The sparse-array case separately failed before the validator rejected holes. Final game and full unit suites passed 89/89 each; standalone typecheck, lint, and `npm run verify` passed with 100% game coverage in all four metrics. Context7 also returned `ECONNREFUSED` for Vitest; verified `vi.stubEnv` in the official reference and installed Vitest types.
- Next: controller reviews the Task 2 fix checkpoint.

## 2026-12-11 — Stage 1 Task 2 review fixes, round 2

- Validate the actual serialized v1 envelope before publishing its decoded plain-data state or writing to browser storage. A prototype `toJSON` can no longer add image data to the save. Rejected and unchanged updates leave live state and storage alone.
- Retry pending writes/removals only if readable browser bytes still match the last confirmed bytes. A changed value or external deletion takes precedence; if reads are blocked, keep the same-tab fallback. A previously unobservable key retries only when first read as empty.
- Focused red: 6 failures, 57 passes. Focused green: 63/63. Final game and full unit suites passed 96/96 each. Typecheck, lint, and `npm run verify` passed; game coverage was 100% statements/functions/lines and 99.30% branches.
- Next: controller reviews the round 2 fix checkpoint.

## 2026-12-11 — Stage 1 Task 3

- Registered the five procedural hero silhouettes and player using SHA-256 of their checked-in descriptors. `PROJECT-OWNED-UNLICENSED` is a reserved marker for these project-owned entries; no public licence or imported production media is declared. The registry resolves descriptors and uses Vite's literal recursive globs for nested imported asset URLs. The audit checks registry coverage, licence, hash, and the per-GLB size budget; credits are generated from the same registry.
- Context7 refused the original requests and approved retry with `ECONNREFUSED`. Used [Vite 6 static asset URLs](https://v6.vite.dev/guide/assets.html#new-url-url-import-meta-url), [glob imports](https://v6.vite.dev/guide/features#glob-import), [Vite build API](https://v6.vite.dev/guide/api-javascript.html#build), the [TypeScript Compiler API](https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API#a-simple-transform-function), and Node docs for [`node:module`](https://nodejs.org/docs/latest-v20.x/api/module.html), [ESM on 20.0.0](https://nodejs.org/download/release/v20.0.0/docs/api/esm.html#data-imports), and [`node:crypto`](https://nodejs.org/docs/latest-v20.x/api/crypto.html#cryptocreatehashalgorithm-options). Checked installed Vite 6.4.6 asset-transform source and declarations, TypeScript 5.5.4 `transpileModule` declarations, and Vitest 4.1.12 via `npm ls`.
- Red: the focused test initially failed on the missing audit module. An isolated mutation run confirmed each missing/unknown/hash test and the nested production URL test failed when its check was broken. Green: focused 7/7 and full 103/103 on Node 22.23.5 and Node 20.0.0. `npm run verify` passed typecheck, lint, coverage (100% statements/functions/lines; 99.30% branches), and build. The plain Node 20.0.0 audit CLI exited 0 on production and 1 for each negative fixture with its specific diagnostic. Repeated `node scripts/credits.mjs` produced byte-identical output on both runtimes.
- No Task 3 blockers. Next: controller reviews the Task 3 checkpoint before starting Task 4.

## 2026-12-11 — Stage 1 Task 3 review fixes, round 1

- Added `src/assets/fonts` to audit discovery, registered-path validation, and Vite URL lookup. A synthetic fixture exercises rejection of unregistered font bytes, acceptance with a matching hash, and resolution to a hashed production URL.
- Focused red: 3 failures, 6 passes (unregistered font skipped, registered path rejected, bundled font URL missing). Focused green: 9/9. Full suite: 105/105 on Node 22.23.5 and Node 20.0.0. `npm run verify` and production audit passed; regenerated credits were byte-identical. The plain Node 20.0.0 CLI exited 0 for the registered font and 1 for the unregistered copy.
- Blocker: §11 calls for the project licence, but the repo has no licence file or stated grant. Licence handling is unchanged; the controller is seeking approval for the reserved project-owned marker or a named licence. Task 3 Steps 3–5 remain open. Next: apply the approved licence decision and reverify Task 3 before advancing.

## 2026-12-11 — Stage 1 Task 3 review fixes, round 2

- The user approved `PROJECT-OWNED-UNLICENSED` only as an internal designation for original project-authored generated assets. Aligned spec §11, `AGENTS.md` §8, the Task 3 plan, all six registry entries, and generated credits. The designation grants no external permission and establishes no open-source project licence. Audit requires project source and author metadata for it; external licence, source, attribution, and hash requirements are unchanged.
- Focused red: 2 failures, 10 passes; generated entries with declared third-party authorship or source incorrectly passed. Focused green: 12/12; full 108/108 on Node 22.23.5 and Node 20.0.0. `npm run verify` passed typecheck, lint, coverage and build. Production asset audit reported `ok: 0 errors` on both runtimes; credits regenerated byte-identically.
- Existing Task 1 npm audit evidence: 12 moderate dev-only findings in the lint tree; production audit reported zero. No dependency changes or npm audit fixes in this checkpoint.
- Licence blocker resolved; Task 3 Steps 3–5 rechecked. Next: controller reviews the follow-up checkpoint.

## 2026-12-11 — Stage 1 Task 3 review fixes, round 3

- Allowed root-level `project:` source filenames such as `project:README.md`. Absolute paths and leading or nested traversal are still rejected; nested repository sources still pass.
- Focused red: 1 failure, 15 passes; the root-level source was rejected. Focused green: 16/16 on Node 22.23.5 and 20.0.0. `npm run verify` passed typecheck, lint, 112/112 coverage tests, and build. The production audit and Node 20.0.0 fixture audit reported `ok: 0 errors`. Two credits regenerations left `src/assets/CREDITS.md` unchanged.
- Next: controller reviews the root-level source fix.

## 2026-12-11 — Stage 1 Task 4, browser acceptance

- Implemented the title, accessible three-preset avatar form, durable profile submit and Continue flow, HUD frame, and static village ground/plaza. `PanelHost` has one mount and an empty registry; its ephemeral session supplies the canvas frame mode. Recovery offers a reload without clearing the save.
- Context7 original request and approved retry returned `ECONNREFUSED`. Used official React [root](https://react.dev/reference/react-dom/client/createRoot), [error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary) and [act](https://react.dev/reference/react/act) docs, the [R3F Canvas](https://r3f.docs.pmnd.rs/api/canvas) reference, and Zustand [create](https://zustand.docs.pmnd.rs/reference/apis/create) and [persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist) docs. Cross-checked `npm ls` and installed Canvas/configuration, React DOM client, Zustand React/persist, and Three geometry declarations. The copy guard uses the TypeScript Compiler API already used by Task 3.
- Baseline store and invariant tests passed 53/53. The four new suites failed on the missing Task 4 modules before implementation; with the recovery card in place, the real app test still failed on the starter's missing Start button. Final focused run passed 17/17; prescribed app tests passed 10/10. Full unit run and `npm run verify` passed 129/129; configured coverage reported 100% on all metrics. `npm run audit:assets` reported `ok: 0 errors`. The Node Canvas integration logs the dependency's `THREE_CJS_DEPRECATED` warning; the Vite build logs its large chunk warning (JS 325.40 kB gzip).
- Browser acceptance (Playwright MCP, dev server on localhost:5173, reduced motion, 1280×720 and 1920×1080): Start focused; Enter opened the avatar with the `Tên trong trò chơi` field focused; Back (`Quay lại`) returned to the title with initial action focus; an empty submit showed `Nhập tên của em nhé!` and restored input focus; Tab/Arrow moved preset selection to `Mặt trời` (preset 2); submitting the name `  Bin  ` trimmed to `Bin` and entered the world (heading `Quảng trường`, HUD name `Bin`, preset `Mặt trời`, stars 0, green points 0, minimap, and objective live region `Mục tiêu: Khám phá làng Ecocrayon`). Reload from the world showed a `Tiếp tục` action, and Continue restored `Bin`/preset 2 in the HUD and persisted avatar `Nhân vật: Mặt trời`. Zero console errors; warnings were the Three Clock deprecation and Chromium GPU readback; no favicon request (the inline data-URI icon removed the starter 404).

## 2026-12-11 — Stage 1 Task 4 review fixes, round 1

- Escape uses the avatar setup Back route and returns focus to Start without saving. The handler leaves already handled events and active input composition alone.
- The copy guard now rejects hardcoded text with or without accents in JSX content and text-bearing attributes, including accessibility labels. Synthetic cases confirm it still catches accented messages and permits dynamic `COPY` references, technical attributes, identifiers, and numeric or graphical notation.
- Node 22.23.5, npm 12.2.3. Red: `npm run test -- tests/unit/app/shell.test.tsx tests/unit/game/copy.test.ts` exited 1 with `Test Files 2 failed (2)` and `Tests 10 failed | 8 passed (18)`: the avatar remained open and nine unaccented literals went undetected. Green: same command exited 0 with `Test Files 2 passed (2)` and `Tests 18 passed (18)`. `npm run verify` passed typecheck, lint, 142/142 tests, 100% configured coverage on all four metrics, and production build. `npm run audit:assets` reported `ok: 0 errors`; `git diff --check` passed.
- Context7 served [React DOM keyboard event documentation](https://react.dev/reference/react-dom/components/common#keyboardevent-handler) and indexed TypeScript 5.7.3 as the closest release. The compiler checks used the project's installed TypeScript 5.5.4 and passed its typecheck. Next: controller reviews the focused checkpoint.

## 2026-12-11 — Stage 1 Task 4 review fixes, round 2

- The copy guard treats native submit, button, and reset input values as labels when the type is written as a literal. Tests exercise accented and unaccented labels, dynamic `COPY` labels, and radio values that remain technical.
- Node 22.23.5, npm 12.2.3. Red: `npm run test -- tests/unit/game/copy.test.ts` exited 1 with `Tests 6 failed | 15 passed (21)`; all six hardcoded button labels went undetected. Green: the same command passed `21 passed (21)`. `npm run typecheck`, `npm run lint`, and `git diff --check` passed; `npm run test` passed 148/148. The controller separately rechecked Escape in Playwright after round 1.
- Both independent round 2 reviews passed. The controller confirmed in Playwright that Enter focuses the avatar name field and Escape returns to the title with Start focused. After the latest fix (`781c33f`), the controller reran the focused copy suite (21/21), `npm run verify` (148/148 and 100% configured coverage), and `npm run audit:assets` (0 errors).

## 2026-12-11 — Stage 1 Task 5

- `npm run lint` exited 1 with exactly two `no-restricted-imports` errors (UI → Three and game → engine); engine → Three passed in the same run. A separate probe produced exactly one `no-restricted-imports` error (engine → UI). After deleting the probes, lint exited 0.
- Added one GitHub Actions `verify` job: lockfile install on Node 22, then typecheck, lint, coverage, build, and asset audit in spec §12 order. It runs on push and pull request with read-only contents access and pinned checkout/setup actions. Reused Task 1 scripts as approved and added ignores for dependency, build, coverage, and browser artifacts.
- On Node 22.23.5 / npm 12.2.3, `npm run verify && npm run audit:assets` passed: 10 suites, 148 tests, 100% configured coverage on all four metrics, production build, and `ok: 0 errors`. A fresh `npm ci` and the workflow's commands also passed with `CI=true` in a temporary copy. Local workflow validation with actionlint v1.7.11 passed.
- Fresh `npm audit` found 12 moderate development-only findings in the lint dependency tree; `npm audit --omit=dev` reported zero. The lockfile was unchanged. Existing Three deprecation and bundle-size warnings remain.
- Task 5 checkpoint `eb38e1f` passed independent specification and code-quality review. Local validation covered the workflow syntax and all job commands; no hosted workflow was run.

## 2026-12-11 — Stage 1 exit

- The final cross-task review found no release blockers. The reviewer independently ran 30 app-shell and invariant tests, the asset audit, and the diff check.
- The controller's Stage 1 gate passed: `npm run verify` (148 tests, 100% configured coverage, production build), `npm run audit:assets` (0 errors), and local `actionlint` validation. The built files total 327,131 bytes gzipped, and there are no GLB assets. Stage 1 has no committed Playwright specs; browser acceptance confirmed the empty village and HUD at both viewport sizes, profile recovery after reload, and keyboard focus.
- Stage 1 ends at `stage-1` on `ecocrayon-stage-1`. The worktree remains unmerged; Stage 2 awaits approval.

## 2026-12-11 — Stage 1 approved and integrated into `master`

- Manual browser inspection confirmed the Stage 1 Foundation scope: empty village and plaza, player profile, HUD, minimap, and objective. The earlier reload and invariant checks satisfy the remaining spec §13 criteria. Movement, hero buildings, and interaction prompts are assigned to Stage 2; quest gameplay starts in Stage 3.
- Fast-forwarded local `master` from `83a643c` to the approved Stage 1 commit `92aaa55`. The previous untracked progress log matched the opening section of this file byte for byte and was backed up before integration. The existing local review ledger was left in place.
- On integrated `master`, `npm ci`, `npm run verify` (148 tests, 100% configured coverage, production build), and `npm run audit:assets` (0 errors) passed. The `stage-1` tag remains at `92aaa55`; the Stage 1 branch and worktree are retained. Stage 2 has not started.

## 2026-12-11 — Stage 2 Task 6

- Added the pure collision module: `resolveMove` (X-then-Z with a second pass, circle–AABB and circle–circle push-out, epsilon `1e-4`, never NaN), `distanceToCollider`, and `distanceToPoint` in `src/engine/collision/`. `Bounds` is exported from the collision module for the village layout.
- Node v22.23.5, npm 12.2.3. Red: `npm run test -- tests/unit/engine/resolve.test.ts` failed on the missing module. Green: focused 10/10, full suite 158/158, typecheck, lint, and `git diff --check` passed; collision branch coverage 97.22% (gate ≥ 90%). Checkpoint `c8fcb9e`.
- The independent review approved the task (spec compliant, no Critical or Important findings). Deferred minors: the report undercounts its added tests (four, not three); a defensive non-finite guard in `clamp` is the only uncovered statement; sequential per-collider push-out is not a multi-collider fixpoint — Task 8's layout must keep colliders non-overlapping on any single axis; the report's coverage table omits the fully-covered `colliders.ts` row; the pre-existing `THREE_CJS_DEPRECATED` test warning remains.

## 2026-12-11 — Stage 2 Task 7

- Added the pure movement core: `stepPlayer` (MAX_DT 0.05 clamp inside the function, 20/25 u/s² accel/decel toward walk 3.2 / run 6.0, trapezoidal integration, `resolveMove`, yaw `atan2(vx, vz)` above 0.1 speed, velocity zeroed under 0.05) and `readInput`/`shouldHandleGameKey` in `src/engine/player/`.
- Node v22.23.5, npm 12.2.3. Red: focused stepPlayer suite failed on the missing module. Green: engine suite 42/42, full suite 174/174, typecheck, lint, verify (coverage 99.56%), and `git diff --check` passed. Checkpoint `b176d5e`.
- The independent review approved the task (spec compliant, no Critical or Important findings). Deferred minors: the trapezoid is exact only for a constant rate within a step (plan-mandated design, mm-scale); the ±30 `WORLD` constant is test-local until Task 8 exports `WORLD_BOUNDS`; `shouldHandleGameKey` covers exactly INPUT/TEXTAREA/contenteditable per the brief — extend only if a Task 8 focus leak surfaces. Yaw convention `atan2(vx, vz)` (0 = +Z) is now the standing convention for Task 8's pose and camera work.

## 2026-12-11 — Stage 2 Task 8

- Built the village scene: 60×60 layout in `src/engine/worldLayout.ts` (`WORLD_BOUNDS`, `VILLAGE_COLLIDERS`, `ZONE_ANCHORS`, hero footprints, garden fence/gate, deterministic trees), five hero buildings with distinct silhouettes, instanced trees, plaza/walkways, world fence, lighting, and the code-generated player wired to `stepPlayer` with per-frame refs and `pose.ts`. `World` replaces `EmptyVillage` in `screens.tsx`; `frameloop` panel freeze and the Stage 1 HUD/flow are preserved.
- Node v22.23.5, npm 12.2.3. Red: layout suite failed on the missing `worldLayout`. Green: layout 7/7, full suite 181/181, typecheck, lint, `npm run verify` (coverage 99.56%/99.44%, build ok), `npm run audit:assets` (0 errors), `git diff --check`. Checkpoint `2a5b45b`.
- Browser acceptance via Playwright MCP at 1280×720 and 1920×1080 (real WebGL): title → avatar "Bin" → world; plaza spawn; A-turn movement; wall stop at the gallery east face; Shift-run stop at the school door; HUD, minimap, guide, objective intact; 0 console errors (known THREE.Clock and Chromium readback warnings only). Frame sampling in headless software GL measured 19.2 fps — not the reference machine; the spec's 60 fps target belongs to the Stage 8 perf report. The static Stage 1 camera cannot frame the south factory/studio buildings; Task 9's follow camera now owns that visual check.
- The independent review approved the task (no Critical or Important findings). Deferred minors: the layout test does not assert each solid hero collider individually (all five are present on inspection); `WALK_SPEED = 3.2` is duplicated in `Player.tsx` for bob normalisation; the visual boundary fence at ±30.2 can be overlapped by ~0.29 m because the player centre clamps at ±30 (no wall penetration; cosmetic); decorative roof/chimney extents are hard-coded while walls/fences derive from footprints; the brief's `App.tsx` mount line is superseded by the ruled `screens.tsx` substitution.

## 2026-12-11 — Stage 2 Task 9

- Added the camera ladder and rig: pure `clampCamera`/`clampCameraHeight` in `src/engine/camera/`, `stepCameraDistance` (one damped stage toward the ladder target, τ 0.1 s in / 0.4 s out, hard cap only at the actual raycast hit, NaN/−Infinity pivot fallback), and `CameraRig` with a 1.4 m pivot, one raycast per frame, pitch −10°…55°, wheel and `-`/`=` zoom, drag orbit, 0.5 s movement auto-align, first-person avatar hide plus vignette, and Ctrl/Cmd/Alt+wheel passthrough. `World` primes the true third-person spawn view; `Player` consumes the camera visibility flag.
- Node v22.23.5, npm 12.2.3. Checkpoints `e01edd7`, `9e5dab6`, `8368182` (two review fix rounds). Focused camera tests 24/24 with 100% `clampCamera` coverage; full suite 205/205; typecheck, lint, `npm run verify` (99.58% statements / 99.47% branches, build ok), `npm run audit:assets` (0 errors), and `git diff --check` all passed.
- Browser acceptance via Playwright MCP at 1280×720 and 1920×1080 (real WebGL): spawn frames the south factory/studio; back-to-school-wall tightens to first person, hides the avatar, and shows no interior faces at max pitch; `=`/`-` zoom is smooth inward and outward; plain wheel zooms while Ctrl+wheel is left to the browser; drag orbit auto-aligns behind movement; 0 console errors (known THREE.Clock/GPU warnings only).
- Independent review: first round "with fixes" (inward distance snapped; modified wheel swallowed), the second round flagged a double-lag from the two-stage fix, and the final scoped re-review resolved with no Critical/Important/Minor findings. Deferred by design: close/first rungs ignore `desired` (spec-literal); one-frame avatar-hide lag (`Player` runs before `CameraRig`); 0.5 s movement plus 2 s drag suppression (spec §6 exact). Stage 2 E2E arrives in Task 13; the stage tag still needs the full Stage 2 gate.

## 2026-12-11 — Stage 2 Task 10

- Implementation `cc26358` adds directional triggers, the HUD pill, the locked garden gate and position-preserving zone transitions. On resume, `npm test -- tests/unit/game/nearestTrigger.test.ts tests/unit/game/world.test.ts` passed 26/26. The original independent review stopped at the provider quota; its replacement reproduced an out-of-range `E` press opening the school on a later frame and flagged the engine invoking the factory transition directly.
- Fix `0454455` expires unmatched input, clears queued input across session transitions, and gives factory entry a guarded game-store action. The scoped independent review cleared both findings. `npm run verify` passed 242 tests, typecheck, lint, coverage and build; `npm run audit:assets` found zero errors. The reviewer noted that a stale `exitZone` caller could supply the wrong scene ID; Stage 2 has no live exit caller.
- Browser exploration with Playwright MCP and held-key Chromium checks at 1280×720 and 1920×1080: the school pill appeared only in range and facing the door, then disappeared on turn-away; an out-of-range E press did not open it later. The centered approach hit the closed garden bar and showed the locked message. A locked E attempt left the persisted save byte-identical. Zero console errors. Next: Task 11 HUD, settings, tutorial and sound.

## 2026-12-11 — Stage 2 Task 11

- Implementation `47456ac` adds HUD, tutorial, panels, focus handling, settings and sound. `npm run verify` passed 264 tests, typecheck, lint, coverage and build. Playwright MCP confirmed HUD layout at both desktop sizes, tutorial and map controls, Pause, Settings focus wrapping, mute/volume persistence, and the dev shortcut on the hooks build and its absence in production. Seeded browser fixtures displayed the seed, carrot, and crayon-box counts in both HUD and bag.
- Fix `b94354b` routes Enter to active zone prompts without overriding focused controls, uses the effective saved or OS reduced-motion preference, and expires non-overlapping star effects. The targeted suites passed 56/56; scoped independent review cleared the three required fixes. At both desktop sizes, held-key browser tests confirmed the school Enter/Escape path, Settings freeze, cancel and physical reset to plaza with a cleared save and fresh tutorial. Playwright MCP confirmed the system preference removed UI transitions without changing the saved toggle. Inventory browser checks use seeded saves because grant gameplay arrives later. Next: full Stage 2 integration review and gates, then the tag.

## 2026-12-12 — Stage 2 final verification

- The independent integration review found a garden camera clip. Fix `9364175` shares the rendered arch, gate and sign dimensions with the camera blockers. The arch blocks both gate states; the gate and sign block only while locked. The scoped independent review approved the fix.
- `npm run verify` exited 0: 282 tests in 25 files, 99.67% statement coverage, 99.61% branch coverage and 100% function and line coverage for the gated code. Typecheck, lint and production build passed; `npm run audit:assets` reported zero errors, and `git diff --check` passed. Compiled hooks and production builds confirmed the dev shortcut is available only in the hooks build.
- Real WebGL checks at 1280×720 and 1920×1080 passed with zero console errors. The high orbit stopped at the garden arch in both states, while the mid and low orbits kept the full 2 m arm through the open gate. Keyboard traversal stopped at x=11.45 when locked and crossed the doorway when unlocked. The same browser gate covered school prompt range/facing, stale E, Enter/Escape, unchanged save on a locked attempt, school-wall camera obstruction, pointer release on Pause, Settings freeze and reset to the plaza.
- Stage 2 is ready for `stage-2`. School content and committed browser E2E arrive later; the unlocked garden and inventory checks used seeded saves. Non-blocking review notes: the hooks-only dev panel may scroll to Close on opening, an unlocked walk-in prompt can claim Enter, and `exitZone` has no live Stage 2 caller. Next: wait for approval before merging or starting Stage 3.
