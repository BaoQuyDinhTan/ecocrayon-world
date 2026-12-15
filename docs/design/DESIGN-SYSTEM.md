# Design system: paper, ink and wax

**Approved for the Stage 2 UI pass.** Reference this with [art direction](ART-DIRECTION.md); approved v0.4 §8 and the Stage 2 UX amendments still govern behavior. All units below are CSS pixels unless noted.

**2026-12-14 status:** Stage 9 completes the approved interface composition and polish. The Village Notebook tokens, components and accessibility behavior below remain the settled system; accepted items and manual checks are tracked in [VISUAL-DEBT.md](VISUAL-DEBT.md).

## Foundations

| Primitive | Value | Semantic aliases / application |
|---|---|---|
| Notebook paper | `#FFF8E7` | `surface-paper`: panels, HUD, keycaps; opaque over world |
| Recycled paper | `#F1E3C6` | `surface-inset`: map frame, slot cavities, secondary controls |
| Forest ink | `#263B2D` | `text-strong`, `control-edge`, `icon-ink`; replaces pure-black outlines in the proposal |
| Fern ink | `#4E6248` | `text-quiet` on paper; metadata, secondary labels |
| Wax sun | `#FFC93C` | `action-primary`, selective star stamp; forest text |
| Wax leaf | `#4CAF50` | identity hue; dark `#365F43` for active state with paper text; pale `#E1EBCF` for selected surfaces |
| Wax sky | `#4FB3E8` | identity hue; pale `#DCEEF0` for focus surrounds/map water; dark `#215988` for `focus-ring` |
| Wax carrot | `#F58220` | identity hue, sign/illustration accents; dark `#813E29` for destructive **text** after confirmation |
| Earth edge | `#806548` | contrast-bearing edges on paper/inset; pale `#D1BD96` for decorative seams only |

Map primitive → semantic → optional component tokens, e.g. `wax-sun → action-primary → button-commit-fill`. Text stays on supported contrast pairs, including tooltip and tab labels. Target ≥4.5:1 text; ≥3:1 meaningful icon, outline and focus contrast. Verify measured pairs again on composed HUD and state variants. Color never carries selected, locked, error, or feedback meaning alone.

The HUD uses a warm ochre sign surface (`#EAD19A`) behind forest-ink location text. The map’s pale leaf ground (`#C9DBA7`), grove shapes (`#A6BC82`) and wax path (`#F8E9BD` over an earth hairline) distinguish scenery; ink-edged landmark stamps, lock shapes and the directional pin carry the map’s state.

The cover’s sky, sun, meadow and roof colors are local mixes of the same palette. The shared portrait silhouettes and hat glyphs reinforce the existing preset labels in both setup and the HUD.

Checked solid pairs: ink/paper **11.36:1**, quiet ink/paper **6.27:1**, quiet ink/inset **5.23:1**, ink/sun **7.83:1**, paper/active fern **6.90:1**, ink/selected **9.73:1**, focus/paper **6.96:1**, focus/selected **5.96:1**, edge/inset **4.27:1**, destructive ink/paper **7.47:1**.

**Typography.** One proposed family, [Nunito](https://github.com/google/fonts/tree/main/ofl/nunito) (OFL, upstream Vietnamese subset verified), weights 600/750/900 for reading/actions/titles; no decorative script. Check Vietnamese marks and spacing using “Độ nhạy chuột”, “Quảng trường”, “Mầm xanh” and “Điểm xanh”, including line wraps at 200% zoom. Type scale: 14/20 hint, 16/24 body and labels, 18/26 key action and objective, 24/32 section, 32/40 dialog, 56–80 display. No tight leading on accents. Prototype uses installed rounded/system fallbacks; before production obtain approval for one locally hosted Roman VF subset with Vietnamese, license and registry. No remote font call. The hosted-font decision is tracked as VD-08 in [VISUAL-DEBT.md](VISUAL-DEBT.md).

**Space and form.** 4/8/12/16/24/32/48 scale, 24 viewport inset at 720p and 32 at 1080p, with additional 56 minimum interactive targets as approved. Keep 8–12 gaps between targets. Radius 6 key physical edge, 10 keycap/slot, 14 button/card, 18 HUD card, **24** large panel. Use 2 px visible borders at controls, 1 px decorative seams, 0 3px 0 solid darker edge at primary actions, and one diffuse paper shadow per cluster; no repeated floating shadow on every label. Color and physical depth supplement labels. No all-pill UI.

**Icons.** Original 24-unit SVG stamps with 1.75–2 px round strokes, 18–24 HUD, 32/48 dialog and bag, consistent leaf/seed/star/book/gate/factory/easel/frame vocabulary. Use color fills sparingly and opaque shapes in the tiny map. Decorative icons `aria-hidden`; standalone controls have a Vietnamese name and distinguish selected/pressed from available. UTF-8 key labels are text, not emoji.

## Components and behavior

| Component | Default → hover → active → selected / disabled |
|---|---|
| Buttons / keycaps | Button: 56 high; paper or single sun primary, ink edge and shadow; hover deepens edge, press reduces shadow without moving layout; selected tools show check or pressed state with tinted body. Disabled keeps legible label and flat edge, native disabled. Keycaps are static reminders with inset edge, not fake buttons. |
| Toggle / slider | Label plus full target row. Native checkbox styled as a switch with thumb position and on/off text; native range with bold track, contrasting thumb and readout. Arrow/Home/End keep native behavior. Use existing persisted values, step/range and mute behavior. |
| Radio cards | Large native radio plus icon, name and one short helper. Hover edge; active inset; selected check + strong border + tint. Camera cards share one sensitivity slider. Avatar cards share the nickname field and native group, no new presets. |
| Tabs | Settings only: `Cách nhìn`, `Âm thanh`, `Trò chơi`. Text always visible, active tab uses top paper seam and heavier ink; arrow navigation, Home/End, roving tab stop and associated labelled region; only active content in tab order. Tabs are ephemeral and never request capture. |
| Dialogs | Paper board (440–680 wide depending on content), soft matte scrim, one heading, one dominant return/close action, usable scroll for zoom/confirmation. Preserve the focus trap, Escape and opener/world return; fallback focuses `Quay lại làng` and ignores repeated Enter. Restart stays inside `Trò chơi` with inline confirm/cancel, not nested modal. |
| HUD widgets | Cluster portrait + nickname + level; rewards and direct-read counts top-right with visible labels; group four existing tools beneath. Objective and proximity share a centered **stack** with reserved spacing, not one changing announcement. Guide remains short and stays out of the route. |
| Inventory slots | Three fixed seed/carrot/crayon slots with icon, name and 0/1 count; zero remains legible, held gets sun corner/strong edge. Bag retains badges and painting metadata in separate blocks with genuine empty states. Slots are informational, not drag targets. |
| Prompts / map | Actual interactions: large `E` plus short verb. Locked and walk-in states: label/icon only, no keycap. Map keeps fixed north, equal-scale village coordinates, existing pose/orientation and update cadence, explicit map label and toggle. Different glyph shapes for player, location and locks. |
| Mouse-look tool | `Bật nhìn bằng chuột` as an illustrated 56 px mouse key in a stable bottom-center control row; no action in drag mode. Idle free-look also shows drag help. Pending has a plain text status; active is a dark fern inset with exact `Nhấn Esc để thả chuột.`; failure/unsupported explain drag and show explicit retry only if supported. Status never implies capture before confirmation. |

**Focus:** 3 px `focus-ring` with 2 px paper offset (light offset on dark fill), never clipped; distinct from selection. Preserve panel semantics and focus restore, logical order matching reading order, native buttons/inputs, polite objective/proximity and camera live regions. Announce changes, not pose frames. Check no inaccessible icon-only action, disabled-by-color state, text truncation, or hover/drag-only gameplay path. Keep labels in `copy.vi.ts`, guide ≤12 words. Mockup copy outside existing lines is illustrative, pending approval.

**Feedback and motion.** 80–120 ms press, 140–180 ms reveal, one 180–240 ms local reward stamp; no movement of layout bounds or recurring decoration in the HUD. Success retains approved chime/star feedback and concise guide; failure offers a friendly retry without penalty, flash or punitive color. Reduced motion from saved or OS setting snaps transitions and removes decorative travel, wobble, particles or parallax; icon, text and stable state remain. No change to camera feel or input binding. At both viewports the scene is the dominant visual area, and opening settings/menus never triggers movement.

## Stage 12 update (2026-12-15)

- **Typography foundation now real:** `src/styles/fonts.css` self-hosts Nunito variable font `600–900` using Vietnamese, latin-extended and latin WOFF2 subsets under `src/assets/fonts/` with the upstream OFL 1.1 license. `--font-ui` keeps the existing stack (`"Nunito", "Baloo 2", "Quicksand", …`) as fallback. Registry ids `font.nunito.*` and generated credits record source/hash/licence. Canvas signboards wait for the font before redrawing.
- **HUD hierarchy:** the yellow objective remains the single primary surface; player/reward/action/map chips use lighter translucent paper, thinner edges and softer shadows; the control reminder keeps 56 px capture targets while the free-look prompt sits in one compact row with lighter 1 px chrome. All key hints, live status text, accessible names and target sizes remain.
- **Studio clear dialog:** use the paper-card `alertdialog` pattern (centered fixed overlay, safe **Hủy** first, destructive **Xóa hẳn** with icon+label+edge relief, description, focus trap/return, inert workspace) instead of inserting controls into the canvas column. Never promise undo after confirmed clear: existing `clear()` resets history.
- **Camera controls:** free-look is the default preference when `settings.camera` is absent; explicitly stored drag is preserved. Capture is always a separate state from preference. Buttons/copy reflect `locked`/`pending`/`idle`/`failed`/`unsupported`; idle prompt reads `Nhấn để xoay bằng chuột, hoặc kéo để xoay.` while locked reads `Nhấn Esc để thả chuột.`; failed/unsupported retain the drag hint. Capture button remains a 56 px target.
- **Avatar badges:** `AvatarBadge` portraits are redrawn to match the three sculpted avatars (skin/hair/hat/outfit colours and silhouettes) and remain the single source for setup and HUD.

## Stage 12 RC2 update (2026-12-15)

- **Avatar setup cards:** the native radio cards keep their labels, focus ring,
  selected outline/check and reduced-motion behavior, but host live 3D portrait
  canvases rendered from the same avatar geometry/material as the world. `App`
  composes the engine preview into the UI slot (`renderPreview`), preserving the
  `ui/` → `engine/` import boundary; `AvatarBadge` remains the flat HUD/storage
  portrait and fallback. Preview canvases are decorative (`aria-hidden`) and
  render on demand only.
- **HUD harmony:** top-right rewards and the four action buttons are visually
  merged into one paper panel with a single soft shadow and thin internal seam;
  location uses a quiet pill; reward/inventory/action type and padding are
  compacted; the objective stays the dominant warm ribbon with a thin edge and
  forest accent; the controls reminder uses lighter 1 px chrome with readable
  keycaps (all interactive HUD targets retain the approved 56 px minimum, including capture, guide and actions; locked status visible);
  minimap and Factory rail share the same translucent paper/shadow language.
  Target sizes, live regions, labels and 640×360 wrapping remain intact.
- **Character preview consistency:** the same sculpted vertex-coloured geometry
  is used in setup and gameplay; only camera framing and portrait lighting are
  preview-specific. No save fields, gameplay state or new assets were added.
