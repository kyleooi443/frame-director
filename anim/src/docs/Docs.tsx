import React from 'react';
import {Group} from '../characters/Group';
import {Payo} from '../characters/cast';
import {point, pop} from '../characters/motions';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../style';
import {Credit, Label, Paper, Print, Recreation, Rise, YearTag, ease, tween, useFade, useLinear, useProgress} from '../ui';

const Sheet: React.FC<{w: number; h: number; x?: number; y?: number; rot?: number; children: React.ReactNode; color?: string}> = ({w, h, x = 960, y = 520, rot = -1, children, color = '#efe3c4'}) => {
  const p = useProgress();
  const a = useFade(10);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, backgroundColor: color, opacity: a,
      transform: `rotate(${rot}deg) scale(${1 + 0.06 * p}) translateY(${(1 - a) * 24}px)`, boxShadow: '0 20px 45px rgba(40,25,10,0.45)',
      padding: 48, boxSizing: 'border-box', fontFamily: F.serif, color: '#3a2c20',
      backgroundImage: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.25), rgba(120,90,50,0.18))'}}>
      {children}
    </div>
  );
};

// Rubber-stamp ink: fine speckle where the rubber missed, and heavier ink on one side, as a hand-pressed stamp leaves.
const GRIT = `url("data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='520' height='260'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='2' seed='5'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.75'/></filter><rect width='520' height='260' filter='url(#g)'/></svg>")}")`;
const PRESS = 'linear-gradient(104deg, rgba(0,0,0,0.62), #000 38%, #000 70%, rgba(0,0,0,0.78))';

/** Frame of a stamp's impact: the stamp lands at `at` (a fraction of the shot). */
const useImpact = (at: number) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return frame - Math.round(at * durationInFrames);
};

/** Shakes its contents for a moment when a stamp lands on them. */
const Thud: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const k = useImpact(at);
  const amp = k >= 0 && k < 10 ? 7 * Math.pow(1 - k / 10, 2) : 0;
  const jx = amp * Math.sin(k * 2.7);
  const jy = amp * Math.cos(k * 3.4) + (k >= 0 && k < 3 ? 3 - k : 0);
  return <AbsoluteFill style={{transform: `translate(${jx}px, ${jy}px) scale(${1 + (k >= 0 && k < 6 ? 0.008 * (1 - k / 6) : 0)})`}}>{children}</AbsoluteFill>;
};

/**
 * A rubber stamp coming down on the paper: its shadow grows as it descends, it lands with a slight squash, the ink
 * goes on unevenly with speckle and a thick double rule, and a few ink specks scatter.
 */
const Stamp: React.FC<{text: string; x: number; y: number; at: number; color?: string; size?: number; rot?: number}> = ({text, x, y, at, color = C.red, size = 54, rot = -11}) => {
  const k = useImpact(at);
  if (k < -8) return null;
  const down = Math.min(1, (k + 8) / 8);
  const landed = k >= 0;
  const squash = landed ? 1 + 0.05 * Math.max(0, 1 - k / 4) : 1;
  const box = (
    <div style={{border: `${size * 0.13}px solid ${color}`, borderRadius: size * 0.22, padding: size * 0.1}}>
      <div style={{border: `${Math.max(2, size * 0.045)}px solid ${color}`, borderRadius: size * 0.14, padding: `${size * 0.12}px ${size * 0.42}px`,
        fontFamily: F.title, fontWeight: 800, fontSize: size, letterSpacing: size * 0.14, color, whiteSpace: 'nowrap', lineHeight: 1}}>{text}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg)`}}>
      {/* the stamp's shadow, shrinking and darkening as it comes down */}
      {!landed && (
        <div style={{position: 'absolute', inset: -size * 0.3, borderRadius: size * 0.4, backgroundColor: 'rgba(20,10,4,1)', opacity: 0.38 * down,
          filter: `blur(${18 - 14 * down}px)`, transform: `translate(${(1 - down) * 60}px, ${(1 - down) * 80}px) scale(${1.5 - 0.48 * down})`}} />
      )}
      {landed && (
        <div style={{opacity: 0.9, mixBlendMode: 'multiply', transform: `scale(${squash}, ${2 - squash})`, filter: `blur(${k < 3 ? 1.4 - k * 0.35 : 0.35}px)`,
          maskImage: `${GRIT}, ${PRESS}`, WebkitMaskImage: `${GRIT}, ${PRESS}`, maskComposite: 'intersect', WebkitMaskComposite: 'source-in', maskSize: '520px 260px, 100% 100%'}}>
          {box}
        </div>
      )}
      {landed && k < 14 && Array.from({length: 9}, (_, i) => {
        const a = i * 2.4 + 0.7;
        const r = (60 + (i % 3) * 30) * (1 - Math.pow(1 - k / 14, 3)) + size * 1.6;
        return <div key={i} style={{position: 'absolute', left: '50%', top: '50%', width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2, borderRadius: '50%', backgroundColor: color,
          opacity: 0.7 * (1 - k / 14), transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r * 0.6}px)`}} />;
      })}
    </div>
  );
};

const Line: React.FC<{w: string; dark?: boolean}> = ({w, dark}) => (
  <div style={{height: 14, width: w, backgroundColor: dark ? 'rgba(40,30,20,0.85)' : 'rgba(80,60,40,0.35)', margin: '12px 0', borderRadius: 3}} />
);

/** Opening: the 1882 travel papers under the name "José Mercado" (the script's visual). */
export const Passport: React.FC = () => (
  <Paper color="#cbb68e">
    <Thud at={0.35}>
    <Sheet w={980} h={700} rot={-2}>
      <div style={{textAlign: 'center', fontFamily: F.title, fontSize: 64, letterSpacing: 6}}>PASAPORTE</div>
      <div style={{textAlign: 'center', fontStyle: 'italic', fontSize: 28, marginBottom: 40}}>Islas Filipinas · 1882</div>
      <div style={{fontSize: 34}}>Nombre:</div>
      <div style={{fontFamily: F.title, fontStyle: 'italic', fontSize: 92, borderBottom: '3px solid #5a4632', paddingBottom: 6, marginBottom: 30}}>José Mercado</div>
      <Line w="80%" /><Line w="60%" /><Line w="70%" />
    </Sheet>
    <Stamp text="MANILA · MAYO 1882" x={1210} y={690} at={0.35} color="#2f4a7a" size={46} />
    </Thud>
    <Recreation />
    <YearTag text="1882" />
  </Paper>
);

/** Opening: a fast pass over police surveillance files (illegible on purpose). */
export const Surveillance: React.FC = () => {
  const frame = useCurrentFrame();
  const sheets = [0, 1, 2, 3];
  return (
    <Paper color="#b9a684">
      {sheets.map((i) => {
        const x = interpolate(frame, [i * 30, i * 30 + 60], [2400, 760 + i * 70], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
        return (
          <div key={i} style={{position: 'absolute', left: x - 380, top: 150 + i * 22, width: 760, height: 900, transform: `rotate(${-6 + i * 4}deg)`,
            backgroundColor: '#ece0c2', boxShadow: '0 12px 30px rgba(40,25,10,0.4)', padding: 50, boxSizing: 'border-box', fontFamily: F.serif}}>
            <div style={{fontSize: 30, letterSpacing: 4, color: '#3a2c20'}}>GUARDIA CIVIL · VIGILANCIA</div>
            <div style={{fontSize: 22, fontStyle: 'italic', marginBottom: 30, color: '#3a2c20'}}>Manila · expediente reservado</div>
            {Array.from({length: 14}, (_, k) => <Line key={k} w={`${55 + ((k * 37 + i * 13) % 40)}%`} dark={k % 5 === 2} />)}
          </div>
        );
      })}
      <Recreation text="Recreation — illustrative, not a real file" />
    </Paper>
  );
};

/** Act I: enrolment at the Ateneo Municipal, under the name Rizal. */
export const Registry: React.FC = () => (
  <Paper>
    <Print src="archival/act1/intramuros_1880.jpg" w={1240} h={752} x={760} y={470} rot={-1.2} />
    <Sheet w={640} h={360} x={1440} y={760} rot={3} color="#f1e6ca">
      <div style={{fontSize: 30, letterSpacing: 3}}>ATENEO MUNICIPAL</div>
      <div style={{fontStyle: 'italic', fontSize: 24, marginBottom: 22}}>Matrícula · 1872</div>
      <div style={{fontFamily: F.title, fontStyle: 'italic', fontSize: 64}}>José Rizal</div>
    </Sheet>
    <Credit text="Intramuros, Manila: Fort Santiago gate, c. 1880 · Wikimedia Commons (PD)" />
    <Recreation text="Register card: recreation" />
  </Paper>
);

/** Act II: La Solidaridad's four reform demands; `ignored` crosses them out. */
export const Demands: React.FC<{ignored?: boolean}> = ({ignored}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const items = ['Make the Philippines an official province of Spain', 'Replace friars with local secular priests', 'Establish freedom of assembly', 'Give Filipinos seats in the Spanish parliament'];
  return (
    <Paper>
      <Thud at={ignored ? 0.15 : 2}>
      <Print src="archival/act2/la_solidaridad_1.jpg" w={520} h={722} x={420} y={520} rot={-2} zoom={[1, 1.04]} />
      <div style={{position: 'absolute', left: 820, top: 230, width: 980}}>
        {items.map((t, i) => {
          const at = ignored ? 0 : (0.25 + i * 0.14) * durationInFrames;
          const o = interpolate(frame, [at, at + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={i} style={{opacity: ignored ? 0.55 : o, transform: `translateX(${(1 - o) * 40}px)`, display: 'flex', alignItems: 'center', marginBottom: 34}}>
              <div style={{width: 64, height: 64, borderRadius: 32, backgroundColor: C.ink, color: C.paper, fontFamily: F.label, fontWeight: 900, fontSize: 40,
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 28, flexShrink: 0}}>{i + 1}</div>
              <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 44, color: C.ink, lineHeight: 1.15, textDecoration: ignored ? 'line-through' : 'none', textDecorationThickness: 5}}>{t}</div>
            </div>
          );
        })}
      </div>
      {ignored && <Stamp text="IGNORED" x={1300} y={500} at={0.15} size={120} />}
      </Thud>
      <Credit text="La Solidaridad, Barcelona, 1889 · Wikimedia Commons (PD)" />
    </Paper>
  );
};

/** Act III: Viola's loan, as a ledger line. */
export const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const rows: [string, string][] = [['Lender', 'Máximo Viola'], ['Loan', '300 pesos'], ['First printing', '2,000 copies'], ['Printer', 'Berliner Buchdruckerei-Actien-Gesellschaft'], ['Title', 'Noli Me Tángere']];
  return (
    <Paper>
      <Sheet w={1300} h={760} rot={-1}>
        <div style={{fontFamily: F.title, fontSize: 58, borderBottom: '4px double #5a4632', paddingBottom: 10, marginBottom: 20}}>Ledger · Berlin, 1887</div>
        {rows.map(([k, v], i) => {
          const o = interpolate(frame, [12 + i * 14, 24 + i * 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={k} style={{display: 'flex', fontSize: 40, padding: '14px 0', borderBottom: '1px solid rgba(90,70,50,0.4)', opacity: o}}>
              <div style={{width: 360, fontStyle: 'italic'}}>{k}</div>
              <div style={{fontFamily: F.title, fontSize: i === 1 ? 54 : 40, color: i === 1 ? C.red : '#3a2c20'}}>{v}</div>
            </div>
          );
        })}
      </Sheet>
      <Recreation />
    </Paper>
  );
};

/** Act III: the governor-general summons Rizal; the censors call the book subversive. */
export const Censor: React.FC = () => (
  <Paper>
    <Thud at={0.45}>
    <Print src="archival/act3/terrero.jpg" w={430} h={615} x={420} y={500} rot={-2.5} />
    <Label x={420} y={870} text="Gov.-Gen. Emilio Terrero" size={36} />
    <Sheet w={820} h={640} x={1200} y={520} rot={1.5}>
      <div style={{fontSize: 30, letterSpacing: 3}}>COMISIÓN PERMANENTE DE CENSURA</div>
      <div style={{fontStyle: 'italic', fontSize: 26, marginBottom: 30}}>Manila · 1887</div>
      <div style={{fontSize: 34}}>Obra examinada:</div>
      <div style={{fontFamily: F.title, fontStyle: 'italic', fontSize: 70, marginBottom: 20}}>Noli Me Tángere</div>
      <Line w="90%" /><Line w="75%" /><Line w="85%" />
    </Sheet>
    <Stamp text="SUBVERSIVA" x={1260} y={700} at={0.45} size={80} />
    </Thud>
    {/* "...while the Archbishop of Manila formally banned the book": he points at the report as the stamp lands. */}
    <Group members={[{who: Payo, x: 1765, y: 980, s: 0.38, flip: true, at: 96, pose: (t) => point(t, pop((t - 3.9) / 0.4))}]} />
    <Label x={1690} y={1030} text="Archbishop of Manila" size={26} delay={104} />
    <Credit text="Emilio Terrero, engraving · Wikimedia Commons (PD)" />
    <Recreation text="Report: recreation" />
  </Paper>
);

/** Act IV: the published record of the 1896 court-martial and its three charges. */
export const CourtMartial: React.FC = () => {
  const frame = useCurrentFrame();
  const charges = ['Rebellion', 'Sedition', 'Illegal association'];
  return (
    <Paper color="#cdbb95">
      <Print src="archival/act4/proceso_p5.jpg" w={560} h={935} x={560} y={540} rot={-1.5} filter="contrast(1.1)" />
      <div style={{position: 'absolute', left: 1000, top: 300}}>
        <div style={{fontFamily: F.label, fontWeight: 900, fontSize: 46, color: C.ink, letterSpacing: 4, marginBottom: 30}}>CHARGES · FORT SANTIAGO, 1896</div>
        {charges.map((c, i) => {
          const o = interpolate(frame, [20 + i * 18, 32 + i * 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return <div key={c} style={{opacity: o, fontFamily: F.title, fontWeight: 900, fontSize: 84, color: i === 0 ? C.red : C.ink, lineHeight: 1.15}}>{c}</div>;
        })}
      </div>
      <Credit text="Proceso del Dr. José Rizal (published trial record) · Wikimedia Commons (PD)" />
      <YearTag text="1896" />
    </Paper>
  );
};

/** Act IV: black screen and date, per the script. No image of the execution. */
export const Bagumbayan: React.FC<{text?: string}> = ({text = 'December 30, 1896 • Bagumbayan'}) => {
  const a = useFade(24);
  return (
    <AbsoluteFill style={{backgroundColor: '#000', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{opacity: a, fontFamily: F.title, fontStyle: 'italic', fontSize: 64, color: '#e9e2d0', letterSpacing: 2}}>{text}</div>
    </AbsoluteFill>
  );
};

/**
 * "He was thirty-five." The 1890s portrait emerges from the dark in low warm side light and
 * pushes in slowly; his years settle under it. Quiet, no motion beyond the push.
 */
export const ThirtyFive: React.FC = () => {
  const frame = useCurrentFrame();
  const p = useLinear();
  const a = tween(frame, 0, 36, 0, 1, ease);
  return (
    <AbsoluteFill style={{backgroundColor: '#0c0a09', overflow: 'hidden'}}>
      <AbsoluteFill style={{opacity: a, transform: `scale(${1.04 + 0.08 * p})`}}>
        <Img src={staticFile('archival/open/rizal_1890s.jpg')} style={{position: 'absolute', left: 960 - 330, top: 40, width: 660, height: 938, objectFit: 'cover',
          filter: 'grayscale(1) contrast(1.15) brightness(0.72)',
          maskImage: 'radial-gradient(ellipse 48% 52% at 50% 42%, black 45%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 48% 52% at 50% 42%, black 45%, transparent 100%)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{mixBlendMode: 'soft-light', background: 'radial-gradient(ellipse 30% 50% at 41% 38%, rgba(255,180,110,0.85), rgba(0,0,0,0) 70%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 96, textAlign: 'center', fontFamily: F.title, fontStyle: 'italic', fontSize: 52, color: '#e9dfca', letterSpacing: 2}}>
        <Rise text="José Rizal · 1861 – 1896" delay={18} stagger={3} dur={26} />
      </div>
    </AbsoluteFill>
  );
};
