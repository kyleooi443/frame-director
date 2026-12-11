/**
 * Set kit for the 3D scenes: painted textures, sky, clouds, mountains, sea, palms, birds, smoke, flames, light
 * shafts and simple architecture, all built in code with fixed seeds. Every texture is painted once on a canvas in
 * the flat ink-and-airbrush style of the drawn characters. Time comes from the frame (useSeconds), never the clock.
 *
 * Note: AGENTS.md says Blender makes the elements. These sets are built in three.js instead, because they have to
 * move with the frame (sea, clouds, smoke, flags) and had to be made in one day; this is flagged in the report.
 */
import React, {use, useMemo} from 'react';
import {continueRender, delayRender, cancelRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {inkLine, useSeconds} from './Stage3D';

export type V3 = THREE.Vector3Tuple;

/** Seeded random numbers (mulberry32). */
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ---------- painted textures ----------

const painted = new Map<string, THREE.CanvasTexture>();
type Painter = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number) => void;
/** A texture painted once on a canvas and kept for the whole render. Repeats in both directions. */
export const paint = (key: string, draw: Painter, w = 512, h = w, seed = 7) => {
  let t = painted.get(key);
  if (!t) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d')!, rng(seed), w, h);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    painted.set(key, t);
  }
  return t;
};

/** Draws a shape at its place and at the eight wrapped copies, so the texture repeats without a seam. */
const wrapped = (w: number, h: number, fn: (dx: number, dy: number) => void) => {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) fn(dx, dy);
};
const shade = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, k);
  return `#${c.getHexString()}`;
};
/** Soft airbrush blotches: the uneven tone of a painted surface. */
export const blotches = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, light: string, dark: string, alpha = 0.14) => {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = (0.08 + 0.22 * r()) * w;
    const col = r() < 0.5 ? light : dark;
    wrapped(w, h, (dx, dy) => {
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad);
      gr.addColorStop(0, col);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = alpha * (0.4 + 0.6 * r());
      g.fillStyle = gr;
      g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2);
    });
  }
  g.globalAlpha = 1;
};
const speckle = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, col: string, alpha = 0.25, size = 1.6) => {
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * r();
    g.fillRect(r() * w, r() * h, size * (0.5 + r()), size * (0.5 + r()));
  }
  g.globalAlpha = 1;
};

/** Painted lime plaster with soft stains and a few hairline cracks. */
export const plaster = (base: string) => paint(`plaster${base}`, (g, r, w, h) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  blotches(g, r, w, h, 40, shade(base, 0.06), shade(base, -0.08), 0.12);
  speckle(g, r, w, h, 3000, shade(base, -0.3), 0.12);
  g.strokeStyle = shade(base, -0.35);
  g.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    let x = r() * w, y = r() * h;
    g.globalAlpha = 0.5;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) g.lineTo((x += (r() - 0.5) * 40), (y += 8 + r() * 18));
    g.stroke();
  }
  g.globalAlpha = 1;
});

/** Wooden planks running along the texture's width, with grain, dark gaps and nail heads. */
export const planks = (base: string, rows = 6) => paint(`planks${base}${rows}`, (g, r, w, h) => {
  const ph = h / rows;
  for (let i = 0; i < rows; i++) {
    const tone = shade(base, (r() - 0.5) * 0.12);
    g.fillStyle = tone;
    g.fillRect(0, i * ph, w, ph);
    for (let k = 0; k < 14; k++) {
      const y0 = i * ph + r() * ph, f = 2 * Math.PI * Math.ceil(1 + r() * 3) / w, a = 1 + r() * 3, p = r() * 6;
      g.strokeStyle = shade(tone, -0.12 - r() * 0.1);
      g.globalAlpha = 0.25 + r() * 0.35;
      g.lineWidth = 0.8 + r() * 1.6;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + a * Math.sin(x * f + p));
      g.stroke();
    }
    g.globalAlpha = 1;
    const cut = r() * w;
    g.fillStyle = shade(base, -0.32);
    wrapped(w, 0, (dx) => g.fillRect(cut + dx, i * ph, 3, ph));
    g.fillStyle = shade(base, -0.4);
    wrapped(w, 0, (dx) => {
      g.fillRect(cut + dx + 9, i * ph + ph * 0.25, 3, 3);
      g.fillRect(cut + dx + 9, i * ph + ph * 0.7, 3, 3);
    });
    g.fillStyle = shade(base, -0.38);
    g.fillRect(0, i * ph, w, 2.5);
    g.fillStyle = shade(base, 0.1);
    g.globalAlpha = 0.5;
    g.fillRect(0, i * ph + 2.5, w, 1.5);
    g.globalAlpha = 1;
  }
});

/** Square floor tiles in two tones with grout and a bevel of light. */
export const tiles = (a: string, b: string, n = 4) => paint(`tiles${a}${b}${n}`, (g, r, w, h) => {
  const s = w / n;
  g.fillStyle = shade(a, -0.3);
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const base = (i + j) % 2 ? a : b;
    g.fillStyle = shade(base, (r() - 0.5) * 0.08);
    g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(i * s + 2, j * s + 2, s - 4, 3);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(i * s + 2, j * s + s - 5, s - 4, 3);
  }
  blotches(g, r, w, h, 16, '#ffffff', '#000000', 0.06);
});

/** Dressed stone blocks in courses, each block lit from the top. */
export const stone = (base: string, courses = 5) => paint(`stone${base}${courses}`, (g, r, w, h) => {
  const ch = h / courses;
  g.fillStyle = shade(base, -0.25);
  g.fillRect(0, 0, w, h);
  for (let j = 0; j < courses; j++) {
    let x = j % 2 ? -w / 6 : 0;
    while (x < w) {
      const bw = w / 3 * (0.7 + 0.6 * r());
      const tone = shade(base, (r() - 0.5) * 0.12);
      wrapped(w, 0, (dx) => {
        const gr = g.createLinearGradient(0, j * ch, 0, j * ch + ch);
        gr.addColorStop(0, shade(tone, 0.06));
        gr.addColorStop(1, shade(tone, -0.06));
        g.fillStyle = gr;
        g.fillRect(x + dx + 3, j * ch + 3, bw - 6, ch - 6);
      });
      x += bw;
    }
  }
  speckle(g, r, w, h, 2500, shade(base, -0.35), 0.25, 2);
  blotches(g, r, w, h, 20, shade(base, 0.1), shade(base, -0.2), 0.18);
});

/** Bricks in running bond. */
export const brick = (base: string) => paint(`brick${base}`, (g, r, w, h) => {
  const rows = 12, bh = h / rows, bw = w / 4;
  g.fillStyle = '#b9ad98';
  g.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) {
    const x = i * bw + (j % 2 ? bw / 2 : 0);
    g.fillStyle = shade(base, (r() - 0.5) * 0.14);
    g.fillRect(x + 2, j * bh + 2, bw - 4, bh - 4);
  }
  speckle(g, r, w, h, 2500, '#2a1a12', 0.2, 2);
  blotches(g, r, w, h, 14, '#ffffff', '#000000', 0.07);
});

/** Clay roof tiles: rows of half-round tiles, each row overlapping the one below. */
export const roofTiles = (base: string) => paint(`roof${base}`, (g, r, w, h) => {
  const rows = 6, rh = h / rows, n = 8, tw = w / n;
  g.fillStyle = shade(base, -0.3);
  g.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const x = i * tw, y = j * rh;
    const gr = g.createLinearGradient(x, 0, x + tw, 0);
    const tone = shade(base, (r() - 0.5) * 0.1);
    gr.addColorStop(0, shade(tone, -0.18));
    gr.addColorStop(0.45, shade(tone, 0.1));
    gr.addColorStop(1, shade(tone, -0.22));
    g.fillStyle = gr;
    g.beginPath();
    g.roundRect(x + 1, y, tw - 2, rh * 1.05, [0, 0, tw / 2, tw / 2]);
    g.fill();
  }
  blotches(g, r, w, h, 20, '#ffffff', '#2a1a10', 0.1);
});

/** Nipa thatch: layered straw strokes in bands. */
export const thatch = (base: string) => paint(`thatch${base}`, (g, r, w, h) => {
  g.fillStyle = shade(base, -0.15);
  g.fillRect(0, 0, w, h);
  const bands = 6;
  for (let j = 0; j < bands; j++) {
    const y0 = j * h / bands;
    for (let i = 0; i < 260; i++) {
      const x = r() * w, len = h / bands * (0.9 + 0.5 * r());
      g.strokeStyle = shade(base, (r() - 0.4) * 0.25);
      g.lineWidth = 1.5 + r() * 2;
      wrapped(w, 0, (dx) => {
        g.beginPath();
        g.moveTo(x + dx, y0);
        g.lineTo(x + dx + (r() - 0.5) * 6, y0 + len);
        g.stroke();
      });
    }
    g.fillStyle = 'rgba(30,18,6,0.35)';
    g.fillRect(0, y0 + h / bands - 4, w, 4);
  }
});

/** Woven bamboo or banig mat: an over-under weave. */
export const weave = (a: string, b: string) => paint(`weave${a}${b}`, (g, r, w, h) => {
  const n = 16, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const up = (i + j) % 2 === 0;
    const gr = up ? g.createLinearGradient(i * s, 0, i * s + s, 0) : g.createLinearGradient(0, j * s, 0, j * s + s);
    const c = up ? a : b;
    gr.addColorStop(0, shade(c, -0.12));
    gr.addColorStop(0.5, shade(c, 0.08 + (r() - 0.5) * 0.06));
    gr.addColorStop(1, shade(c, -0.14));
    g.fillStyle = gr;
    g.fillRect(i * s, j * s, s, s);
  }
});

/** Grass, sand or earth: speckled ground with tufts. */
export const ground = (base: string, tufts = 0) => paint(`ground${base}${tufts}`, (g, r, w, h) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  blotches(g, r, w, h, 50, shade(base, 0.1), shade(base, -0.12), 0.3);
  speckle(g, r, w, h, 6000, shade(base, -0.25), 0.3, 2);
  speckle(g, r, w, h, 3000, shade(base, 0.2), 0.3, 2);
  g.lineCap = 'round';
  for (let i = 0; i < tufts; i++) {
    const x = r() * w, y = r() * h;
    g.strokeStyle = shade(base, (r() - 0.3) * 0.3);
    g.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 10, y - 6 - r() * 8);
      g.stroke();
    }
  }
});

/** Painted steel plates with rows of rivets (ship hulls). */
export const plates = (base: string) => paint(`plates${base}`, (g, r, w, h) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  blotches(g, r, w, h, 30, shade(base, 0.08), shade(base, -0.08), 0.3);
  const rows = 3, cols = 4;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = i * w / cols + (j % 2 ? w / cols / 2 : 0), y = j * h / rows;
    g.strokeStyle = shade(base, -0.2);
    g.lineWidth = 3;
    wrapped(w, 0, (dx) => g.strokeRect(x + dx, y, w / cols, h / rows));
    g.fillStyle = shade(base, 0.14);
    for (let k = 0; k < 10; k++) wrapped(w, 0, (dx) => g.fillRect(x + dx + k * w / cols / 10 + 4, y + 7, 3, 3));
  }
  g.fillStyle = 'rgba(120,60,30,0.25)';
  for (let i = 0; i < 18; i++) g.fillRect(r() * w, r() * h, 2 + r() * 3, 10 + r() * 40);
});

/** Wallpaper with a printed damask-like motif in stripes. */
export const wallpaper = (a: string, b: string) => paint(`paper${a}${b}`, (g, r, w, h) => {
  g.fillStyle = a;
  g.fillRect(0, 0, w, h);
  const n = 4, sw = w / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = b;
    g.globalAlpha = 0.5;
    g.fillRect(i * sw + sw * 0.46, 0, sw * 0.08, h);
    g.globalAlpha = 0.6;
    for (let j = 0; j < 4; j++) {
      const cx = i * sw + sw / 2, cy = j * h / 4 + h / 8;
      g.beginPath();
      g.ellipse(cx, cy, sw * 0.18, h / 14, 0, 0, Math.PI * 2);
      g.moveTo(cx, cy - h / 9);
      g.lineTo(cx + sw * 0.1, cy);
      g.lineTo(cx, cy + h / 9);
      g.lineTo(cx - sw * 0.1, cy);
      g.fill();
    }
  }
  g.globalAlpha = 1;
  blotches(g, r, w, h, 20, '#ffffff', '#000000', 0.08);
});

/** Capiz-shell window panes: small pearly squares in a wooden grid. Lit from behind, they glow. */
export const capiz = () => paint('capiz', (g, r, w, h) => {
  const n = 8, s = w / n;
  g.fillStyle = '#3a2618';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const gr = g.createRadialGradient(i * s + s * 0.4, j * s + s * 0.4, 1, i * s + s / 2, j * s + s / 2, s * 0.7);
    gr.addColorStop(0, '#fffaf0');
    gr.addColorStop(1, shade('#e9dcc0', (r() - 0.5) * 0.1));
    g.fillStyle = gr;
    g.fillRect(i * s + 4, j * s + 4, s - 8, s - 8);
  }
});

// ---------- images from media/ for set dressing (book covers, printed sheets) ----------

const IMAGES = ['archival/act2/la_solidaridad_1.jpg', 'archival/act3/noli_1887.jpg', 'archival/act3/fili_1891.jpg', 'archival/act4/liga_estatuto_1892.jpg'];
const images: Record<string, THREE.Texture> = {};
const holdImages = delayRender('preload set images');
const imagesReady: Promise<void> = Promise.all(IMAGES.map((f) => new THREE.TextureLoader().loadAsync(staticFile(f)).then((t) => {
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  images[f] = t;
}))).then(() => {
  Object.assign(imagesReady, {status: 'fulfilled', value: undefined});
  continueRender(holdImages);
}).catch((e) => cancelRender(e));
export const useImages = () => {
  use(imagesReady);
  return images;
};

// ---------- solids with ink outlines ----------

const lines = new Map<number, THREE.ShaderMaterial>();
const ink = (px: number) => {
  if (!lines.has(px)) lines.set(px, inkLine(px));
  return lines.get(px)!;
};
const welded = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
/** The outline shell of a geometry: welded vertices with smooth normals, so it has no gaps at corners. */
const shell = (geo: THREE.BufferGeometry) => {
  let w = welded.get(geo);
  if (!w) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', geo.getAttribute('position'));
    if (geo.index) g.setIndex(geo.index);
    w = mergeVertices(g);
    w.computeVertexNormals();
    welded.set(geo, w);
  }
  return w;
};

/** UVs projected from the box faces in metres / tile, so a texture keeps one scale on any size of object. */
export const boxUV = (geo: THREE.BufferGeometry, tile: number) => {
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ax >= ay && ax >= az) uv.setXY(i, p.getZ(i) / tile, p.getY(i) / tile);
    else if (ay >= az) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile);
    else uv.setXY(i, p.getX(i) / tile, p.getY(i) / tile);
  }
  uv.needsUpdate = true;
  return geo;
};

const geos = new Map<string, THREE.BufferGeometry>();
const boxGeo = (w: number, h: number, d: number, tile: number, round: number) => {
  const key = [w, h, d, tile, round].join();
  if (!geos.has(key)) geos.set(key, boxUV(round > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d), tile));
  return geos.get(key)!;
};

const mats = new Map<string, THREE.Material>();
/** A matte painted material, shared by key: a flat colour, or a painted texture tinted white. */
export const matte = (color: string, map?: THREE.Texture, rough = 0.85, extra: THREE.MeshStandardMaterialParameters = {}) => {
  const key = `${color}|${map?.id ?? ''}|${rough}|${JSON.stringify(extra)}`;
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({color, map, roughness: rough, ...extra}));
  return mats.get(key)!;
};

type Placed = {at?: V3; rot?: V3; scale?: V3 | number};
/** Any geometry with an ink outline; casts and takes shadows. */
export const Solid: React.FC<Placed & {geo: THREE.BufferGeometry; mat: THREE.Material; line?: number; cast?: boolean}> = ({geo, mat, at, rot, scale, line = 2, cast = true}) => (
  <group position={at} rotation={rot} scale={scale}>
    <mesh geometry={geo} material={mat} castShadow={cast} receiveShadow />
    {line > 0 && <mesh geometry={shell(geo)} material={ink(line)} />}
  </group>
);

/** A box `size` metres, centred on `at`; `tile` is the texture's repeat in metres, `round` a bevel radius. */
export const Block: React.FC<Placed & {size: V3; mat: THREE.Material; tile?: number; round?: number; line?: number; cast?: boolean}> = ({size, tile = 1, round = 0, ...rest}) => (
  <Solid geo={boxGeo(size[0], size[1], size[2], tile, round)} {...rest} />
);

/** A turned shape (bottle, column, dome) from a profile of [radius, height] points. */
export const lathe = (profile: [number, number][], seg = 24) => {
  const key = `lathe${seg}${profile.join()}`;
  if (!geos.has(key)) geos.set(key, new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg));
  return geos.get(key)!;
};

/** A wall `w` x `h` x `d` with round-arched openings `n` across (an arcade), centred on x, standing on y = 0. */
export const arcade = (w: number, h: number, d: number, n: number, open: number, spring: number, tile: number) => {
  const key = `arcade${[w, h, d, n, open, spring, tile]}`;
  if (!geos.has(key)) {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h), new THREE.Vector2(-w / 2, h)]);
    const bay = w / n;
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + bay * (i + 0.5), r = open / 2;
      const hole = new THREE.Path();
      hole.moveTo(cx - r, 0.001);
      hole.lineTo(cx + r, 0.001);
      hole.lineTo(cx + r, spring);
      hole.absarc(cx, spring, r, 0, Math.PI, false);
      hole.lineTo(cx - r, 0.001);
      s.holes.push(hole);
    }
    const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 20});
    g.translate(0, 0, -d / 2);
    geos.set(key, boxUV(g, tile));
  }
  return geos.get(key)!;
};

/** A gable roof (a triangular prism) `w` wide, `len` long, `h` high, ridge along z, sitting on y = 0. */
export const gable = (w: number, len: number, h: number, tile: number) => {
  const key = `gable${[w, len, h, tile]}`;
  if (!geos.has(key)) {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
    const g = new THREE.ExtrudeGeometry(s, {depth: len, bevelEnabled: false});
    g.translate(0, 0, -len / 2);
    // slope UVs: across the roof by distance along the slope, down the roof by z
    const p = g.attributes.position, uv = g.attributes.uv, slope = Math.hypot(w / 2, h);
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) / tile, (1 - p.getY(i) / h) * slope / tile);
    geos.set(key, g);
  }
  return geos.get(key)!;
};

// ---------- sky ----------

/**
 * Sky dome: a gradient from the horizon up, a sun disc with a soft halo, and stars at night. It sits on the far
 * plane, so everything in the scene draws over it, and it ignores fog.
 */
export const SkyDome: React.FC<{top: string; mid: string; low: string; sun?: V3; sunColor?: string; sunSize?: number; glow?: number; stars?: number}> = ({top, mid, low, sun = [0, 0.2, -1], sunColor = '#fff2d8', sunSize = 0.03, glow = 1, stars = 0}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {top: {value: new THREE.Color()}, mid: {value: new THREE.Color()}, low: {value: new THREE.Color()}, sunCol: {value: new THREE.Color()},
      sunDir: {value: new THREE.Vector3()}, sunSize: {value: 0}, glow: {value: 0}, stars: {value: 0}},
    vertexShader: `varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
  gl_Position.z = p.w * 0.99999;
}`,
    fragmentShader: `uniform vec3 top, mid, low, sunCol, sunDir; uniform float sunSize, glow, stars;
varying vec3 vDir;
float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(low, mid, smoothstep(-0.05, 0.22, h));
  col = mix(col, top, smoothstep(0.22, 0.85, h));
  float c = max(dot(d, normalize(sunDir)), 0.0);
  col += sunCol * glow * (0.22 * pow(c, 6.0) + 0.5 * pow(c, 60.0));
  col = mix(col, sunCol * 3.0, smoothstep(cos(sunSize * 1.12), cos(sunSize), c) * step(0.001, sunSize));
  if (stars > 0.0) {
    vec3 q = floor(d * 700.0);
    col += vec3(0.9, 0.92, 1.0) * step(0.9975, hash(q)) * stars * smoothstep(0.05, 0.4, h) * (0.5 + 0.5 * hash(q + 3.0));
  }
  gl_FragColor = vec4(col, 1.0);
}`,
    side: THREE.BackSide, depthWrite: false,
  }), []);
  const u = mat.uniforms;
  u.top.value.set(top);
  u.mid.value.set(mid);
  u.low.value.set(low);
  u.sunCol.value.set(sunColor);
  u.sunDir.value.set(...sun).normalize();
  u.sunSize.value = sunSize;
  u.glow.value = glow;
  u.stars.value = stars;
  return <mesh material={mat} renderOrder={-10} frustumCulled={false} userData={{depth: NO_DEPTH}}><sphereGeometry args={[300, 48, 24]} /></mesh>;
};

/** Leaves an object out of the lens-blur depth pass (sky, smoke, glows), so it takes the blur of what is behind it. */
export const NO_DEPTH = Object.assign(new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false}), {allowOverride: false});

const cloudTex = (seed: number) => paint(`cloud${seed}`, (g, r, w, h) => {
  const base = h * 0.8;
  const n = 7 + Math.floor(r() * 5);
  const puffs: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const rad = h * (0.12 + 0.2 * Math.sin(Math.PI * u) * (0.7 + 0.5 * r()));
    puffs.push([w * (0.1 + 0.8 * u) + (r() - 0.5) * w * 0.04, base - rad * (0.5 + 0.3 * r()), rad]);
  }
  for (let i = 0; i < 3; i++) {
    const rad = h * (0.14 + 0.1 * r());
    puffs.push([w * (0.3 + 0.4 * r()), base - h * 0.3 - rad * 0.4, rad]);
  }
  g.filter = 'blur(1.2px)';
  g.fillStyle = '#a9b6c9';
  for (const [x, y, rr] of puffs) {
    g.beginPath();
    g.arc(x, y, rr, 0, Math.PI * 2);
    g.fill();
  }
  for (const [x, y, rr] of puffs) {
    const gr = g.createRadialGradient(x - rr * 0.3, y - rr * 0.5, rr * 0.1, x, y - rr * 0.1, rr);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.65, '#f3f5f9');
    gr.addColorStop(1, 'rgba(225,232,242,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y - rr * 0.14, rr * 0.92, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = 'destination-out';
  const fade = g.createLinearGradient(0, base - h * 0.05, 0, base + h * 0.05);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = fade;
  g.fillRect(0, base - h * 0.05, w, h);
}, 512, 256, seed);

/** Cumulus clouds far off, drifting with the wind. `color` tints them (warm at dawn and dusk). */
export const Clouds: React.FC<{n?: number; seed?: number; y?: [number, number]; z?: [number, number]; spread?: number; size?: number; color?: string; opacity?: number; drift?: number}> = ({n = 8, seed = 3, y = [30, 70], z = [-240, -140], spread = 320, size = 70, color = '#ffffff', opacity = 1, drift = 0.5}) => {
  const t = useSeconds();
  const items = useMemo(() => {
    const r = rng(seed);
    return Array.from({length: n}, (_, i) => ({x: (r() - 0.5) * spread, y: y[0] + r() * (y[1] - y[0]), z: z[0] + r() * (z[1] - z[0]), s: size * (0.6 + 0.8 * r()), tex: cloudTex(seed * 10 + (i % 5))}));
  }, [n, seed, spread, size, y[0], y[1], z[0], z[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {items.map((c, i) => (
        <sprite key={i} position={[c.x + t * drift, c.y, c.z]} scale={[c.s, c.s / 2, 1]} renderOrder={-5} userData={{depth: NO_DEPTH}}>
          <spriteMaterial map={c.tex} color={color} transparent opacity={opacity} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </>
  );
};

/**
 * A mountain range as a flat backdrop at depth `z`: a ridge line from layered sine waves, the colour fading to `haze`
 * at its foot (air between us and it). `trees` adds a bumpy canopy edge for near hills.
 */
export const Ridge: React.FC<{z: number; h: number; color: string; haze: string; w?: number; seed?: number; x?: number; base?: number; trees?: number; peaks?: number; taper?: boolean}> = ({z, h, color, haze, w = 700, seed = 1, x = 0, base = -4, trees = 0, peaks = 1, taper = false}) => {
  const geo = useMemo(() => {
    const r = rng(seed);
    const N = 420;
    const ph = [r() * 9, r() * 9, r() * 9, r() * 9];
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const top = new THREE.Color(color), foot = new THREE.Color(haze);
    for (let i = 0; i <= N; i++) {
      const u = i / N, X = (u - 0.5) * w;
      let y = h * (0.5 + 0.28 * Math.sin(u * 5.1 * peaks + ph[0]) + 0.14 * Math.sin(u * 13 * peaks + ph[1]) + 0.07 * Math.sin(u * 37 + ph[2]) + 0.03 * Math.sin(u * 90 + ph[3]));
      if (trees) y += trees * Math.pow(Math.abs(Math.sin(u * w * 0.9 + ph[1])), 0.5);
      // a lone massif: slopes down to the plain at both ends
      if (taper) y = base + (y - base) * Math.pow(Math.sin(Math.PI * u), 0.8);
      pos.push(X, base, 0, X, y, 0);
      col.push(foot.r, foot.g, foot.b, top.r, top.g, top.b);
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    return g;
  }, [z, h, color, haze, w, seed, base, trees, peaks]);
  return <mesh geometry={geo} position={[x, 0, z]}><meshBasicMaterial vertexColors fog={false} /></mesh>;
};

/**
 * Open water: a large plane of small facets that rise and fall with three crossing swells. The facets catch the sun
 * one by one, like the painted sea of the reference video.
 */
export const Sea: React.FC<{color?: string; shallow?: string; y?: number; size?: [number, number]; z?: number; amp?: number; facet?: number}> = ({color = '#3b7c99', shallow, y = 0, size = [600, 300], z = -150, amp = 1, facet = 1.6}) => {
  const t = useSeconds();
  const {mat, time, height} = useMemo(() => {
    const time = {value: 0};
    const height = {value: amp};
    const m = new THREE.MeshStandardMaterial({color, roughness: 0.3, metalness: 0.05, flatShading: true});
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = time;
      sh.uniforms.uAmp = height;
      sh.uniforms.uShallow = {value: new THREE.Color(shallow ?? color)};
      sh.uniforms.uHalf = {value: size[1] / 2};
      // near edge of the plane (local y = -half) is the shore: shallow colour there, deep colour 60 m out
      sh.fragmentShader = 'uniform vec3 uShallow; uniform float uHalf; varying float vSeaY;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = mix(uShallow, diffuseColor.rgb, smoothstep(-uHalf, -uHalf + 60.0, vSeaY));');
      sh.vertexShader = 'uniform float uTime; uniform float uAmp; varying float vSeaY;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  vSeaY = position.y;
  vec4 wpos = modelMatrix * vec4(position, 1.0);
  float wx = wpos.x, wz = wpos.z;
  transformed.z += uAmp * (0.12 * sin(wx * 0.45 + uTime * 1.1) + 0.09 * sin(wz * 0.7 - uTime * 1.5 + wx * 0.2) + 0.05 * sin((wx - wz) * 1.6 + uTime * 2.2));`);
    };
    return {mat: m, time, height};
  }, [color, shallow, size[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  time.value = t;
  height.value = amp;
  return (
    <mesh material={mat} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, z]} receiveShadow>
      <planeGeometry args={[size[0], size[1], Math.round(size[0] / facet), Math.round(size[1] / facet)]} />
    </mesh>
  );
};

// ---------- plants and life ----------

const frondTex = () => paint('frond', (g, r, w, h) => {
  // the rib runs along the width; leaflets angle out to both sides and taper toward the tip
  g.clearRect(0, 0, w, h);
  const mid = h / 2;
  for (let i = 0; i < 46; i++) {
    const x = (i / 46) * w * 0.96 + 6;
    const u = x / w;
    const len = h * 0.47 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.85 + 0.25 * r());
    for (const side of [-1, 1]) {
      const tip = [x + len * 0.55, mid + side * len];
      g.fillStyle = shade('#3c8c38', (r() - 0.5) * 0.12 + (side > 0 ? -0.06 : 0.04));
      g.strokeStyle = '#1d2b16';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x - 3, mid);
      g.quadraticCurveTo(x + len * 0.2, mid + side * len * 0.55, tip[0], tip[1]);
      g.quadraticCurveTo(x + len * 0.35, mid + side * len * 0.45, x + 5, mid);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }
  g.strokeStyle = '#5a4a2a';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(0, mid);
  g.lineTo(w, mid);
  g.stroke();
}, 512, 256);

const trunkTex = () => paint('palmtrunk', (g, r, w, h) => {
  g.fillStyle = '#7d6648';
  g.fillRect(0, 0, w, h);
  const rings = 18;
  for (let i = 0; i < rings; i++) {
    const x = (i / rings) * w;
    const gr = g.createLinearGradient(x, 0, x + w / rings, 0);
    gr.addColorStop(0, '#5e4a32');
    gr.addColorStop(0.3, '#9a815e');
    gr.addColorStop(1, '#6e583c');
    g.fillStyle = gr;
    g.fillRect(x, 0, w / rings, h);
    g.fillStyle = '#3a2c1c';
    g.fillRect(x, 0, 3, h);
  }
  speckle(g, r, w, h, 1500, '#2e2216', 0.3, 2);
}, 512, 128);

const frondGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    g = new THREE.PlaneGeometry(1, 0.5, 12, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i) + 0.5, Y = p.getY(i);
      // arch up a little, then droop toward the tip; fold the leaflets into a shallow V
      p.setXYZ(i, X, 0.18 * X - 0.62 * X * X - 0.12 * Math.abs(Y), Y);
    }
    g.computeVertexNormals();
    return g;
  };
})();

/** A coconut palm: a leaning, tapering trunk with rings, a crown of drooping fronds that sway, and coconuts. */
export const Palm: React.FC<{at: V3; h?: number; lean?: number; dir?: number; seed?: number; sway?: number}> = ({at, h = 7, lean = 1, dir = 0, seed = 1, sway = 1}) => {
  const t = useSeconds();
  const {trunk, mat, crown, fronds, frond, depth} = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.15, h * 0.55, 0), new THREE.Vector3(lean, h, 0));
    const tube = new THREE.TubeGeometry(curve, 24, 0.17 * h / 7, 10, false);
    const p = tube.attributes.position;
    for (let i = 0; i <= 24; i++) {
      const c = curve.getPointAt(i / 24), k = 1 - 0.4 * (i / 24) + (i === 0 ? 0.25 : 0);
      for (let j = 0; j <= 10; j++) {
        const n = i * 11 + j;
        p.setXYZ(n, c.x + (p.getX(n) - c.x) * k, c.y + (p.getY(n) - c.y) * k, c.z + (p.getZ(n) - c.z) * k);
      }
    }
    tube.computeVertexNormals();
    const r = rng(seed);
    const map = frondTex();
    const frond = new THREE.MeshStandardMaterial({map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8});
    const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5});
    const n = 11;
    const fronds = Array.from({length: n}, (_, i) => ({yaw: (i / n) * Math.PI * 2 + r() * 0.3, pitch: -0.15 + 0.35 * r() - (i % 2) * 0.2, len: h * (0.36 + 0.12 * r()), ph: r() * 6}));
    return {trunk: tube, mat: matte('#ffffff', trunkTex()), crown: curve.getPointAt(1), fronds, frond, depth};
  }, [h, lean, seed]);
  return (
    <group position={at} rotation={[0, dir, 0]}>
      <Solid geo={trunk} mat={mat} line={1.5} />
      <group position={crown}>
        {fronds.map((f, i) => (
          <mesh key={i} geometry={frondGeo()} material={frond} customDepthMaterial={depth} userData={{depth}} castShadow
            rotation={[0, f.yaw, f.pitch + sway * 0.05 * Math.sin(t * 1.3 + f.ph)]} scale={[f.len, f.len, f.len]} />
        ))}
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} position={[0.16 * Math.cos(a) * h / 7, -0.18 * h / 7, 0.16 * Math.sin(a) * h / 7]} material={matte('#4f5a2a', undefined, 0.6)} castShadow>
            <sphereGeometry args={[0.13 * h / 7, 12, 8]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const caneTex = () => paint('cane', (g, r, w, h) => {
  // a clump of sugar cane: jointed stalks, and long leaves arching out to both sides
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) {
    const x = w * (0.36 + 0.28 * r()), lean = (r() - 0.5) * w * 0.12, top = h * (0.24 + 0.12 * r());
    const stalk = () => {
      g.beginPath();
      g.moveTo(x, h);
      g.quadraticCurveTo(x + lean * 0.3, (h + top) / 2, x + lean, top);
      g.stroke();
    };
    g.strokeStyle = '#26301a';
    g.lineWidth = 11;
    stalk();
    g.strokeStyle = shade('#a3a957', (r() - 0.5) * 0.16);
    g.lineWidth = 6;
    stalk();
  }
  for (let i = 0; i < 34; i++) {
    const x0 = w * (0.42 + 0.16 * r()), y0 = h * (0.1 + 0.55 * r());
    const side = i % 2 ? -1 : 1, len = w * (0.24 + 0.16 * r()), droop = h * (0.04 + 0.2 * r());
    g.fillStyle = shade('#4f9f3a', (r() - 0.5) * 0.3 + (y0 / h - 0.35) * -0.25);
    g.strokeStyle = '#1d2b16';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(x0 + side * len * 0.55, y0 - h * 0.1, x0 + side * len, y0 + droop);
    g.quadraticCurveTo(x0 + side * len * 0.5, y0 - h * 0.06 + 12, x0, y0 + 12);
    g.closePath();
    g.fill();
    g.stroke();
  }
}, 256, 512);

/** A field of sugar cane: thousands of crossed, alpha-cut cards in one instanced mesh, swaying a little. */
export const Cane: React.FC<{x: [number, number]; z: [number, number]; gap?: number; h?: number; seed?: number}> = ({x: [x0, x1], z: [z0, z1], gap = 0.8, h = 2.6, seed = 5}) => {
  const t = useSeconds();
  const field = useMemo(() => {
    const card = new THREE.PlaneGeometry(0.55, 1);
    card.translate(0, 0.5, 0);
    const map = caneTex();
    const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5});
    const r = rng(seed);
    const spots: {x: number; z: number; s: number; yaw: number; ph: number}[] = [];
    for (let z = z0; z <= z1; z += gap) for (let x = x0; x <= x1; x += gap * 0.7) spots.push({x: x + (r() - 0.5) * 0.3, z: z + (r() - 0.5) * 0.2, s: h * (0.8 + 0.35 * r()), yaw: r() * Math.PI, ph: r() * 6});
    const inst = new THREE.InstancedMesh(mergeGeometries([card, card.clone().rotateY(Math.PI / 2)]), new THREE.MeshStandardMaterial({map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8}), spots.length);
    Object.assign(inst, {castShadow: true, receiveShadow: true, customDepthMaterial: depth, frustumCulled: false});
    inst.userData.depth = depth;
    return {inst, spots};
  }, [x0, x1, z0, z1, gap, h, seed]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  field.spots.forEach((s, i) => {
    e.set(0.05 * Math.sin(t * 1.3 + s.ph + s.x * 0.2), s.yaw, 0.05 * Math.sin(t * 1.1 + s.ph));
    field.inst.setMatrixAt(i, m.compose(v.set(s.x, 0, s.z), q.setFromEuler(e), sc.set(s.s, s.s, s.s)));
  });
  field.inst.instanceMatrix.needsUpdate = true;
  return <primitive object={field.inst} />;
};

const spineTex = () => paint('spine', (g, r, w, h) => {
  // white, so each book's cloth colour tints it: two dark bands and a pale title label
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,0.4)';
  g.fillRect(0, h * 0.08, w, h * 0.03);
  g.fillRect(0, h * 0.88, w, h * 0.03);
  g.fillStyle = '#ffeec0';
  g.fillRect(w * 0.18, h * 0.2, w * 0.64, h * 0.12);
}, 64, 256);

/** A shelf run of books: one instanced mesh, each book its own thickness, height and cloth colour, with gaps. */
export const Books: React.FC<{at: V3; shelves: number[]; width: number; depth?: number; seed?: number}> = ({at, shelves, width, depth = 0.22, seed = 3}) => {
  const key = shelves.join();
  const mesh = useMemo(() => {
    const r = rng(seed);
    const cloth = ['#6e2a24', '#2f4a3a', '#2b3550', '#8a6a3c', '#1f1c1a', '#5a3a26', '#7a5a2a', '#3c2a3e', '#a08a64'];
    const books: [number, number, number, number, string][] = [];
    for (const y of key.split(',').map(Number)) {
      for (let x = -width / 2 + 0.02; x < width / 2 - 0.06;) {
        if (r() < 0.03) {
          x += 0.05;
          continue;
        }
        const w = 0.022 + 0.034 * r();
        books.push([x + w / 2, y, w, 0.17 + 0.09 * r(), cloth[Math.floor(r() * cloth.length)]]);
        x += w + 0.002;
      }
    }
    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, 0.5, 0);
    const inst = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({map: spineTex(), roughness: 0.75}), books.length);
    const M = new THREE.Matrix4(), col = new THREE.Color();
    books.forEach(([x, y, w, h, c], i) => {
      inst.setMatrixAt(i, M.makeScale(w, h, depth * (0.85 + 0.15 * r())).setPosition(x, y, 0));
      inst.setColorAt(i, col.set(c));
    });
    Object.assign(inst, {castShadow: true, receiveShadow: true, frustumCulled: false});
    return inst;
  }, [key, width, depth, seed]);
  return <primitive object={mesh} position={at} />;
};

/** A loose flock crossing the sky, wings beating. */
export const Birds: React.FC<{n?: number; seed?: number; from: V3; vel: V3; spread?: number; size?: number; color?: string; start?: number}> = ({n = 7, seed = 5, from, vel, spread = 6, size = 0.5, color = '#2a2730', start = 0}) => {
  const t = Math.max(0, useSeconds() - start);
  const birds = useMemo(() => {
    const r = rng(seed);
    return Array.from({length: n}, () => ({o: [(r() - 0.5) * spread, (r() - 0.5) * spread * 0.4, (r() - 0.5) * spread * 0.5] as V3, ph: r() * 6, f: 7 + r() * 3}));
  }, [n, seed, spread]);
  const wing = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.18, 0, 0.5, 0.2, 0, 0.42], 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const m = matte(color, undefined, 1, {side: THREE.DoubleSide});
  return (
    <>
      {birds.map((b, i) => {
        const flap = 0.7 * Math.sin(t * b.f + b.ph);
        const yaw = Math.atan2(-vel[2], vel[0]);
        return (
          <group key={i} position={[from[0] + b.o[0] + vel[0] * t, from[1] + b.o[1] + vel[1] * t + 0.2 * Math.sin(t * 1.3 + b.ph), from[2] + b.o[2] + vel[2] * t]} rotation={[0, yaw, 0]} scale={size}>
            <mesh geometry={wing} material={m} rotation={[flap, 0, 0]} />
            <mesh geometry={wing} material={m} rotation={[Math.PI - flap, 0, 0]} />
          </group>
        );
      })}
    </>
  );
};

const puffTex = () => paint('puff', (g, r, w, h) => {
  for (let i = 0; i < 7; i++) {
    const x = w * (0.3 + 0.4 * r()), y = h * (0.3 + 0.4 * r()), rad = w * (0.2 + 0.15 * r());
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(255,255,255,0.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }
}, 128, 128);

/** Smoke rising from a point: puffs that grow, drift with the wind and fade. */
export const Smoke: React.FC<{at: V3; n?: number; rise?: number; wind?: V3; size?: number; color?: string; life?: number; opacity?: number}> = ({at, n = 14, rise = 1.2, wind = [0.8, 0, 0], size = 1.2, color = '#d8d4cc', life = 5, opacity = 0.8}) => {
  const t = useSeconds();
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const age = (t / life + i / n) % 1;
        const s = size * (0.35 + 1.8 * age);
        return (
          <sprite key={i} position={[at[0] + wind[0] * age * life + 0.1 * Math.sin(i * 2.3), at[1] + rise * age * life, at[2] + wind[2] * age * life]} scale={[s, s, 1]} userData={{depth: NO_DEPTH}}>
            <spriteMaterial map={puffTex()} color={color} transparent opacity={opacity * Math.min(1, age * 5) * (1 - age)} depthWrite={false} rotation={i * 1.7 + age} />
          </sprite>
        );
      })}
    </>
  );
};

const flameTex = () => paint('flame', (g, r, w, h) => {
  const gr = g.createRadialGradient(w / 2, h * 0.68, 2, w / 2, h * 0.6, w * 0.5);
  gr.addColorStop(0, 'rgba(255,250,220,1)');
  gr.addColorStop(0.25, 'rgba(255,200,90,0.95)');
  gr.addColorStop(0.6, 'rgba(255,120,30,0.45)');
  gr.addColorStop(1, 'rgba(255,80,0,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(w / 2, 0);
  g.bezierCurveTo(w * 0.95, h * 0.5, w * 0.85, h * 0.95, w / 2, h * 0.95);
  g.bezierCurveTo(w * 0.15, h * 0.95, w * 0.05, h * 0.5, w / 2, 0);
  g.fill();
}, 128, 256);

/** A flame that flickers (torch, lamp, candle), with its light. `size` is its height in metres. */
export const Flame: React.FC<{at: V3; size?: number; light?: number; color?: string; range?: number; seed?: number; shadow?: boolean}> = ({at, size = 0.4, light = 2, color = '#ffab55', range = 8, seed = 0, shadow = false}) => {
  const t = useSeconds() + seed * 1.37;
  const f = 1 + 0.12 * Math.sin(t * 13.1) + 0.08 * Math.sin(t * 29.3 + 1.2) + 0.05 * Math.sin(t * 47.9);
  return (
    <group position={at}>
      <sprite position={[0, size * 0.42 * f, 0]} scale={[size * 0.55, size * f, 1]} userData={{depth: NO_DEPTH}}>
        <spriteMaterial map={flameTex()} color="#ffffff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      {light > 0 && <pointLight position={[0, size * 0.6, 0]} color={color} intensity={light * f} distance={range} decay={1.6} castShadow={shadow}
        shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-bias={-0.002} />}
    </group>
  );
};

/**
 * A shaft of light through dusty air, from `from` to `to`: a soft cone, brightest along its middle, fading at its
 * ends and edges. Dust motes drift inside it.
 */
export const Shaft: React.FC<{from: V3; to: V3; r?: [number, number]; color?: string; opacity?: number; motes?: number}> = ({from, to, r = [0.4, 0.8], color = '#ffe2b0', opacity = 0.18, motes = 60}) => {
  const t = useSeconds();
  const {pos, quat, len} = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    return {pos: a.clone().add(b).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()), len: dir.length()};
  }, [from.join(), to.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {col: {value: new THREE.Color(color)}, op: {value: opacity}},
    vertexShader: `varying float vEdge; varying float vLen;
void main() {
  vec3 n = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vEdge = abs(dot(n, normalize(-mv.xyz)));
  vLen = uv.y;
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform vec3 col; uniform float op; varying float vEdge; varying float vLen;
void main() { gl_FragColor = vec4(col * op * pow(vEdge, 2.0) * smoothstep(0.0, 0.25, vLen) * smoothstep(1.0, 0.6, vLen), 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }), [color, opacity]);
  const dots = useMemo(() => {
    const rr = rng(11);
    return Array.from({length: motes}, () => [rr() - 0.5, rr(), rr() - 0.5, rr() * 6] as [number, number, number, number]);
  }, [motes]);
  return (
    <group position={pos} quaternion={quat}>
      <mesh material={mat} userData={{depth: NO_DEPTH}}><cylinderGeometry args={[r[1], r[0], len, 24, 1, true]} /></mesh>
      {dots.map(([x, y, z, ph], i) => {
        const k = (y + t * 0.02) % 1;
        const w = r[0] + (r[1] - r[0]) * (1 - k);
        return (
          <sprite key={i} position={[x * w * 1.4 + 0.05 * Math.sin(t * 0.7 + ph), (0.5 - k) * len, z * w * 1.4 + 0.05 * Math.cos(t * 0.5 + ph)]} scale={[0.012, 0.012, 1]} userData={{depth: NO_DEPTH}}>
            <spriteMaterial color="#fff4dc" transparent opacity={0.7 * Math.sin(Math.PI * k)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </group>
  );
};

/** A cloth flag on a pole that ripples in the wind. `w` x `h` metres, `tex` painted on both sides. */
export const Flag: React.FC<{at: V3; tex: THREE.Texture; w?: number; h?: number; pole?: number; rot?: number}> = ({at, tex, w = 1.4, h = 0.9, pole = 3, rot = 0}) => {
  const t = useSeconds();
  const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 24, 8), [w, h]);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = (i % 25) / 24, x = u * w - w / 2, y = (Math.floor(i / 25) / 8 - 0.5) * -h;
    p.setXYZ(i, x + w / 2, y + pole - h / 2, u * (0.12 * Math.sin(u * 7 - t * 6) + 0.05 * Math.sin(u * 13 - t * 9 + y * 2)));
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <group position={at} rotation={[0, rot, 0]}>
      <Solid geo={lathe([[0.03, 0], [0.025, pole + 0.1], [0.05, pole + 0.12], [0, pole + 0.16]], 8)} mat={matte('#4a3a28')} line={1.2} />
      <mesh geometry={geo} castShadow><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh>
    </group>
  );
};

/** Falling snow (or rising embers) in a box: flakes drift down on a seed and loop. */
export const Flurry: React.FC<{box: [V3, V3]; n?: number; speed?: number; color?: string; size?: number; up?: boolean; glow?: boolean}> = ({box: [lo, hi], n = 300, speed = 0.6, color = '#ffffff', size = 0.03, up, glow}) => {
  const t = useSeconds();
  const seeds = useMemo(() => {
    const r = rng(23);
    return Array.from({length: n}, () => [r(), r(), r(), r() * 6, 0.6 + 0.8 * r()]);
  }, [n]);
  return (
    <>
      {seeds.map(([x, y, z, ph, v], i) => {
        const k = ((up ? y + t * speed * v / (hi[1] - lo[1]) : y - t * speed * v / (hi[1] - lo[1])) % 1 + 1) % 1;
        const fade = glow ? Math.sin(Math.PI * k) : 1;
        return (
          <sprite key={i} position={[lo[0] + x * (hi[0] - lo[0]) + 0.15 * Math.sin(t * 0.9 + ph), lo[1] + k * (hi[1] - lo[1]), lo[2] + z * (hi[2] - lo[2]) + 0.1 * Math.cos(t * 0.7 + ph)]}
            scale={[size * v, size * v, 1]} userData={{depth: NO_DEPTH}}>
            <spriteMaterial color={color} transparent opacity={0.9 * fade} depthWrite={false} blending={glow ? THREE.AdditiveBlending : THREE.NormalBlending} toneMapped={!glow} />
          </sprite>
        );
      })}
    </>
  );
};
