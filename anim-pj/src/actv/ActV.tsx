import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../style';
import {Credit, Label, Paper, Print, Rise, Vignette, ease, pop, tween, useLinear} from '../ui';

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

// ---- Present day: a phone's lock screen on plain black, drawn after the real interface, minimal and monochrome.
// Colour appears only inside the phone (app icons). Apps, accounts and claims are fictional; claims are paraphrased.

const IOS = {card: 'rgba(44,44,46,0.86)', text: '#ffffff', dim: 'rgba(235,235,245,0.6)', red: '#ff453a', orange: '#ff9f0a', blue: '#0a84ff', green: '#30d158'};

type App = 'feed' | 'video' | 'chat' | 'news';
const APPS: Record<App, string> = {feed: IOS.blue, video: IOS.red, chat: IOS.green, news: '#8e8e93'};
/** App icon: a white glyph on a coloured rounded square. */
const Icon: React.FC<{app: App; size: number}> = ({app, size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.24, backgroundColor: APPS[app], flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="#fff">
      {app === 'feed' && <><rect x="3" y="4" width="18" height="4" rx="2" /><rect x="3" y="10" width="18" height="4" rx="2" /><rect x="3" y="16" width="11" height="4" rx="2" /></>}
      {app === 'video' && <path d="M8 5.5v13l10.5-6.5z" />}
      {app === 'chat' && <path d="M12 3.5c-5 0-9 3.3-9 7.4 0 2.3 1.3 4.4 3.3 5.8L5.6 20.5l4.2-2.3c.7.1 1.4.2 2.2.2 5 0 9-3.3 9-7.5S17 3.5 12 3.5z" />}
      {app === 'news' && <><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="#fff" strokeWidth="2.2" /><rect x="7" y="8" width="10" height="2.2" rx="1" /><rect x="7" y="12" width="10" height="2.2" rx="1" /><rect x="7" y="16" width="6" height="2.2" rx="1" /></>}
    </svg>
  </div>
);

type Note = {app: App; title: string; body: string; at: number; claim?: string};
const NOTES: Note[] = [
  {app: 'feed', title: 'Trending near you', body: '12 new posts about history', at: 14},
  {app: 'chat', title: 'Family group', body: 'Forwarded many times', at: 46},
  {app: 'video', title: 'Suggested for you', body: 'What school never taught you (part 7)', at: 78},
  // the three claims land as the narrator names them: denialism, myths, distortion
  {app: 'feed', title: 'Account A', body: 'Those were the golden years. Nobody suffered back then.', at: 112, claim: 'Historical denialism'},
  {app: 'video', title: 'Account B', body: 'The royal gold was hidden for centuries. Share before they delete this!', at: 154, claim: 'Recycled myth'},
  {app: 'chat', title: 'Account C', body: 'A hero’s “lost quote” backs our candidate. No source given.', at: 190, claim: 'Political distortion'},
  {app: 'feed', title: 'Breaking', body: 'The REAL history they tried to hide', at: 218},
  {app: 'video', title: 'Account D', body: 'Rare footage that “proves” it', at: 230},
  {app: 'feed', title: 'Account E', body: 'Share if you agree. Ignore the haters.', at: 240},
  {app: 'chat', title: 'Family group', body: '48 new messages', at: 248},
  {app: 'feed', title: 'Trending near you', body: 'People like you are angry about this', at: 255},
];

const CARD = 96;
const GAP = 10;
// iOS cards hug their text: one line of body is shorter than two
const cardH = (n: Note) => (n.body.length > 40 ? CARD : 76);
/** One notification as the lock screen draws it: icon, title, time, two lines of text. */
const Card: React.FC<{n: Note; w: number}> = ({n, w}) => (
  <div style={{width: w, height: cardH(n), boxSizing: 'border-box', borderRadius: 24, backgroundColor: IOS.card, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 13, fontFamily: F.ui, color: IOS.text}}>
    <Icon app={n.app} size={40} />
    <div style={{flex: 1, minWidth: 0}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <span style={{fontWeight: 650, fontSize: 16.5}}>{n.title}</span>
        <span style={{fontSize: 14, color: IOS.dim}}>now</span>
      </div>
      <div style={{fontSize: 16, lineHeight: 1.28, marginTop: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>{n.body}</div>
    </div>
  </div>
);

const W = 470;
const H = 962;
const SCREEN = {x: 13, y: 13, w: W - 26, h: H - 26};
const LIST_TOP = 300;
const LIST_BOTTOM = 820;

/** A phone in plain black glass with a thin metal edge, the island, and the lock screen's fixed parts. */
const Handset: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'relative', width: W, height: H, borderRadius: 76, background: 'linear-gradient(140deg, #6b6e74, #2c2d30 22%, #1b1c1e 60%, #55585d)', boxShadow: '0 40px 120px rgba(0,0,0,0.9)'}}>
    {[[-3, 170, 34], [-3, 230, 60], [-3, 304, 60], [W - 1, 260, 92]].map(([x, y, h], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, width: 4, height: h, borderRadius: 2, backgroundColor: '#3d3f43'}} />
    ))}
    <div style={{position: 'absolute', inset: 4, borderRadius: 72, backgroundColor: '#000'}} />
    <div style={{position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, borderRadius: 63, overflow: 'hidden', backgroundColor: '#000', fontFamily: F.ui, color: IOS.text}}>
      {/* status bar: signal, wi-fi, battery */}
      <svg style={{position: 'absolute', right: 30, top: 22}} width="84" height="14" viewBox="0 0 84 14" fill="#fff">
        {[0, 1, 2, 3].map((k) => <rect key={k} x={k * 5.5} y={10 - k * 3} width="3.6" height={4 + k * 3} rx="1" />)}
        <path d="M37 4.2a10 10 0 0 1 14 0l-1.6 1.6a7.7 7.7 0 0 0-10.8 0zM40.2 7.4a5.5 5.5 0 0 1 7.6 0L44 11.2z" />
        <rect x="58.5" y="1.5" width="22" height="11" rx="3.2" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />
        <rect x="60.5" y="3.5" width="15" height="7" rx="1.6" />
        <rect x="81.5" y="5" width="1.6" height="4" rx="0.8" fillOpacity="0.45" />
      </svg>
      <div style={{position: 'absolute', left: '50%', top: 11, width: 124, height: 36, marginLeft: -62, borderRadius: 18, backgroundColor: '#000', boxShadow: '0 0 0 1px #111'}} />
      <svg style={{position: 'absolute', left: '50%', top: 62, marginLeft: -7}} width="14" height="18" viewBox="0 0 14 18" fill="#fff">
        <path d="M3 8V5.5a4 4 0 0 1 8 0V8" fill="none" stroke="#fff" strokeWidth="2" /><rect x="0.5" y="8" width="13" height="9.5" rx="2.5" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 92, textAlign: 'center', fontWeight: 600, fontSize: 21, color: 'rgba(255,255,255,0.88)'}}>Wednesday, December 30</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 114, textAlign: 'center', fontWeight: 700, fontSize: 108, lineHeight: 1, letterSpacing: -2}}>9:41</div>
      {children}
      {[[34, 'torch'], [SCREEN.w - 34 - 52, 'camera']].map(([x, kind]) => (
        <div key={kind} style={{position: 'absolute', left: x as number, top: SCREEN.h - 104, width: 52, height: 52, borderRadius: 26, backgroundColor: IOS.card, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff">
            {kind === 'torch' ? <path d="M7 2h10v4l-3 4v11a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V10L7 6z" /> : <path d="M4 7h3.5l1.8-2.5h5.4L16.5 7H20a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zm8 3.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z" />}
          </svg>
        </div>
      ))}
      <div style={{position: 'absolute', left: '50%', bottom: 9, width: 136, height: 5, marginLeft: -68, borderRadius: 3, backgroundColor: '#fff'}} />
    </div>
  </div>
);

/** Where each arrived notification sits at this frame: newest on top, the rest pushed down with a spring. */
const layout = (frame: number) => {
  const arrived = NOTES.filter((n) => frame >= n.at);
  return arrived.map((n, k) => {
    const above = arrived.slice(k + 1).reduce((y, m) => y + (cardH(m) + GAP) * tween(frame, m.at, m.at + 14, 0, 1, Easing.out(Easing.back(1.1))), 0);
    const y = LIST_TOP + above;
    const k0 = tween(frame, n.at, n.at + 14, 0, 1, Easing.out(Easing.back(1.4)));
    const out = interpolate(y, [LIST_BOTTOM - CARD - 40, LIST_BOTTOM - CARD + 30], [1, 0], clampT);
    return {n, y, k: k0, opacity: Math.min(1, k0 * 1.6) * out};
  });
};

/** Act V: the lock screen fills with notifications; the three kinds of claim the narrator names are marked. */
export const Feed: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const enter = tween(frame, 0, 30, 0, 1, ease);
  const push = interpolate(frame, [0, d], [1, 1.08], {...clampT, easing: Easing.inOut(Easing.sin)});
  const cards = layout(frame);
  const left = 960 - W / 2;
  const top = 59;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 42%'}}>
        <div style={{position: 'absolute', left, top: top + (1 - enter) * 60, opacity: enter}}>
          <Handset>
            {cards.map(({n, y, k, opacity}) => (
              <div key={n.at} style={{position: 'absolute', left: 14, top: y - SCREEN.y, opacity, transform: `translateY(${(1 - k) * -26}px) scale(${0.94 + 0.06 * k})`, transformOrigin: '50% 0%'}}>
                <Card n={n} w={SCREEN.w - 28} />
              </div>
            ))}
          </Handset>
        </div>
        {/* hairline annotations from each marked claim to its name */}
        <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {cards.filter((c) => c.n.claim).map(({n, y, opacity}) => {
            const cy = top + y + cardH(n) / 2;
            const show = tween(frame, n.at + 8, n.at + 22, 0, 1, ease) * opacity;
            const x0 = left + SCREEN.w + 4, x1 = left + W + 70;
            return (
              <g key={n.at} opacity={show}>
                <circle cx={x0} cy={cy} r={4} fill="#fff" />
                <line x1={x0} y1={cy} x2={x0 + (x1 - x0) * show} y2={cy} stroke="#fff" strokeWidth={1.5} />
                <text x={x1 + 16} y={cy + 4} style={{fontFamily: F.ui, fontWeight: 600, fontSize: 30, fill: '#fff'}}>{n.claim}</text>
                <text x={x1 + 16} y={cy + 34} style={{fontFamily: F.ui, fontWeight: 400, fontSize: 19, fill: 'rgba(235,235,245,0.55)'}}>Paraphrased claim · fictional account</text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 96, bottom: 54, fontFamily: F.ui, fontSize: 19, color: 'rgba(235,235,245,0.5)'}}>Illustration · fictional apps and accounts</div>
    </AbsoluteFill>
  );
};

const PANEL: (Note & {hot?: boolean})[] = [
  {app: 'feed', title: 'Outrage in your area', body: 'See why everyone is furious', at: 0, hot: true},
  {app: 'video', title: 'Rare footage that “proves” it', body: '2.1M views', at: 0, hot: true},
  {app: 'feed', title: 'The REAL history they hid', body: 'Share before it’s deleted', at: 0, hot: true},
  {app: 'chat', title: 'Family group', body: 'Forwarded many times', at: 0},
  {app: 'feed', title: 'Share if you agree', body: 'Ignore the haters', at: 0, hot: true},
  {app: 'feed', title: 'You missed 48 posts', body: 'Catch up on today', at: 0},
  {app: 'news', title: 'Fact check', body: 'The viral claim is false', at: 0},
];

/** Split screen: restricted schooling then; now a list of notifications where the angriest come first. */
export const Split: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const w = interpolate(frame, [0, 18], [0, 1], {...clampT, easing: ease});
  const rows = PANEL.concat(PANEL);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 960 * w, height: 1080, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, width: 960}}>
          <Paper>
            <Print src="archival/act1/intramuros_1880.jpg" w={820} h={500} x={480} y={470} rot={-1.5} filter="sepia(0.6) contrast(1.05)" />
            <Label x={480} y={830} text="Then: schooling kept from most" size={40} />
          </Paper>
        </div>
      </div>
      <div style={{position: 'absolute', left: 960 + 960 * (1 - w), top: 0, width: 960, height: 1080, overflow: 'hidden', fontFamily: F.ui, color: IOS.text}}>
        <div style={{position: 'absolute', left: 150, top: 96, fontWeight: 700, fontSize: 46, letterSpacing: -0.5}}>Notifications</div>
        <div style={{position: 'absolute', left: 150, top: 160, width: 660, height: 720, overflow: 'hidden', maskImage: 'linear-gradient(180deg, black 85%, transparent)', WebkitMaskImage: 'linear-gradient(180deg, black 85%, transparent)'}}>
          {rows.map((n, i) => {
            const y = rows.slice(0, i).reduce((a, m) => a + (cardH(m) + 14) * 1.42, 0) - frame * 1.6;
            if (y < -CARD || y > 740) return null;
            return (
              <div key={i} style={{position: 'absolute', top: y, left: 0, transform: 'scale(1.42)', transformOrigin: '0 0'}}>
                <div style={{position: 'relative'}}>
                  <Card n={n} w={465} />
                  {n.hot && <div style={{position: 'absolute', right: 15, bottom: 13, fontSize: 13, fontWeight: 700, color: IOS.orange}}>▲ Trending</div>}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 150, top: 930, fontWeight: 600, fontSize: 34, opacity: interpolate(frame, [0.1 * d, 0.1 * d + 12], [0, 1], clampT)}}>Now: feeds ranked by outrage</div>
      </div>
      <div style={{position: 'absolute', left: 959, top: 0, width: 2, height: 1080, backgroundColor: '#fff', opacity: 0.85 * w}} />
    </AbsoluteFill>
  );
};

/**
 * The idea in one simple chart: what a ranking rewards. Three bars, no numbers, because this is our own
 * illustration, not measured data. One accent for the winner; the rest stay grey.
 */
const BARS = [
  {label: 'Outrage', len: 0.92, color: IOS.red, note: 'Shown first'},
  {label: 'Shares', len: 0.8, color: '#8e8e93'},
  {label: 'Accuracy', len: 0.24, color: '#48484a', note: 'Buried'},
];
export const Network: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const enter = tween(frame, 0, 26, 0, 1, ease);
  return (
    <AbsoluteFill style={{backgroundColor: '#000', fontFamily: F.ui, color: IOS.text}}>
      <div style={{position: 'absolute', left: 300, top: 250 + (1 - enter) * 40, width: 1320, opacity: enter}}>
        <div style={{fontSize: 24, fontWeight: 600, letterSpacing: 3, color: IOS.dim}}>WHAT A FEED RANKS FIRST</div>
        <div style={{height: 1, backgroundColor: 'rgba(255,255,255,0.18)', margin: '26px 0 46px'}} />
        {BARS.map((b, i) => {
          const g = tween(frame, 24 + i * 16, 24 + i * 16 + 46, 0, 1, ease);
          return (
            <div key={b.label} style={{display: 'flex', alignItems: 'center', marginBottom: 46}}>
              <div style={{width: 230, fontSize: 40, fontWeight: 600}}>{b.label}</div>
              <div style={{flex: 1, height: 30, position: 'relative'}}>
                <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${b.len * g * 100}%`, borderRadius: 4, backgroundColor: b.color}} />
              </div>
              <div style={{width: 220, paddingLeft: 26, fontSize: 28, fontWeight: 600, color: i === 0 ? '#fff' : IOS.dim,
                opacity: tween(frame, 0.32 * d + i * 10, 0.32 * d + i * 10 + 14, 0, 1)}}>{b.note ?? ''}</div>
            </div>
          );
        })}
        <div style={{fontFamily: F.title, fontWeight: 500, fontSize: 58, marginTop: 30}}>
          <Rise text="What gets amplified is a design choice." delay={Math.round(0.4 * d)} stagger={3} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 96, bottom: 54, fontSize: 19, color: 'rgba(235,235,245,0.5)'}}>Illustration: our own diagram, not measured data</div>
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
        <AbsoluteFill style={{transform: `translateY(${-lift * 1100}px)`, opacity: 1 - lift * 0.3}}>
          {/* a glass box seen from a little above: the back face sits higher and narrower, so the top and both sides show */}
          <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
            {(() => {
              const F = {l: 650, r: 1270, t: 200, b: 790}, B = {l: 690, r: 1230, t: 160, b: 772};
              const face = (pts: number[][], fill: number, line: number, w = 2) => (
                <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={`rgba(200,225,235,${fill})`} stroke={`rgba(230,245,250,${line})`} strokeWidth={w} strokeLinejoin="round" />
              );
              return (
                <>
                  {face([[B.l, B.t], [B.r, B.t], [B.r, B.b], [B.l, B.b]], 0.03, 0.22, 1.5)}
                  {face([[F.l, F.t], [B.l, B.t], [B.l, B.b], [F.l, F.b]], 0.1, 0.4)}
                  {face([[F.r, F.t], [B.r, B.t], [B.r, B.b], [F.r, F.b]], 0.06, 0.4)}
                  {face([[F.l, F.t], [F.r, F.t], [B.r, B.t], [B.l, B.t]], 0.16, 0.55)}
                  {face([[F.l, F.t], [F.r, F.t], [F.r, F.b], [F.l, F.b]], 0.05, 0.6, 3)}
                  <line x1={F.l + 4} y1={F.t + 6} x2={F.l + 4} y2={F.b - 6} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
                </>
              );
            })()}
          </svg>
          <div style={{position: 'absolute', left: 650, top: 200, width: 620, height: 590, overflow: 'hidden'}}>
            <div style={{position: 'absolute', top: -200, left: glint, width: 90, height: 1000, transform: 'rotate(22deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.16), rgba(255,255,255,0))'}} />
            <div style={{position: 'absolute', top: -200, left: glint + 140, width: 30, height: 1000, transform: 'rotate(22deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.1), rgba(255,255,255,0))'}} />
          </div>
        </AbsoluteFill>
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
