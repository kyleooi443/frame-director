import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from '../style';
import {Credit, Label, Paper, Print, Vignette, YearTag, ease} from '../ui';
import maps from './data.json';

type Pt = number[];

const Land: React.FC<{d: string[]; fill: string; stroke?: string; width?: number}> = ({d, fill, stroke = C.landEdge, width = 2.5}) => (
  <>{d.map((p, i) => <path key={i} d={p} fill={fill} stroke={stroke} strokeWidth={width} strokeLinejoin="round" />)}</>
);

const Pin: React.FC<{p: Pt; color?: string; r?: number}> = ({p, color = C.red, r = 13}) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={r + 6} fill="rgba(255,255,255,0.75)" />
    <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.ink} strokeWidth={4} />
  </g>
);

/** Draws a path from 0 to `t` of its length. */
const Trace: React.FC<{d: string; t: number; color?: string; width?: number; dash?: string}> = ({d, t, color = C.red, width = 9, dash}) => (
  <>
    <path d={d} pathLength={1} fill="none" stroke="rgba(255,250,235,0.85)" strokeWidth={width + 8} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={`${t} 1`} />
    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={dash && t >= 1 ? dash : `${t} 1`} />
  </>
);

const useT = (start: number, end: number) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return interpolate(frame, [start * durationInFrames, end * durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};

const Camera: React.FC<{from: number; to: number; ox?: number; oy?: number; children: React.ReactNode}> = ({from, to, ox = 960, oy = 540, children}) => {
  const t = useT(0, 1);
  return <AbsoluteFill style={{transform: `scale(${from + (to - from) * t})`, transformOrigin: `${ox}px ${oy}px`}}>{children}</AbsoluteFill>;
};

/** Act I: Teodora's walk from Calamba to the provincial jail in Santa Cruz. */
export const LagunaMap: React.FC = () => {
  const m = maps.laguna;
  const t = useT(0.12, 0.8);
  const P = m.places as Record<string, Pt>;
  return (
    <Paper color={C.sea}>
      <Camera from={1.0} to={1.12} ox={P['Calamba'][0]} oy={P['Calamba'][1]}>
        <svg width="1920" height="1080" style={{position: 'absolute'}}>
          <Land d={m.land} fill={C.land} />
          <Land d={m.laguna} fill="rgba(223,126,102,0.25)" stroke={C.landEdge} width={2} />
          <Land d={m.lakes} fill={C.sea} />
          <Trace d={m.walk} t={t} />
          <Pin p={P['Calamba']} />
          {t > 0.98 && <Pin p={P['Santa Cruz']} color={C.ink} />}
        </svg>
        <Label x={P['Calamba'][0] - 20} y={P['Calamba'][1] + 50} text="Calamba" />
        {t > 0.98 && <Label x={P['Santa Cruz'][0] + 10} y={P['Santa Cruz'][1] - 52} text="Santa Cruz" />}
        <Label x={P['Manila'][0] + 60} y={P['Manila'][1] - 30} text="Manila" size={34} />
        <Label x={1010} y={380} text="Laguna de Bay" size={40} color="#405a6e" />
      </Camera>
      <Print src="archival/act1/teodora.jpg" w={250} h={330} x={1690} y={760} rot={2.5} zoom={[1, 1.03]} border={12} />
      <YearTag text="1871" />
      <Credit text="Map data: Natural Earth (public domain) · Portrait: Teodora Alonso, Wikimedia Commons (PD)" />
    </Paper>
  );
};

/** Act II: the 1882 voyage, Manila to Madrid. */
export const RouteMap: React.FC = () => {
  const m = maps.route;
  const t = useT(0.05, 0.75);
  const tr = useT(0.75, 0.92);
  const P = m.places as Record<string, Pt>;
  const at = (f: number) => t >= f;
  return (
    <Paper color={C.sea}>
      <Camera from={1.0} to={1.03}>
        <svg width="1920" height="1080" style={{position: 'absolute'}}>
          <Land d={m.land} fill={C.land} width={1.5} />
          <Land d={m.highlight} fill={C.ph} width={1.5} />
          <Trace d={m.voyage} t={t} width={7} dash="0.012 0.008" />
          {tr > 0 && <Trace d={m.train} t={tr} color={C.ink} width={6} />}
          <Pin p={P['Manila']} r={10} />
          {at(0.12) && <Pin p={P['Singapore']} r={9} />}
          {at(0.6) && <Pin p={P['Suez']} r={9} />}
          {at(0.99) && <Pin p={P['Barcelona']} r={9} />}
          {tr > 0.98 && <Pin p={P['Madrid']} r={10} color={C.ink} />}
        </svg>
        <Label x={P['Manila'][0]} y={P['Manila'][1] - 44} text="Manila" size={40} />
        {at(0.12) && <Label x={P['Singapore'][0]} y={P['Singapore'][1] + 42} text="Singapore" size={36} />}
        {at(0.6) && <Label x={P['Suez'][0] + 20} y={P['Suez'][1] + 44} text="Suez Canal" size={36} align="left" />}
        {at(0.99) && <Label x={P['Barcelona'][0] + 18} y={P['Barcelona'][1] - 36} text="Barcelona" size={36} align="left" />}
        {tr > 0.98 && <Label x={P['Madrid'][0] - 16} y={P['Madrid'][1] + 40} text="Madrid" size={40} align="right" />}
      </Camera>
      <YearTag text="1882" />
      <Credit text="Map data: Natural Earth (public domain) · Route simplified" />
    </Paper>
  );
};

/** Act IV: deported to Dapitan, northwestern Mindanao. */
export const DapitanMap: React.FC = () => {
  const m = maps.philippines;
  const t = useT(0.15, 0.7);
  const P = m.places as Record<string, Pt>;
  return (
    <Paper color={C.sea}>
      <Camera from={1.0} to={1.1} ox={P['Dapitan'][0]} oy={P['Dapitan'][1]}>
        <svg width="1920" height="1080" style={{position: 'absolute'}}>
          <Land d={m.land} fill={C.land} width={1.5} />
          <Land d={m.highlight} fill={C.land} width={2} />
          <Land d={m.mindanao} fill={C.ph} width={2} />
          <Trace d={m.exile} t={t} width={7} dash="0.02 0.014" />
          <Pin p={P['Manila']} color={C.ink} r={10} />
          {t > 0.98 && <Pin p={P['Dapitan']} />}
        </svg>
        <Label x={P['Manila'][0] - 30} y={P['Manila'][1] - 40} text="Manila" size={38} align="right" />
        {t > 0.98 && <Label x={P['Dapitan'][0] - 30} y={P['Dapitan'][1] - 44} text="Dapitan" size={48} align="right" />}
        <Label x={1180} y={940} text="Mindanao" size={40} color="#6b5440" />
        <Label x={820} y={300} text="Luzon" size={40} color="#6b5440" />
      </Camera>
      <YearTag text="1892" />
      <Credit text="Map data: Natural Earth (public domain) · Highlight: Zamboanga del Norte" />
      <Vignette strength={0.2} />
    </Paper>
  );
};
