"""Turn Natural Earth GeoJSON (public domain) into small SVG path data for the Remotion maps.

Usage:
    python3 anim-pj/scripts/build_maps.py    # reads media/natural_earth/*.geojson, writes anim-pj/src/maps/data.json

Each map is a 1920x1080 frame in a simple equirectangular projection (x scaled by cos(latitude)).
"""
import json
import math

NE = "media/natural_earth/"
OUT = "anim-pj/src/maps/data.json"
W, H = 1920, 1080

MAPS = {
    # name: (centre lon, centre lat, degrees of longitude across the frame)
    "laguna": (121.25, 14.3, 0.95),
    "route": (57.0, 24.0, 150.0),
    "philippines": (122.0, 12.4, 22.0),
}
PLACES = {
    "laguna": {"Manila": (120.98, 14.6), "Calamba": (121.165, 14.212), "Santa Cruz": (121.416, 14.281),
               "Los Baños": (121.241, 14.169)},
    "route": {"Manila": (120.98, 14.6), "Singapore": (103.85, 1.29), "Colombo": (79.86, 6.93), "Aden": (45.03, 12.8),
              "Suez": (32.55, 29.97), "Naples": (14.25, 40.85), "Marseille": (5.37, 43.3),
              "Barcelona": (2.17, 41.39), "Madrid": (-3.7, 40.42)},
    "philippines": {"Manila": (120.98, 14.6), "Dapitan": (123.424, 8.655), "Luzon": (121.25, 16.9),
                    "Mindanao": (125.1, 7.55)},
}
# Walking line on the road along the south shore of Laguna de Bay, Calamba to Santa Cruz
# (Los Baños, Bay, Calauan side, Victoria, Pila). Kept inland of the lake outline: check_route() asserts it.
WALK = [(121.165, 14.212), (121.185, 14.181), (121.215, 14.166), (121.245, 14.169), (121.285, 14.170),
        (121.315, 14.180), (121.340, 14.205), (121.360, 14.232), (121.380, 14.252), (121.400, 14.268), (121.416, 14.281)]
# 1882 voyage by sea: Manila, Singapore, Point de Galle and Colombo, Aden, the Suez Canal, Port Said, Naples,
# Marseille. Then by train to Barcelona. Points are kept at sea: check_route() asserts it.
VOYAGE = [(120.98, 14.6), (120.55, 14.45), (119.6, 13.2), (116.5, 10.4), (111.5, 6.0), (107.4, 2.2), (104.6, 1.15),
          (103.85, 1.2), (101.6, 2.5), (98.6, 5.4), (94.5, 6.4), (86.0, 5.6), (80.25, 5.7), (79.62, 6.4), (79.5, 6.95), (77.5, 7.7),
          (73.0, 9.2), (60.0, 12.6), (51.0, 12.6), (45.0, 12.6), (43.35, 12.6), (41.0, 15.6), (37.6, 21.3), (34.6, 26.6),
          (33.1, 28.8), (32.55, 29.93), (32.35, 30.6), (32.3, 31.3), (29.0, 33.1), (24.5, 34.5), (19.5, 36.2),
          (16.4, 37.55), (15.6, 37.95), (15.63, 38.25), (15.0, 39.6), (14.25, 40.75), (12.4, 40.9), (9.7, 41.28),
          (8.5, 41.2), (7.4, 42.4), (6.3, 42.95), (5.37, 43.25)]
# Narrow straits (Suez Canal, Messina, Singapore) that Natural Earth 1:50m draws closed or too thin: the route may cross land inside these boxes (lon, lat).
STRAITS = [((32.2, 29.85), (32.7, 31.35)), ((15.45, 38.0), (15.8, 38.35)), ((103.6, 1.0), (104.7, 1.45))]
TRAIN = [(5.37, 43.3), (3.88, 43.61), (2.9, 42.7), (3.16, 42.43), (2.82, 41.98), (2.17, 41.39)]
TRAIN_MADRID = [(2.17, 41.39), (0.62, 41.62), (-0.88, 41.65), (-2.4, 41.2), (-3.7, 40.42)]
# 1892 deportation by steamer: Manila Bay, west of Mindoro, the Sulu Sea, Dapitan.
EXILE = [(120.98, 14.6), (120.62, 14.42), (120.42, 13.9), (120.25, 13.0), (120.55, 12.1), (121.2, 11.0),
         (122.0, 9.9), (122.7, 9.05), (123.2, 8.72), (123.424, 8.66)]


def smooth(pts, step=3.0, tension=0.5):
    """Catmull-Rom spline through pts (pixels), resampled every `step` px. Returns a list of (x, y)."""
    P = [pts[0]] + list(pts) + [pts[-1]]
    dense = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        n = max(2, int(math.dist(p1, p2) / 2))
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            # cubic Hermite with Catmull-Rom tangents
            dense.append(tuple((2 * t3 - 3 * t2 + 1) * p1[j] + (t3 - 2 * t2 + t) * (p2[j] - p0[j]) * tension
                               + (-2 * t3 + 3 * t2) * p2[j] + (t3 - t2) * (p3[j] - p1[j]) * tension for j in (0, 1)))
    dense.append(tuple(pts[-1]))
    out, carry = [dense[0]], 0.0
    for a, b in zip(dense, dense[1:]):
        seg = math.dist(a, b)
        d = step - carry
        while d <= seg:
            out.append((a[0] + (b[0] - a[0]) * d / seg, a[1] + (b[1] - a[1]) * d / seg))
            d += step
        carry = seg - (d - step)
    out.append(tuple(dense[-1]))
    return out


def inside(pt, poly):
    """Ray-casting point-in-polygon; poly is a list of (x, y)."""
    x, y, hit = pt[0], pt[1], False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            hit = not hit
    return hit


def check_route(pts, polys, want_inside, skip, name, allow=()):
    """Every point beyond `skip` px of the ends, outside the `allow` boxes (pixels), must be inside (or outside) the polygons."""
    free = lambda q: any(a[0] <= q[0] <= b[0] and b[1] <= q[1] <= a[1] for a, b in allow)
    bad = [i for i, q in enumerate(pts)
           if math.dist(q, pts[0]) > skip and math.dist(q, pts[-1]) > skip and not free(q)
           and any(inside(q, pl) for pl in polys) != want_inside]
    assert not bad, f"{name}: {len(bad)} points on the wrong side, first at {pts[bad[0]]}"


def ring_px(features, p, keep=lambda f: True):
    out = []
    for f in features:
        if keep(f):
            out += [[p(*c[:2]) for c in r] for r in rings(f["geometry"])]
    return out


def proj(name):
    lon0, lat0, span = MAPS[name]
    k = W / (span * math.cos(math.radians(lat0)))
    return lambda lon, lat: (W / 2 + (lon - lon0) * math.cos(math.radians(lat0)) * k, H / 2 - (lat - lat0) * k)


def rings(geom):
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    for poly in polys:
        yield from poly


def path(ring, p, margin=200):
    pts = [p(*c[:2]) for c in ring]
    if all(x < -margin or x > W + margin for x, _ in pts) or all(y < -margin or y > H + margin for _, y in pts):
        return None
    out, last = [], None
    for x, y in pts:
        if last is None or abs(x - last[0]) + abs(y - last[1]) > 1.5:
            out.append(f"{x:.1f},{y:.1f}")
            last = (x, y)
    return "M" + "L".join(out) + "Z" if len(out) > 2 else None


def layer(features, p, keep=lambda f: True):
    out = []
    for f in features:
        if keep(f):
            out += [d for r in rings(f["geometry"]) if (d := path(r, p))]
    return out


def line(coords, p):
    return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in (p(*c) for c in coords))


def route(coords, p):
    """Smoothed, evenly resampled route: SVG path data plus the points (for the moving head and camera)."""
    pts = smooth([p(*c) for c in coords])
    return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pts), [[round(x, 1), round(y, 1)] for x, y in pts]


def main():
    c10 = json.load(open(NE + "ne_10m_admin_0_countries.geojson"))["features"]
    c50 = json.load(open(NE + "ne_50m_admin_0_countries.geojson"))["features"]
    lakes = json.load(open(NE + "ne_10m_lakes.geojson"))["features"]
    prov = json.load(open(NE + "ne_10m_admin_1_states_provinces.geojson"))["features"]
    ph = lambda f: f["properties"].get("ADM0_A3") == "PHL"
    data = {}
    for name in MAPS:
        p = proj(name)
        d = {"places": {k: [round(v, 1) for v in p(*c)] for k, c in PLACES[name].items()}}
        if name == "laguna":
            d["land"] = layer(c10, p, ph)
            d["lakes"] = layer(lakes, p)
            d["laguna"] = layer(prov, p, lambda f: f["properties"].get("name") == "Laguna")
            d["walk"], d["walk_pts"] = route(WALK, p)
            check_route(d["walk_pts"], ring_px(lakes, p), False, 0, "walk (in the lake)")
            check_route(d["walk_pts"], ring_px(c10, p, ph), True, 0, "walk (off land)")
        elif name == "route":
            d["land"] = layer(c50, p, lambda f: not ph(f))
            d["highlight"] = layer(c50, p, ph) + layer(c50, p, lambda f: f["properties"].get("ADM0_A3") == "ESP")
            d["voyage"], d["voyage_pts"] = route(VOYAGE, p)
            d["train"], d["train_pts"] = route(TRAIN, p)
            d["madrid"], d["madrid_pts"] = route(TRAIN_MADRID, p)
            check_route(d["voyage_pts"], ring_px(c50, p), False, 10, "voyage (on land)", [(p(*a), p(*b)) for a, b in STRAITS])
        else:
            d["land"] = layer(c10, p, lambda f: not ph(f))
            d["highlight"] = layer(c10, p, ph)
            d["mindanao"] = layer(prov, p, lambda f: f["properties"].get("name") in ("Zamboanga del Norte",))
            d["exile"], d["exile_pts"] = route(EXILE, p)
            check_route(d["exile_pts"], ring_px(c10, p), False, 20, "exile (on land)")
        data[name] = d
        print(name, {k: (len(v) if isinstance(v, list) else len(v)) for k, v in d.items()})
    json.dump(data, open(OUT, "w"), separators=(",", ":"))


if __name__ == "__main__":
    lon0 = proj("route")(57.0, 24.0)
    assert abs(lon0[0] - W / 2) < 1e-6 and abs(lon0[1] - H / 2) < 1e-6  # centre maps to frame centre
    main()
