import {AbsoluteFill, interpolate} from 'remotion';
import {Figure} from '../characters/Figure';
import {Book} from '../characters/held';
import {INK, Line, Part} from '../characters/ink';
import {blinks, idle} from '../characters/motions';
import {Pupil, PupilGirl} from '../characters/People';
import {Palm} from '../look/Scene';
import {BLUE, Doc, Illustration, Pic, pick, ramp, RED, Scribble, SHEET, Stage, Text, TITLE, TYPED, useShot} from './parts';
import {SchoolIcon, ShopIcon} from './icons';
import {Classroom} from './worlds2';

// Act V: our own graphics. The phone feed shows no real app, account or post.

export const OldPapers: React.FC = () => {
  const {t, dur} = useShot();
  const causes = ['Bad policy', 'Monopolies', 'Neglected schools'];
  return (
    <>
      <Stage on="desk" zoom={[1, 1.06]}>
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
                <g opacity={c} transform={`translate(${400 + i * 560} 810) scale(${1.2 - 0.2 * c})`}>
                  <Part id={`l${i}`} d="M-235 -52 H235 V52 H-235 Z" fill={RED} light="#d3655b" ink={8} shade={0.25} />
                  <Text y={17} size={50} color="#fff3dc" weight={700}>{causes[i]}</Text>
                </g>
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
    <Stage zoom={[1, 1]}>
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
      <Stage on="dark" zoom={[1, 1.05]}>
        <radialGradient id="screenlight"><stop offset="0" stopColor="#cfe3ff" stopOpacity="0.5" /><stop offset="0.5" stopColor="#8fb0e0" stopOpacity="0.16" /><stop offset="1" stopColor="#8fb0e0" stopOpacity="0" /></radialGradient><ellipse cx={960} cy={500} rx={900} ry={780} fill="url(#screenlight)" />
        <rect x={670} y={40} width={630} height={940} rx={46} fill="#000" opacity={0.45} />
        <g transform="translate(960 480)">
          <Phone id="phone">
            {[-1, 0, 1, 2, 3].map((i) => <Post key={i} i={i + 3} y={-165 + (i - scroll) * 370} tag={i >= 0 && i < 3 ? ramp(t, i * step + 0.7, i * step + 0.9) : 0} />)}
          </Phone>
        </g>
        {POSTS.map((p, i) => <Text key={p.note} x={1340} y={420 + i * 90} size={48} anchor="start" color="#efe3c4" opacity={ramp(t, i * step + 0.5, i * step + 0.9)}>{p.note}</Text>)}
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

/** Left: Spanish-era limits on schooling. Right: a feed that ranks outrage first. The right side fills during the second line. */
const Split: React.FC<{left: number; right: number}> = ({left, right}) => {
  const {t} = useShot();
  const swap = ramp(t, 3.2, 4.4) * right;
  return (
    <Stage zoom={[1, 1.02]}>
      <g opacity={left}>
        <Text x={490} y={130} size={56} weight={700}>Then: schooling kept limited</Text>
        <ellipse cx={490} cy={858} rx={450} ry={72} fill="#8d8a4a" opacity={0.55} />
        <g transform="translate(120 810) scale(0.78)"><Palm x={0} h={560} /></g><g transform="translate(700 800) scale(0.5)"><Palm x={0} h={830} /></g>
        <Part id="school" d="M190 430 H790 V800 H190 Z" fill="#c9b183" light="#ead9b4" />
        {Array.from({length: 24}, (_, i) => <path key={i} d={`M${204 + (i % 6) * 100 + (Math.floor(i / 6) % 2) * 44} ${470 + Math.floor(i / 6) * 84} h44`} stroke="#8d7444" strokeWidth={6} opacity={0.6} />)}
        <Part id="roof" d="M140 440 L490 220 L840 440 Z" fill="#8c4a38" light="#c07a62">{Array.from({length: 5}, (_, i) => <path key={i} d={`M120 ${270 + i * 40} H860`} stroke="#5c2a20" strokeWidth={6} opacity={0.6} />)}</Part><Part id="bell" d="M454 226 V150 H526 V226 Z" fill="#c9b183" light="#ead9b4" ink={8} /><path d="M472 206 C472 170 508 170 508 206 Z" fill="#d9b457" stroke={INK} strokeWidth={6} />
        <Part id="door" d="M410 800 V600 C410 540 570 540 570 600 V800 Z" fill="#5b3a24" light="#8f6440" />
        {[250, 640].map((x) => <Part key={x} id={`win${x}`} d={`M${x} 520 h90 v130 h-90 Z`} fill="#38302c" ink={8}><Line d={`M${x + 45} 520 v130`} w={6} /></Part>)}
        <path d="M400 640 L580 730 M580 640 L400 730" stroke={INK} strokeWidth={30} /><path d="M400 640 L580 730 M580 640 L400 730" stroke="#8d8577" strokeWidth={14} strokeDasharray="20 9" />
        <Part id="lock" d="M450 670 H530 V746 H450 Z" fill="#c9a653" light="#f0d891" ink={8} />
        {[190, 330, 660, 800].map((x, i) => <g key={x} transform={`translate(${x} ${640 + 10 * (i % 2)}) scale(0.31)`}><Figure who={i % 2 ? PupilGirl : Pupil} view="back" pose={idle(t, i / 4)} /></g>)}
      </g>
      <Line d="M960 60 V900" w={10} />
      {right ? (
        <g opacity={ramp(t, 0.2, 0.9)}>
          <Text x={1440} y={130} size={56} weight={700}>Now: outrage ranked first</Text>
          <path d="M1100 180 H1800 C1830 180 1840 196 1840 220 V870 C1840 896 1830 910 1800 910 H1100 C1070 910 1060 896 1060 870 V220 C1060 196 1070 180 1100 180 Z" transform="translate(16 20)" fill="#12060a" opacity={0.3} /><path d="M1100 180 H1800 C1830 180 1840 196 1840 220 V870 C1840 896 1830 910 1800 910 H1100 C1070 910 1060 896 1060 870 V220 C1060 196 1070 180 1100 180 Z" fill="#1d1613" stroke={INK} strokeWidth={9} /><rect x={1082} y={202} width={716} height={686} rx={14} fill="#d9cfbd" />
          {/* The sourced post starts on top and sinks to the bottom. */}
          {[['Sourced report', BLUE, swap * 2], ['OUTRAGE!', RED, swap * -1], ['SHOCKING “truth”!', RED, swap * -1]].map(([label, color, shift], i) => (
            <g key={label as string} transform={`translate(1440 ${330 + (i + (shift as number)) * 215})`}>
              <Part id={`r${i}`} d="M-340 -78 H340 V78 H-340 Z" fill="#fffaf0" ink={7} shade={0.1} />
              <Part id={`rc${i}`} d="M-340 -78 H-290 V78 H-340 Z" fill={color as string} ink={7} shade={0.2} />
              <Text x={-250} y={18} size={52} anchor="start" weight={700}>{label}</Text>
            </g>
          ))}
        </g>
      ) : <Line d="M1120 230 H1780 V800 H1120 Z" w={4} color="rgba(23,16,14,0.25)" />}
    </Stage>
  );
};

export const SplitThen: React.FC = () => {
  const {t} = useShot();
  return <Split left={ramp(t, 0.3, 1.2)} right={0} />;
};
export const SplitNow: React.FC = () => <Split left={1} right={1} />;

/** Posts go in, a score comes out. The three questions light up as the narrator names them. */
export const RankingSystem: React.FC = () => {
  const {t, dur} = useShot();
  const checks = ['Bias?', 'Accuracy?', 'Manipulation?'];
  return (
    <Stage on="dark" zoom={[1, 1.05]}>
      <radialGradient id="work"><stop offset="0" stopColor="#ffce86" stopOpacity="0.34" /><stop offset="1" stopColor="#ffce86" stopOpacity="0" /></radialGradient><ellipse cx={960} cy={440} rx={900} ry={620} fill="url(#work)" />
      <path d="M840 300 V-40 M1080 300 V-40" stroke={INK} strokeWidth={74} /><path d="M840 300 V-40 M1080 300 V-40" stroke="#6b5a50" strokeWidth={54} /><path d="M826 300 V-40 M1066 300 V-40" stroke="#b59c86" strokeWidth={9} />{[840, 1080].map((x) => <rect key={x} x={x - 48} y={170} width={96} height={34} rx={6} fill="#8a7464" stroke={INK} strokeWidth={8} />)}
      <Part id="belt" d="M-40 536 H1960 V600 H-40 Z" fill="#33272a" light="#6b5a5e" ink={9} />{Array.from({length: 17}, (_, i) => <g key={i} transform={`translate(${20 + i * 120} 568) rotate(${t * 120})`}><circle r={24} fill="#8a7464" stroke={INK} strokeWidth={7} /><path d="M-18 0 H18 M0 -18 V18" stroke={INK} strokeWidth={5} /></g>)}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const x = ((t * 190 + i * 290) % 2030) - 80;
        const out = x > 960;
        return Math.abs(x - 960) < 250 ? null : (
          <g key={i} transform={`translate(${x} 470)`}>
            <Part id={`post${i}`} d="M-85 -62 H85 V62 H-85 Z" fill="#fffaf0" ink={7} shade={0.12} />
            {out ? <Text y={18} size={54} font={TYPED} weight={700} color={RED}>{Math.floor(40 + 59 * pick(i))}</Text> : <Scribble x={-60} y={-26} w={120} rows={3} gap={26} seed={i} />}
          </g>
        );
      })}
      <Part id="box" d="M710 290 H1210 V650 H710 Z" fill="#5c4a40" light="#9a8069" ink={12} />
      {[[736, 316], [1184, 316], [736, 624], [1184, 624]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={10} fill="#c9a653" stroke={INK} strokeWidth={4} />)}
      {[0, 1, 2].map((i) => <circle key={i} cx={900 + i * 60} cy={268} r={16} fill={Math.sin(t * 7 + i * 2) > 0 ? '#ff7a4a' : '#5e1512'} stroke={INK} strokeWidth={6} />)}
      <Part id="screen" d="M760 340 H1160 V520 H760 Z" fill="#17100e" ink={8} />
      <Text x={960} y={452} size={60} font={TYPED} color="#e8c877" weight={700}>RANKING</Text>
      {[830, 960, 1090].map((x, i) => (
        <g key={x} transform={`translate(${x} 588) rotate(${t * (i % 2 ? -60 : 60)})`}>{[0, 45, 90, 135].map((a) => <rect key={a} x={-9} y={-44} width={18} height={88} fill="#c9a653" transform={`rotate(${a})`} />)}<circle r={30} fill="#c9a653" stroke={INK} strokeWidth={6} /><circle r={10} fill={INK} /></g>
      ))}
      {checks.map((c, i) => {
        const on = ramp(t, dur * 0.55 + i * 0.9, dur * 0.55 + i * 0.9 + 0.3);
        return (
          <g key={c} transform={`translate(${480 + i * 480} 800)`}>
            <Part id={`q${i}`} d="M-200 -52 H200 V52 H-200 Z" fill={on > 0.5 ? '#e0b84f' : '#3a2c25'} ink={9} shade={0.2} /><Text y={18} size={54} weight={700} color={on > 0.5 ? INK : '#8a7767'}>{c}</Text>
          </g>
        );
      })}
    </Stage>
  );
};

/** The Noli in a display case. The glass fades and the book opens. */
export const GlassCase: React.FC = () => {
  const {t, dur} = useShot();
  const free = ramp(t, dur * 0.42, dur * 0.56);
  const open = ramp(t, dur * 0.56, dur * 0.8);
  return (
    <>
      <Stage on="dark" zoom={[1, 1.12]} focus={[960, 470]}>
        <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe2a0" stopOpacity="0.6" /><stop offset="1" stopColor="#ffe2a0" stopOpacity="0.08" /></linearGradient><path d="M900 -60 L440 790 H1480 L1020 -60 Z" fill="url(#spot)" opacity={0.6 + 0.4 * open} />
        <Part id="stand" d="M540 780 H1380 V1100 H540 Z" fill="#6e452d" light="#b07c50" ink={12}><path d="M580 850 H1340 V1100 H580 Z" fill="none" stroke="#3a2015" strokeWidth={10} /></Part><Part id="lip" d="M510 766 H1410 V812 H510 Z" fill="#8a5a38" light="#d09a68" ink={10} />
        <ellipse cx={960} cy={770} rx={330} ry={16} fill="#12060a" opacity={0.4} />
        <Part id="cushion" d="M640 780 C640 730 700 716 760 716 H1160 C1220 716 1280 730 1280 780 Z" fill="#7c2f28" light="#b65a4e" />
        <g transform={`translate(${820 + 140 * open} 500)`}>
          {open > 0 ? (
            <>
              <Part id="pages_r" d="M0 -190 C70 -214 200 -206 270 -186 V196 C200 178 70 170 0 196 Z" fill={SHEET} ink={8}><Scribble x={36} y={-140} w={200} rows={9} gap={32} /></Part>
              <g transform={`scale(${-Math.max(0.02, open)} 1)`}><Part id="pages_l" d="M0 -190 C70 -214 200 -206 270 -186 V196 C200 178 70 170 0 196 Z" fill={SHEET} ink={8}><Scribble x={36} y={-140} w={200} rows={9} gap={32} seed={30} /></Part></g>
            </>
          ) : null}
          {open < 0.5 ? (
            <g transform={`scale(${1 - 2 * open} 1)`}>
              <Part id="block" d="M8 -190 H294 V208 H8 Z" fill="#efe2c2" ink={7} /><Part id="cover" d="M0 -198 H280 V202 H0 Z" fill="#8b6f47" light="#c9aa74" ink={9}><Pic file="noli_cover.jpg" x={0} y={-198} w={280} h={400} /></Part>
            </g>
          ) : null}
        </g>
        <g opacity={1 - free}>
          <path d="M590 200 H1330 V780 H590 Z" fill="#cfe3e2" opacity={0.16} />
          <path d="M590 200 H1330 V780 H590 Z" fill="none" stroke="#d9e6e2" strokeWidth={9} />
          <path d="M640 250 L760 250 L640 520 Z M800 250 L850 250 L640 720 L640 610 Z" fill="#ffffff" opacity={0.2} />
        </g>
      </Stage>
      <Illustration />
    </>
  );
};

/** "Read, build, and share", then the script's closing text. */
export const Closing: React.FC = () => {
  const {t, dur} = useShot();
  const end = dur - 5;
  const words = ['What we read', 'What we build', 'What we share'];
  return (
    <>
      <Stage zoom={[1, 1.04]}>
        <g opacity={1 - ramp(t, end - 0.5, end)}>
          {words.map((w, i) => {
            const s = ramp(t, end * 0.5 + i * 0.9, end * 0.5 + i * 0.9 + 0.4);
            return (
              <g key={w} transform={`translate(220 ${330 + i * 190})`}>
                <Part id={`box${i}`} d="M0 -80 H100 V20 H0 Z" fill={SHEET} ink={9} shade={0.1} />
                <g strokeDasharray={200} strokeDashoffset={200 * (1 - s)}><Line d="M18 -36 L44 -4 L112 -104" w={18} color={RED} /></g>
                <Text x={170} y={4} size={88} anchor="start">{w}</Text>
              </g>
            );
          })}
          {([[Pupil, 1500, 340], [PupilGirl, 1240, 370]] as const).map(([who, x, y], i) => <g key={who.name} transform={`translate(${x} ${y}) scale(0.86)`}><Figure who={who} view="front" pose={{...idle(t, i / 2), armR: [-12, -78], holdR: {item: <Book />, hangs: true}, blink: blinks(t, 1.5 + i, 5 + i)}} /></g>)}
        </g>
      </Stage>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', font: `700 104px ${TITLE}`, color: INK, opacity: ramp(t, end + 0.2, end + 1.2)}}>Verification is civic work.</AbsoluteFill>
    </>
  );
};
