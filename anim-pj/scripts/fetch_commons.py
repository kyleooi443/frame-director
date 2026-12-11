"""Search and download Wikimedia Commons files, and log each download in licenses.csv.

Usage:
    python3 anim-pj/scripts/fetch_commons.py search "Teodora Alonso" [--limit 8]
    python3 anim-pj/scripts/fetch_commons.py get "File:Teodora Alonso.jpg" media/archival/act1/teodora.jpg [--width 2400]

`get` refuses any file whose Commons license is not public domain, CC0 or CC-BY (no SA, NC or ND),
then appends a row to licenses.csv. Standard library only; runs on Mac, Windows and Linux.
"""
import argparse
import csv
import datetime
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "frame-director-school-project/0.1 (educational video draft)"}
LICENSES = "licenses.csv"


def fetch(url, tries=6):
    """GET with backoff: Commons answers 429 when asked too fast."""
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or i == tries - 1:
                raise
            time.sleep(int(e.headers.get("Retry-After") or 0) or 5 * 2 ** i)


def api(**params):
    params |= {"format": "json", "formatversion": "2"}
    return json.loads(fetch(API + "?" + urllib.parse.urlencode(params)))


def clean(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def meta(page):
    ii = page["imageinfo"][0]
    em = ii.get("extmetadata", {})
    lic = clean(em.get("LicenseShortName", {}).get("value", ""))
    return {
        "title": page["title"],
        "license": lic,
        "artist": clean(em.get("Artist", {}).get("value", ""))[:120],
        "date": clean(em.get("DateTimeOriginal", {}).get("value", ""))[:40],
        "size": f'{ii.get("width")}x{ii.get("height")}',
        "page": ii.get("descriptionurl", ""),
        "thumb": ii.get("thumburl") or ii.get("url"),
        "ok": allowed(lic),
    }


def allowed(lic):
    l = lic.lower()
    if re.search(r"\b(sa|nc|nd|gfdl|fair use|copyrighted)\b", l):
        return False
    return l.startswith(("public domain", "pd", "cc0", "cc by", "cc-by", "no restrictions"))


def info(titles, width, page=None):
    size = {"iiurlparam": f"page{page}-{width}px"} if page else {"iiurlwidth": width}
    data = api(action="query", titles="|".join(titles), prop="imageinfo",
               iiprop="url|size|extmetadata", **size)
    return [meta(p) for p in data["query"]["pages"] if "imageinfo" in p]


def search(q, limit):
    data = api(action="query", generator="search", gsrsearch=q, gsrnamespace=6, gsrlimit=limit,
               prop="imageinfo", iiprop="url|size|extmetadata", iiurlwidth=320)
    pages = data.get("query", {}).get("pages", [])
    return [meta(p) for p in sorted(pages, key=lambda p: p.get("index", 0)) if "imageinfo" in p]


def get(title, dest, width, page=None):
    m = info([title], width, page)
    if not m:
        sys.exit(f"not found: {title}")
    m = m[0]
    if not m["ok"]:
        sys.exit(f"refused, license not PD/CC0/CC-BY: {title} ({m['license']})")
    data = fetch(m["thumb"])
    os.makedirs(os.path.dirname(dest) or ".", exist_ok=True)
    with open(dest, "wb") as f:
        f.write(data)
    with open(LICENSES, newline="", encoding="utf-8") as f:
        rows = list(csv.reader(f))
    rows = [r for r in rows if r and r[0] != dest]  # re-download replaces the old row
    rows.append([dest, "image", m["page"], m["artist"], m["license"],
                 datetime.date.today().isoformat(), f'Wikimedia Commons {m["title"]}{f" page {page}" if page else ""}; {m["date"]}'])
    with open(LICENSES, "w", newline="", encoding="utf-8") as f:
        csv.writer(f).writerows(rows)
    print(f"ok {dest} [{m['license']}]")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("search"); s.add_argument("query"); s.add_argument("--limit", type=int, default=8)
    g = sub.add_parser("get"); g.add_argument("title"); g.add_argument("dest"); g.add_argument("--width", type=int, default=2400)
    g.add_argument("--page", type=int, help="page number, for PDF and DjVu files")
    a = ap.parse_args()
    if a.cmd == "search":
        for m in search(a.query, a.limit):
            print(f"{'OK ' if m['ok'] else '-- '}{m['license'][:22]:22} {m['size']:>11}  {m['title']}  | {m['date'][:20]}")
    else:
        get(a.title, a.dest, a.width, a.page)

# self-check: python3 -c "import sys; sys.path.insert(0,'scripts'); import fetch_commons as f; f._check()"
def _check():
    assert allowed("Public domain") and allowed("PD-US") and allowed("CC BY 4.0") and allowed("CC0")
    assert not allowed("CC BY-SA 4.0") and not allowed("CC BY-NC 2.0") and not allowed("GFDL") and not allowed("")
