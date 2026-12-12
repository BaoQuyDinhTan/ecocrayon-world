# Stage 2 UX v2 — safe interactions, restart, and camera input

**Status:** Approved amendment to the [Stage 2 UX design](2026-12-12-ecocrayon-stage-2-ux-design.md) and baseline §§6–8. Existing checkpoints: `stage-2` at `f17ab85`, `stage-2-ux` at `942b4da`.

## Findings

- The school trigger calls `openPanel('school')`, which sets `frameloop: 'never'`. `PanelHost` only registers Pause, Settings and Bag, so it returns `null`. The global Escape handler can restore the world, but a player gets no visible feedback or return control. Studio and Gallery can take the same path with unlocked saves. The factory can set the durable scene to `factory` even though Stage 2 has no factory gameplay scene.
- Settings calls the full `reset()`, which replaces the save with `initialSave()` (blank name, preset `0`) and clears storage. `resetWorld()` correctly remounts the world at the plaza. The mesh correctly uses the newly reset preset; changing the remount would hide the symptom, not preserve identity.
- The save adapter validates exact record shapes. Merely adding settings fields to a write would reject that save today. The existing camera already shares orbit angles with movement, so free look needs a second input path to the same orbit, not a new camera.

## Approved behavior

### Safe unfinished locations

- Open a temporary school dialog using the existing accessible panel shell. Show “Lớp học đang được chuẩn bị.” and a focused, labelled “Quay lại làng” button. Escape and the button close it, resume the frame loop, and restore focus to the world. No save writes, quest events, rewards or early school gameplay.
- Render a generic return dialog for any requested panel without a registered screen, including unfinished Studio/Gallery. At the unlocked factory door, show an unavailable dialog without writing `world.sceneId`. Keep the guarded factory store action for later use; Stage 2 dispatch must not call it. Locked attempts and unlocked garden walk-through keep their existing behavior.
- Use the normal panel lifecycle so held keys and queued interaction edges are discarded on transitions. Returning to gameplay requires fresh input.

### Settings restart

- **Amendment:** Settings “Bắt đầu lại” restarts adventure progress and world/session state but preserves the chosen `player.name`, `player.preset`, and user preferences (mute, volume, reduced motion, camera mode and sensitivity). It writes an initial adventure with that profile and those preferences, clears painting images and metadata, resets to the plaza with fresh intro and camera, and preserves the restarted profile on reload. Cancel leaves the existing save and world untouched.
- Keep the existing full `reset()` operation separate; Settings uses a dedicated restart store action. Keep the save authority and error handling in the game/storage layer.

### Camera input

- Settings offers “Kéo chuột” (default) and “Nhìn bằng chuột”, and a sensitivity slider shared by both modes. Start at `1×`; range `0.5×`–`2×` in `0.1×` steps. Both apply deltas to the same orbit with the existing pitch limits and camera obstruction/zoom/reduced-motion rules. Switching modes does not change yaw or pitch.
- Free-look selection alone never captures the cursor. A world HUD button explicitly requests capture on the canvas. While captured, movement deltas rotate the view without a held button; the HUD tells the player “Nhấn Esc để thả chuột.” The first Escape releases the pointer without opening Pause. The next Escape has normal gameplay behavior. Opening any panel releases capture automatically. Closing a panel does not restore capture.
- On focus loss, mode switch, world reset or unmount, release or invalidate any owned/pending capture and discard held movement and queued interactions. A stale successful acquisition must immediately release without rotating or recapturing. Handle both rejection and browser error events; unsupported or failed capture leaves drag available, shows short Vietnamese guidance, and allows an explicit retry where supported. Actual lock state and pending work stay ephemeral.
- **Amendment:** Keep `ecocrayon-save` at version `1`, explicitly extending the validated settings shape with optional `camera: { mode: 'drag' | 'free-look', sensitivity: number }`. The old exact shape continues to load as drag at `1×`; if `camera` exists, validate both fields and the range strictly. No separate local-storage key or rewrite on hydration. Earlier tagged builds only validate the old shape; use a separate browser profile or a backup from before camera preferences were saved when testing an older tag.

## Approach and verification

A visible placeholder lets children understand why a door did not lead to a lesson. A generic fallback also protects future unresolved panel IDs. A passive tooltip would avoid pausing, but would not teach the existing return flow. An explicit capture button is easier to distinguish from ordinary world clicks than capture-on-canvas-click.

In both desktop sizes, verify school E/Enter, return and Escape, fresh movement and camera input, and safe behavior at unfinished destinations. Repeat restart and reload for presets 0, 1 and 2; check the HUD name and avatar badge as well as the rendered 3D variant. Verify old save fixtures, settings write/read and rollback limitations. Use an actual compatible browser to demonstrate trusted pointer lock, drag vs. free-look input, sensitivity, native Escape, explicit recapture, panel release and cleanup. Unit tests cover failure paths and delayed events. If actual capture cannot be verified, record the blocked browser gate and withhold `stage-2-ux-v2`. No Stage 3, new dependencies, or changes to the original tags.

**Verified checkpoint:** `stage-2-ux-v2` is ready for manual playtest. Headed Chromium verified the canvas's actual Pointer Lock and native Escape at 1280×720 and 1920×1080. The independent integration review and project gates passed. See [verification results](../../PROGRESS.md#2026-12-12--stage-2-ux-v2).
