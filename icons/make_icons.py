#!/usr/bin/env python3
"""Erzeugt die App-Icons (ohne Zusatzprogramme): python3 icons/make_icons.py"""
import math
import struct
import zlib
from pathlib import Path

BG = (15, 118, 110)
FG = (255, 255, 255)

# Figur im 100er-Raster: Ausfallschritt mit erhobenen Armen (Linien als Punktfolgen)
LINES = [
    [(50, 36), (49, 56)],                      # Rumpf
    [(49, 56), (68, 60), (68, 79)],            # vorderes Bein
    [(49, 56), (36, 70), (21, 80)],            # hinteres Bein
    [(50, 38), (36, 30), (41, 15)],            # Arm
    [(50, 38), (64, 30), (59, 15)],            # Arm
    [(16, 83), (84, 83)],                      # Boden
]
WIDTH = [7, 7, 7, 6, 6, 2.6]
HEAD = (50, 24, 8)


def distance(px, py, a, b):
    ax, ay = a
    bx, by = b
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy or 1)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)


def render(size):
    unit = 100 / size
    rows = bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            px, py = (x + 0.5) * unit, (y + 0.5) * unit
            d = math.hypot(px - HEAD[0], py - HEAD[1]) - HEAD[2]
            for pts, w in zip(LINES, WIDTH):
                for a, b in zip(pts, pts[1:]):
                    d = min(d, distance(px, py, a, b) - w / 2)
            cover = max(0.0, min(1.0, 0.5 - d / unit))
            rows.extend(round(b + (f - b) * cover) for b, f in zip(BG, FG))
    return bytes(rows)


def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))


for size in (180, 192, 512):
    png = (b"\x89PNG\r\n\x1a\n"
           + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(render(size), 9))
           + chunk(b"IEND", b""))
    (Path(__file__).parent / f"icon-{size}.png").write_bytes(png)
