#!/usr/bin/env python3
"""Generate PNG home-screen icons (icon-180/192/512.png) for the dashboard.

Draws a sky-blue rounded square with a white calendar and a dark clock,
supersampled for smooth edges. Run from the repo root; writes PNGs next to
index.html.
"""
from PIL import Image, ImageDraw

S = 4  # supersampling factor


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def make(size):
    W = size * S
    img = Image.new("RGB", (W, W), (0, 0, 0))
    top = (56, 189, 248)     # sky blue
    bottom = (37, 99, 235)   # blue
    px = img.load()
    for y in range(W):
        c = lerp(top, bottom, y / max(W - 1, 1))
        for x in range(0, W, S):
            for dx in range(S):
                px[x + dx, y] = c
    # rounded-corner mask
    mask = Image.new("L", (W, W), 0)
    md = ImageDraw.Draw(mask)
    r = int(W * 0.22)
    md.rounded_rectangle([0, 0, W - 1, W - 1], radius=r, fill=255)
    out = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    d = ImageDraw.Draw(out)

    def R(v):
        return v * W

    # white calendar body
    cx0, cy0, cx1, cy1 = R(0.20), R(0.24), R(0.80), R(0.82)
    d.rounded_rectangle([cx0, cy0, cx1, cy1], radius=R(0.07), fill=(255, 255, 255, 255))
    # calendar header (deep blue)
    d.rounded_rectangle([cx0, cy0, cx1, R(0.40)], radius=R(0.07), fill=(30, 64, 175, 255))
    d.rectangle([cx0, R(0.33), cx1, R(0.40)], fill=(30, 64, 175, 255))
    # binder rings
    for fx in (0.32, 0.68):
        d.rounded_rectangle([R(fx) - R(0.018), R(0.17), R(fx) + R(0.018), R(0.30)],
                            radius=R(0.018), fill=(224, 242, 254, 255))
    # clock circle (black tone) bottom-right of the calendar
    kx, ky, kr = R(0.635), R(0.615), R(0.115)
    d.ellipse([kx - kr, ky - kr, kx + kr, ky + kr], fill=(11, 18, 32, 255))
    d.ellipse([kx - kr * 0.82, ky - kr * 0.82, kx + kr * 0.82, ky + kr * 0.82],
              outline=(255, 255, 255, 255), width=max(2, int(R(0.012))))
    # hands: 10:10 style -> hour to upper-left, minute to upper-right, in white
    import math
    for ang, ln, wd in ((300, 0.55, 0.030), (60, 0.72, 0.030)):
        a = math.radians(ang)
        x2 = kx + kr * ln * math.sin(a)
        y2 = ky - kr * ln * math.cos(a)
        d.line([kx, ky, x2, y2], fill=(255, 255, 255, 255), width=max(2, int(R(wd))))
    d.ellipse([kx - R(0.016), ky - R(0.016), kx + R(0.016), ky + R(0.016)],
              fill=(125, 211, 252, 255))
    return out.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    import os
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for size in (180, 192, 512):
        make(size).save(os.path.join(root, f"icon-{size}.png"))
        print("wrote", size)
