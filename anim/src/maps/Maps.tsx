import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../style';
import {Credit, Label, LensBlur, Paper, Print, YearTag, clamp, ease, tween} from '../ui';
import maps from './data.json';

// Route maps in the /map-route skill's manner (artemnovitckii/claude-animation-skills, MIT): the route draws
// itself from start to destination with ease in-out, the camera rides just behind the moving head, a pin drops
// with one bounce at each stop, and the camera pulls back at the end. Ported to SVG; frame-driven only.

type Pt = number[];
type Cam = {x: number; y: number; s: number};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Point at fraction p of an evenly resampled route. */
const at = (pts: Pt[], p: number): Pt => {
  const f = Math.min(1, Math.max(0, p)) * (pts.length - 1);
  const i = Math.floor(f);
  const j = Math.min(pts.length - 1, i + 1);
  return [lerp(pts[i][0], pts[j][0], f - i), lerp(pts[i][1], pts[j][1], f - i)];
};
/** Fraction of the route closest to a place (where its pin drops). */
const fracOf = (pts: Pt[], q: Pt) => {
  let best = 0;
  let d = Infinity;
  pts.forEach((p, i) => {
    const e = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (e < d) [d, best] = [e, i];
  });
  return best / (pts.length - 1);
};
/** Route path up to fraction p, ending exactly at the head. */
const upTo = (pts: Pt[], p: number) => {
  const k = Math.floor(Math.min(1, Math.max(0, p)) * (pts.length - 1));
  const h = at(pts, p);
  return 'M' + pts.slice(0, k + 1).map((q) => `${q[0]},${q[1]}`).join('L') + `L${h[0]},${h[1]}`;
};
/** Keep the view inside the 1920x1080 map. */
const fit = (c: Cam): Cam => {
  const hw = 960 / c.s;
  const hh = 540 / c.s;
  return {s: c.s, x: Math.min(1920 - hw, Math.max(hw, c.x)), y: Math.min(1080 - hh, Math.max(hh, c.y))};
};
/** Map point to screen point for a camera. */
const toScreen = (cam: Cam, p: Pt): Pt => [960 + (p[0] - cam.x) * cam.s, 540 + (p[1] - cam.y) * cam.s];

const Land: React.FC<{d: string[]; fill: string; stroke?: string; width?: number}> = ({d, fill, stroke = C.landEdge, width = 2}) => (
  <>{d.map((p, i) => <path key={i} d={p} fill={fill} stroke={stroke} strokeWidth={width} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}</>
);

const Line: React.FC<{d: string; color?: string; width?: number; dash?: string}> = ({d, color = C.red, width = 8, dash}) => (
  <>
    <path d={d} fill="none" stroke="rgba(255,250,235,0.92)" strokeWidth={width + 7} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} vectorEffect="non-scaling-stroke" />
  </>
);

/** Moving head: white ring, coloured core and a pulse that repeats every 20 frames. */
const Head: React.FC<{p: Pt; color?: string}> = ({p, color = C.red}) => {
  const frame = useCurrentFrame();
  const ph = (frame % 20) / 20;
  return (
    <g>
      <circle cx={p[0]} cy={p[1]} r={12 + ph * 22} fill={color} opacity={0.35 * (1 - ph)} />
      <circle cx={p[0]} cy={p[1]} r={13} fill="#fffaf0" stroke={C.ink} strokeWidth={2} />
      <circle cx={p[0]} cy={p[1]} r={8} fill={color} />
    </g>
  );
};

/** A map pin that drops from above with one bounce and a squash, over a soft shadow (as in /map-route). */
const Pin: React.FC<{p: Pt; f: number; color?: string; big?: boolean}> = ({p, f, color = C.red, big}) => {
  if (f < 0) return null;
  const T = 8;
  const B = 14;
  let y = 0;
  if (f < T) y = -70 * (1 - (f / T) ** 2);
  else if (f < B) y = -10 * Math.sin((Math.PI * (f - T)) / (B - T));
  const sq = f >= T && f < T + 4 ? 1 - 0.2 * Math.sin((Math.PI * (f - T)) / 4) : 1;
  const r = big ? 15 : 11;
  return (
    <g>
      <ellipse cx={p[0] + 4} cy={p[1] + 3} rx={r * (1.1 + y / 140)} ry={r * 0.45} fill="rgba(30,18,8,0.35)" />
      <g transform={`translate(${p[0]} ${p[1] + y}) scale(${1 / Math.sqrt(sq)} ${sq})`}>
        <path d={`M0,0 C${-r * 0.5},${-r * 1.2} ${-r * 1.1},${-r * 1.6} ${-r * 1.1},${-r * 2.4} A${r * 1.1},${r * 1.1} 0 1 1 ${r * 1.1},${-r * 2.4} C${r * 1.1},${-r * 1.6} ${r * 0.5},${-r * 1.2} 0,0 Z`}
          fill={color} stroke={C.ink} strokeWidth={2.5} />
        <circle cx={0} cy={-r * 2.4} r={r * 0.42} fill="#fffaf0" />
      </g>
    </g>
  );
};

/** Card that settles above the destination pin. */
const Card: React.FC<{x: number; y: number; title: string; sub: string; f: number}> = ({x, y, title, sub, f}) => {
  const a = tween(f, 0, 14, 0, 1);
  if (f < 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y - 96 + 18 * (1 - a), transform: 'translate(-50%, -100%)', opacity: a,
      backgroundColor: '#fbf4e4', border: `3px solid ${C.ink}`, padding: '12px 22px', boxShadow: '8px 10px 0 rgba(43,34,28,0.9), 18px 26px 40px rgba(30,18,8,0.35)', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: F.label, fontWeight: 900, fontSize: 40, color: C.ink, textTransform: 'uppercase', letterSpacing: 1.5}}>{title}</div>
      <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 22, color: '#5b4a3a'}}>{sub}</div>
    </div>
  );
};

/** Region name in map space: it moves with the camera. */
const Region: React.FC<{cam: Cam; p: Pt; text: string; f: number; color: string}> = ({cam, p, text, f, color}) => {
  const [x, y] = toScreen(cam, p);
  // fade out near the frame edge: names pinned to the edge collided with pinned stop labels (MANILA / LUZON)
  const edge = Math.min(x - 160, 1760 - x, y - 70, 1040 - y);
  return <text x={x} y={y} textAnchor="middle" style={{fontFamily: F.label, fontWeight: 900, fontSize: 40, fill: color, letterSpacing: 1.5}}
    opacity={tween(f, 6, 24, 0, 0.85) * interpolate(edge, [0, 50], [0, 1], clamp)}>{text.toUpperCase()}</text>;
};

type Stop = {name: string; label?: string; at?: number; side?: 'left' | 'right' | 'above' | 'below'; minS?: number; size?: number};

/**
 * One route on a map. `draw` is the [start, end] of the drawing as fractions of the shot;
 * the camera goes start -> follow (riding just behind the head) -> end, from `endAt`.
 * Stop labels fade out when the camera is wider than their `minS` zoom, so they never crowd.
 */
const RouteMap: React.FC<{
  m: {places: Record<string, Pt>}; pts: Pt[]; draw: [number, number]; start: Cam; follow: number; end: Cam; endAt?: number;
  stops: Stop[]; layers: React.ReactNode; regions?: (f: number, cam: Cam) => React.ReactNode; card?: {title: string; sub: string};
  overlay?: (cam: Cam) => React.ReactNode;
}> = ({m, pts, draw, start, follow, end, endAt = 0.82, stops, layers, regions, card, overlay}) => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const progress = (f: number) => ease(Math.min(1, Math.max(0, (f / d - draw[0]) / (draw[1] - draw[0]))));
  const t = frame / d;
  const pr = progress(frame);
  const intro = smooth(0, draw[0] + 0.15, t);
  const fin = smooth(endAt, 1, t);
  const lag = at(pts, Math.max(0, pr - 0.03));
  const cam = fit({
    x: lerp(lerp(start.x, lag[0], intro), end.x, fin),
    y: lerp(lerp(start.y, lag[1], intro), end.y, fin),
    s: lerp(lerp(start.s, follow, intro), end.s, fin),
  });
  /** First frame at which the head reaches fraction q of the route. */
  const reach = (q: number) => {
    for (let f = 0; f <= d; f++) if (progress(f) >= q - 1e-6) return f;
    return d;
  };
  const last = stops[stops.length - 1];
  const lastAt = toScreen(cam, m.places[last.name]);
  return (
    <Paper color={C.sea}>
      <svg width="1920" height="1080" style={{position: 'absolute'}}>
        <g transform={`translate(960 540) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
          {layers}
          {pr > 0 && <Line d={upTo(pts, pr)} />}
        </g>
      </svg>
      <LensBlur px={5} clear={58} />
      <svg width="1920" height="1080" style={{position: 'absolute'}}>
        {regions?.(frame, cam)}
        {stops.map((s) => (
          <Pin key={s.name} p={toScreen(cam, m.places[s.name])} f={frame - reach(s.at ?? fracOf(pts, m.places[s.name]))}
            color={s === last ? C.ink : C.red} big={s === last} />
        ))}
        {pr > 0 && pr < 1 && <Head p={toScreen(cam, at(pts, pr))} />}
      </svg>
      {stops.filter((s) => !(card && s === last)).map((s) => {
        const [x, y] = toScreen(cam, m.places[s.name]);
        const side = s.side ?? 'above';
        // keep labels inside the safe area: a centred label needs half its width clear of the edge
        const half = side === 'above' || side === 'below' ? 0.3 * (s.size ?? 40) * (s.label ?? s.name).length : 0;
        const lx = Math.min(1830 - half, Math.max(90 + half, side === 'left' ? x - 24 : side === 'right' ? x + 24 : x));
        const ly = Math.min(990, Math.max(80, side === 'above' ? y - 62 : side === 'below' ? y + 42 : y - 22));
        const onScreen = x > 0 && x < 1920 && y > 0 && y < 1080 ? 1 : 0;
        return <Label key={s.name} x={lx} y={ly} text={s.label ?? s.name} size={s.size ?? 40} delay={reach(s.at ?? fracOf(pts, m.places[s.name])) + 6}
          align={side === 'left' ? 'right' : side === 'right' ? 'left' : 'center'} opacity={onScreen * interpolate(cam.s, [(s.minS ?? 0) - 0.15, s.minS ?? 0], [0, 1], clamp)} />;
      })}
      {overlay?.(cam)}
      {card && <Card x={lastAt[0]} y={lastAt[1]} f={frame - reach(1) - 14} {...card} />}
    </Paper>
  );
};

/** Act I: Teodora's walk from Calamba to the provincial jail in Santa Cruz, along the south shore. */
export const LagunaMap: React.FC = () => {
  const m = maps.laguna;
  return (
    <AbsoluteFill>
      <RouteMap m={m} pts={m.walk_pts} draw={[0.1, 0.74]} start={{x: 960, y: 560, s: 1}} follow={1.55} end={{x: 1050, y: 600, s: 1.18}}
        stops={[{name: 'Calamba', side: 'below'}, {name: 'Santa Cruz', side: 'above'}]}
        card={{title: 'Santa Cruz', sub: 'Provincial jail'}}
        layers={<>
          <Land d={m.land} fill={C.land} />
          <Land d={m.laguna} fill="rgba(223,126,102,0.25)" stroke={C.landEdge} width={1.5} />
          <Land d={m.lakes} fill={C.sea} />
        </>}
        regions={(f, cam) => <Region cam={cam} p={[1010, 380]} text="Laguna de Bay" f={f} color="#405a6e" />}
      />
      <Print src="archival/act1/teodora.jpg" w={250} h={330} x={1700} y={600} rot={2.5} zoom={[1, 1.03]} border={12} delay={20} />
      <Label x={1700} y={805} text="Teodora Alonso" size={30} delay={34} />
      <YearTag text="1871" />
      <Credit text="Map data: Natural Earth (public domain) · Route along the old shore road, simplified · Portrait: Wikimedia Commons (PD)" />
    </AbsoluteFill>
  );
};

/** Act II: the 1882 voyage. By sea from Manila to Marseille, by train to Barcelona, later on to Madrid. */
export const VoyageMap: React.FC = () => {
  const m = maps.route;
  const P = m.places as Record<string, Pt>;
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const tr = ease(Math.min(1, Math.max(0, (frame / d - 0.6) / 0.1)));
  const tm = ease(Math.min(1, Math.max(0, (frame / d - 0.7) / 0.1)));
  const fb = Math.round(0.7 * d);
  const fm = Math.round(0.8 * d);
  return (
    <AbsoluteFill>
      <RouteMap m={m} pts={m.voyage_pts} draw={[0.03, 0.6]} start={{x: 1700, y: 640, s: 2.4}} follow={2.1} end={{x: 960, y: 540, s: 1}} endAt={0.7}
        stops={[
          {name: 'Manila', side: 'above', at: 0},
          {name: 'Singapore', side: 'below', minS: 1.3},
          {name: 'Colombo', side: 'left', minS: 1.6, size: 34},
          {name: 'Aden', side: 'below', minS: 1.6, size: 34},
          {name: 'Suez', label: 'Suez Canal', side: 'right', minS: 1.3},
          {name: 'Naples', side: 'right', minS: 1.6, size: 34},
          {name: 'Marseille', side: 'above', minS: 1.6, size: 34},
        ]}
        layers={<>
          <Land d={m.land} fill={C.land} width={1.2} />
          <Land d={m.highlight} fill={C.ph} width={1.2} />
          {tr > 0 && <Line d={upTo(m.train_pts, tr)} color={C.ink} width={6} dash="10 9" />}
          {tm > 0 && <Line d={upTo(m.madrid_pts, tm)} color={C.ink} width={6} dash="10 9" />}
        </>}
        overlay={(cam) => {
          const b = toScreen(cam, P['Barcelona']);
          const md = toScreen(cam, P['Madrid']);
          const near = interpolate(cam.s, [1.45, 1.6], [0, 1], clamp);
          return <>
            <svg width="1920" height="1080" style={{position: 'absolute'}}>
              {tr >= 1 && <Pin p={b} f={frame - fb} />}
              {tm >= 1 && <Pin p={md} f={frame - fm} color={C.ink} big />}
            </svg>
            {tr >= 1 && <Label x={b[0] + 22} y={b[1] + 30} text="Barcelona" size={34} align="left" delay={fb + 6} opacity={near} />}
            {tm >= 1 && <Label x={md[0] - 10} y={md[1] + 46} text="Madrid" size={46} align="left" delay={fm + 4} />}
          </>;
        }}
      />
      <YearTag text="1882" />
      <Credit text="Map data: Natural Earth (public domain) · Route simplified: by sea to Marseille, then by train" />
    </AbsoluteFill>
  );
};

/** Act IV: deported by steamer to Dapitan, northwestern Mindanao. */
export const DapitanMap: React.FC = () => {
  const m = maps.philippines;
  const P = m.places as Record<string, Pt>;
  return (
    <AbsoluteFill>
      <RouteMap m={m} pts={m.exile_pts} draw={[0.12, 0.7]} start={{x: 960, y: 540, s: 1}} follow={1.3} end={{x: 1060, y: 700, s: 1.55}} endAt={0.72}
        stops={[{name: 'Manila', side: 'left', at: 0}, {name: 'Dapitan', side: 'left', size: 46}]}
        card={{title: 'Dapitan', sub: 'Northwestern Mindanao'}}
        layers={<>
          <Land d={m.land} fill={C.land} width={1.2} />
          <Land d={m.highlight} fill={C.land} width={1.5} />
          <Land d={m.mindanao} fill={C.ph} width={1.5} />
        </>}
        regions={(f, cam) => <>
          <Region cam={cam} p={P['Luzon']} text="Luzon" f={f} color="#6b5440" />
          <Region cam={cam} p={P['Mindanao']} text="Mindanao" f={f} color="#6b5440" />
        </>}
      />
      <YearTag text="1892" />
      <Credit text="Map data: Natural Earth (public domain) · Highlight: Zamboanga del Norte · Route simplified" />
    </AbsoluteFill>
  );
};
