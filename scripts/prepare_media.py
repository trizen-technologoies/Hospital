"""Builds every web-ready media file for the Ellery site.

Sources (never edited):
  media/images/p1-cardiac.png ... p6-critical.png   the six consultant portraits (ChatGPT, 2:3)
  media/images/h0-dawn.png ... h4-dusk.png          the hospital: outside at dawn, the atrium, a
                                                    consultation, a patient room, outside at dusk
  media/images/c1-heart.png ... c6-critical.png     the six centres of excellence

Output (rebuilt from scratch each run, never edit by hand):
  public/media/stills/  every photo, graded to match, in a large and a small size
  public/media/faces/   small square portraits of the six consultants, for the booking, the live
                        board and the patient services side

Needs Python with numpy, Pillow and scipy.
Run with:  npm run media

The opening film
----------------
The site opens on three of the photos (dawn, the atrium, the consultation) while the film is being
made. When media/source/v1-opening.mp4 is final, the film steps from the Strop demo's script (the
sparkle removal and the frame export) come across here, and src/hero/ swaps the photos for it.

The stills
----------
Every still gets the same light grade (a touch more contrast, a little less saturation, slightly
warmer highlights), so photos made one at a time sit together as one shoot.
"""

from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "media" / "images"
OUT = ROOT / "public" / "media"

# The stills: source name (also the output name), large width, small width.
STILLS = [
    ("p1-cardiac", 1024, 560),
    ("p2-neuro", 1024, 560),
    ("p3-cancer", 1024, 560),
    ("p4-ortho", 1024, 560),
    ("p5-maternity", 1024, 560),
    ("p6-critical", 1024, 560),
    ("h0-dawn", 1536, 900),
    ("h1-atrium", 1536, 900),
    ("h2-consultation", 1536, 900),
    ("h3-room", 1536, 900),
    ("h4-dusk", 1536, 900),
    ("c1-heart", 1536, 900),
    ("c2-neuro", 1536, 900),
    ("c3-cancer", 1536, 900),
    ("c4-ortho", 1536, 900),
    ("c5-maternity", 1536, 900),
    ("c6-critical", 1536, 900),
]

# The six portraits share one framing, so one square holds each face: left, top, right, bottom.
FACES = {
    "p1-cardiac": "osei",
    "p2-neuro": "mehra",
    "p3-cancer": "whitcombe",
    "p4-ortho": "hadley",
    "p5-maternity": "adebayo",
    "p6-critical": "wu",
}
FACE_BOX = (246, 236, 734, 724)


def grade(picture):
    """The house grade: a touch more contrast, a little less saturation, warmer highlights."""
    rgb = np.asarray(picture, np.float32) / 255
    s = rgb * rgb * (3 - 2 * rgb)
    rgb = rgb * 0.9 + s * 0.1
    lum = (rgb * [0.2126, 0.7152, 0.0722]).sum(-1, keepdims=True)
    rgb = lum + (rgb - lum) * 0.95
    rgb = rgb + lum * [0.012, 0.004, -0.012]
    return Image.fromarray(np.clip(rgb * 255 + 0.5, 0, 255).astype(np.uint8))


def save_webp(picture, target, width, quality):
    height = round(picture.height * width / picture.width)
    picture.resize((width, height), Image.LANCZOS).save(target, "WEBP", quality=quality, method=6)


def build_stills(stills_dir, faces_dir):
    for name, large, small in STILLS:
        picture = grade(Image.open(IMAGES / f"{name}.png").convert("RGB"))
        save_webp(picture, stills_dir / f"{name}.webp", min(large, picture.width), 84)
        save_webp(picture, stills_dir / f"{name}-sm.webp", small, 80)
        if name in FACES:
            save_webp(picture.crop(FACE_BOX), faces_dir / f"{FACES[name]}.webp", 256, 84)
        print(f"  {name}")


def empty(folder):
    """Empties a folder (rather than deleting it, which Windows refuses while it is open somewhere)."""
    folder.mkdir(parents=True, exist_ok=True)
    for item in folder.iterdir():
        if item.is_dir():
            empty(item)
            try:
                item.rmdir()
            except OSError:
                pass  # in use somewhere: leave the empty folder
        else:
            item.unlink()


def main():
    empty(OUT)
    stills_dir, faces_dir = OUT / "stills", OUT / "faces"
    for folder in (stills_dir, faces_dir):
        folder.mkdir(parents=True, exist_ok=True)
    print("Stills")
    build_stills(stills_dir, faces_dir)
    total = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file())
    print(f"Done: {total / 1e6:.1f} MB in public/media")


if __name__ == "__main__":
    main()
