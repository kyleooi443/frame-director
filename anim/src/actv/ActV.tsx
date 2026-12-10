import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../style';
import {Credit, Label, Paper, Print, Recreation, Rise, Vignette, ease, pop, tween, useLinear} from '../ui';

const clampT = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Rizal's 1890 essay in La Solidaridad, and what he examined. */
export const Indolence: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const chips = ['Historical tax records', 'Pre-colonial trade accounts', 'Friar estate leases'];
  const out = ['Bad policy', 'Monopolies', 'Neglect of public schools'];
  return (
    <Paper>
      <Print src="archival/act2/la_solidaridad_2.jpg" w={440} h={660} x={360} y={520} rot={-2} />
      <div style={{position: 'absolute', left: 700, top: 150, width: 1120}}>
        <div style={{fontFamily: F.title, fontStyle: 'italic', fontSize: 70, color: C.ink, lineHeight: 1.05}}>Sobre la indolencia de los filipinos</div>
        <div style={{fontFamily: F.ui, fontWeight: 600, fontSize: 32, color: '#5b4a3a', marginTop: 10}}>“On the Indolence of the Filipinos” · La Solidaridad, 1890</div>
        <div style={{display: 'flex', gap: 18, marginTop: 60, flexWrap: 'wrap'}}>
          {chips.map((c, i) => {
            const o = interpolate(frame, [(0.42 + i * 0.06) * d, (0.42 + i * 0.06) * d + 10], [0, 1], clampT);
            return <div key={c} style={{opacity: o, fontFamily: F.label, fontWeight: 900, fontSize: 34, color: C.paper, backgroundColor: C.ink, padding: '10px 22px', textTransform: 'uppercase', letterSpacing: 1}}>{c}</div>;
          })}
        </div>
        <div style={{display: 'flex', gap: 18, marginTop: 40, flexWrap: 'wrap'}}>
          {out.map((c, i) => {
            const o = interpolate(frame, [(0.7 + i * 0.07) * d, (0.7 + i * 0.07) * d + 10], [0, 1], clampT);
            return <div key={c} style={{opacity: o, fontFamily: F.label, fontWeight: 900, fontSize: 40, color: '#fff', backgroundColor: C.red, padding: '10px 22px', textTransform: 'uppercase', letterSpacing: 1}}>{c}</div>;
          })}
        </div>
      </div>
      <Credit text="La Solidaridad masthead · Wikimedia Commons (PD)" />
    </Paper>
  );
};

/** Philippines' PISA reading results. Figures: OECD PISA results via Wikipedia's PISA article (read 2026-12-10). */
const PISA = [
  {year: 2018, score: 340, rank: 'Rank 77'},
  {year: 2022, score: 347, rank: '76th of 81'},
  {year: 2025, score: 367, rank: '72nd of 91'},
];

/**
 * One series over time, so a line with the number counting up at its tip (the /graph skill's form),
 * against the scale's reference of 500. No legend: the title names the series. Text stays in ink.
 */
export const PisaChart: React.FC = () => {
  const frame = useCurrentFrame();
  const X0 = 780, X1 = 1700, Y0 = 860, Y1 = 250, LO = 300, HI = 520;
  const x = (yr: number) => X0 + 70 + ((yr - 2018) / 7) * (X1 - X0 - 100);
  const y = (v: number) => Y0 - ((v - LO) / (HI - LO)) * (Y0 - Y1);
  const pts = PISA.map((p) => [x(p.year), y(p.score)]);
  // Catmull-Rom through the points, sampled densely so the tip can ride the curve
  const curve: number[][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 40; k++) {
      const t = k / 40, t2 = t * t, t3 = t2 * t;
      curve.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  curve.push(pts[pts.length - 1]);
  const T0 = 22, T1 = 140;
  const pr = interpolate(frame, [T0, T1], [0, 1], {...clampT, easing: Easing.bezier(0.45, 0, 0.55, 1)});
  const n = Math.max(1, Math.round(pr * (curve.length - 1)));
  const tip = curve[n];
  const shown = curve.slice(0, n + 1);
  const line = 'M' + shown.map((q) => q.join(',')).join('L');
  const area = `${line}L${tip[0]},${Y0}L${X0},${Y0}Z`;
  const value = LO + ((Y0 - tip[1]) / (Y0 - Y1)) * (HI - LO);
  const halo = interpolate(frame, [T1, T1 + 22], [0, 1], clampT);
  const grid = [300, 350, 400, 450];
  return (
    <Paper>
      <div style={{position: 'absolute', left: 150, top: 190, fontFamily: F.ui, fontWeight: 600, fontSize: 34, color: '#5b4a3a'}}>
        <Rise text="Philippines · PISA reading" delay={4} />
      </div>
      <div style={{position: 'absolute', left: 140, top: 236, fontFamily: F.label, fontWeight: 900, fontSize: 230, lineHeight: 1, color: C.ink, fontVariantNumeric: 'tabular-nums',
        opacity: interpolate(frame, [T0 - 6, T0 + 4], [0, 1], clampT)}}>{Math.round(Math.min(367, Math.max(340, value)))}</div>
      <div style={{position: 'absolute', left: 150, top: 490, width: 520, fontFamily: F.ui, fontWeight: 600, fontSize: 28, lineHeight: 1.35, color: '#5b4a3a',
        opacity: interpolate(frame, [T0, T0 + 14], [0, 1], clampT)}}>
        mean reading score of 15-year-olds. The scale was set so that the OECD average was 500 in 2000.
      </div>
      <svg width="1920" height="1080" style={{position: 'absolute'}}>
        {grid.map((v, i) => (
          <g key={v}>
            <line x1={X0} x2={X0 + (X1 - X0 + 60) * tween(frame, i * 2, i * 2 + 14, 0, 1)} y1={y(v)} y2={y(v)} stroke="rgba(43,34,28,0.16)" strokeWidth={2} />
            <text x={X0 - 22} y={y(v) + 9} textAnchor="end" style={{fontFamily: F.ui, fontWeight: 600, fontSize: 26, fill: 'rgba(43,34,28,0.55)'}}
              opacity={tween(frame, 3 + i * 2, 15 + i * 2, 0, 1)}>{v}</text>
          </g>
        ))}
        <line x1={X0} x2={X0 + (X1 - X0 + 60) * tween(frame, 8, 26, 0, 1)} y1={y(500)} y2={y(500)} stroke={C.ink} strokeWidth={3} strokeDasharray="12 10" />
        <text x={X0 - 22} y={y(500) + 9} textAnchor="end" style={{fontFamily: F.ui, fontWeight: 700, fontSize: 26, fill: C.ink}} opacity={tween(frame, 10, 24, 0, 1)}>500</text>
        <text x={X0 + 10} y={y(500) - 18} style={{fontFamily: F.ui, fontWeight: 600, fontSize: 26, fill: C.ink}} opacity={tween(frame, 14, 30, 0, 1)}>OECD average when the scale was set (2000)</text>
        {pr > 0 && <path d={area} fill={C.red} opacity={0.1} />}
        {pr > 0 && <path d={line} fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
        {PISA.map((p, i) => {
          const reached = frame - (T0 + (T1 - T0) * (i / (PISA.length - 1)));
          const k = tween(reached, 0, 12, 0, 1, pop);
          return (
            <g key={p.year}>
              <text x={x(p.year)} y={Y0 + 50} textAnchor="middle" style={{fontFamily: F.label, fontWeight: 900, fontSize: 40, fill: C.ink}} opacity={tween(frame, 6 + i * 3, 20 + i * 3, 0, 1)}>{p.year}</text>
              {reached >= 0 && <>
                <circle cx={pts[i][0]} cy={pts[i][1]} r={11 * k} fill={C.red} stroke={C.paper} strokeWidth={4} />
                <text x={pts[i][0]} y={pts[i][1] - 30} textAnchor="middle" style={{fontFamily: F.label, fontWeight: 900, fontSize: 38, fill: C.ink}} opacity={k}>{p.score}</text>
                <text x={x(p.year)} y={Y0 + 88} textAnchor="middle" style={{fontFamily: F.ui, fontWeight: 700, fontSize: 26, fill: '#5b4a3a'}} opacity={k}>{p.rank}</text>
              </>}
            </g>
          );
        })}
        {pr > 0 && pr < 1 && <circle cx={tip[0]} cy={tip[1]} r={10} fill={C.red} stroke={C.paper} strokeWidth={4} />}
        {halo > 0 && halo < 1 && <circle cx={tip[0]} cy={tip[1]} r={14 + 50 * halo} fill={C.red} opacity={0.25 * (1 - halo)} />}
      </svg>
      <Credit text="Source: OECD, PISA 2018, 2022 and 2025 results, as tabulated in Wikipedia's PISA article (read 2026-12-10)" />
    </Paper>
  );
};

// ---- Present day: the glass look of the team's own apps (pjx, LYRA): frosted panels over a moving colour field ----

const GLASS: React.CSSProperties = {
  background: 'rgba(25,29,36,0.42)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 28,
  backdropFilter: 'blur(24px) saturate(1.6)', WebkitBackdropFilter: 'blur(24px) saturate(1.6)',
  boxShadow: '0 14px 44px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.14)', color: '#f5f7fa', fontFamily: F.ui,
};
const COBALT = '#2865dc';

/** Slowly moving colour field: the light the glass picks up. */
const Aurora: React.FC<{dim?: number}> = ({dim = 0}) => {
  const t = useCurrentFrame() / 30;
  const blob = (x: number, y: number, r: number, c: string) => `radial-gradient(circle ${r}px at ${x}% ${y}%, ${c}, rgba(0,0,0,0) 70%)`;
  return (
    <AbsoluteFill style={{backgroundColor: '#0c0e14'}}>
      <AbsoluteFill style={{filter: 'blur(40px)', opacity: 1 - dim, background: [
        blob(25 + 8 * Math.sin(t * 0.4), 30 + 6 * Math.cos(t * 0.3), 620, 'rgba(40,101,220,0.75)'),
        blob(75 + 6 * Math.cos(t * 0.35), 25 + 8 * Math.sin(t * 0.45), 520, 'rgba(179,53,43,0.6)'),
        blob(60 + 10 * Math.sin(t * 0.25), 80 + 5 * Math.cos(t * 0.4), 640, 'rgba(242,194,48,0.32)'),
        blob(15 + 6 * Math.cos(t * 0.3), 85, 480, 'rgba(122,162,247,0.4)'),
      ].join(',')}} />
    </AbsoluteFill>
  );
};

type Note = {app: string; icon: string; color: string; title: string; body: string; tag?: string; at: number};
// Fictional apps and accounts; every claim is a paraphrase of a common hoax, flagged as such.
const NOTES: Note[] = [
  {app: 'For You', icon: 'F', color: '#e24a3a', title: 'Account A', body: 'The royal gold was hidden for centuries — share before they delete this!', tag: 'Debunked myth', at: 18},
  {app: 'Trending', icon: 'T', color: '#f2a530', title: '12K people are sharing this', body: 'Those were the golden years. Nobody suffered back then.', tag: 'Denies recorded abuses', at: 50},
  {app: 'Group chat', icon: 'G', color: '#33b36b', title: 'Tita Account', body: '“…”  — a quote credited to a hero, with no source', tag: 'Unsourced quote', at: 82},
  {app: 'For You', icon: 'F', color: '#e24a3a', title: 'Account D', body: 'What they never taught you in school (part 7)', at: 108},
  {app: 'Trending', icon: 'T', color: '#f2a530', title: 'Breaking', body: 'The REAL history they tried to hide', at: 128},
  {app: 'Video', icon: 'V', color: '#7aa2f7', title: 'Account E', body: 'Rare footage that “proves” it — 2.1M views', at: 146},
  {app: 'For You', icon: 'F', color: '#e24a3a', title: 'Account F', body: 'Share if you agree. Ignore the haters.', at: 162},
];

const Notification: React.FC<{n: Note; frame: number; scale?: number}> = ({n, frame, scale = 1}) => (
  <div style={{...GLASS, borderRadius: 26 * scale, padding: `${16 * scale}px ${18 * scale}px`, display: 'flex', gap: 14 * scale, alignItems: 'flex-start', width: '100%', boxSizing: 'border-box'}}>
    <div style={{width: 46 * scale, height: 46 * scale, borderRadius: 13 * scale, flexShrink: 0, background: `linear-gradient(145deg, ${n.color}, ${n.color}aa)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 24 * scale, color: '#fff', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)'}}>{n.icon}</div>
    <div style={{flex: 1, minWidth: 0}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 15 * scale, color: 'rgba(245,247,250,0.62)', fontWeight: 600, letterSpacing: 0.3}}>
        <span>{n.app.toUpperCase()}</span><span>now</span>
      </div>
      <div style={{fontWeight: 700, fontSize: 20 * scale, marginTop: 3 * scale}}>{n.title}</div>
      <div style={{fontWeight: 500, fontSize: 19 * scale, lineHeight: 1.28, color: 'rgba(245,247,250,0.88)', marginTop: 2 * scale}}>{n.body}</div>
      {n.tag && (
        <div style={{display: 'inline-block', marginTop: 10 * scale, padding: `${4 * scale}px ${12 * scale}px`, borderRadius: 999, fontWeight: 700, fontSize: 15 * scale, letterSpacing: 0.4,
          background: 'rgba(226,74,58,0.22)', border: '1px solid rgba(255,140,120,0.55)', color: '#ffd2c8',
          transform: `scale(${tween(frame - n.at, 26, 38, 0, 1, pop)})`, transformOrigin: 'left center'}}>⚠ {n.tag}</div>
      )}
    </div>
  </div>
);

/** A phone drawn in CSS: dark frame, the island, a lock screen over the colour field. */
const Handset: React.FC<{children: React.ReactNode; w: number; h: number}> = ({children, w, h}) => (
  <div style={{width: w, height: h, borderRadius: 72, padding: 14, boxSizing: 'border-box', background: 'linear-gradient(145deg, #3a3d45, #121317 40%, #26282e)',
    boxShadow: '0 50px 120px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,255,255,0.08)'}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 58, overflow: 'hidden', background: '#0c0e14'}}>
      <Aurora />
      {children}
      <div style={{position: 'absolute', left: '50%', top: 16, width: 128, height: 36, marginLeft: -64, borderRadius: 20, backgroundColor: '#000'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.14), rgba(255,255,255,0) 30%)', pointerEvents: 'none'}} />
    </div>
  </div>
);

/** Act V: notifications pile up on a lock screen faster than anyone could check them, and spill out around the phone. */
export const Feed: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const rise = tween(frame, 0, 34, 0, 1);
  const turn = interpolate(frame, [0, d], [-16, -6]);
  const push = interpolate(frame, [0, d], [1, 1.08]);
  const arrived = NOTES.filter((n) => frame >= n.at);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Aurora />
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        {/* glass cards spilling out around the phone, at several depths */}
        {NOTES.slice(2).map((n, i) => {
          const k = tween(frame, n.at + 8, n.at + 30, 0, 1);
          const depth = [0.62, 0.8, 0.55, 0.72, 0.9][i];
          const x = [1180, 1320, 220, 1240, 160][i];
          const y = [180, 600, 260, 860, 700][i] - frame * (1.2 - depth) * 0.9;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y + (1 - k) * 80, width: 560, opacity: k * (0.4 + 0.6 * depth), transform: `scale(${depth})`, transformOrigin: 'left top',
              filter: `blur(${(1 - depth) * 7}px)`}}>
              <Notification n={n} frame={frame} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 960 - 230, top: 90 + (1 - rise) * 300, opacity: Math.min(1, rise * 1.6),
          transform: `perspective(1800px) rotateY(${turn}deg) rotateX(4deg)`}}>
          <Handset w={460} h={940}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 86, textAlign: 'center', color: '#f5f7fa', fontFamily: F.ui}}>
              <div style={{fontWeight: 600, fontSize: 20, opacity: 0.8}}>Wednesday, December 30</div>
              <div style={{fontWeight: 300, fontSize: 112, lineHeight: 1}}>9:41</div>
            </div>
            <div style={{position: 'absolute', left: 16, right: 16, top: 260}}>
              {arrived.slice(-4).reverse().map((n, i) => {
                const k = tween(frame, n.at, n.at + 16, 0, 1, Easing.out(Easing.back(1.4)));
                const sc = 1 - i * 0.035;
                return (
                  <div key={n.at} style={{marginBottom: 10, transform: `translateY(${(1 - k) * -60}px) scale(${sc * (0.9 + 0.1 * k)})`, opacity: Math.min(1, k * 1.4) * (1 - i * 0.12)}}>
                    <Notification n={n} frame={frame} scale={0.84} />
                  </div>
                );
              })}
            </div>
          </Handset>
        </div>
      </AbsoluteFill>
      <Recreation text="Illustration — fictional accounts, paraphrased claims" />
    </AbsoluteFill>
  );
};

const PANEL = [
  {app: 'Trending', title: 'Outrage, in your area', hot: true}, {app: 'For You', title: 'You missed 48 posts'}, {app: 'Video', title: 'Rare footage that “proves” it', hot: true},
  {app: 'Group chat', title: 'Forwarded many times'}, {app: 'For You', title: 'The REAL history they hid', hot: true}, {app: 'News', title: 'Fact check: claim is false'},
  {app: 'Trending', title: 'Share if you agree', hot: true}, {app: 'For You', title: 'People like you are angry'},
];

/** Split screen: restricted schooling then; now a notification panel where the angriest posts float to the top. */
export const Split: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const w = interpolate(frame, [0, 18], [0, 1], {...clampT, easing: ease});
  return (
    <AbsoluteFill style={{backgroundColor: C.night}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 960 * w, height: 1080, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, width: 960}}>
          <Paper>
            <Print src="archival/act1/intramuros_1880.jpg" w={820} h={500} x={480} y={470} rot={-1.5} filter="sepia(0.6) contrast(1.05)" />
            <Label x={480} y={830} text="Then: schooling kept from most" size={40} />
          </Paper>
        </div>
      </div>
      <div style={{position: 'absolute', left: 960 + 960 * (1 - w), top: 0, width: 960, height: 1080, overflow: 'hidden'}}>
        <Aurora />
        <div style={{position: 'absolute', left: 150, top: 0, width: 660}}>
          {PANEL.concat(PANEL).map((n, i) => {
            const y = 70 + i * 128 - frame * 2.2;
            if (y < -140 || y > 1100) return null;
            return (
              <div key={i} style={{position: 'absolute', top: y, left: 0, right: 0, ...GLASS, borderRadius: 24, padding: '18px 22px', display: 'flex', gap: 16, alignItems: 'center',
                border: n.hot ? '1px solid rgba(255,140,120,0.5)' : GLASS.border}}>
                <div style={{width: 48, height: 48, borderRadius: 14, background: n.hot ? 'linear-gradient(145deg,#e24a3a,#f2a530)' : `linear-gradient(145deg, ${COBALT}, #7aa2f7)`, flexShrink: 0}} />
                <div style={{flex: 1}}>
                  <div style={{fontSize: 15, fontWeight: 600, color: 'rgba(245,247,250,0.6)', letterSpacing: 0.4}}>{n.app.toUpperCase()} · now</div>
                  <div style={{fontSize: 24, fontWeight: 600, marginTop: 2}}>{n.title}</div>
                </div>
                {n.hot && <div style={{padding: '5px 12px', borderRadius: 999, background: 'rgba(226,74,58,0.25)', color: '#ffd2c8', fontSize: 15, fontWeight: 700}}>▲ Trending</div>}
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 820, height: 260, background: 'linear-gradient(180deg, rgba(12,14,20,0), rgba(12,14,20,0.85) 45%)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 940, display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [0.1 * d, 0.1 * d + 10], [0, 1], clampT)}}>
          <div style={{...GLASS, borderRadius: 999, padding: '14px 34px', fontSize: 32, fontWeight: 700, letterSpacing: 1}}>Now: feeds ranked by outrage</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 958, top: 0, width: 4, height: 1080, background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.7), rgba(255,255,255,0))', opacity: w}} />
    </AbsoluteFill>
  );
};

/**
 * The idea in one simple chart: what a ranking rewards. Three bars, no numbers, because this is our own
 * illustration, not measured data. Outrage and sharing win; accuracy is left behind and buried.
 */
const BARS = [
  {label: 'Outrage', len: 0.92, color: '#e24a3a', note: 'Shown first'},
  {label: 'Shares', len: 0.8, color: '#f2a530'},
  {label: 'Accuracy', len: 0.24, color: '#7aa2f7', note: 'Buried'},
];
export const Network: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const card = tween(frame, 0, 30, 0, 1);
  return (
    <AbsoluteFill>
      <Aurora dim={0.25} />
      <div style={{position: 'absolute', left: 260, top: 200 + (1 - card) * 60, width: 1400, opacity: card, ...GLASS, borderRadius: 40, padding: '56px 70px 60px', boxSizing: 'border-box'}}>
        <div style={{fontSize: 26, fontWeight: 600, letterSpacing: 3, color: 'rgba(245,247,250,0.6)'}}>WHAT A FEED RANKS FIRST</div>
        <div style={{height: 1, background: 'rgba(255,255,255,0.14)', margin: '26px 0 40px'}} />
        {BARS.map((b, i) => {
          const g = tween(frame, 24 + i * 16, 24 + i * 16 + 46, 0, 1, ease);
          const dimmed = i === 2 ? interpolate(frame, [0.45 * d, 0.55 * d], [1, 0.55], clampT) : 1;
          return (
            <div key={b.label} style={{display: 'flex', alignItems: 'center', marginBottom: 44, opacity: dimmed}}>
              <div style={{width: 230, fontSize: 40, fontWeight: 700}}>{b.label}</div>
              <div style={{flex: 1, height: 34, position: 'relative'}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: 999, background: 'rgba(255,255,255,0.06)'}} />
                <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${b.len * g * 100}%`, borderRadius: 999,
                  background: `linear-gradient(90deg, ${b.color}cc, ${b.color})`, boxShadow: `0 0 30px ${b.color}55`}} />
              </div>
              <div style={{width: 210, paddingLeft: 26, fontSize: 28, fontWeight: 700, color: i === 0 ? '#ffd2c8' : 'rgba(245,247,250,0.7)',
                opacity: tween(frame, 0.32 * d + i * 10, 0.32 * d + i * 10 + 14, 0, 1)}}>{b.note ?? ''}</div>
            </div>
          );
        })}
        <div style={{fontFamily: F.title, fontWeight: 600, fontSize: 54, marginTop: 10, color: '#fff'}}>
          <Rise text="What gets amplified is a design choice." delay={Math.round(0.4 * d)} stagger={3} />
        </div>
      </div>
      <div style={{position: 'absolute', right: 40, bottom: 36, fontFamily: F.ui, fontWeight: 600, fontSize: 20, color: 'rgba(240,230,210,0.6)'}}>Illustration: our own diagram, not measured data</div>
    </AbsoluteFill>
  );
};

/** The Noli in a museum case under a spotlight. The glass lifts away: the book is meant to be read. */
export const GlassCase: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const lift = tween(frame, 0.55 * d, 0.85 * d, 0, 1, ease);
  const push = useLinear();
  const glint = ((frame * 6) % 1400) - 300;
  return (
    <AbsoluteFill style={{backgroundColor: '#1b1612', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1 + 0.05 * push})`}}>
        {/* spotlight cone from above */}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 28% 70% at 50% 0%, rgba(255,226,170,0.28), rgba(255,226,170,0) 100%)'}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 36% 12% at 50% 80%, rgba(255,226,170,0.2), rgba(0,0,0,0) 100%)'}} />
        {/* plinth: top face and front */}
        <div style={{position: 'absolute', left: 610, top: 770, width: 700, height: 34, background: 'linear-gradient(#6b5440, #574330)'}} />
        <div style={{position: 'absolute', left: 610, top: 804, width: 700, height: 280, background: 'linear-gradient(#3e3024, #241b14)', boxShadow: '0 -2px 0 rgba(255,220,170,0.15) inset'}} />
        {/* book on a small stand, contact shadow on the plinth */}
        <div style={{position: 'absolute', left: 790, top: 772, width: 340, height: 22, borderRadius: '50%', background: 'rgba(10,6,3,0.55)', filter: 'blur(8px)'}} />
        <div style={{position: 'absolute', left: 940, top: 700, width: 40, height: 80, background: '#2a2018', transform: 'skewX(-14deg)'}} />
        <div style={{position: 'absolute', left: 960 - 160, top: 262, width: 320, height: 510, boxShadow: '18px 26px 40px rgba(0,0,0,0.55)'}}>
          <Img src={staticFile('archival/act3/noli_1887.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.3) contrast(1.05) brightness(1.05)'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,230,180,0.18), rgba(0,0,0,0) 40%, rgba(0,0,0,0.25))'}} />
        </div>
        {/* glass case: sits on the plinth top, lifts away */}
        <div style={{position: 'absolute', left: 650, top: 180 - lift * 1100, width: 620, height: 594, opacity: 1 - lift * 0.3}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: -26, height: 26, background: 'rgba(200,225,235,0.16)', transform: 'skewX(-30deg)', transformOrigin: 'bottom', borderTop: '2px solid rgba(230,245,250,0.5)'}} />
          <div style={{position: 'absolute', inset: 0, border: '3px solid rgba(225,240,245,0.55)', background: 'linear-gradient(180deg, rgba(200,225,235,0.10), rgba(200,225,235,0.04))', overflow: 'hidden'}}>
            <div style={{position: 'absolute', top: -200, left: glint, width: 90, height: 1000, transform: 'rotate(22deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.16), rgba(255,255,255,0))'}} />
            <div style={{position: 'absolute', top: -200, left: glint + 140, width: 30, height: 1000, transform: 'rotate(22deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.1), rgba(255,255,255,0))'}} />
          </div>
        </div>
      </AbsoluteFill>
      <Vignette strength={0.7} />
      <Credit text="Noli Me Tángere, first edition cover, 1887 · Wikimedia Commons (PD)" />
    </AbsoluteFill>
  );
};

/** Closing line: plain text, as the script asks. */
export const Closing: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const o = interpolate(frame, [d - 170, d - 140], [0, 1], clampT) * interpolate(frame, [d - 20, d], [1, 0], clampT);
  const book = interpolate(frame, [d - 175, d - 150], [1, 0], clampT);
  return (
    <AbsoluteFill style={{backgroundColor: '#1d1b19', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{opacity: book}}>
        <Print src="archival/open/rizal_1890s.jpg" w={520} h={740} x={960} y={520} rot={0} zoom={[1, 1.1]} filter="grayscale(1) contrast(1.05)" />
      </div>
      <div style={{opacity: o, fontFamily: F.title, fontSize: 96, color: '#f1e8d6'}}>Verification is civic work.</div>
    </AbsoluteFill>
  );
};
