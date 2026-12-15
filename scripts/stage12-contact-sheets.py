#!/usr/bin/env python3
"""Compose Stage 12 evidence contact sheets from captured production PNGs."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
EV = ROOT / "docs/design/evidence/stage12"
AFTER = EV / "after"
BEFORE = EV / "before"


def cell(path: Path, size: tuple[int, int], label: str) -> Image.Image:
    width, height = size
    image = Image.new("RGB", (width, height + 26), "#1f2a22")
    if path.exists():
        picture = Image.open(path).convert("RGB")
        picture.thumbnail((width, height), Image.LANCZOS)
        image.paste(picture, ((width - picture.width) // 2, (height - picture.height) // 2))
    draw = ImageDraw.Draw(image)
    draw.text((8, height + 6), label, fill="#fff8e7")
    return image


def sheet(cells: list[Image.Image], columns: int, out: Path) -> None:
    if not cells:
        return
    width = max(c.width for c in cells)
    height = max(c.height for c in cells)
    rows = (len(cells) + columns - 1) // columns
    canvas = Image.new("RGB", (width * columns, height * rows), "#1f2a22")
    for index, image in enumerate(cells):
        canvas.paste(image, ((index % columns) * width, (index // columns) * height))
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out)
    print("sheet", out.relative_to(ROOT))


def main() -> None:
    views = [
        ("gameplay-back", "gameplay back"),
        ("gameplay-front", "gameplay front"),
        ("gameplay-three-quarter", "gameplay 3/4"),
        ("close-back", "close back"),
        ("close-three-quarter", "close 3/4"),
        ("close-front", "close front"),
        ("close-profile", "close profile"),
        ("close-profile-other", "close other profile"),
    ]
    for name in ("leaf", "cloud", "sun"):
        sheet(
            [cell(AFTER / f"characters/{name}-{view}-1280x720.png", (640, 360), f"{name}: {label}") for view, label in views],
            4,
            AFTER / f"characters/contact-{name}-1280x720.png",
        )
        sequence_dir = AFTER / f"characters/sequences/{name}-walk-1280x720"
        cells = []
        for frame in range(1, 5):
            cells.append(cell(sequence_dir / f"frame-{frame:02d}.png", (480, 270), f"{name} walk {frame}"))
        for frame in range(1, 3):
            cells.append(cell(sequence_dir / f"run-frame-{frame:02d}.png", (480, 270), f"{name} run {frame}"))
        sheet(cells, 6, AFTER / f"characters/contact-{name}-motion-1280x720.png")

    zones = ["village-plaza", "school", "garden", "factory", "studio", "gallery"]
    for label, base in (("before", BEFORE), ("after", AFTER)):
        sheet(
            [cell(base / f"world/{zone}-1280x720.png", (640, 360), f"{label}: {zone}") for zone in zones],
            3,
            EV / f"contact-world-{label}-1280x720.png",
        )

    sheet(
        [cell(AFTER / f"signs/sign-{zone}-close-1280x720.png", (640, 360), f"{zone}: close-up") for zone in ("school", "garden", "factory", "studio", "gallery")]
        + [cell(AFTER / f"signs/sign-{zone}-normal-1280x720.png", (640, 360), f"{zone}: normal") for zone in ("school", "garden", "factory", "studio", "gallery")],
        5,
        EV / "contact-signs-1280x720.png",
    )

    corner_frames = [cell(AFTER / f"factory/factory-corner-reported-frame-{frame:02d}-1280x720.png", (640, 360), f"reported corner orbit {frame}") for frame in range(1, 7)]
    sheet(corner_frames, 3, EV / "contact-factory-corner-1280x720.png")


if __name__ == "__main__":
    main()
