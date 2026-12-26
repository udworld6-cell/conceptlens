#!/usr/bin/env python3
"""Generate ConceptLens PWA icons (PNG) with only the Python standard library.

Design: indigo-to-sky rounded tile, white magnifier ring + handle, amber dot.
Run: python3 tools/make_icons.py
"""
import math
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ICONS = ROOT / "icons"

TOP = (99, 102, 241)      # #6366f1
BOTTOM = (14, 165, 233)   # #0ea5e9
WHITE = (255, 255, 255)
AMBER = (253, 230, 138)   # #fde68a

# Shapes in normalized coordinates (0..1)
LENS_C = (0.46, 0.46)
RING_OUT = 0.205
RING_IN = 0.138
DOT_R = 0.050
HANDLE_A = (0.595, 0.595)
HANDLE_B = (0.745, 0.745)
HANDLE_R = 0.048


def clamp(v, lo, hi):
    return lo if v < lo else hi if v > hi else v


def rounded_rect_inside(x, y, radius):
    # Signed distance to a rounded rect covering [0,1]^2
    dx = max(radius - x, 0.0, x - (1.0 - radius))
    dy = max(radius - y, 0.0, y - (1.0 - radius))
    if dx > 0 and dy > 0:
        return (dx * dx + dy * dy) <= radius * radius
    return 0.0 <= x <= 1.0 and 0.0 <= y <= 1.0


def seg_dist(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy), 0.0, 1.0)
    cx, cy = ax + t * vx, ay + t * vy
    return math.hypot(px - cx, py - cy)


def blend(dst, src, cov):
    return (
        dst[0] + (src[0] - dst[0]) * cov,
        dst[1] + (src[1] - dst[1]) * cov,
        dst[2] + (src[2] - dst[2]) * cov,
    )


def render(size, maskable=False, ss=4):
    img = bytearray(size * size * 4)
    radius = 0.225
    for py in range(size):
        for px in range(size):
            r_acc = g_acc = b_acc = a_acc = 0.0
            for sy in range(ss):
                for sx in range(ss):
                    x = (px + (sx + 0.5) / ss) / size
                    y = (py + (sy + 0.5) / ss) / size
                    if maskable:
                        inside_bg = 0.0 <= x <= 1.0 and 0.0 <= y <= 1.0
                    else:
                        inside_bg = rounded_rect_inside(x, y, radius)
                    if not inside_bg:
                        continue
                    t = clamp((x + y) / 2.0, 0.0, 1.0)
                    col = (
                        TOP[0] + (BOTTOM[0] - TOP[0]) * t,
                        TOP[1] + (BOTTOM[1] - TOP[1]) * t,
                        TOP[2] + (BOTTOM[2] - TOP[2]) * t,
                    )
                    # soft inner glow in the top-left corner
                    glow = max(0.0, 1.0 - math.hypot(x - 0.18, y - 0.16) / 0.55) * 0.18
                    col = blend(col, WHITE, glow)
                    # handle
                    if seg_dist(x, y, *HANDLE_A, *HANDLE_B) <= HANDLE_R:
                        col = WHITE
                    # ring
                    d = math.hypot(x - LENS_C[0], y - LENS_C[1])
                    if RING_IN <= d <= RING_OUT:
                        col = WHITE
                    # amber dot
                    if d <= DOT_R:
                        col = AMBER
                    r_acc += col[0]
                    g_acc += col[1]
                    b_acc += col[2]
                    a_acc += 1.0
            i = (py * size + px) * 4
            n = ss * ss
            if a_acc > 0:
                img[i] = int(round(r_acc / a_acc))
                img[i + 1] = int(round(g_acc / a_acc))
                img[i + 2] = int(round(b_acc / a_acc))
                img[i + 3] = int(round(255 * a_acc / n))
            else:
                img[i:i + 4] = b"\x00\x00\x00\x00"
    return bytes(img)


def write_png(path, size, rgba):
    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    raw = bytearray()
    stride = size * 4
    for y in range(size):
        raw.append(0)
        raw.extend(rgba[y * stride:(y + 1) * stride])
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="ConceptLens">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6366f1"/>
      <stop offset="1" stop-color="#0ea5e9"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <circle cx="236" cy="236" r="88" fill="none" stroke="#ffffff" stroke-width="34"/>
  <line x1="305" y1="305" x2="381" y2="381" stroke="#ffffff" stroke-width="49" stroke-linecap="round"/>
  <circle cx="236" cy="236" r="26" fill="#fde68a"/>
</svg>
"""


def main():
    ICONS.mkdir(parents=True, exist_ok=True)
    for size, name, maskable in [
        (192, "icon-192.png", False),
        (512, "icon-512.png", False),
        (512, "icon-maskable-512.png", True),
    ]:
        write_png(ICONS / name, size, render(size, maskable=maskable))
        print("wrote", (ICONS / name).relative_to(ROOT))
    (ICONS / "icon.svg").write_text(SVG, encoding="utf-8")
    print("wrote icons/icon.svg")


if __name__ == "__main__":
    main()
