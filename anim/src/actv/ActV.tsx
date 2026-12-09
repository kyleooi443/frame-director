import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../style';
import {Credit, Label, Paper, Print, Recreation, ease, useFade, useProgress} from '../ui';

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
  {year: '2018', score: 340, rank: 'rank 77'},
  {year: '2022', score: 347, rank: '76th of 81'},
  {year: '2025', score: 367, rank: '72nd of 91'},
];

export const PisaChart: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const max = 600;
  return (
    <Paper>
      <div style={{position: 'absolute', left: 160, top: 110, fontFamily: F.label, fontWeight: 900, fontSize: 60, color: C.ink, letterSpacing: 2}}>
        PISA READING · PHILIPPINES
      </div>
      <div style={{position: 'absolute', left: 160, top: 185, fontFamily: F.body, fontWeight: 600, fontSize: 30, color: '#5b4a3a'}}>
        Mean score of 15-year-olds (scale set at 500 = OECD average in 2000)
      </div>
      <div style={{position: 'absolute', left: 260, top: 300, width: 1400, height: 560, borderBottom: `4px solid ${C.ink}`, display: 'flex', alignItems: 'flex-end', gap: 160, paddingLeft: 120}}>
        {PISA.map((p, i) => {
          const g = interpolate(frame, [(0.15 + i * 0.12) * d, (0.15 + i * 0.12) * d + 24], [0, 1], {...clampT, easing: ease});
          return (
            <div key={p.year} style={{width: 260, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{fontFamily: F.label, fontWeight: 900, fontSize: 64, color: C.ink, opacity: g}}>{Math.round(p.score * g)}</div>
              <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 28, color: C.red, opacity: g, marginBottom: 10}}>{p.rank}</div>
              <div style={{width: 200, height: (p.score / max) * 440 * g, backgroundColor: C.ph, border: `4px solid ${C.ink}`, borderBottom: 'none'}} />
              <div style={{marginTop: 10, marginBottom: -70, fontFamily: F.label, fontWeight: 900, fontSize: 44, color: C.ink}}>{p.year}</div>
            </div>
          );
        })}
      </div>
      <Credit text="Source: OECD, PISA 2018, 2022 and 2025 results, as tabulated in Wikipedia's PISA article (read 2026-12-10)" />
    </Paper>
  );
};

const posts = [
  {who: 'Account A', text: 'The royal gold was hidden for centuries — share before they delete this!', tag: 'Debunked myth'},
  {who: 'Account B', text: 'Those were the golden years. Nobody suffered back then.', tag: 'Denies recorded abuses'},
  {who: 'Account C', text: '“…”  — a quote credited to a hero, with no source', tag: 'Unsourced quote'},
];

/** Phone feeds with paraphrased hoaxes. Accounts are fictional. */
const Phone: React.FC<{x: number; rot: number; post: (typeof posts)[number]; delay: number; scroll: number}> = ({x, rot, post, delay, scroll}) => {
  const a = useFade(10, 0, delay);
  const filler = [0, 1, 2, 3];
  return (
    <div style={{position: 'absolute', left: x, top: 120 + (1 - a) * 80, width: 420, height: 820, borderRadius: 54, backgroundColor: '#15161b',
      padding: 18, boxSizing: 'border-box', transform: `rotate(${rot}deg)`, opacity: a, boxShadow: '0 30px 60px rgba(0,0,0,0.45)'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 40, backgroundColor: '#f3f1ec', overflow: 'hidden', position: 'relative'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: -scroll}}>
          {filler.map((k) => (
            <div key={k} style={{padding: 22, borderBottom: '1px solid #ddd'}}>
              {k === 1 ? (
                <>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                    <div style={{width: 48, height: 48, borderRadius: 24, backgroundColor: '#b7b2a8'}} />
                    <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 24, color: '#333'}}>{post.who}</div>
                  </div>
                  <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 28, color: '#222', marginTop: 14, lineHeight: 1.25}}>{post.text}</div>
                  <div style={{height: 150, marginTop: 14, borderRadius: 12, background: 'linear-gradient(135deg,#d9b25a,#8b5a2b)'}} />
                  <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 20, color: '#777', marginTop: 10}}>♥ 48K   ↻ 12K   ✉ 3K</div>
                  <div style={{marginTop: 12, display: 'inline-block', backgroundColor: C.red, color: '#fff', fontFamily: F.label, fontWeight: 900, fontSize: 24, padding: '4px 12px', textTransform: 'uppercase'}}>{post.tag}</div>
                </>
              ) : (
                <>
                  <div style={{height: 18, width: '50%', backgroundColor: '#d6d2ca', borderRadius: 4}} />
                  <div style={{height: 120, marginTop: 14, backgroundColor: '#e2ded6', borderRadius: 10}} />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Feed: React.FC = () => {
  const p = useProgress();
  return (
    <Paper color="#d9d2c4">
      <Phone x={180} rot={-5} post={posts[0]} delay={0} scroll={60 + 120 * p} />
      <Phone x={750} rot={1} post={posts[1]} delay={10} scroll={40 + 100 * p} />
      <Phone x={1320} rot={5} post={posts[2]} delay={20} scroll={80 + 110 * p} />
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

/** A recommender ranking posts: our own diagram. Node layout from a fixed seed. */
export const Network: React.FC = () => {
  const frame = useCurrentFrame();
  const p = useProgress();
  const nodes = Array.from({length: 26}, (_, i) => ({x: 260 + random(`nx${i}`) * 1400, y: 190 + random(`ny${i}`) * 580, r: 10 + random(`nr${i}`) * 16}));
  const edges = nodes.flatMap((n, i) => [1, 5].map((k) => [i, (i + k) % nodes.length] as const));
  return (
    <AbsoluteFill style={{backgroundColor: '#1b1c22'}}>
      <svg width="1920" height="1080">
        {edges.map(([a, b], i) => {
          const o = interpolate(frame, [i * 0.8, i * 0.8 + 12], [0, 0.5], clampT);
          return <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="#8a8f9e" strokeWidth={2} opacity={o} />;
        })}
        {nodes.map((n, i) => {
          const hot = i % 5 === 0;
          const s = interpolate(frame, [i * 1.5, i * 1.5 + 10], [0, 1], clampT) * (hot ? 1 + 0.6 * p : 1);
          return <circle key={i} cx={n.x} cy={n.y} r={n.r * s} fill={hot ? C.red : '#c9c3b6'} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F.label, fontWeight: 900, fontSize: 46, color: '#f0e6d2', letterSpacing: 2}}>
        WHAT GETS AMPLIFIED IS A DESIGN CHOICE
      </div>
    </AbsoluteFill>
  );
};

/** The Noli under glass. */
export const GlassCase: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const lift = interpolate(frame, [0.55 * d, 0.85 * d], [0, 1], {...clampT, easing: ease});
  return (
    <Paper color="#2c2620">
      <div style={{position: 'absolute', left: 560, top: 760, width: 800, height: 140, backgroundColor: '#4a3a2c', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'}} />
      <Print src="archival/act3/noli_1887.jpg" w={360} h={575} x={960} y={500} rot={0} zoom={[1, 1]} />
      <div style={{position: 'absolute', left: 600, top: 140 - lift * 900, width: 720, height: 620, border: '6px solid rgba(220,235,240,0.55)',
        background: 'linear-gradient(120deg, rgba(255,255,255,0.18), rgba(255,255,255,0.04) 40%, rgba(255,255,255,0.14) 60%, rgba(255,255,255,0.03))'}} />
      <Credit text="Noli Me Tángere, first edition cover, 1887 · Wikimedia Commons (PD)" />
    </Paper>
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
