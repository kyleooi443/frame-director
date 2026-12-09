"""Turn Natural Earth GeoJSON (public domain) into small SVG path data for the Remotion maps.

Usage:
    python3 scripts/build_maps.py    # reads media/natural_earth/*.geojson, writes anim/src/maps/data.json

Each map is a 1920x1080 frame in a simple equirectangular projection (x scaled by cos(latitude)).
"""
import json
import math

NE = "media/natural_earth/"
OUT = "anim/src/maps/data.json"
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
    "route": {"Manila": (120.98, 14.6), "Singapore": (103.85, 1.29), "Suez": (32.55, 29.97),
              "Barcelona": (2.17, 41.39), "Madrid": (-3.7, 40.42)},
    "philippines": {"Manila": (120.98, 14.6), "Dapitan": (123.424, 8.655)},
}
# Walking line along the south shore of Laguna de Bay (towns on the old road), Calamba to Santa Cruz.
WALK = [(121.165, 14.212), (121.241, 14.169), (121.285, 14.183), (121.328, 14.225), (121.367, 14.233), (121.416, 14.281)]
# 1882 voyage: Manila, Singapore, Colombo, Aden, Suez Canal, Naples, Marseille, then by train to Barcelona and Madrid.
VOYAGE = [(120.98, 14.6), (114.5, 9.5), (103.85, 1.29), (101.0, 2.8), (95.3, 6.0), (79.85, 6.93), (60.0, 12.0),
          (45.03, 12.8), (43.4, 12.6), (38.5, 20.0), (32.55, 29.97), (32.3, 31.26), (24.0, 34.3), (15.8, 37.5),
          (14.27, 40.85), (9.4, 41.3), (5.37, 43.3), (2.17, 41.39)]
TRAIN = [(2.17, 41.39), (-0.9, 41.65), (-3.7, 40.42)]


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
            d["walk"] = line(WALK, p)
        elif name == "route":
            d["land"] = layer(c50, p, lambda f: not ph(f))
            d["highlight"] = layer(c50, p, ph) + layer(c50, p, lambda f: f["properties"].get("ADM0_A3") == "ESP")
            d["voyage"], d["train"] = line(VOYAGE, p), line(TRAIN, p)
        else:
            d["land"] = layer(c10, p, lambda f: not ph(f))
            d["highlight"] = layer(c10, p, ph)
            d["mindanao"] = layer(prov, p, lambda f: f["properties"].get("name") in ("Zamboanga del Norte",))
            d["exile"] = line([PLACES[name]["Manila"], (121.6, 11.0), PLACES[name]["Dapitan"]], p)
        data[name] = d
        print(name, {k: (len(v) if isinstance(v, list) else len(v)) for k, v in d.items()})
    json.dump(data, open(OUT, "w"), separators=(",", ":"))


if __name__ == "__main__":
    lon0 = proj("route")(57.0, 24.0)
    assert abs(lon0[0] - W / 2) < 1e-6 and abs(lon0[1] - H / 2) < 1e-6  # centre maps to frame centre
    main()
