# ECOCRAYON WORLD — Stage 2 UX amendment

**Status:** Approved for the Stage 2 UX refinement. Amends §§6 and 8 of the approved v0.4 design. The `stage-2` tag at `f17ab85` remains the original technical checkpoint.

The [approved UX v2 amendment](2026-12-12-ecocrayon-stage-2-ux-v2-design.md) adds safe unfinished destinations, profile-preserving restart, and optional free mouse-look after the `stage-2-ux` checkpoint.

## Findings

- `Player.tsx` passes the raw keyboard axes into `stepPlayer.ts`, which treats them as world X/Z. Orbiting changes the view, but the same input still follows the same world axis. Even at spawn, world `+X` is screen-left when looking along `+Z`. The avatar mesh also takes the computed velocity heading without smoothing.
- `CameraRig.tsx` applies equal `0.005` rad/CSS px sensitivities to both axes, clamps pitch, and turns toward player yaw after 0.5 s of movement once its 2 s manual hold expires. That matches the old spec, but can undo the view the player chose. With camera-relative input, feeding movement heading back into automatic orbit would also steer the player while a key is held. The existing drag signs already correspond to looking right/down; the issue doesn't call for inverting an axis by default.
- `MiniMap.tsx` uses six approximate coordinates and reads unlocks only. It is a static locator, not a broken live tracker. `engine/worldLayout.ts` has the physical bounds and landmarks, and `engine/player/pose.ts` has the runtime pose; the map uses neither.
- `InteractPrompt.tsx` renders the key as part of a sentence and only creates its live region when a prompt is present. The tutorial provides an early key reminder that disappears when dismissed.

## Approach

Retain the spring arm and use a fixed user-controlled orbit heading. Automatic alignment only after releasing movement would avoid direct steering while a key is down, but could still turn the view between steps; a recenter action would add another control. The fixed heading keeps camera input and walking independent while still letting a keyboard-only player navigate in every direction.

Use a north-up SVG rather than rotating the whole map or adding another render surface. Pass a small projection of the existing world layout through app composition; the HUD must not import the engine. Use the existing runtime pose and a small, change-only display snapshot rather than persisting telemetry or rendering the HUD on every engine frame.

### §6 — Movement and camera

- W/S (or Up/Down) move along/against the camera's horizontal look direction. A/D (or Left/Right) move left/right in the view. Compose those orthogonal axes from the orbit heading; obstruction, zoom and pitch must not change the steering basis. It must remain defined at the pivot. Keep the existing speed, normalized diagonals, acceleration, deceleration, collision, timestep clamp and integration.
- Ease avatar heading along the shortest arc toward the existing velocity heading (90 ms time constant). Use the displayed heading for the pose consumed by the minimap and proximity check. Retain the last heading when idle; finish any turn already in progress. Snap the turn with effective reduced motion.
- Primary-button drag on the canvas looks right for rightward drag and down for downward drag. Start at `0.0035` rad/CSS px yaw and `0.003` rad/CSS px pitch. Keep the existing pitch limits and retain yaw/pitch after release until deliberately changed or the world resets. No automatic yaw steering. Keep default spawn framing, zoom/damping, obstruction, avatar hiding, reduced-motion support and locked/unlocked garden blockers. Pause still cancels a drag. Wuthering Waves is a feel reference; the sensitivities remain subject to manual playtest.

### §§6 and 8 — HUD and interaction

- Keep the map in its existing location with its toggle and lock markers. Plot the village footprint centres and plaza from the shared layout, on an equal-scale projection of the −30 to +30 world bounds (north = −Z). A distinct directional marker shows the current avatar position and facing, independent of camera-only orbit. Update on the next map sample (at most 100 ms while running), seed immediately on opening, and reset to the plaza and spawn heading with the world. A camera-only orbit while idle must not rotate the marker.
- Show a high-contrast prompt with a distinct `E` keycap and short zone action for actual interactions, such as `[E] Vào lớp học`. Show denial text for locked zones and walk-in instructions for the unlocked garden without implying that a key is required to walk through. Provide a persistent compact reminder for movement, running, camera drag and `E`, readable after the tutorial closes. Keep one mounted polite status region updated by proximity, centralize Vietnamese copy in `copy.vi.ts`, and preserve focus and panel routing.
- Amend the input matrix: movement is camera-relative; orbit is mouse drag, with no automatic turn. Keyboard-only traversal and the existing keyboard zoom and interaction controls remain available.

No save-schema changes, graphics redesign, dependency additions, Stage 3 gameplay, or merge. Inventory, reload, collisions and panels are regression checks.
