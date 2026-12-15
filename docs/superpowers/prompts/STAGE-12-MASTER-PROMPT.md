# ECOCRAYON WORLD — Stage 12
## Indie-Quality Art Direction & Final Experience Polish

**Execution brief for a fresh OpenCode Build session**  
**Status:** Approved implementation scope; human acceptance remains pending.

---

## 1. Mission: think like an ambitious indie studio

Act as the lead of a small, exceptional indie game team: a senior 3D game engineer, technical artist, character artist, art director, UX designer, and rigorous QA engineer.

ECOCRAYON WORLD is no longer a technical prototype. Its core educational adventure is functioning. Your mission is to transform it into an original, delightful, cohesive, presentation-ready children's game that makes a strong first impression at an indie game showcase.

Imagine a player opening this game for the first time and immediately thinking: “This is a real, charming little game, not a collection of default meshes and web forms.” Aim for the artistic intentionality of outstanding independent games, not merely the minimum quality expected of a university project. Use these titles as high-level quality references:

- **Alba: A Wildlife Adventure:** warm sunny daylight, friendly environmental storytelling, inviting natural spaces, readable silhouettes.
- **A Short Hike:** cohesive stylization, thoughtful composition, memorable landscapes, economical use of geometry.
- **Lil Gator Game:** playful character design, clear silhouettes, expressive movement, joyful colors.

These are references for principles and craft, not instructions to copy characters, worlds, assets, branding, or distinctive designs. Build ECOCRAYON WORLD's own ecological, crayon-inspired storybook identity. Do not imply that the project has already achieved commercial indie quality.

**Be ambitious in the result, disciplined in the implementation, and skeptical of your own work.** Do not confuse low polygon counts with primitive art. Do not confuse passing tests with visual quality. Do not merely change a few colors, resize existing spheres, and declare the work done. Where the existing artistic technique is demonstrably inadequate, you are authorized to replace it with a better lightweight technique. The improvement should be unmistakable in ordinary gameplay, not just in carefully chosen close-ups.

Target audience: children aged 6–10. The game should feel warm, sunny, imaginative, safe, readable, playful, and intentionally handcrafted. Maintain Vietnamese as the user-facing language; use English for implementation documentation and technical work unless the repository's conventions require otherwise.

## 2. Fresh-session recovery and authority

This is intentionally a fresh session. The previous Stage 11 session became very large after extensive implementation, review, debugging, and verification. Do not blindly inherit its artistic assumptions. The current repository, authoritative requirements, verified checkpoints, and human screenshots are the source of truth.

Expected worktree:

`/home/asamai/.local/share/opencode/worktree/stage-11/ecocrayon-stage-11`

Expected branch: `ecocrayon-stage-11`  
Last known post-RC local commit: `b41e667`  
Original Stage 11 tag: `stage-11` at `2785249`  
Existing Draft PR: `https://github.com/BaoQuyDinhTan/ecocrayon-world/pull/1`  
Expected remote main baseline: `983cc56`

These are recovery hints, not a command to reset the repository. Inspect the actual HEAD, branch, worktree, remotes, local changes, and relevant history. Preserve any newer valid work and all existing branches, worktrees, and tags. Do not reset, force-push, rebase, move the original tag, or merge into main.

The last reported post-RC verification was 875 passing unit/integration tests across 80 files, 48 passing Playwright E2E tests, and passing typecheck, lint, production build, and asset audit. These are historical results, not evidence that Stage 12 passes.

Read the relevant repository instructions and documents, including `AGENTS.md`, `docs/REQUIREMENTS.md`, the authoritative requirements/design specification, `docs/PROGRESS.md`, `docs/STAGE-11-REPORT.md`, `docs/MANUAL-ACCEPTANCE.md`, `docs/design/ART-DIRECTION.md`, `docs/design/DESIGN-SYSTEM.md`, `docs/design/VISUAL-DEBT.md`, `docs/perf-report.md`, and the asset registry/licensing rules. Resolve actual paths from the repository when needed. Read existing implementations and focused tests before changing them.

Inspect the eight newest human playtest screenshots attached to this session or supplied in an explicitly named local directory. In order, they show three avatar hair close-ups, School signage, Garden signage, Factory exterior corner, Studio clear confirmation, and the outdoor world. Use them as defect evidence, not as an artistic target. If any screenshot is unavailable, record that limitation and reproduce the described issue in the running game. Do not pretend to have inspected an unavailable image.

Launch the game and inspect real rendered output, at normal gameplay distance as well as useful close-ups. Capture a reproducible baseline for the reported defects and performance before editing. Write a concise, dependency-aware checklist in a durable repository document; do not generate another sprawling master plan. The implementation scope in this brief is approved. Proceed in Build mode without asking for routine intermediate approval.

## 3. Non-negotiable scope and priorities

Preserve the mature gameplay architecture. Stage 12 is an art-direction and final-experience upgrade, not a gameplay rewrite or an invitation to add unrelated mechanics.

Priority 0: preserve gameplay correctness, data integrity, accessibility, and browser compatibility.

Priority 1: fix every explicitly reported defect, including the character, signs, Factory corner, Studio confirmation, outdoor atmosphere, and default camera controls.

Priority 2: deliver a meaningful artistic uplift, especially character cohesion and a bright, joyful world. Use reasonable creative autonomy to improve a small number of closely related visual weaknesses revealed by actual inspection.

Priority 3: make the improvements efficient, maintainable, and consistent across the game. Avoid unnecessary assets, dependencies, visual clutter, and repeated full-suite executions.

Do not treat these priorities as permission to skip difficult required fixes. A reported defect that remains unresolved must be clearly marked as such. If an improvement cannot be achieved with available tools, report the limitation rather than making unsupported claims.

## 4. Stage 12A — Character art overhaul

### Human feedback and artistic intent

All three avatars still have awkward hair: dark disconnected oval patches near the temples and forehead, an unnatural side profile, and a back hair mass that does not blend convincingly with the face. Their hats, hair, eyebrows, ears, and facial features do not form a coherent design. The body still resembles stacked geometric components rather than a single character, even after previous fixes to detached legs.

Create three appealing, distinct, stylized children’s adventure avatars. Keep their recognizable identities, outfit colors, hats, and ecological/creative theme, but make their construction look intentional. Design attractive silhouettes that work at normal gameplay camera distance as well as close-up.

### Head, hair, and face

- Design a coherent main hair volume, fringe, side hair, and back hair for each avatar. Give all three recognizable variations rather than repeating the same defect on different colored costumes.
- Eliminate disconnected oval blobs, accidental bald gaps, unnatural hairline boundaries, floating patches, and unintended head/hair/hat intersections.
- Make eyebrows clearly distinguishable from hair and keep eyes, ears, nose, cheeks, and mouth consistent with the stylized anatomy.
- Preserve a friendly facial expression. Avoid uncanny realism, excessive facial detail, or stereotyped avatar designs.
- Make hats sit naturally on the head, with hair visible where appropriate. Validate all three hats from all relevant directions.

### Body, clothing, and motion

- Reconsider the underlying construction, not just dimensions of individual primitive meshes.
- Create connected, smoothly tapered or deliberately shaped volumes for the head/neck, shoulders, torso, pelvis, arms, legs, and shoes. Clothing should appear worn by the character rather than attached as unrelated blocks.
- Integrate sleeves, trousers, shoes, aprons, bags, and accessories into the silhouette. Preserve the playful color coding and recognizable costumes.
- Ensure visual joint continuity throughout idle, walking, running, turning, and step traversal. No obvious separation, floating body parts, severe intersections, or sliding feet in ordinary movement.
- Use expressive but restrained idle movement, coherent limb motion, and smooth animation transitions. Preserve responsive controls and existing movement timing unless a small presentation-only improvement is justified.
- Keep the player's visual footprint consistent with the established collision and camera envelopes. Do not silently change physical bounds to accommodate art.

### Choose a better technical method if needed

Inspect the current mesh construction and animation. Evaluate lightweight alternatives such as custom procedural BufferGeometry, carefully designed connected low-poly forms, purpose-built original meshes, or locally authored GLTF/GLB assets. Consider a simple skeletal or hierarchical animation approach if it materially improves cohesion and fits existing architecture.

Choose a method based on actual quality, maintainability, asset size, runtime cost, and available tools. If useful, build a small visual prototype before committing to a method. Do not assume external modelling tools are installed; do not introduce a heavyweight dependency or an online paid service without approval. Use only original or properly licensed assets with documented provenance. Do not introduce copyrighted game assets from the references.

### Required acceptance evidence

For each of the three avatars, capture front, both profiles, rear, three-quarter views, normal gameplay distance, and representative close-ups; also capture idle and walking/running frame sequences. Use comparable lighting and framing for before/after evidence. Inspect the actual renders, including joints and hats during movement, and verify all avatar selection previews reflect the updated character correctly. Avoid approving the model based only on source inspection or a single flattering angle.

## 5. Stage 12B — A bright, joyful, storybook world

### Human feedback and visual target

The outdoor environment feels dull, dark, and foggy. The desired atmosphere is a beautiful sunny morning in a colorful ecological village: warm golden sunlight, a fresh blue sky, soft stylized white clouds with subtle blue shading, lively greenery, and a cheerful, welcoming mood.

Aim for the emotional impression of a children's illustrated storybook brought into 3D. The world should feel sunny, not overcast, without becoming flat, neon, or overexposed.

### Lighting, sky, and color

- Audit actual ambient/hemisphere/directional lighting, shadow configuration, fog, exposure, tone mapping, color management, material response, and distant geometry colors. Diagnose why the current world looks muddy before changing values.
- Establish a consistent palette: fresh greens, warm yellows, a clean sky blue, warm neutral building surfaces, and controlled colorful accents tied to the crayon theme.
- Use warm directional sunlight with softly illuminated shadows and sufficient fill light for faces and facades. Preserve contact shadows and depth; avoid harsh darkness or washed-out highlights.
- Improve the sky with a lightweight original stylized solution: clear blue, attractive cloud forms and, if compositionally appropriate, a warm sun or subtle sunlight motif. Do not use expensive volumetric clouds or intrusive lens effects.
- Reduce or redesign gray fog and distant haze while preserving depth, horizon coherence, and rendering stability. Ensure distant mountains and trees fit the sunny palette rather than looking washed gray.
- Keep indoor Factory lighting readable and coherent; do not blindly apply exterior lighting changes indoors.

### Composition and environmental identity

- Inspect tree and vegetation silhouettes, paths, plaza, landmarks, ground planes, building facades, and horizon composition. Improve the most visibly weak elements rather than adding random decorative objects.
- Introduce modest, well-placed storybook details where they have a clear purpose: flowers, foliage variations, intentional path edging, ground color variation, or ecological accents. Maintain clean navigation and recognizable landmarks.
- Give School, Garden, Factory, Studio, and Gallery distinct but harmonious identities through materials, accents, and composition. Preserve existing geometry that already works and avoid a whole-map reconstruction.
- Keep interactable objects easy to identify. Preserve interaction anchors, routes, collision alignment, camera clearance, and world boundaries.
- Reuse shared geometry/materials, instancing, batching, and efficient shadow casters where beneficial. Do not use excessive draw calls, dynamic shadows, or heavyweight post-processing to compensate for poor art direction.

### Acceptance evidence

Capture comparable before/after views of the plaza and all five zones at the same camera poses, including character lighting and normal HUD visibility. Inspect sun-facing and shaded sides of buildings. Measure performance under comparable conditions, and verify readability, navigation, and visual consistency. Brightness alone is not success; the scene should be visually richer and more welcoming without losing depth.

## 6. Stage 12C — Architectural and rendering defect elimination

The Factory perpendicular exterior corner still shows striped/flickering artifacts during camera movement, even after multiple previous fixes. Treat this as a recurring human-reported defect, not optional cosmetic debt.

- Reproduce the precise Factory wall/base-trim corner from the provided screenshot and inspect it while orbiting and moving the camera at different distances. Also inspect the opposite corner and nearby wall/trim junctions.
- Isolate the cause: coplanar or near-coplanar surfaces, duplicated faces, overlapping trim, incorrect mesh boundaries or normals, depth precision, shadow acne, polygon offset, material behavior, or near-plane clipping. Do not label every artifact z-fighting without evidence.
- Fix the underlying geometry or rendering mechanism. Prefer correct shared boundaries and non-overlapping surfaces over arbitrary offsets or render-order hacks. Use a justified material/depth technique only when appropriate.
- Audit the same construction patterns on the Factory door, barrel rims, facade attachments, Studio door, other building corners, and sign assemblies. Correct related instances without expanding into unrelated refactors.
- Verify the School roof remains closed from every side, no rear gable/tower geometry protrudes incorrectly, and entrance step traversal still works.
- Preserve physical collision and camera behavior. Never hide a geometry defect by disabling a necessary surface, removing a collider, or limiting normal camera rotation.

Required evidence: exact defect close-up before/after, wide gameplay view, and camera-motion recording or a clearly indexed sequence across representative angles. If the issue cannot be reproduced on the available renderer, document that fact and any independently verified geometry correction; keep human GPU validation pending. A single favorable screenshot does not establish the absence of flicker.

## 7. Stage 12D — Signboards and Vietnamese typography

Human feedback: lettering such as “LỚP HỌC” appears too high or too close to the top of its frame; Garden and other signs need consistent alignment. In the screenshots, decorative supports or trim may also encroach on the Garden sign.

Audit all major signs: `LỚP HỌC`, `KHU VƯỜN`, `XƯỞNG BÚT MÀU`, `XƯỞNG VẼ`, `PHÒNG TRANH`, and comparable landmarks.

- Establish a reusable sign layout with optical horizontal/vertical centering, sufficient padding, and a clean frame. Use actual glyph bounds including Vietnamese diacritics, not just the nominal baseline or font size.
- If signs use canvas textures, use actual bounding-box metrics where supported, appropriate font loading/fallback behavior, font-ready texture refresh, resolution/device scaling, and deterministic fitting for long names. Avoid brittle per-sign hard-coded offsets unless a documented optical correction is truly necessary.
- Prevent occlusion by nearby supports, trim, foliage, or decorative elements and maintain readable sizes at normal gameplay distances.
- Preserve licensed, bundled, Vietnamese-capable fonts and the existing design language. Improve weight, spacing, and contrast where appropriate. Do not rely on an unapproved external font service.
- Verify all diacritics are present and unclipped after cold load, reload, and production build. Inspect close-ups and normal-distance signs. Add focused tests for reusable layout calculations where practical.

## 8. Stage 12E — Art Studio clear-confirmation UX

Human feedback: clicking `Xóa tranh` shows an inline confirmation below the canvas, pushes layout down, and requires scrolling. The provided screenshot shows the main header/canvas top partially out of view while the confirmation is visible.

Replace the layout-shifting confirmation with an intentional, child-friendly modal/dialog or overlay inside the visible viewport.

- Opening confirmation must not resize, displace, or scroll the canvas, header, toolbar, or footer. The action must be usable without scrolling at 1280×720, 1920×1080, the reported viewport when reproducible, and supported intermediate sizes/UI scales.
- Display clear Vietnamese wording about clearing the current drawing, with obvious `Hủy` and destructive confirmation actions. Match the established UI design; keep buttons large enough for children. Distinguish the destructive action by more than color alone.
- Default focus to the safe cancellation action; trap focus within an actual modal when appropriate; allow Escape to cancel; restore focus to the triggering control. Ensure accessible name/description and correct keyboard and pointer operation.
- Prevent accidental gameplay or drawing input behind the dialog. Preserve the drawing and its undo state until confirmation. Cancel must not mutate the drawing. Preserve existing confirmed-clear/undo semantics, painting storage, duplicate/blank protection, practice isolation, and save rules.
- Maintain the large canvas, correct pointer-to-canvas coordinate mapping, visible header and footer, and readable tool labels. Do not solve this by shrinking the drawing area unnecessarily or clipping controls.

Test both cancel and confirm, Escape, focus restoration, repeat open/close, mouse and keyboard drawing before/after, viewport fit, and save behavior. Capture before/after at both target resolutions. Test supported zoom/UI-scale behavior and report limitations honestly.

## 9. Stage 12F — Mouse-look as the default camera control

I want conventional third-person adventure controls: moving the mouse rotates the camera in gameplay without holding a mouse button. Click-and-drag should remain a compatibility/accessibility fallback, not the initial preferred mode.

Implement a robust mouse-look preference and pointer-lock lifecycle, respecting browser security and actual user activation.

- Set free mouse-look as the default preference for new players and for existing saves/settings that lack an explicit camera-mode preference. Preserve deliberately chosen drag-mode settings. Inspect current persisted data before designing migration; do not claim you can infer a user's past choice if the old schema cannot distinguish an implicit default from an explicit selection. Document the migration behavior and preserve save compatibility.
- Attempt pointer lock from an appropriate trusted Start/Continue/Enter World gesture when the gameplay canvas is ready. If asynchronous mounting or browser restrictions prevent this, show an unobtrusive, clearly worded single-click “resume mouse-look” affordance. Never attempt to bypass browser user-activation requirements, and do not promise capture without a gesture.
- Once lock is acquired, mouse motion alone should rotate the camera. Track actual lock state (including pointerlockchange/error) separately from preferred mode; update Vietnamese instruction copy to match actual behavior.
- Release capture for pause, settings, inventory/map, School/Garden/Factory UI as appropriate, Studio drawing, Gallery, certificate, restart/new-game, title, focus loss, and other pointer-driven panels. Avoid leaked movement keys or camera motion while UI owns input.
- On Escape or intentional release, do not immediately recapture. Resume only when appropriate and with a valid user gesture when required. Handle denied/unsupported pointer lock cleanly and provide functional drag fallback. Preserve explicit settings, sensitivity, keyboard accessibility, and clear on-screen guidance.
- Preserve Factory camera enclosure, obstruction clearance, near-plane behavior, zoom, smoothing, movement responsiveness, and scene transitions. Do not rewrite the collision/camera architecture unless a confirmed bug specifically requires it.

Test Start, Continue, new/restarted playthrough, existing saved preferences, lock success/failure, drag fallback, pause/Escape, focus loss, returning from panels, Studio drawing, and camera motion near Factory corners. Use real browser input. Distinguish what can be verified in headless tests from actual pointer-lock behavior on a headed browser; report any environmental limitations.

## 10. Stage 12G — Proactive artistic judgment (bounded)

After addressing the reported defects, inspect the whole running game with fresh eyes. Ask what a seasoned indie art director would notice in the first ten seconds. Which elements still look like placeholders? Which silhouette, palette, material, or composition decisions make the game feel less coherent? Are the UI and 3D world part of the same visual language?

You are authorized to implement a small number of high-impact, closely related refinements without asking for individual design approval. Favor changes that noticeably improve ordinary gameplay presentation: cohesive material palettes, better ground contact, intentional facade detail, landscape composition, subtle ambient movement, or consistent HUD/icon treatment. Do not redesign already successful School, Factory, Gallery, or Studio workflows without a concrete reason related to this brief.

Use visual comparison to choose improvements. Avoid scope creep, excessive decorative meshes, arbitrary changes, and endless polish loops. Document what you chose, why it mattered, and any trade-offs. The creative ambition is high; the implementation must remain finite and maintainable.

## 11. Development workflow and recovery

Use native execution by default, with at most one independent reviewer at a time and preferably one final integrated review. Avoid waiting/polling subagents, unnecessary orchestration, and repeated reviews of unchanged code. Use relevant installed skills when available:

- `react-three-fiber-game`, `frontend-design`
- `systematic-debugging`, `safe-refactor`, `test-driven-development`
- `caveman-evidence-review`, `verification-before-completion`, `executing-plans`

Use Context7 for technical documentation where needed, and Playwright MCP or the repository's working browser tooling for actual visual inspection. Do not invent tool results, install unnecessary skills, or assume unavailable capabilities.

For each implementation group: reproduce the issue; define the intended result; implement a coherent solution; inspect real rendering/interaction; compare with the baseline; run focused checks; fix confirmed defects; record evidence; commit the verified changes. Keep a durable checklist and recovery notes so a new session can resume without reading the enormous Stage 11 transcript.

For difficult bugs, isolate a minimal reproduction and establish the actual cause before further changes. If several attempts fail, reassess the approach rather than making speculative edits or repeatedly rewriting shared helpers. Keep test suites sequential, check for stale servers and resource contention, and preserve command exit codes. Do not stop unrelated user processes without authorization. Use existing successful test-harness and browser configuration unless a demonstrated issue requires a change.

If interrupted by context compaction, provider failures, or quota limits, resume from Git state, the durable checklist, and evidence records. Do not discard uncommitted work or duplicate completed tasks. Distinguish incomplete work from verified checkpoints.

## 12. Visual quality gate

Passing automated tests does not establish good art direction. Earlier stages passed automated gates while human playtests still found obvious defects. Make this stage evidence-driven.

Inspect actual renders and motion at 1280×720 and 1920×1080, with matched before/after camera angles where possible. Use a contact sheet or indexed evidence set to evaluate all three avatars, all major signs, world atmosphere, architecture, Studio confirmation, and camera controls. Save actual browser output, not fabricated mockups presented as implemented results. Mark design prototypes as prototypes if used.

For each targeted visual category, use this qualitative rubric as a self-review aid:

| Level | Interpretation |
|---|---|
| 1 | Prototype or visibly broken |
| 2 | Functional but rough; obvious visual defects |
| 3 | Coherent and reasonably polished |
| 4 | Strong, intentional indie-game presentation within this project's style |
| 5 | Exceptional craft within the project's constraints |

Aim for level 4 in the targeted areas: character silhouette/hair/body continuity, animation, daylight/color harmony, composition, architecture, typography, Studio UX, and overall cohesion. Support assessments with actual evidence and explain weaknesses. Scores are subjective and not a substitute for human acceptance. If a target remains visibly weak, refine the approach where feasible; do not inflate ratings to meet the goal.

## 13. Regression protection and performance

Preserve all currently passing behavior: avatar/name selection; Restart/New Game cancellation and reset semantics; Continue/save/reload; player collisions and step traversal; camera enclosure; sequential School lessons; Garden interactions; all eight Factory steps; Studio draw/erase/undo/clear/save and pointer accuracy; Gallery exhibition/visitor mode; rewards, achievements, certificates; keyboard accessibility; production test-hook isolation. Preserve educational requirements and durable-save compatibility. Do not weaken tests, bypass physical gameplay with teleportation, or alter game rules merely to pass a test.

Review the actual repository budgets. Record comparable before/after draw calls, triangle counts, compressed bundle size, relevant asset sizes, and frame timing/FPS when measurable. Prior reported post-RC draw calls were 106 Village and 101 Factory, above the 80-call warning; this is existing debt, not permission for material regression. Favor shared materials/geometry, batching, and instancing. Explain any necessary trade-off and keep existing limits unless the repository explicitly permits a documented exception. Do not sacrifice meaningful artistic quality just to hit an arbitrary number, but do not silently expand budgets either.

Use the same renderer, browser, viewport, and comparable scene poses for meaningful comparisons where possible. Clearly distinguish software rendering and host CPU contention from real GPU performance. Never claim real-hardware certification based on software GL or AI observation. Human FPS acceptance from Stage 11 is historical, not certification of Stage 12.

## 14. Final local verification

Run focused tests during each group. After implementation and one independent integrated review, resolve genuine Critical/Important findings and execute the final gate on the final source revision. Use the repository's actual commands; expected checks include:

- `npm run verify` (typecheck, lint, unit/integration tests, coverage, production build as configured)
- Full Playwright suite for both existing projects, including full journey, persistence/restart, Studio confirmation, navigation/camera, and production-hook isolation; include new focused regression tests.
- `npm run audit:assets`, `npm run check:bundle`, `git diff --check` and the existing benchmark procedure.
- Browser console and runtime warning review, evidence inspection, and asset/licence provenance checks.

Run one browser suite at a time. Do not relaunch the entire suite after documentation-only changes; rerun affected verification if source or test changes invalidate results. Report actual counts, commands, exit status, renderer limitations, and final source revision. Do not fabricate results or mark an incomplete gate as passed.

## 15. GitHub Actions, repository safety, and cost restrictions

The user's GitHub Actions monthly free allowance is nearly exhausted. Run all verification locally. Do not manually trigger workflows, enable disabled Actions, modify billing, buy runner minutes, change unrelated global system settings, or use paid services without approval. Preserve CI/CD workflow files.

Commit verified progress locally in meaningful checkpoints. Before any push, verify the current repository Actions setting using an available authorized read-only method (for example, the authenticated GitHub CLI API); do not assume it is disabled. If Actions is confirmed disabled, push the authorized `ecocrayon-stage-11` branch and update the existing Draft PR #1, after verifying remote identity and privacy. If enabled or status cannot be verified, withhold push and report the exact local commit and reason. Do not alter repository settings to circumvent this restriction. Keep main unchanged, do not merge, and do not rewrite history or tags.

When required automated gates pass and all required Stage 12 implementation items are addressed, create a distinct local checkpoint tag such as `stage-12-rc1` after checking it does not already exist at a different revision. Push the new tag only when the same Actions restriction permits. Preserve `stage-11` unchanged. A release-candidate tag must not imply human acceptance.

## 16. Durable handoff and completion

Create `docs/STAGE-12-REPORT.md` and store organized visual evidence under `docs/design/evidence/stage12/`, or the repository's approved equivalent. Keep the execution checklist and recovery notes durable. Update relevant `PROGRESS.md`, manual acceptance, visual debt, design system/art direction, asset registry, and performance documentation. Do not silently rewrite historical Stage 11 results.

The report must include:

- Baseline diagnosis and actual root causes for the reported defects (distinguish confirmed from suspected).
- A resolution matrix for every required issue, including what was changed, evidence paths, tests, and status (implemented, verified, partially verified, or unresolved).
- Character technique and art-direction decisions, environmental changes, geometry fixes, signs, confirmation UX, and pointer-lock lifecycle/migration behavior.
- Additional artistic improvements and their rationale; assets, provenance, and licenses.
- Before/after visual evidence and qualitative review; actual final verification and comparable performance measurements with limitations.
- Exact final worktree, branch, local commit, tag if created, remote status, PR status, and exact launch commands.
- A concise targeted human checklist: all three characters from several angles and moving; all signs; Factory corner orbit; School roof and steps; bright outdoor atmosphere; Studio confirmation at both resolutions; mouse-look/default/fallback and panel lifecycle; Restart/Continue/save; full gameplay and FPS smoke check.

Keep human aesthetic acceptance and real-GPU validation explicitly pending. Do not merge. If an environmental blocker prevents a required check, preserve safe progress and report what remains rather than treating it as a pass.

## 17. Execution authorization

Execute the entire approved Stage 12 scope autonomously in this fresh session. Make reasonable artistic and technical decisions within these boundaries. Do not request routine intermediate approval. Stop for a genuine unresolved blocker, a decision beyond the approved scope, missing permission, necessary spending, or completion of the stage and handoff. Do not begin another stage after completion.

The goal is not to tell me that ECOCRAYON WORLD looks better. The goal is to make the improvement unmistakable the moment I launch it.

Think like an ambitious indie studio. Be bold about quality, precise about engineering, and honest about what the evidence proves.

**Begin now.**
