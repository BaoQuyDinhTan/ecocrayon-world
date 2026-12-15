"""Compose RC2 before/after comparison sheets from the captured evidence."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path("docs/design/evidence/stage12")
BEFORE = ROOT / "before/rc2/build"
AFTER = ROOT / "after/rc2"
OUT = AFTER


def label(image: Image.Image, text: str) -> Image.Image:
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 10 + 7 * len(text), 24), fill=(38, 59, 45))
    draw.text((8, 5), text, fill=(255, 248, 231))
    return image


def fit(image: Image.Image, size: tuple[int, int]) -> Image.Image:
    image = image.convert("RGB")
    image.thumbnail(size, Image.LANCZOS)
    canvas = Image.new("RGB", size, (38, 59, 45))
    canvas.paste(image, ((size[0] - image.width) // 2, (size[1] - image.height) // 2))
    return canvas


def sheet(pairs: list[tuple[str, str, str]], columns: int, tile: tuple[int, int], filename: str, crop: tuple[int, int, int, int] | None = None) -> None:
    rows = (len(pairs) + columns - 1) // columns
    canvas = Image.new("RGB", (columns * tile[0], rows * (tile[1] + 0)), (38, 59, 45))
    for index, (name, before, after) in enumerate(pairs):
        column = index % columns
        row = index // columns
        before_image = Image.open(BEFORE / before)
        after_image = Image.open(AFTER / after)
        if crop:
            before_image = before_image.crop(crop)
            after_image = after_image.crop(crop)
        tile_pair = Image.new("RGB", tile, (38, 59, 45))
        half = (tile[0] // 2, tile[1])
        tile_pair.paste(label(fit(before_image, half), f"{name} before"), (0, 0))
        tile_pair.paste(label(fit(after_image, half), f"{name} after"), (half[0], 0))
        canvas.paste(tile_pair, (column * tile[0], row * tile[1]))
    canvas.save(OUT / filename)
    print("wrote", OUT / filename)


def main() -> None:
    setup_before = Image.open(BEFORE / "setup/avatar-setup-1280x720.png").crop((290, 70, 990, 660))
    setup_after = Image.open(AFTER / "setup/avatar-setup-1280x720.png").crop((280, 60, 1000, 670))
    pair = Image.new("RGB", (1440, 600), (38, 59, 45))
    for index, (image, text) in enumerate([(setup_before, "setup before"), (setup_after, "setup after")]):
        fitted = fit(image, (720, 600))
        pair.paste(label(fitted, text), (index * 720, 0))
    pair.save(OUT / "contact-setup-before-after.png")
    print("wrote", OUT / "contact-setup-before-after.png")

    sheet(
        [
            ("hud 1280", "hud/village-hud-1280x720.png", "hud/village-hud-1280x720.png"),
            ("hud 1920", "hud/village-hud-1920x1080.png", "hud/village-hud-1920x1080.png"),
        ],
        1,
        (2560, 720),
        "contact-hud-before-after-1280x720.png",
    )
    sheet(
        [
            ("plaza", "world/plaza-world-1280x720.png", "world/plaza-world-1280x720.png"),
            ("school", "world/school-world-1280x720.png", "world/school-world-1280x720.png"),
            ("garden", "world/garden-world-1280x720.png", "world/garden-world-1280x720.png"),
            ("factory", "world/factory-world-1280x720.png", "world/factory-world-1280x720.png"),
            ("studio", "world/studio-world-1280x720.png", "world/studio-world-1280x720.png"),
            ("gallery", "world/gallery-world-1280x720.png", "world/gallery-world-1280x720.png"),
        ],
        2,
        (1280, 360),
        "contact-world-before-after-1280x720.png",
    )
    for name in ["leaf", "cloud", "sun"]:
        sheet(
            [
                ("front", f"characters/{name}-front-1280x720.png", f"characters/{name}-front-1280x720.png"),
                ("profile", f"characters/{name}-profile-1280x720.png", f"characters/{name}-profile-1280x720.png"),
                ("back", f"characters/{name}-back-1280x720.png", f"characters/{name}-back-1280x720.png"),
                ("gameplay", f"characters/{name}-gameplay-threequarter-1280x720.png", f"characters/{name}-gameplay-threequarter-1280x720.png"),
            ],
            1,
            (900, 560),
            f"contact-{name}-before-after-1280x720.png",
            crop=(430, 160, 880, 720),
        )
    # After-only motion montage of the four walk frames for each avatar.
    tiles = []
    for name in ["leaf", "cloud", "sun"]:
        for frame in range(1, 5):
            tiles.append((name, AFTER / f"characters/sequences/{name}-walk-1280x720/frame-{frame:02d}.png"))
    motion = Image.new("RGB", (4 * 420, 3 * 420), (38, 59, 45))
    for index, (name, path) in enumerate(tiles):
        column = index % 4
        row = index // 4
        image = Image.open(path).convert("RGB").crop((400, 220, 880, 700))
        motion.paste(label(fit(image, (420, 420)), f"{name} walk {index % 4 + 1}"), (column * 420, row * 420))
    motion.save(OUT / "contact-motion-after-1280x720.png")
    print("wrote", OUT / "contact-motion-after-1280x720.png")


if __name__ == "__main__":
    main()
