import {interpolate} from 'remotion';
import {INK, Line, Part} from '../characters/ink';
import {Overlay} from '../look/Overlay';
import {BLUE, Doc, Illustration, ramp, RED, Scribble, SHEET, Text, TYPED, useShot} from './parts';
import {Stage} from './desk';
import {SchoolIcon, ShopIcon} from './icons';
import {Classroom} from './worlds2';

// Act V: our own graphics. The phone feed shows no real app, account or post.

export const OldPapers: React.FC = () => {
  const {t, dur} = useShot();
  const causes = ['Bad policy', 'Monopolies', 'Neglected schools'];
  return (
    <>
      <Stage zoom={[1, 1.06]}>
        {[0, 1, 2].map((i) => {
          const s = ramp(t, 0.2 + i * 1.5, 0.7 + i * 1.5);
          const c = ramp(t, dur * 0.56 + i * 1.6, dur * 0.56 + i * 1.6 + 0.4);
          return (
            <g key={i}>
              {s > 0 ? (
                <g opacity={s} transform={`translate(0 ${-160 * (1 - s)})`}>
                  <Doc id={`o${i}`} x={400 + i * 560} y={400} w={480} h={620} turn={-4 + i * 4}>
                    <Line d="M-200 -260 H200" w={6} />
                    <Scribble x={-200} y={-210} w={400} rows={i === 0 ? 12 : 6} gap={38} seed={i * 30} />
                    {i === 0 ? <g transform="translate(120 225)"><circle r={54} fill={RED} stroke={INK} strokeWidth={6} /><circle r={38} fill="none" stroke="#5e1512" strokeWidth={6} /><path d="M0 -24 V24 M-18 -8 H18" stroke="#5e1512" strokeWidth={9} /></g> : null}
                    {i === 1 ? <g transform="translate(0 130)"><ShopIcon /><path d="M-150 -70 L150 110 M150 -70 L-150 110" stroke={INK} strokeWidth={24} /><path d="M-150 -70 L150 110 M150 -70 L-150 110" stroke="#8d8577" strokeWidth={11} strokeDasharray="18 8" /></g> : null}
                    {i === 2 ? <g transform="translate(0 130)"><SchoolIcon /><path d="M-100 -10 l34 30 l-14 26 l30 34 M70 -16 l-20 40 l22 22" fill="none" stroke={INK} strokeWidth={6} /><path d="M-92 10 l54 34 M-92 44 l54 -34 M40 12 l52 34" stroke="#8a5d38" strokeWidth={11} /></g> : null}
                  </Doc>
                </g>
              ) : null}
              {c > 0 ? (
                <Overlay>
                  <g opacity={c} transform={`translate(${400 + i * 560} 810) scale(${1.2 - 0.2 * c})`}>
                    <Part id={`l${i}`} d="M-235 -52 H235 V52 H-235 Z" fill={RED} light="#d3655b" ink={8} shade={0.25} />
                    <Text y={17} size={50} color="#fff3dc" weight={700}>{causes[i]}</Text>
                  </g>
                </Overlay>
              ) : null}
            </g>
          );
        })}
      </Stage>
      <Illustration />
    </>
  );
};

const SCORES = [
  {year: 2018, ph: 340},
  {year: 2022, ph: 347, oecd: 476},
  {year: 2025, ph: 367, oecd: 461},
];

/** PISA reading scores. Numbers and sources: docs/pilot/factcheck.md, flag 9. */
const PisaChart: React.FC<{start: number}> = ({start}) => {
  const {t} = useShot();
  const x = (year: number) => -440 + ((year - 2018) / 7) * 800;
  const y = (score: number) => 250 - ((score - 300) / 200) * 500;
  const draw = ramp(t, start + 0.5, start + 2.6);
  const path = (key: 'ph' | 'oecd') => SCORES.filter((s) => s[key]).map((s, i) => `${i ? 'L' : 'M'}${x(s.year)} ${y(s[key] as number)}`).join(' ');
  return (
    <Stage on="day" zoom={[1, 1.04]} high={[34, 14]}>
      <Doc id="chart" x={960} y={480} w={1500} h={880}>
        <Text x={-690} y={-355} size={56} weight={700} anchor="start">PISA reading score, 15-year-old students</Text>
        {[300, 350, 400, 450, 500].map((v) => (
          <g key={v}><line x1={-520} x2={420} y1={y(v)} y2={y(v)} stroke={INK} strokeWidth={2} opacity={0.18} /><Text x={-545} y={y(v) + 12} size={34} anchor="end" opacity={0.75}>{v}</Text></g>
        ))}
        {SCORES.map((s) => <Text key={s.year} x={x(s.year)} y={312} size={40}>{s.year}</Text>)}
        {([['oecd', BLUE], ['ph', RED]] as const).map(([key, color]) => (
          <g key={key}>
            <path d={path(key)} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
            {SCORES.map((s) => {
              const v = s[key as 'ph'];
              const on = ramp(draw, (s.year - 2018) / 7 - 0.04, (s.year - 2018) / 7);
              return v ? <g key={s.year} opacity={s.year === 2018 ? ramp(t, start, start + 0.4) : on}><circle cx={x(s.year)} cy={y(v)} r={15} fill={color} stroke={SHEET} strokeWidth={5} /><Text x={x(s.year)} y={y(v) - 34} size={46} weight={700}>{v}</Text></g> : null;
            })}
          </g>
        ))}
        <Text x={398} y={y(461) + 14} size={42} anchor="start" opacity={draw}>OECD average</Text>
        <Text x={398} y={y(367) + 14} size={42} anchor="start" opacity={draw} weight={700}>Philippines</Text>
        <Text x={-690} y={395} size={30} anchor="start" opacity={0.8}>Source: OECD, PISA 2018, 2022 and 2025, as reported in the press. OECD average shown from 2022.</Text>
      </Doc>
    </Stage>
  );
};

/** "Look at the Philippines today." over a classroom, then the chart. */
export const ClassroomAndChart: React.FC = () => {
  const {t} = useShot();
  const cut = 2.6;
  return t < cut ? <Classroom len={cut} /> : <PisaChart start={cut} />;
};

const POSTS = [
  {claim: 'One family once owned the whole country and its tons of gold!', note: 'Tallano gold myth'},
  {claim: 'Martial law was a golden age. Nobody suffered.', note: 'Sanitized history'},
  {claim: '“Rizal said this!” A quote he never wrote.', note: 'Fake hero quote'},
];

const Post: React.FC<{i: number; y: number; tag: number}> = ({i, y, tag}) => {
  const {claim, note} = POSTS[i % 3];
  const rows = claim.split(' ').reduce<string[]>((out, w) => {
    const last = out[out.length - 1];
    return last && last.length + w.length < 25 ? [...out.slice(0, -1), `${last} ${w}`] : [...out, w];
  }, []);
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={-262} y={0} width={524} height={330} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={5} />
      <circle cx={-210} cy={50} r={28} fill="#b8ab98" stroke={INK} strokeWidth={4} />
      <rect x={-165} y={34} width={190} height={14} rx={7} fill="#b8ab98" /><rect x={-165} y={56} width={110} height={10} rx={5} fill="#d6cbb9" />
      {rows.map((r, k) => <Text key={r} x={-236} y={122 + k * 40} size={34} anchor="start" weight={700}>{r}</Text>)}
      <rect x={-236} y={222} width={472} height={6} fill="#e3d8c4" />
      {['♥', '↻', '✉'].map((s, k) => <Text key={s} x={-210 + k * 110} y={278} size={40} color="#7d6d5c">{s}</Text>)}
      <Text x={236} y={272} size={26} anchor="end" color="#6b5d4d">{`${(i * 37 + 41) % 90 + 9}K shares`}</Text>
      {tag > 0 ? (
        <g transform={`translate(60 290) rotate(-5) scale(${1.5 - 0.5 * tag})`} opacity={tag}>
          <rect x={-190} y={-36} width={380} height={66} rx={8} fill={RED} stroke={INK} strokeWidth={5} /><Text y={10} size={36} font={TYPED} weight={700} color="#fff3dc">NO SOURCE</Text>
          <title>{note}</title>
        </g>
      ) : null}
    </g>
  );
};

const Phone: React.FC<{id: string; children?: React.ReactNode}> = ({id, children}) => (
  <>
    <Part id={id} d="M-270 -470 C-300 -470 -310 -456 -310 -430 V430 C-310 456 -300 470 -270 470 H270 C300 470 310 456 310 430 V-430 C310 -456 300 -470 270 -470 Z" fill="#1d1613" light="#8a7767" ink={10} /><rect x={-314} y={-250} width={9} height={90} rx={4} fill="#5c4a40" /><rect x={-314} y={-140} width={9} height={90} rx={4} fill="#5c4a40" />
    <clipPath id={`${id}screen`}><rect x={-284} y={-440} width={568} height={880} rx={16} /></clipPath>
    <g clipPath={`url(#${id}screen)`}><rect x={-284} y={-440} width={568} height={880} fill="#e9dfcd" />{children}<path d="M-284 440 L120 -440 H230 L-174 440 Z" fill="#ffffff" opacity={0.09} /></g>
  </>
);

export const HoaxFeed: React.FC = () => {
  const {t, dur} = useShot();
  const step = dur / 3;
  const n = Math.min(2, Math.floor(t / step));
  const scroll = n + ramp(t - n * step, step - 0.45, step) * (n < 2 ? 1 : 0);
  return (
    <>
      <Stage on="dark" zoom={[1, 1.1]}>
        <radialGradient id="screenlight"><stop offset="0" stopColor="#cfe3ff" stopOpacity="0.5" /><stop offset="0.5" stopColor="#8fb0e0" stopOpacity="0.16" /><stop offset="1" stopColor="#8fb0e0" stopOpacity="0" /></radialGradient><ellipse cx={960} cy={500} rx={900} ry={780} fill="url(#screenlight)" />
        <rect x={670} y={40} width={630} height={940} rx={46} fill="#000" opacity={0.45} />
        <g transform="translate(960 480)">
          <Phone id="phone">
            {[-1, 0, 1, 2, 3].map((i) => <Post key={i} i={i + 3} y={-165 + (i - scroll) * 370} tag={i >= 0 && i < 3 ? ramp(t, i * step + 0.7, i * step + 0.9) : 0} />)}
          </Phone>
        </g>
        <Overlay>{POSTS.map((p, i) => <Text key={p.note} x={1340} y={420 + i * 90} size={48} anchor="start" color="#efe3c4" opacity={ramp(t, i * step + 0.5, i * step + 0.9)}>{p.note}</Text>)}</Overlay>
      </Stage>
      <Illustration />
    </>
  );
};

export const ManyPhones: React.FC = () => {
  const {t, dur} = useShot();
  const s = interpolate(ramp(t, 0.4, dur), [0, 1], [1, 0.13]);
  return (
    <>
      <Stage on="dark" zoom={[1, 1]}>
        <g transform={`translate(960 500) scale(${s})`}>
          {Array.from({length: 21 * 9}, (_, k) => {
            const [c, r] = [(k % 21) - 10, Math.floor(k / 21) - 4];
            if (Math.abs(c * 700 * s) > 1300 || Math.abs(r * 1040 * s) > 1100) return null;
            return (
              <g key={k} transform={`translate(${c * 700} ${r * 1040})`}>
                {/* Far phones are simple, because nobody can read them. */}
                {c === 0 && r === 0 ? <Phone id="main"><Post i={0} y={-400} tag={1} /><Post i={1} y={0} tag={1} /></Phone> : (
                  <><rect x={-310} y={-470} width={620} height={940} rx={40} fill="#1d1613" stroke={INK} strokeWidth={14} /><rect x={-284} y={-440} width={568} height={880} rx={16} fill="#e9dfcd" />
                    {[0, 1].map((i) => <g key={i}><rect x={-250} y={-400 + i * 420} width={500} height={380} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={8} /><rect x={-210} y={-330 + i * 420} width={420} height={40} fill="#7d6d5c" /><rect x={-210} y={-260 + i * 420} width={330} height={40} fill="#7d6d5c" /><rect x={-60} y={-130 + i * 420} width={280} height={70} fill={RED} /></g>)}</>
                )}
              </g>
            );
          })}
        </g>
      </Stage>
      <Illustration />
    </>
  );
};
