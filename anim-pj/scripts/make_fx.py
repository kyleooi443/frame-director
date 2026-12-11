"""Film-grain tiles for the Remotion overlay (own work, fixed seed).

Usage:
    python3 anim-pj/scripts/make_fx.py    # writes media/fx/grain_0.png ... grain_7.png

Each tile is 512x512 mid-grey noise; Remotion lays one per frame over the picture with
mix-blend-mode overlay, so 50% grey changes nothing and the noise adds fine grain.
"""
import os

import numpy as np
from PIL import Image, ImageFilter

OUT = "media/fx"


def main():
    os.makedirs(OUT, exist_ok=True)
    rng = np.random.default_rng(1896)
    for i in range(8):
        n = rng.normal(128, 46, (512, 512)).clip(0, 255).astype(np.uint8)
        im = Image.fromarray(n, "L").filter(ImageFilter.GaussianBlur(0.6))
        im.save(f"{OUT}/grain_{i}.png", optimize=True)
    a = np.asarray(Image.open(f"{OUT}/grain_0.png"), dtype=float)
    assert abs(a.mean() - 128) < 3, a.mean()  # mid grey on average, so the overlay keeps exposure
    print(f"{OUT}: 8 grain tiles")


if __name__ == "__main__":
    main()
