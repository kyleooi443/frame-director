import {AbsoluteFill} from 'remotion';
import {INK, Line} from '../characters/ink';
import {Photo} from '../look/Drawing';
import {Overlay} from '../look/Overlay';
import {Block} from '../look/World';
import {Stage} from './desk';
import {Doc, HAND, Illustration, pick, ramp, RED, Scribble, SHEET, Stamp, Text, TITLE, TYPED, useShot, Written} from './parts';

// Drawn graphics for the opening and Acts I to IV. The shot ids match docs/pilot/shotlist.md.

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
      <Stage zoom={[1.02, 1.7]} focus={[930, 300]}>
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
    <Stage zoom={[1, 1.3]} tilt={[0.8, -0.4]}>
      <Doc id="file" x={960} y={560} w={1250} h={760} turn={-1.5}>
        <Scribble x={-540} y={-290} w={1080} rows={3} />
        <Text y={130} size={360} font={TYPED} weight={700} color={t > dur * 0.5 ? RED : INK}>{Math.round(1882 + 14 * ramp(t, 0.5, dur * 0.5))}</Text>
        <Scribble x={-540} y={230} w={1080} rows={4} seed={9} />
      </Doc>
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
    <Stage zoom={[0.98, 1.16]}>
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
      <Stage zoom={[1, 1.22]} focus={[900, 560]}>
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

export const Petitions: React.FC = () => {
  const {t, dur} = useShot();
  const dark = ramp(t, dur * 0.55, dur);
  return (
    <>
      <Stage zoom={[1.08, 1]}>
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

export const Ledger: React.FC = () => {
  const {t, dur} = useShot();
  const printed = ramp(t, dur * 0.5, dur * 0.95);
  return (
    <>
      <Stage
        zoom={[1, 1.14]} focus={[1000, 480]} solid={Array.from({length: Math.ceil(printed * 9)}, (_, i) => (
          <group key={i} position={[0.52 + 0.02 * (pick(i) - 0.5), 0.046 * i + 0.3 * (1 - Math.min(1, printed * 9 - i)), 0.02]} rotation={[0, 0.16 * (pick(i + 5) - 0.5), 0]}>
            <Block at={[0, 0.021, 0]} size={[0.3, 0.042, 0.44]} color="#7c5a34" ink={0.003} /><Block at={[0.005, 0.021, 0.005]} size={[0.3, 0.028, 0.44]} of="plain" color="#e8dcba" ink={0} /><Photo file="noli_cover.jpg" w={0.3} h={0.44} position={[0, 0.0445, 0]} rotation={[-Math.PI / 2, 0, 0]} />
          </group>
        ))}
      >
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
      </Stage>
      <Illustration />
    </>
  );
};

/** 4.3, first part: the winning ticket. The land follows as a solid set. */
export const Ticket: React.FC = () => (
  <>
    <Stage zoom={[0.98, 1.3]} tilt={[0.9, -0.3]}>
      <Doc id="ticket" x={960} y={540} w={1240} h={600} turn={-3}>
        <Line d="M-590 -270 H590 V270 H-590 Z" w={10} color="#3e6350" /><Line d="M-560 -240 H560 V240 H-560 Z" w={3} color="#3e6350" />
        <Text y={-130} size={84} weight={700} spacing={12}>LOTERÍA</Text><Text y={-70} size={36} font={TYPED}>Manila, 1892</Text>
        <Text y={96} size={170} font={TYPED} weight={700} color={RED}>Nº 9736</Text><Line d="M-420 150 H420" w={3} />
      </Doc>
    </Stage>
    <Illustration />
  </>
);

/** Act IV's black screen. The wording is the script's. */
export const ExecutionDate: React.FC = () => {
  const {t} = useShot();
  return (
    <AbsoluteFill style={{background: '#000', justifyContent: 'center', alignItems: 'center', color: '#efe3c4', font: `64px ${TITLE}`, letterSpacing: 2}}>
      <Overlay><div style={{opacity: ramp(t, 0.5, 1.4)}}>December 30, 1896 • Bagumbayan</div></Overlay>
    </AbsoluteFill>
  );
};

export const Black: React.FC = () => <AbsoluteFill style={{background: '#000'}} />;
