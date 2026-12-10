"""Cuts the two coastlines the film needs out of Natural Earth's ne_50m_land.geojson (public domain).

Usage: python3 scripts/coastlines.py <ne_50m_land.geojson>   Writes anim/src/film/coast.json.
"""
import json
import sys
from pathlib import Path


def clip(ring, box):
    """Keep the part of a ring inside (west, south, east, north)."""
    for axis, limit, sign in ((0, box[0], 1), (1, box[1], 1), (0, box[2], -1), (1, box[3], -1)):
        out = []
        for a, b in zip(ring, ring[1:] + ring[:1]):
            a_in, b_in = sign * (a[axis] - limit) >= 0, sign * (b[axis] - limit) >= 0
            if a_in:
                out.append(a)
            if a_in != b_in:
                k = (limit - a[axis]) / (b[axis] - a[axis])
                out.append([a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])])
        ring = out
    return ring


def simplify(points, tolerance):
    """Douglas-Peucker: drop points that lie closer than `tolerance` degrees to the line."""
    keep, stack = {0, len(points) - 1}, [(0, len(points) - 1)]
    while stack:
        i, j = stack.pop()
        (ax, ay), (bx, by) = points[i], points[j]
        length = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
        far, at = 0, None
        for n in range(i + 1, j):
            x, y = points[n]
            d = abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length if length else ((x - ax) ** 2 + (y - ay) ** 2) ** 0.5
            if d > far:
                far, at = d, n
        if far > tolerance:
            keep.add(at)
            stack += [(i, at), (at, j)]
    return [points[n] for n in sorted(keep)]


def cut(rings, box, tolerance, smallest):
    out = []
    for ring in rings:
        ring = clip([p[:2] for p in ring[:-1]], box)
        if len(ring) < 3 or max(max(p[a] for p in ring) - min(p[a] for p in ring) for a in (0, 1)) < smallest:
            continue
        ring = simplify(ring + ring[:1], tolerance)[:-1]
        if len(ring) > 2:
            out.append([[round(v, 2) for v in p] for p in ring])
    return out


def main():
    rings = []
    for f in json.loads(Path(sys.argv[1]).read_text())["features"]:
        g = f["geometry"]
        for polygon in [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]:
            rings += polygon
    coast = {"world": cut(rings, (-18, -22, 136, 76), 0.16, 0.9), "islands": cut(rings, (108, 2, 138, 22), 0.025, 0.12)}
    assert coast["world"] and coast["islands"]
    Path(__file__).parent.parent.joinpath("anim/src/film/coast.json").write_text(json.dumps(coast, separators=(",", ":")) + "\n")
    print({k: (len(v), sum(map(len, v))) for k, v in coast.items()})


main()
