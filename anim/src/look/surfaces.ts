import {CanvasTexture, RepeatWrapping, SRGBColorSpace} from 'three';

// Surfaces for the solid sets: each one is painted once on a canvas, with inked seams, and repeats without a visible edge.
// The same picture also works as the bump map, because seams are darker than the faces.

type Paint = (c: CanvasRenderingContext2D, w: number, h: number, base: string, second: string) => void;
/** Size in meters that one copy of the picture covers, then how to paint it. */
type Surface = {size: [number, number]; px: [number, number]; color: string; second?: string; paint: Paint};

const INK = '#160d0b';

/** Fixed pseudo-random numbers: the same seed always gives the same list. */
export const random = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** The same color, lighter (positive) or darker (negative). */
export const tint = (hex: string, by: number) => {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${v.map((n) => Math.max(0, Math.min(255, Math.round(by > 0 ? n + (255 - n) * by : n * (1 + by)))).toString(16).padStart(2, '0')).join('')}`;
};

/** Draws something at every wrapped copy of a place, so that the picture repeats cleanly. */
const wrapped = (c: CanvasRenderingContext2D, w: number, h: number, draw: () => void) => {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
    c.save();
    c.translate(dx, dy);
    draw();
    c.restore();
  }
};

/** Soft light and dark stains. */
const mottle = (c: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, size: number, strength: number) => {
  for (let i = 0; i < n; i++) {
    const [x, y, s, a] = [r() * w, r() * h, size * (0.4 + r()), strength * (0.4 + 0.6 * r())];
    const dark = r() > 0.45;
    const squash = 0.5 + 0.5 * r();
    wrapped(c, w, h, () => {
      c.translate(x, y);
      c.scale(1, squash);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, s);
      g.addColorStop(0, dark ? `rgba(22,10,8,${a})` : `rgba(255,240,214,${a * 0.8})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(-s, -s, 2 * s, 2 * s);
    });
  }
};

/** Long wood grain along x inside a strip. */
const grain = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: () => number, base: string, n = 9) => {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (let i = 0; i < n; i++) {
    const gy = y + h * r();
    const [a, b] = [h * 0.16 * (r() - 0.5), h * 0.16 * (r() - 0.5)];
    c.strokeStyle = r() > 0.3 ? tint(base, -0.45) : tint(base, 0.22);
    c.globalAlpha = 0.2 + 0.4 * r();
    c.lineWidth = 1 + 2.6 * r();
    c.beginPath();
    c.moveTo(x, gy);
    c.bezierCurveTo(x + w * 0.3, gy + a, x + w * 0.65, gy + b, x + w, gy + (a + b) / 2);
    c.stroke();
  }
  if (r() > 0.6) {
    const [kx, ky] = [x + w * (0.2 + 0.6 * r()), y + h * (0.3 + 0.4 * r())];
    for (const k of [1, 0.62, 0.3]) {
      c.globalAlpha = 0.5;
      c.strokeStyle = tint(base, -0.55);
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(kx, ky, h * 0.42 * k, h * 0.2 * k, 0, 0, 7);
      c.stroke();
    }
  }
  c.restore();
};

const planks = (rows: number, long: number, seam: number): Paint => (c, w, h, base) => {
  const r = random(rows * 31 + long);
  const ph = h / rows;
  for (let i = 0; i < rows; i++) {
    const cuts = Array.from({length: long}, (_, k) => ((k + 0.15 + 0.7 * r()) / long) * w);
    cuts.forEach((x0, k) => {
      const x1 = k + 1 < cuts.length ? cuts[k + 1] : cuts[0] + w;
      const tone = tint(base, (r() - 0.6) * 0.42);
      const seed = Math.floor(r() * 1e6);
      for (const d of [0, -w]) {
        c.fillStyle = tone;
        c.fillRect(x0 + d, i * ph, x1 - x0, ph);
        grain(c, x0 + d, i * ph, x1 - x0, ph, random(seed), tone, 12);
        c.fillStyle = tint(tone, 0.3);
        c.globalAlpha = 0.35;
        c.fillRect(x0 + d, i * ph + seam, x1 - x0, seam * 0.8);
        c.globalAlpha = 1;
        c.fillStyle = INK;
        c.fillRect(x0 + d - seam / 2, i * ph, seam, ph);
        for (const nx of [16, x1 - x0 - 16]) for (const ny of [0.25, 0.75]) {
          c.beginPath();
          c.arc(x0 + d + nx, (i + ny) * ph, seam * 0.8, 0, 7);
          c.fill();
        }
      }
    });
    c.fillStyle = INK;
    c.fillRect(0, i * ph - seam / 2, w, seam);
    if (i === 0) c.fillRect(0, h - seam / 2, w, seam);
  }
};

/** Rows of blocks with mortar. `rough` bends the corners. */
const blocks = (rows: number, cols: number, gap: number, rough: number, jitter: number): Paint => (c, w, h, base, mortar) => {
  const r = random(rows * 17 + cols);
  c.fillStyle = mortar;
  c.fillRect(0, 0, w, h);
  mottle(c, w, h, r, 30, 60, 0.12);
  const [bw, bh] = [w / cols, h / rows];
  for (let i = 0; i < rows; i++) for (let k = 0; k < cols; k++) {
    const x = (k + (i % 2) / 2) * bw;
    const tone = tint(base, (r() - 0.55) * jitter);
    const n = Array.from({length: 8}, () => (r() - 0.5) * rough);
    const seed = Math.floor(r() * 1e6);
    for (const d of [0, -w]) {
      const [l, t, rr, b] = [x + d + gap / 2, i * bh + gap / 2, x + d + bw - gap / 2, (i + 1) * bh - gap / 2];
      c.beginPath();
      c.moveTo(l + n[0], t + n[1]);
      c.lineTo(rr + n[2], t + n[3]);
      c.lineTo(rr + n[4], b + n[5]);
      c.lineTo(l + n[6], b + n[7]);
      c.closePath();
      c.fillStyle = tone;
      c.fill();
      c.save();
      c.clip();
      const q = random(seed);
      for (let m = 0; m < 5; m++) {
        c.globalAlpha = 0.14;
        c.fillStyle = q() > 0.5 ? '#180a08' : '#fff0d8';
        c.beginPath();
        c.ellipse(l + q() * bw, t + q() * bh, bw * 0.28 * q(), bh * 0.35 * q(), q() * 3, 0, 7);
        c.fill();
      }
      c.globalAlpha = 0.35;
      c.fillStyle = tint(tone, 0.4);
      c.fillRect(l, t, bw, gap * 0.8);
      c.fillStyle = tint(tone, -0.6);
      c.fillRect(l, b - gap * 0.9, bw, gap * 2);
      c.restore();
      c.strokeStyle = INK;
      c.lineWidth = gap * 0.42;
      c.globalAlpha = 0.85;
      c.stroke();
      c.globalAlpha = 1;
    }
  }
};

const checker = (n: number, line: number): Paint => (c, w, h, a, b) => {
  const r = random(n + 5);
  const s = w / n;
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
    c.fillStyle = tint((i + k) % 2 ? a : b, (r() - 0.5) * 0.16);
    c.fillRect(k * s, i * s, s, s);
  }
  mottle(c, w, h, r, 60, s * 0.7, 0.14);
  c.fillStyle = INK;
  for (let i = 0; i <= n; i++) {
    c.fillRect(i * s - line / 2, 0, line, h);
    c.fillRect(0, i * s - line / 2, w, line);
  }
};

const speckled = (n: number, length: number, colors: string[], stains = 0.3): Paint => (c, w, h, base) => {
  const r = random(n);
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  mottle(c, w, h, r, 70, w * 0.14, stains);
  for (let i = 0; i < n; i++) {
    const [x, y, a] = [r() * w, r() * h, (r() - 0.5) * 1.4];
    const l = length * (0.4 + r());
    c.strokeStyle = colors[Math.floor(r() * colors.length)];
    c.globalAlpha = 0.25 + 0.5 * r();
    c.lineWidth = 1.5 + 2 * r();
    wrapped(c, w, h, () => {
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + l * 0.2 * a, y - l * 0.6, x + l * a, y - l);
      c.stroke();
    });
  }
  c.globalAlpha = 1;
};

const plaster = (cracks: number, strength: number): Paint => (c, w, h, base) => {
  const r = random(cracks * 7 + 3);
  c.fillStyle = base;
  c.fillRect(0, 0, w, h);
  mottle(c, w, h, r, 90, w * 0.13, strength);
  mottle(c, w, h, r, 160, w * 0.03, strength * 0.8);
  c.strokeStyle = INK;
  for (let i = 0; i < cracks; i++) {
    let [x, y] = [w * (0.1 + 0.8 * r()), h * (0.1 + 0.5 * r())];
    c.globalAlpha = 0.32;
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 7; k++) c.lineTo((x += (r() - 0.5) * 44), (y += 12 + 26 * r()));
    c.stroke();
  }
  c.globalAlpha = 1;
};

const SURFACES = {
  planks: {size: [2.4, 1.2], px: [1536, 768], color: '#7a5034', paint: planks(6, 2, 5)},
  boards: {size: [2.4, 1.5], px: [1536, 960], color: '#8a5e3e', paint: planks(8, 1, 5)},
  crate: {size: [0.9, 0.6], px: [768, 512], color: '#b07c3c', paint: planks(4, 1, 6)},
  wood: {
    size: [0.8, 0.4], px: [512, 256], color: '#7a4a2e',
    paint: (c, w, h, base) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      const r = random(8);
      for (let i = 0; i < 4; i++) grain(c, 0, (i * h) / 4, w, h / 4, r, base, 9);
    },
  },
  brick: {size: [1.44, 0.96], px: [1152, 768], color: '#a5502c', second: '#5f3a2a', paint: blocks(12, 6, 8, 5, 0.5)},
  stone: {size: [3.6, 2.4], px: [1536, 1024], color: '#a39a88', second: '#5d564b', paint: blocks(8, 7, 11, 16, 0.42)},
  ashlar: {size: [3.2, 2], px: [1280, 800], color: '#b7aa8e', second: '#6d624f', paint: blocks(5, 4, 9, 7, 0.26)},
  cobbles: {size: [1.6, 1.6], px: [1024, 1024], color: '#8d8272', second: '#3c342c', paint: blocks(11, 9, 13, 18, 0.5)},
  plaster: {size: [3, 3], px: [1024, 1024], color: '#b9ac94', paint: plaster(2, 0.2)},
  concrete: {size: [3, 3], px: [1024, 1024], color: '#b3aea2', paint: plaster(4, 0.26)},
  checker: {size: [1.76, 1.76], px: [1024, 1024], color: '#d8ccb4', second: '#1d1614', paint: checker(4, 5)},
  tiles: {size: [1.6, 1.6], px: [1024, 1024], color: '#c9bda4', second: '#a5977c', paint: checker(4, 6)},
  terracotta: {size: [1.5, 1.5], px: [1024, 1024], color: '#bc5f35', second: '#9c4526', paint: checker(5, 7)},
  grass: {size: [3, 3], px: [1024, 1024], color: '#67843a', paint: speckled(3600, 26, ['#8fae4c', '#4c682b', '#a9c063', '#3d5724'])},
  field: {size: [3, 3], px: [1024, 1024], color: '#85803a', paint: speckled(3000, 22, ['#b9ac55', '#65622a', '#cfc074', '#57551f'])},
  earth: {size: [3, 3], px: [1024, 1024], color: '#9a6f45', paint: speckled(900, 10, ['#b98c5c', '#6d4b2c', '#d0a878'])},
  sand: {size: [3, 3], px: [1024, 1024], color: '#d3b27c', paint: speckled(500, 6, ['#e8cf9c', '#a98754'], 0.22)},
  thatch: {size: [1.4, 1.4], px: [1024, 1024], color: '#9a7a3c', paint: speckled(5200, 90, ['#c9a75c', '#6f5526', '#b08f4a', '#4c3a18'], 0.35)},
  sawali: {
    size: [0.8, 0.8], px: [640, 640], color: '#b08648',
    paint: (c, w, h, base) => {
      const r = random(4);
      const s = w / 16;
      for (let i = 0; i < 16; i++) for (let k = 0; k < 16; k++) {
        c.fillStyle = tint(base, (r() - 0.5) * 0.3 - ((i + k) % 2 ? 0.22 : 0));
        c.fillRect(k * s, i * s, s, s);
        c.strokeStyle = INK;
        c.globalAlpha = 0.5;
        c.lineWidth = 2;
        c.beginPath();
        if ((i + k) % 2) for (const q of [0, 0.5]) { c.moveTo(k * s, (i + q) * s); c.lineTo((k + 1) * s, (i + q) * s); }
        else for (const q of [0, 0.5]) { c.moveTo((k + q) * s, i * s); c.lineTo((k + q) * s, (i + 1) * s); }
        c.stroke();
        c.globalAlpha = 1;
      }
    },
  },
  trunk: {
    size: [0.5, 0.36], px: [256, 256], color: '#a3814f',
    paint: (c, w, h, base) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, tint(base, 0.2));
      g.addColorStop(0.75, tint(base, -0.3));
      g.addColorStop(1, INK);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      mottle(c, w, h, random(2), 16, 34, 0.25);
    },
  },
  hull: {
    size: [2, 1], px: [1024, 512], color: '#23272e',
    paint: (c, w, h, base) => {
      const r = random(12);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      mottle(c, w, h, r, 40, 120, 0.3);
      c.fillStyle = '#0b0c10';
      for (const [x, y, a, b] of [[0, 0, w, 4], [0, 0, 4, h], [w / 2, 0, 4, h / 2], [w / 4, h / 2, 4, h / 2], [0, h / 2, w, 4]]) c.fillRect(x, y, a, b);
      c.fillStyle = '#8b8f97';
      c.globalAlpha = 0.55;
      for (let x = 14; x < w; x += 26) for (const y of [16, h / 2 + 16]) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
      c.fillStyle = '#7c4526';
      for (let i = 0; i < 12; i++) { const x = r() * w; const y = r() * h * 0.6; c.globalAlpha = 0.25; c.fillRect(x, y, 3 + 5 * r(), 40 + 110 * r()); }
      c.globalAlpha = 1;
    },
  },
  cabin: {
    size: [2.4, 1.2], px: [1024, 512], color: '#d9cba8',
    paint: (c, w, h, base) => {
      const r = random(5);
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      mottle(c, w, h, r, 60, 70, 0.2);
      c.strokeStyle = '#4a3a2a';
      c.globalAlpha = 0.5;
      c.lineWidth = 3;
      for (let k = 0; k < 5; k++) { c.strokeRect((k * w) / 4, 0, 0.1, h); }
      c.strokeRect(0, 0, w, 0.1);
      c.globalAlpha = 1;
    },
  },
  roof: {
    size: [1, 1], px: [512, 512], color: '#a4492c',
    paint: (c, w, h, base) => {
      const r = random(9);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) {
        const t = tint(base, (r() - 0.5) * 0.4);
        const g = c.createLinearGradient((k * w) / 6, 0, ((k + 1) * w) / 6, 0);
        g.addColorStop(0, INK); g.addColorStop(0.25, tint(t, -0.2)); g.addColorStop(0.5, tint(t, 0.25)); g.addColorStop(0.8, tint(t, -0.3)); g.addColorStop(1, INK);
        c.fillStyle = g;
        c.fillRect((k * w) / 6, (i * h) / 4, w / 6, h / 4);
        c.fillStyle = INK;
        c.fillRect((k * w) / 6, (i * h) / 4, w / 6, 6);
      }
    },
  },
  damask: {
    size: [0.9, 0.9], px: [640, 640], color: '#8f2a20', second: '#6d1a16',
    paint: (c, w, h, base, second) => {
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? second : base; c.fillRect((i * w) / 6, 0, w / 6, h); }
      c.strokeStyle = tint(base, 0.32);
      c.globalAlpha = 0.5;
      c.lineWidth = 5;
      for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) {
        const [x, y] = [((i * 2 + 0.5) * w) / 6, ((k + 0.5) * h) / 3];
        c.beginPath(); c.moveTo(x, y - 70); c.quadraticCurveTo(x + 46, y, x, y + 70); c.quadraticCurveTo(x - 46, y, x, y - 70); c.moveTo(x - 24, y + 34); c.quadraticCurveTo(x, y + 4, x + 24, y + 34); c.stroke();
      }
      c.globalAlpha = 1;
      mottle(c, w, h, random(6), 40, 80, 0.2);
    },
  },
  wallpaper: {
    size: [0.8, 0.8], px: [512, 512], color: '#a3a086', second: '#8d8a70',
    paint: (c, w, h, base, second) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      c.fillStyle = second;
      for (let i = 0; i < 4; i++) c.fillRect((i * w) / 4, 0, w / 16, h);
      c.fillStyle = tint(base, 0.3);
      c.globalAlpha = 0.55;
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const [x, y] = [((i + 0.62) * w) / 4, ((k + (i % 2) / 2 + 0.25) * h) / 4]; for (const [a, b] of [[0, -13], [12, 0], [0, 13], [-12, 0]]) { c.beginPath(); c.ellipse(x + a, y + b, 7, 9, 0, 0, 7); c.fill(); } }
      c.globalAlpha = 1;
      mottle(c, w, h, random(16), 40, 70, 0.18);
    },
  },
  rug: {
    size: [1, 1], px: [768, 768], color: '#7a2a2e', second: '#d9b457',
    paint: (c, w, h, base, second) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = second;
      c.lineWidth = 10;
      c.strokeRect(34, 34, w - 68, h - 68);
      c.lineWidth = 5;
      c.strokeRect(62, 62, w - 124, h - 124);
      for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) {
        const [x, y] = [126 + (i * (w - 252)) / 4, 126 + (k * (h - 252)) / 4];
        c.fillStyle = (i + k) % 2 ? second : tint(base, -0.45);
        c.beginPath(); c.moveTo(x, y - 46); c.lineTo(x + 36, y); c.lineTo(x, y + 46); c.lineTo(x - 36, y); c.closePath(); c.fill();
      }
      c.globalAlpha = 0.16;
      c.fillStyle = '#000';
      for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2);
      c.globalAlpha = 1;
    },
  },
  plain: {size: [1, 1], px: [256, 256], color: '#999999', paint: (c, w, h, base) => { c.fillStyle = base; c.fillRect(0, 0, w, h); mottle(c, w, h, random(1), 30, 40, 0.1); }},
} satisfies Record<string, Surface>;

export type SurfaceName = keyof typeof SURFACES;

const made = new Map<string, CanvasTexture>();

/** The painted surface, ready to repeat. Texture coordinates are in meters. */
export const surface = (name: SurfaceName, color?: string, second?: string): CanvasTexture => {
  const s: Surface = SURFACES[name];
  const key = [name, color ?? '', second ?? ''].join();
  const old = made.get(key);
  if (old) return old;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = s.px;
  const c = canvas.getContext('2d');
  if (!c) throw new Error('This browser cannot paint a 2D canvas.');
  c.lineJoin = 'round';
  s.paint(c, s.px[0], s.px[1], color ?? s.color, second ?? s.second ?? tint(color ?? s.color, -0.4));
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.repeat.set(1 / s.size[0], 1 / s.size[1]);
  t.anisotropy = 16;
  made.set(key, t);
  return t;
};
