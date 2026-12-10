import {AbsoluteFill} from 'remotion';
import {Figure} from '../characters/Figure';
import {INK, Line, Part} from '../characters/ink';
import {blinks, idle} from '../characters/motions';
import {Rizal} from '../characters/Rizal';
import {Doc, HAND, Illustration, Pic, pick, ramp, RED, Scribble, SHEET, Stage, Stamp, Text, TITLE, TYPED, useShot, Written} from './parts';

// Drawn graphics for the opening and Acts I to IV. The shot ids match docs/pilot/shotlist.md.

/** The team sends the section name; the script says "[Your Section]". */
const SECTION = '[Section]';

export const Title: React.FC = () => {
  const {t} = useShot();
  return (
    <Stage zoom={[1, 1.03]}>
      <g transform="translate(1490 120) scale(1.28)"><Figure who={Rizal} view="front" pose={{...idle(t), blink: blinks(t, 1.6)}} /></g>
      <Text x={130} y={400} size={74} anchor="start" opacity={ramp(t, 0, 0.5)}>The</Text>
      <Text x={122} y={540} size={150} anchor="start" weight={700} opacity={ramp(t, 0.15, 0.65)}>Accidental</Text>
      <Text x={122} y={690} size={150} anchor="start" weight={700} opacity={ramp(t, 0.3, 0.8)}>Radical</Text>
      <g strokeDasharray={900} strokeDashoffset={900 * (1 - ramp(t, 0.6, 1.3))}><Line d="M130 740 H930" w={10} color={RED} /></g>
      <Text x={130} y={822} size={42} anchor="start" opacity={ramp(t, 0.9, 1.3)}>{`GEd 103 / BSCS ${SECTION}`}</Text>
      <Text x={130} y={882} size={42} anchor="start" opacity={ramp(t, 1, 1.4)}>AY 2026–2027</Text>
    </Stage>
  );
};

const Field: React.FC<{y: number; label: string; value: string; show: number}> = ({y, label, value, show}) => (
  <>
    <Text x={-370} y={y} size={32} font={TYPED} anchor="start">{label}</Text>
    <Line d={`M-170 ${y + 10} H370`} w={3} />
    <Written id={label} x={-150} y={y - 4} size={62} width={480} show={show}>{value}</Written>
  </>
);

export const Passport: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <>
      <Stage on="desk" zoom={[1.05, 1.75]} focus={[930, 400]}>
        <Doc id="passport" x={960} y={560} w={900} h={1160} turn={-2.5}>
          <Line d="M-420 -550 H420 V550 H-420 Z" w={4} />
          <Text y={-430} size={92} weight={700} spacing={10}>PASAPORTE</Text>
          <Text y={-366} size={34} font={TYPED}>Islas Filipinas</Text>
          <Field y={-190} label="Nombre" value="José Mercado" show={ramp(t, 0.4, 1.6)} />
          <Field y={-80} label="Vapor" value="Salvadora" show={1} />
          <Field y={30} label="Destino" value="Singapur" show={1} />
          <Field y={140} label="Fecha" value="Mayo de 1882" show={1} />
          <Scribble x={-370} y={240} w={740} rows={6} />
          <Stamp at={dur * 0.62} x={170} y={-300} lines={['MANILA', '1882']} size={0.8} />
        </Doc>
      </Stage>
      <Illustration />
    </>
  );
};

export const Year1896: React.FC = () => {
  const {t, dur} = useShot();
  if (t > dur - 1.1) return <AbsoluteFill style={{background: '#000'}} />;
  return (
    <Stage zoom={[1, 1.12]}>
      <Doc id="file" x={960} y={560} w={1250} h={760} turn={-1.5}>
        <Scribble x={-540} y={-290} w={1080} rows={3} />
        <Text y={130} size={360} font={TYPED} weight={700} color={t > dur * 0.5 ? RED : INK}>{Math.round(1882 + 14 * ramp(t, 0.5, dur * 0.5))}</Text>
        <Scribble x={-540} y={230} w={1080} rows={4} seed={9} />
      </Doc>
    </Stage>
  );
};

const SPINES = ['#7c2f28', '#2f4a44', '#8a6a34', '#3a3550', '#5b3a24', '#50602f', '#9a7a4a', '#30414f'];

export const Bookshelf: React.FC = () => {
  const {t, dur} = useShot();
  return (
    <Stage on="dark" zoom={[1, 1]}>
      <g transform={`translate(${-60 - 620 * ramp(t, -1, dur + 1)} 0)`}>
        <rect x={-100} y={-40} width={2900} height={1160} fill="#4b2d1c" />
        {[0, 1, 2].map((row) => {
          let x = -60;
          const floor = 330 + row * 350;
          return (
            <g key={row}>
              <rect x={-100} y={floor - 320} width={2900} height={320} fill="#26140c" />
              {Array.from({length: 46}, (_, i) => {
                const n = row * 100 + i;
                const w = 38 + 32 * pick(n);
                const h = 205 + 80 * pick(n + 0.5);
                const left = x;
                x += w + 2 + (pick(n + 0.2) > 0.93 ? 70 : 0);
                return (
                  <Part key={n} id={`b${n}`} d={`M${left} ${floor - h} H${left + w} V${floor} H${left} Z`} fill={SPINES[Math.floor(pick(n + 0.7) * 8)]} light="#cdb389" ink={5} shade={0.4}>
                    <Line d={`M${left} ${floor - h + 34} H${left + w}`} w={5} color="#d8b968" />
                    <Line d={`M${left} ${floor - 36} H${left + w}`} w={5} color="#d8b968" />
                  </Part>
                );
              })}
              <Part id={`shelf${row}`} d={`M-100 ${floor} H2800 V${floor + 30} H-100 Z`} fill="#6d4329" light="#a06c43" ink={7} />
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

const Note: React.FC<{id: string; x: number; turn: number; at: number; children: string}> = ({id, x, turn, at, children}) => {
  const {t} = useShot();
  const s = ramp(t, at, at + 0.35);
  return s === 0 ? null : (
    <g transform={`translate(0 ${-90 * (1 - s)})`} opacity={s}>
      <Doc id={id} x={x} y={500} w={620} h={480} turn={turn}>
        <Text y={70} size={210} font={TYPED} weight={700}>{children}</Text>
        <circle cx={0} cy={-200} r={22} fill={RED} stroke={INK} strokeWidth={7} />
      </Doc>
    </g>
  );
};

export const TwoDates: React.FC = () => {
  const {dur} = useShot();
  return (
    <Stage>
      <Note id="d1" x={590} turn={-4} at={0.3}>1871</Note>
      <Note id="d2" x={1340} turn={3} at={dur * 0.35}>1872</Note>
    </Stage>
  );
};

export const Register: React.FC = () => {
  const {t, dur} = useShot();
  const strike = ramp(t, dur * 0.42, dur * 0.52);
  return (
    <>
      <Stage on="desk" zoom={[1, 1.22]} focus={[900, 560]}>
        <Doc id="register" x={960} y={540} w={1500} h={920} turn={1.2}>
          <Text y={-340} size={62} weight={700}>Ateneo Municipal de Manila</Text>
          <Text y={-282} size={36} font={TYPED}>Registro de alumnos, 1872</Text>
          <Line d="M-690 -240 H690" w={5} />
          <Line d="M-560 -240 V420" w={3} />
          {[0, 1, 2, 3, 4].map((i) => <Line key={i} d={`M-690 ${-120 + i * 128} H690`} w={3} />)}
          {[0, 2, 3, 4].map((i) => <g key={i}><Text x={-625} y={-150 + i * 128} size={40} font={TYPED}>{41 + i}</Text><Line d={`M-510 ${-162 + i * 128} H${-180 + 90 * pick(i)}`} w={7} color="rgba(50,32,60,0.45)" /></g>)}
          <Text x={-625} y={-22} size={40} font={TYPED}>42</Text>
          <Text x={-500} y={-18} size={84} font={HAND} color="#2a1c3a" anchor="start" weight={700}>José</Text>
          <Text x={-290} y={-18} size={84} font={HAND} color="#2a1c3a" anchor="start" weight={700} opacity={1 - 0.6 * strike}>Mercado</Text>
          <g strokeDasharray={400} strokeDashoffset={400 * (1 - strike)}><Line d="M-300 -44 H70" w={8} color={RED} /></g>
          <Written id="rizal" x={150} y={-18} size={96} width={300} show={ramp(t, dur * 0.55, dur * 0.72)}>Rizal</Written>
        </Doc>
      </Stage>
      <Illustration />
    </>
  );
};

const HandShape: React.FC<{id: string; x: number; y: number; turn: number; reach: number}> = ({id, x, y, turn, reach}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) translate(0 ${-reach})`}>
    <Part id={`${id}s`} d="M-70 120 L70 120 L96 620 H-96 Z" fill="#1c1513" light="#4a3a32" ink={8} />
    <Part id={id} d="M-62 130 C-78 60 -70 10 -40 -18 C-16 -36 22 -34 40 -10 C66 10 72 70 62 130 Z" fill="#33251f" light="#6b5346" ink={8} />
  </g>
);

const Card: React.FC<{id: string; x: number; y: number; turn: number}> = ({id, x, y, turn}) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <Part id={id} d="M-52 -76 H52 V76 H-52 Z" fill="#f2e8d0" ink={6} shade={0.12}><Line d="M0 -34 L22 0 L0 34 L-22 0 L0 -34" w={5} color={RED} /></Part>
  </g>
);

const Glass: React.FC<{x: number; y: number; level: number}> = ({x, y, level}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={14} cy={18} rx={74} ry={74} fill="#140a06" opacity={0.35} />
    <circle r={68} fill="#d7cdb4" opacity={0.5} stroke={INK} strokeWidth={8} />
    <circle r={50 * level} fill="#6e1f24" stroke={INK} strokeWidth={5} />
    <path d="M-42 -34 A54 54 0 0 1 -6 -54" fill="none" stroke="#fff6dd" strokeWidth={8} strokeLinecap="round" />
  </g>
);

/** The café table from above. Only hands in shadow, so no real person is shown gambling. */
export const CafeTable: React.FC = () => {
  const {t, dur} = useShot();
  const s = (shift: number) => 34 * Math.sin((t / 2.2 + shift) * 2 * Math.PI);
  return (
    <Stage on="dark" zoom={[1.12, 1]}>
      <ellipse cx={960} cy={560} rx={780} ry={560} fill="#120806" />
      <ellipse cx={960} cy={560} rx={762} ry={548} fill="#4a2a1a" stroke={INK} strokeWidth={14} />
      <clipPath id="round"><ellipse cx={960} cy={540} rx={760} ry={540} /></clipPath><g clipPath="url(#round)"><Pic file="wood.jpg" x={-120} y={-70} w={2160} h={1220} aged={false} /><radialGradient id="pool" cx="0.5" cy="0.42" r="0.62"><stop offset="0" stopColor="#ffcf82" stopOpacity="0.5" /><stop offset="0.5" stopColor="#8a4a20" stopOpacity="0.12" /><stop offset="1" stopColor="#12060a" stopOpacity="0.75" /></radialGradient><rect width={1920} height={1080} fill="url(#pool)" /></g>
      <ellipse cx={960} cy={540} rx={760} ry={540} fill="none" stroke={INK} strokeWidth={14} /><ellipse cx={960} cy={540} rx={716} ry={502} fill="none" stroke="#2e170d" strokeWidth={7} opacity={0.7} /><ellipse cx={960} cy={545} rx={716} ry={502} fill="none" stroke="#d9a066" strokeWidth={4} opacity={0.5} />
      {[[690, 700, 15], [1270, 250, -22], [1330, 620, 40]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><rect x={-46} y={-68} width={100} height={144} rx={10} fill="#12060a" opacity={0.3} /><rect x={-52} y={-76} width={104} height={152} rx={10} fill="#7a2a2e" stroke={INK} strokeWidth={6} /><path d="M-38 -62 H38 V62 H-38 Z M-38 -62 L38 62 M38 -62 L-38 62" fill="none" stroke="#e0b878" strokeWidth={4} /></g>)}
      <Glass x={600} y={330} level={0.9} /><Glass x={1390} y={420} level={0.6} /><Glass x={1130} y={800} level={0.8} />
      {[0, 1, 2, 3].map((i) => <Card key={i} id={`c${i}`} x={830 + i * 58} y={520 + 8 * Math.abs(i - 1.5)} turn={-18 + i * 12} />)}
      {Array.from({length: 14}, (_, i) => (
        <g key={i} opacity={ramp(t, (dur * 0.5 * i) / 14, (dur * 0.5 * i) / 14 + 0.15)} transform={`translate(${1010 + 190 * pick(i)} ${600 + 110 * pick(i + 40) - i * 3})`}>
          <ellipse rx={32} ry={28} fill="#c9a653" stroke={INK} strokeWidth={6} /><ellipse rx={18} ry={15} fill="none" stroke="#8d6a24" strokeWidth={4} />
        </g>
      ))}
      <HandShape id="h1" x={430} y={960} turn={38} reach={150 + s(0)} />
      <HandShape id="h2" x={1560} y={820} turn={-58} reach={170 + s(0.4)} />
      <HandShape id="h3" x={1180} y={-10} turn={186} reach={90 + s(0.7)} />
    </Stage>
  );
};

export const Petitions: React.FC = () => {
  const {t, dur} = useShot();
  const dark = ramp(t, dur * 0.55, dur);
  return (
    <>
      <Stage on="desk" zoom={[1.08, 1]}>
        {[0, 1, 2, 3, 4].map((i) => {
          const at = 0.1 + i * 0.42;
          const s = ramp(t, at, at + 0.3);
          return s === 0 ? null : (
            <g key={i} opacity={Math.min(1, s * 2)} transform={`translate(0 ${-260 * (1 - s)})`}>
              <Doc id={`p${i}`} x={930 + 60 * (pick(i) - 0.5) + i * 12} y={540 - i * 8} w={760} h={860} turn={-9 + 18 * pick(i + 3)} fill={i % 2 ? '#e9dbb8' : SHEET}>
                <Text y={-310} size={60} weight={700} spacing={6}>PETICIÓN</Text>
                <Scribble x={-300} y={-230} w={600} rows={13} gap={44} seed={i * 20} />
              </Doc>
            </g>
          );
        })}
        {Array.from({length: 60}, (_, i) => (
          <circle key={i} cx={420 + 1080 * pick(i)} cy={120 + ((760 * pick(i + 70) + t * 26) % 800)} r={2 + 3 * pick(i + 9)} fill="#f6e6bd" opacity={0.55 * dark} />
        ))}
      </Stage>
      <AbsoluteFill style={{background: `rgba(18,8,4,${0.5 * dark})`}} />
      <Illustration />
    </>
  );
};

const NoliCover: React.FC<{id: string; x: number; y: number; scale?: number}> = ({id, x, y, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <Part id={id} d="M-150 -215 H150 V215 H-150 Z" fill="#8b6f47" light="#c9aa74" ink={8}>
      <Pic file="noli_cover.jpg" x={-150} y={-215} w={300} h={430} />
    </Part>
  </g>
);

export const Ledger: React.FC = () => {
  const {t, dur} = useShot();
  const printed = ramp(t, dur * 0.5, dur * 0.95);
  return (
    <>
      <Stage on="desk" zoom={[1, 1.06]}>
        <Doc id="ledger" x={700} y={520} w={1060} h={800} turn={-1.5}>
          <Text y={-300} size={42} weight={700}>Berliner Buchdruckerei-Actien-Gesellschaft</Text>
          <Text y={-244} size={32} font={TYPED}>Berlin, 1887</Text>
          <Line d="M-470 -200 H470" w={5} /><Line d="M210 -200 V300" w={3} />
          {[0, 1, 2, 3].map((i) => <Line key={i} d={`M-470 ${-80 + i * 125} H470`} w={3} />)}
          <Written id="w1" x={-450} y={-108} size={62} width={620} show={ramp(t, 0.2, 1.3)}>Noli me tángere</Written>
          <Written id="w2" x={-450} y={17} size={62} width={620} show={ramp(t, 1.3, 2.4)}>Máximo Viola, loan</Written>
          <Text x={340} y={14} size={44} font={TYPED} weight={700} opacity={ramp(t, 2.3, 2.7)}>300 pesos</Text>
          <Written id="w3" x={-450} y={142} size={62} width={620} show={ramp(t, dur * 0.42, dur * 0.55)}>Copies printed</Written>
          <Text x={340} y={142} size={58} font={TYPED} weight={700} opacity={ramp(t, dur * 0.48, dur * 0.52)}>{Math.round((2000 * printed) / 50) * 50 === 0 ? '' : (Math.round((2000 * printed) / 50) * 50).toLocaleString('en-US')}</Text>
        </Doc>
        {Array.from({length: Math.ceil(printed * 9)}, (_, i) => (
          <Part key={i} id={`s${i}`} d={`M${1330 + 24 * pick(i)} ${850 - i * 62} h400 v56 h-400 Z`} fill="#8b6f47" light="#c9aa74" ink={7}>
            <Line d={`M1340 ${868 - i * 62} H1760`} w={3} color="#f2e4c0" /><Line d={`M1340 ${884 - i * 62} H1760`} w={3} color="#f2e4c0" />
          </Part>
        ))}
        {printed > 0.99 ? <NoliCover id="cover" x={1540} y={210} scale={0.62} /> : null}
      </Stage>
      <Illustration />
    </>
  );
};

/** The lamp of El filibusterismo. Its flame sinks and goes out, because the plot fails. */
export const Lamp: React.FC = () => {
  const {t, dur} = useShot();
  const life = 1 - ramp(t, dur * 0.5, dur * 0.82);
  const flicker = 1 + 0.06 * Math.sin(t * 17) + 0.04 * Math.sin(t * 29 + 1);
  const smoke = ramp(t, dur * 0.8, dur);
  return (
    <Stage on="dark" zoom={[1, 1.16]} focus={[960, 480]}>
      <defs><radialGradient id="glow"><stop offset="0" stopColor="#ffcf73" stopOpacity="0.75" /><stop offset="0.4" stopColor="#e08a35" stopOpacity="0.3" /><stop offset="1" stopColor="#e08a35" stopOpacity="0" /></radialGradient></defs>
      <clipPath id="ledge"><rect x={-100} y={850} width={2120} height={400} /></clipPath><g clipPath="url(#ledge)"><Pic file="wood.jpg" x={-120} y={560} w={2160} h={1220} aged={false} /><rect x={-100} y={850} width={2120} height={400} fill="#12060a" opacity={0.5} /></g><Line d="M-100 850 H2020" w={12} />
      <ellipse cx={960} cy={876} rx={240} ry={26} fill="#12060a" opacity={0.55} />
      <circle cx={960} cy={420} r={820 * flicker * (0.25 + 0.75 * life)} fill="url(#glow)" opacity={life} />
      <Part id="foot" d="M800 870 C800 820 880 800 900 750 H1020 C1040 800 1120 820 1120 870 Z" fill="#a67c33" light="#e6c06a" />
      <Part id="tank" d="M810 690 C790 600 870 560 960 560 C1050 560 1130 600 1110 690 C1096 746 1030 760 960 760 C890 760 824 746 810 690 Z" fill="#b98d3d" light="#f0cf7d">
        <Line d="M830 660 C900 690 1020 690 1090 660" w={5} color="#7a5820" />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={855 + i * 42} cy={704 + 6 * Math.abs(2.5 - i) * -0.6} r={10} fill={RED} stroke={INK} strokeWidth={4} />)}
      </Part>
      <Part id="neck" d="M900 560 H1020 L1004 516 H916 Z" fill="#8f6a2a" light="#d9b25d" ink={8} />
      <g transform={`translate(960 516) scale(${(0.35 + 0.65 * life) * flicker} ${Math.max(0, life) * flicker})`} opacity={life > 0.02 ? 1 : 0}>
        <path d="M0 0 C-58 -40 -48 -104 -12 -150 C-6 -172 -4 -190 2 -208 C14 -164 56 -110 50 -54 C46 -20 24 0 0 0 Z" fill="#f2962f" />
        <path d="M0 0 C-30 -26 -26 -66 0 -110 C26 -70 30 -30 0 0 Z" fill="#fff0b8" />
      </g>
      <path d="M916 516 C860 440 880 330 912 250 L906 170 H1014 L1008 250 C1040 330 1060 440 1004 516 Z" fill="#fff6dc" opacity={0.13} />
      <path d="M916 516 C860 440 880 330 912 250 L906 170 H1014 L1008 250 C1040 330 1060 440 1004 516 Z" fill="none" stroke="#d9cba8" strokeWidth={7} />
      <g opacity={0.65 * smoke} strokeDasharray={520} strokeDashoffset={520 * (1 - smoke)}><Line d="M960 500 C930 420 1000 360 964 270 C936 200 990 130 966 40" w={9} color="#b9aea0" /></g>
    </Stage>
  );
};

const House: React.FC<{id: string; x: number; y: number; label: string; show: number; round?: boolean}> = ({id, x, y, label, show, round}) => (
  <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * show})`} opacity={show}>
    {[-52, 0, 52].map((p) => <Line key={p} d={`M${p} 30 V74`} w={9} />)}
    <Part id={`${id}w`} d="M-70 -24 H70 V40 H-70 Z" fill="#c79d5e" light="#ecd09a" ink={7}>
      {[-40, -10, 20, 50].map((p) => <Line key={p} d={`M${p} -24 V40`} w={3} />)}
    </Part>
    <Part id={`${id}r`} d={round ? 'M-104 -16 C-70 -90 -30 -116 0 -124 C30 -116 70 -90 104 -16 Z' : 'M-104 -16 L-50 -100 H50 L104 -16 Z'} fill="#8a6a34" light="#bf9a57" ink={8}>
      {[-60, -20, 20, 60].map((p) => <Line key={p} d={`M${p * 0.5} -110 L${p} -16`} w={3} />)}
    </Part>
    <Text y={122} size={36}>{label}</Text>
  </g>
);

export const LotteryAndLand: React.FC = () => {
  const {t, dur} = useShot();
  const land = ramp(t, dur * 0.69, dur * 0.76);
  const pop = (i: number) => ramp(t, dur * 0.78 + i * 0.35, dur * 0.78 + i * 0.35 + 0.3);
  return (
    <>
      <Stage on="desk" zoom={[1, 1.06]}>
        <g transform={`translate(${-1900 * land} 0)`}>
          <Doc id="ticket" x={960} y={500} w={1240} h={600} turn={-3}>
            <Line d="M-590 -270 H590 V270 H-590 Z" w={10} color="#3e6350" />
            <Line d="M-560 -240 H560 V240 H-560 Z" w={3} color="#3e6350" />
            <Text y={-130} size={84} weight={700} spacing={12}>LOTERÍA</Text>
            <Text y={-70} size={36} font={TYPED}>Manila, 1892</Text>
            <Text y={96} size={170} font={TYPED} weight={700} color={RED}>Nº 9736</Text>
            <Line d="M-420 150 H420" w={3} />
          </Doc>
        </g>
        <g transform={`translate(${1900 * (1 - land)} 0)`}>
          <Doc id="plot" x={960} y={500} w={1560} h={860}>
            <Part id="sea" d="M-770 -420 H770 V-150 C560 -190 420 -60 200 -110 C0 -150 -160 -40 -380 -90 C-540 -130 -660 -70 -770 -100 Z" fill="#9db7b0" light="#c9dad0" ink={7} shade={0.2}>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const [x, y] = [-640 + i * 230, -330 + 70 * (i % 2)];
                return <Line key={i} d={`M${x} ${y} C${x + 30} ${y - 20} ${x + 50} ${y + 20} ${x + 80} ${y}`} w={5} color="#4f6f6c" />;
              })}
            </Part>
            <path d="M-600 10 L-140 -30 L330 10 L610 -40 L560 330 L-540 340 Z" fill="rgba(110,130,60,0.28)" stroke={RED} strokeWidth={8} strokeDasharray="26 18" />
            <House id="h1" x={-380} y={130} label="Clinic" show={pop(0)} />
            <House id="h2" x={10} y={130} label="School" show={pop(1)} round />
            <g opacity={pop(2)}>
              <Line d="M560 20 C470 60 440 120 360 130" w={26} /><Line d="M560 20 C470 60 440 120 360 130" w={13} color="#7fa8b5" />
              <Part id="tank" d="M290 90 H400 V190 H290 Z" fill="#b5a58c" light="#e0d4bc" ink={7} /><Text x={380} y={252} size={36}>Waterworks</Text>
            </g>
            <Text x={0} y={395} size={46} weight={700}>Talisay, Dapitan: 16 hectares</Text>
          </Doc>
        </g>
      </Stage>
      <Illustration />
    </>
  );
};

/** Act IV's black screen. The wording is the script's. */
export const ExecutionDate: React.FC = () => {
  const {t} = useShot();
  return (
    <AbsoluteFill style={{background: '#000', justifyContent: 'center', alignItems: 'center', color: '#efe3c4', font: `64px ${TITLE}`, letterSpacing: 2}}>
      <div style={{opacity: ramp(t, 0.5, 1.4)}}>December 30, 1896 • Bagumbayan</div>
    </AbsoluteFill>
  );
};

export const Black: React.FC = () => <AbsoluteFill style={{background: '#000'}} />;
