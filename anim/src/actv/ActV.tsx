import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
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
        <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 32, color: '#5b4a3a', marginTop: 10}}>“On the Indolence of the Filipinos” · La Solidaridad, 1890</div>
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
      <div style={{position: 'absolute', left: 150, top: 190, fontFamily: F.body, fontWeight: 600, fontSize: 34, color: '#5b4a3a'}}>
        <Rise text="Philippines · PISA reading" delay={4} />
      </div>
      <div style={{position: 'absolute', left: 140, top: 236, fontFamily: F.label, fontWeight: 900, fontSize: 230, lineHeight: 1, color: C.ink, fontVariantNumeric: 'tabular-nums',
        opacity: interpolate(frame, [T0 - 6, T0 + 4], [0, 1], clampT)}}>{Math.round(Math.min(367, Math.max(340, value)))}</div>
      <div style={{position: 'absolute', left: 150, top: 490, width: 520, fontFamily: F.body, fontWeight: 600, fontSize: 28, lineHeight: 1.35, color: '#5b4a3a',
        opacity: interpolate(frame, [T0, T0 + 14], [0, 1], clampT)}}>
        mean reading score of 15-year-olds. The scale was set so that the OECD average was 500 in 2000.
      </div>
      <svg width="1920" height="1080" style={{position: 'absolute'}}>
        {grid.map((v, i) => (
          <g key={v}>
            <line x1={X0} x2={X0 + (X1 - X0 + 60) * tween(frame, i * 2, i * 2 + 14, 0, 1)} y1={y(v)} y2={y(v)} stroke="rgba(43,34,28,0.16)" strokeWidth={2} />
            <text x={X0 - 22} y={y(v) + 9} textAnchor="end" style={{fontFamily: F.body, fontWeight: 600, fontSize: 26, fill: 'rgba(43,34,28,0.55)'}}
              opacity={tween(frame, 3 + i * 2, 15 + i * 2, 0, 1)}>{v}</text>
          </g>
        ))}
        <line x1={X0} x2={X0 + (X1 - X0 + 60) * tween(frame, 8, 26, 0, 1)} y1={y(500)} y2={y(500)} stroke={C.ink} strokeWidth={3} strokeDasharray="12 10" />
        <text x={X0 - 22} y={y(500) + 9} textAnchor="end" style={{fontFamily: F.body, fontWeight: 700, fontSize: 26, fill: C.ink}} opacity={tween(frame, 10, 24, 0, 1)}>500</text>
        <text x={X0 + 10} y={y(500) - 18} style={{fontFamily: F.body, fontWeight: 600, fontSize: 26, fill: C.ink}} opacity={tween(frame, 14, 30, 0, 1)}>OECD average when the scale was set (2000)</text>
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
                <text x={x(p.year)} y={Y0 + 88} textAnchor="middle" style={{fontFamily: F.body, fontWeight: 700, fontSize: 26, fill: '#5b4a3a'}} opacity={k}>{p.rank}</text>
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

const posts = [
  {who: 'Account A', text: 'The royal gold was hidden for centuries — share before they delete this!', tag: 'Debunked myth'},
  {who: 'Account B', text: 'Those were the golden years. Nobody suffered back then.', tag: 'Denies recorded abuses'},
  {who: 'Account C', text: '“…”  — a quote credited to a hero, with no source', tag: 'Unsourced quote'},
];

// iPhone frame: the team's Canva mockup (media/act5/iphone_frame.png, 843x1740, screen cut out by hand-run script).
const FRAME_W = 843, FRAME_H = 1740, SCREEN = {x: 33, y: 27, w: 776, h: 1686, r: 112};

/** A phone in the team's iPhone frame, showing a feed with one paraphrased hoax. Accounts are fictional. */
const Phone: React.FC<{x: number; rot: number; post: (typeof posts)[number]; delay: number; scroll: number; w?: number}> = ({x, rot, post, delay, scroll, w = 400}) => {
  const frame = useCurrentFrame() - delay;
  const k = w / FRAME_W;
  const h = FRAME_H * k;
  const a = tween(frame, 0, 34, 0, 1);
  const tilt = tween(frame, 0, 40, 24, 0);
  const filler = [0, 1, 2, 3, 4];
  if (frame < 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: 150 + (1 - a) * 260, width: w, height: h, opacity: Math.min(1, a * 2),
      transform: `perspective(1600px) rotateX(${tilt * 0.5}deg) rotateY(${-tilt * Math.sign(rot || 1)}deg) rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', left: '6%', right: '6%', bottom: -30, height: 60, borderRadius: '50%', background: 'rgba(20,12,4,0.35)', filter: 'blur(22px)'}} />
      <div style={{position: 'absolute', left: SCREEN.x * k, top: SCREEN.y * k, width: SCREEN.w * k, height: SCREEN.h * k, borderRadius: SCREEN.r * k,
        backgroundColor: '#f6f4ef', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 92, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '18px 34px 0', boxSizing: 'border-box', fontFamily: F.body, fontWeight: 700, fontSize: 20, color: '#111', zIndex: 2, backgroundColor: '#f6f4ef'}}>
          <span>9:41</span><span style={{letterSpacing: 2}}>▮▮▮</span>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 92 - scroll}}>
          {filler.map((n) => (
            <div key={n} style={{padding: '20px 22px', borderBottom: '1px solid #e2ded6'}}>
              {n === 1 ? (
                <>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                    <div style={{width: 44, height: 44, borderRadius: 22, background: 'linear-gradient(135deg,#b7b2a8,#8d877c)'}} />
                    <div>
                      <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 21, color: '#222'}}>{post.who}</div>
                      <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 16, color: '#888'}}>2h · Public</div>
                    </div>
                  </div>
                  <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 24, color: '#1b1b1b', marginTop: 12, lineHeight: 1.28}}>{post.text}</div>
                  <div style={{height: 150, marginTop: 12, borderRadius: 14, background: 'linear-gradient(135deg,#d9b25a,#8b5a2b)'}} />
                  <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 18, color: '#777', marginTop: 10}}>♥ 48K   ↻ 12K   ✉ 3K</div>
                  <div style={{marginTop: 12, display: 'inline-block', backgroundColor: C.red, color: '#fff', fontFamily: F.label, fontWeight: 900, fontSize: 22,
                    padding: '4px 12px', textTransform: 'uppercase', transform: `scale(${tween(frame, 46, 58, 0, 1, pop)})`, transformOrigin: 'left center'}}>{post.tag}</div>
                </>
              ) : (
                <>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                    <div style={{width: 44, height: 44, borderRadius: 22, backgroundColor: '#d6d2ca'}} />
                    <div style={{height: 16, width: '42%', backgroundColor: '#d6d2ca', borderRadius: 4}} />
                  </div>
                  <div style={{height: 14, width: '90%', backgroundColor: '#e2ded6', borderRadius: 4, marginTop: 14}} />
                  <div style={{height: 120, marginTop: 12, backgroundColor: '#e8e4dc', borderRadius: 14}} />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <Img src={staticFile('act5/iphone_frame.png')} style={{position: 'absolute', inset: 0, width: w, height: h}} />
      <div style={{position: 'absolute', left: SCREEN.x * k, top: SCREEN.y * k, width: SCREEN.w * k, height: SCREEN.h * k, borderRadius: SCREEN.r * k,
        background: 'linear-gradient(115deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.08))', pointerEvents: 'none'}} />
    </div>
  );
};

export const Feed: React.FC = () => {
  const p = useLinear();
  return (
    <Paper color="#d9d2c4">
      <Phone x={230} rot={-4} post={posts[0]} delay={0} scroll={40 + 150 * p} />
      <Phone x={760} rot={0} post={posts[1]} delay={10} scroll={20 + 120 * p} />
      <Phone x={1290} rot={4} post={posts[2]} delay={20} scroll={60 + 140 * p} />
      <Recreation text="Illustration — fictional accounts, paraphrased claims" />
    </Paper>
  );
};

/** Split screen: restricted schooling then; feeds ranked by outrage now. */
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
      <div style={{position: 'absolute', left: 960 + 960 * (1 - w), top: 0, width: 960, height: 1080, overflow: 'hidden', backgroundColor: '#1c1d24'}}>
        {Array.from({length: 7}, (_, i) => {
          const y = ((i * 170 - frame * 3) % 1190 + 1190) % 1190 - 110;
          const hot = i % 3 === 0;
          return (
            <div key={i} style={{position: 'absolute', left: 200, top: y, width: 560, height: 140, borderRadius: 14, backgroundColor: hot ? '#3a2226' : '#2b2c34',
              border: hot ? `3px solid ${C.red}` : '3px solid #3a3b45', padding: 18, boxSizing: 'border-box'}}>
              <div style={{height: 16, width: '40%', backgroundColor: '#55565f', borderRadius: 4}} />
              <div style={{height: 14, width: '85%', backgroundColor: '#44454e', borderRadius: 4, marginTop: 14}} />
              {hot && <div style={{position: 'absolute', right: 16, top: 14, fontFamily: F.label, fontWeight: 900, fontSize: 26, color: C.red}}>▲ TRENDING</div>}
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', fontFamily: F.label, fontWeight: 900, fontSize: 40, color: '#f0e6d2', textTransform: 'uppercase',
          opacity: interpolate(frame, [0.1 * d, 0.1 * d + 10], [0, 1], clampT)}}>Now: feeds ranked by outrage</div>
      </div>
      <div style={{position: 'absolute', left: 957, top: 0, width: 6, height: 1080, backgroundColor: C.yellow, opacity: w}} />
    </AbsoluteFill>
  );
};

const LAYERS = [
  {title: 'Signals in', nodes: ['Outrage', 'Novelty', 'Shares', 'Sourced', 'Accurate', 'Context']},
  {title: 'Ranking model', nodes: Array(7).fill('')},
  {title: '', nodes: Array(7).fill('')},
  {title: 'Your feed', nodes: ['Shown first', '', '', 'Buried']},
];
const LX = [470, 860, 1180, 1520];
const HOT = 3; // the first three signals carry the heavy weights

/**
 * Our own illustration of a ranking model, drawn like a feed-forward network diagram:
 * signals on the left, weighted connections, a ranked feed on the right. The heavy (red)
 * paths come from engagement signals; accuracy signals barely reach the top.
 */
export const Network: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const ny = (n: number, i: number) => 560 + (i - (n - 1) / 2) * (n > 6 ? 82 : 104);
  const nodes = LAYERS.map((L, li) => L.nodes.map((_, i) => [LX[li], ny(L.nodes.length, i)]));
  // weight of an edge: fixed seed; edges fed by the engagement signals stay hot all the way to "Shown first"
  const heat = LAYERS.map((L) => L.nodes.map(() => 0));
  LAYERS[0].nodes.forEach((_, i) => (heat[0][i] = i < HOT ? 1 : 0.1));
  for (let li = 1; li < LAYERS.length; li++) {
    heat[li] = heat[li].map((_, j) => {
      const w = heat[li - 1].map((h, i) => h * (0.4 + 0.6 * random(`w${li}-${i}-${j}`)));
      return Math.min(1, Math.max(...w) * (li === LAYERS.length - 1 ? (j === 0 ? 1.3 : 0.5 - j * 0.1) : 1.1));
    });
  }
  const layerIn = (li: number) => 10 + li * 22;
  const hotOn = tween(frame, 0.32 * d, 0.5 * d, 0, 1, ease);
  return (
    <AbsoluteFill style={{backgroundColor: '#14151a'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 55% at 50% 52%, rgba(90,96,120,0.28), rgba(0,0,0,0) 70%)'}} />
      <svg width="1920" height="1080" style={{position: 'absolute'}}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        {nodes.slice(1).map((col, li) => col.map((b, j) => nodes[li].map((a2, i) => {
          const k = tween(frame, layerIn(li + 1) - 8 + i, layerIn(li + 1) + 10 + i, 0, 1);
          const h = Math.min(heat[li][i], heat[li + 1][j] + 0.2);
          const hot = h > 0.55;
          const x2 = a2[0] + (b[0] - a2[0]) * k;
          const y2 = a2[1] + (b[1] - a2[1]) * k;
          const stroke = hot ? `rgba(226,74,58,${0.25 + 0.65 * hotOn})` : 'rgba(150,156,175,0.22)';
          return <line key={`${li}-${i}-${j}`} x1={a2[0]} y1={a2[1]} x2={x2} y2={y2} stroke={stroke} strokeWidth={hot ? 1.5 + 3 * hotOn * h : 1.3} />;
        })))}
        {/* signals travelling along the hot paths */}
        {nodes.slice(1).map((col, li) => col.map((b, j) => nodes[li].map((a2, i) => {
          const h = Math.min(heat[li][i], heat[li + 1][j] + 0.2);
          if (h <= 0.55 || hotOn <= 0) return null;
          const ph = ((frame + random(`p${li}${i}${j}`) * 40) % 40) / 40;
          return <circle key={`s${li}-${i}-${j}`} cx={a2[0] + (b[0] - a2[0]) * ph} cy={a2[1] + (b[1] - a2[1]) * ph} r={4} fill="#ffb3a6" opacity={hotOn * Math.sin(Math.PI * ph)} />;
        })))}
        {nodes.map((col, li) => col.map((q, i) => {
          const k = tween(frame, layerIn(li) + i * 2, layerIn(li) + i * 2 + 14, 0, 1, pop);
          const h = heat[li][i];
          const hot = h > 0.55 && hotOn > 0;
          const r = (li === 0 || li === LAYERS.length - 1 ? 22 : 17) * k;
          return (
            <g key={`n${li}-${i}`}>
              {hot && <circle cx={q[0]} cy={q[1]} r={r * 1.9} fill={C.red} opacity={0.45 * hotOn} filter="url(#glow)" />}
              <circle cx={q[0]} cy={q[1]} r={r} fill={hot ? C.red : '#2a2c35'} stroke={hot ? '#ffd2c8' : '#9aa0b4'} strokeWidth={3} />
            </g>
          );
        }))}
        {LAYERS[0].nodes.map((t, i) => (
          <text key={t} x={LX[0] - 44} y={ny(6, i) + 10} textAnchor="end" style={{fontFamily: F.label, fontWeight: 900, fontSize: 32, fill: i < HOT ? '#f0d6cf' : '#9aa0b4', letterSpacing: 1}}
            opacity={tween(frame, layerIn(0) + i * 2, layerIn(0) + i * 2 + 14, 0, 1)}>{t.toUpperCase()}</text>
        ))}
        {LAYERS[3].nodes.map((t, i) => t && (
          <text key={t} x={LX[3] + 44} y={ny(4, i) + 10} style={{fontFamily: F.label, fontWeight: 900, fontSize: 32, fill: i === 0 ? '#f0d6cf' : '#9aa0b4', letterSpacing: 1}}
            opacity={tween(frame, layerIn(3) + 10, layerIn(3) + 24, 0, 1)}>{t.toUpperCase()}</text>
        ))}
        {LAYERS.map((L, li) => L.title && (
          <text key={L.title} x={li === 1 ? (LX[1] + LX[2]) / 2 : LX[li]} y={215} textAnchor="middle" style={{fontFamily: F.body, fontWeight: 700, fontSize: 26, fill: '#8d93a8', letterSpacing: 4}}
            opacity={tween(frame, layerIn(li), layerIn(li) + 16, 0, 1)}>{L.title.toUpperCase()}</text>
        ))}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 88, textAlign: 'center', fontFamily: F.label, fontWeight: 900, fontSize: 54, color: '#f0e6d2', letterSpacing: 2}}>
        <Rise text="WHAT GETS AMPLIFIED IS A DESIGN CHOICE" delay={Math.round(0.36 * d)} stagger={3} />
      </div>
      <Vignette strength={0.55} />
      <div style={{position: 'absolute', right: 40, bottom: 36, fontFamily: F.body, fontWeight: 600, fontSize: 20, color: 'rgba(240,230,210,0.55)'}}>Illustration: our own diagram</div>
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
