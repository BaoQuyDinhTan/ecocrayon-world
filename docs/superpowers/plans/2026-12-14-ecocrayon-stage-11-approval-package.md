# Stage 11 proposal — approval package

**Status:** awaiting human approval. No production code, spec, plan, tag,
worktree, branch or `docs/superpowers/` file has been modified.

This folder is the Plan-mode staging location. After approval and after switching
out of Plan mode, copy the documents to their canonical locations:

| Staged file | Canonical location |
|---|---|
| `2026-12-14-ecocrayon-stage-11-root-cause-analysis.md` | `docs/superpowers/plans/` (evidence appendix) |
| `2026-12-14-ecocrayon-stage-11-design.md` | `docs/superpowers/specs/` |
| `2026-12-14-ecocrayon-stage-11-plan.md` | `docs/superpowers/plans/` |
| `stage-11-ui-prototypes.html` | `docs/design/mockups/stage-11/index.html` (or keep as a review artifact) |

**Baseline:** `stage-10` tag = `983cc56`, clean worktree
`/home/asamai/.local/share/opencode/worktree/stage-10/ecocrayon-stage-10`.
**Recommended implementation worktree:**
`/home/asamai/.local/share/opencode/worktree/stage-11/ecocrayon-stage-11`
on branch `ecocrayon-stage-11` from `stage-10`.

## Review order

1. Root-cause analysis — evidence map and confirmed vs. hypothesis.
2. Design specification — classification, collision/camera architecture,
   geometry, four UI redesigns, 11H visual direction, copy, decisions.
3. Implementation plan — 29 tasks, exact files/interfaces/tests, gate and
   rollback.
4. UI prototype — open `stage-11-ui-prototypes.html` in a browser and switch
   between School, Factory, Studio and Gallery.

## Decisions that block implementation

See design §14. The important ones are:

- step-up/derived-Y movement and the world classification model;
- camera radius/clearance, factory ceiling/volume and avatar hide;
- direct colour-click lesson (no true drag-and-drop);
- gallery vis-à-vis practice semantics (`Tham quan phòng tranh`, no gallery
  practice clone);
- proposed Vietnamese copy;
- Stage 11H reopening the visual baseline;
- execution method (subagent-driven or native).
