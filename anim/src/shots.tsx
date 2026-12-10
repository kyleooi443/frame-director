import React from 'react';
import {AbsoluteFill, Sequence, useVideoConfig} from 'remotion';
import {Closing, Feed, GlassCase, Indolence, Network, PisaChart, Split} from './actv/ActV';
import {Bagumbayan, Censor, CourtMartial, Demands, Ledger, Passport, Registry, Surveillance, ThirtyFive} from './docs/Docs';
import {DapitanMap, LagunaMap, VoyageMap} from './maps/Maps';
import {BerlinScene, BrothersScene, DapitanScene, SteamerScene} from './scenes/scenes';
import {Group} from './characters/Group';
import {Bonifacio, Burgos, CivilGuard, DelPilar, Despujol, Friar, Gomez, Judge, Katipunero, KatipuneroHat, LopezJaena, PupilBoy, PupilGirl, StudentBowler, StudentMustache, Teacher, Valenzuela, Ventura, Zamora} from './characters/cast';
import type {Pose} from './characters/Figure';
import {point, pop, talk, walk} from './characters/motions';
import {Paciano} from './characters/Paciano';
import {Rizal} from './characters/Rizal';
import {C} from './style';
import {ActCard, Credit, Label, Pan, Paper, Print, TitleCard, Vignette, YearTag} from './ui';

const PD = 'Wikimedia Commons (PD)';

/** Two visuals inside one shot: the first for `split` of its length, then the second. */
const Two: React.FC<{split: number; a: React.ReactNode; b: React.ReactNode}> = ({split, a, b}) => {
  const {durationInFrames: d} = useVideoConfig();
  const cut = Math.round(d * split);
  return (
    <>
      <Sequence durationInFrames={cut}>{a}</Sequence>
      <Sequence from={cut}>{b}</Sequence>
    </>
  );
};

const Portrait: React.FC<{src: string; w: number; h: number; name?: string; credit: string; year?: string; filter?: string; x?: number; children?: React.ReactNode}> = ({src, w, h, name, credit, year, filter, x = 960, children}) => (
  <Paper>
    <Print src={src} w={w} h={h} x={x} y={500} rot={-1.5} zoom={[1, 1.1]} filter={filter} />
    {name && <Label x={x} y={500 + h / 2 + 70} text={name} size={44} delay={8} />}
    {children}
    {year && <YearTag text={year} />}
    <Credit text={credit} />
  </Paper>
);

// Drawn cast beats beside the archival prints. Times in pose and move are seconds into the shot.
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Two people taking turns to speak, `period` seconds each. */
const turns = (t: number, period: number, first: boolean) => clamp01(0.5 + (first ? 1.6 : -1.6) * Math.sin((Math.PI * t) / period));
const nod = (t: number): Pose => ({head: -3 + 2.5 * Math.sin(t * 2.4)});
const STRIDE_PX = 152; // one stride (0.61 m) at s = 0.42

/** "Andres Bonifacio had sent Pio Valenzuela...": the two portraits. */
const A45Portraits: React.FC = () => (
  <Paper>
    <Print src="archival/act4/bonifacio.jpg" w={500} h={631} x={600} y={480} rot={-2} />
    <Print src="archival/act4/valenzuela.jpg" w={460} h={634} x={1320} y={480} rot={2} delay={90} />
    <Label x={600} y={850} text="Andrés Bonifacio" size={40} />
    <Label x={1320} y={850} text="Pío Valenzuela" size={40} delay={90} />
    <YearTag text="1896" />
    <Credit text={`Portraits · ${PD}`} />
  </Paper>
);

/** "When educational institutions fail to teach rigorous reading...": a classroom today, drawn. */
const Classroom: React.FC = () => (
  <Paper>
    <div style={{position: 'absolute', left: 690, top: 200, width: 620, height: 400, backgroundColor: '#2f4a3c', border: `10px solid ${C.ink}`, borderRadius: 6, boxShadow: 'inset 0 0 60px rgba(0,0,0,0.35)'}} />
    <Group members={[
      {who: Teacher, x: 540, y: 900, s: 0.44, pose: (t) => point(t, pop((t - 0.8) / 0.5))},
      ...[PupilBoy, PupilGirl, PupilBoy, PupilGirl].map((who, i) => ({
        who, x: 800 + i * 220, y: 1050, s: 0.46, view: 'back' as const, at: 6 + i * 5,
        pose: (t: number) => {
          const h = i === 2 ? pop((t - 4.4) / 0.5) * (1 - clamp01((t - 6.6) / 0.6)) : 0;
          return {armR: [100 * h, 62 * h] as [number, number]};
        },
      })),
    ]} />
    <Credit text="Illustration: our own drawing" />
  </Paper>
);

export const SHOTS: Record<string, React.FC> = {
  O0: TitleCard,
  O1: SteamerScene,
  O2: Passport,
  O3: Surveillance,
  O4: () => <Portrait src="archival/open/rizal_1890s.jpg" w={560} h={796} credit={`José Rizal, 1890s · ${PD}`} year="1896" filter="grayscale(0.6) contrast(1.1)" />,

  'A1-0': () => <ActCard num="ACT I" title="Calamba & Manila" />,
  'A1-1': () => (
    <AbsoluteFill>
      <Pan src="archival/act1/murillo_velarde_1734.jpg" iw={3840} ih={3533} from={{x: 1650, y: 1250, w: 2300}} to={{x: 1540, y: 1250, w: 900}} filter="sepia(0.2)" />
      <Vignette />
      <Label x={960} y={150} text="Laguna, south of Manila" size={50} delay={20} />
      <Credit text={`Murillo Velarde map of the Philippines, 1734 · ${PD}`} />
    </AbsoluteFill>
  ),
  'A1-2': () => <Portrait src="archival/act1/teodora.jpg" w={480} h={646} name="Doña Teodora Alonso" credit={`Teodora Alonso · ${PD}`} year="1871" />,
  'A1-3': LagunaMap,
  'A1-4': () => (
    <Portrait src="archival/act1/gomburza.jpg" w={520} h={780} x={620} name="Gómez · Burgos · Zamora" credit={`The three priests (Gomburza) · ${PD}`} year="1872">
      {/* At the garrote line the three close their eyes: a moment of silence, nothing shown. */}
      <Group members={[Gomez, Burgos, Zamora].map((who, i) => ({who, x: 1210 + i * 210, y: 910, s: 0.42, at: 106 + i * 12, pose: (t: number) => (t > 8.7 ? {blink: true, y: 6} : {})}))} />
    </Portrait>
  ),
  'A1-5': () => (
    <Portrait src="archival/act1/burgos.jpg" w={340} h={795} x={520} name="Fr. José Burgos" credit={`José Burgos, published 1913 · ${PD}`}>
      {/* Burgos teaches Paciano; at "Paciano quit" Burgos is gone and Paciano turns and walks home. */}
      <Group members={[
        {who: Burgos, x: 1010, y: 920, s: 0.42, view: 'side', flip: true, at: 14, pose: (t) => (t < 4.5 ? talk(t, 0.8) : {}), move: (t) => ({fade: 1 - clamp01((t - 4.5) / 0.6)})},
        {
          who: Paciano, x: 1340, y: 920, s: 0.42, view: 'side', at: 26,
          pose: (t) => (t < 5.2 ? nod(t) : walk(1.5 * (t - 5.2))),
          move: (t) => {
            const spin = clamp01((t - 4.8) / 0.3);
            return {sx: Math.max(0.12, Math.abs(Math.cos(Math.PI * spin))) * (spin < 0.5 ? 1 : -1), dx: Math.max(0, t - 5.2) * 1.5 * STRIDE_PX};
          },
        },
      ]} />
    </Portrait>
  ),
  'A1-6': BrothersScene,
  'A1-7': Registry,

  'A2-0': () => <ActCard num="ACT II" title="The Madrid Reality" />,
  'A2-1': VoyageMap,
  'A2-2': () => (
    <Portrait src="archival/open/rizal_1883.jpg" w={560} h={786} x={600} name="José Rizal, 1883" credit={`Portrait of José Rizal, 1883 · ${PD}`}>
      <Group members={[
        {who: StudentBowler, x: 1230, y: 910, s: 0.42, view: 'side', flip: true, at: 138, pose: (t) => talk(t, turns(t, 1.7, true))},
        {who: StudentMustache, x: 1560, y: 910, s: 0.42, view: 'side', at: 150, pose: (t) => talk(t, turns(t, 1.7, false))},
      ]} />
    </Portrait>
  ),
  'A2-3': () => (
    <Two split={0.35}
      a={<AbsoluteFill><Pan src="archival/act2/ilustrados_1890.jpg" iw={2000} ih={1029} from={{x: 1000, y: 520, w: 1900}} to={{x: 980, y: 470, w: 1300}} filter="sepia(0.3)" /><Vignette /><Credit text={`Filipino expatriates in Spain, c. 1890 · ${PD}`} /></AbsoluteFill>}
      b={<Paper>
        <Print src="archival/act2/del_pilar.jpg" w={420} h={642} x={560} y={480} rot={-2} />
        <Print src="archival/act2/lopez_jaena.jpg" w={420} h={520} x={1360} y={470} rot={2} delay={6} />
        <Label x={560} y={880} text="Marcelo H. del Pilar" size={38} />
        <Label x={1360} y={820} text="Graciano López Jaena" size={38} delay={6} />
        <Group members={[
          {who: DelPilar, x: 880, y: 930, s: 0.34, view: 'side', flip: true, at: 14, pose: (t) => talk(t, 0.6 * turns(t, 2.2, true))},
          {who: LopezJaena, x: 1045, y: 930, s: 0.34, view: 'side', at: 22, pose: (t) => talk(t, 0.6 * turns(t, 2.2, false))},
        ]} />
        <YearTag text="1889" />
        <Credit text={`Portraits · ${PD}`} />
      </Paper>}
    />
  ),
  'A2-4': () => <Demands />,
  'A2-5': () => <Demands ignored />,

  'A3-0': () => <ActCard num="ACT III" title="Printing Under Pressure" />,
  'A3-1': () => <Portrait src="archival/open/rizal_1890s.jpg" w={520} h={740} credit={`José Rizal · ${PD}`} filter="sepia(0.4)" />,
  'A3-2': BerlinScene,
  'A3-3': Ledger,
  'A3-4': () => (
    <Paper>
      <Print src="archival/act3/noli_1887.jpg" w={470} h={750} x={620} y={520} rot={-2} />
      <div style={{position: 'absolute', left: 1020, top: 300}}>
        {['Civil guards', 'Provincial governors', 'Parish priests'].map((t, i) => (
          <Label key={t} x={0} y={i * 130} text={t} size={64} align="left" delay={Math.round(60 + i * 30)} />
        ))}
      </div>
      <Group members={[CivilGuard, Judge, Friar].map((who, i) => ({who, x: 1130 + i * 230, y: 1015, s: 0.32, at: 60 + i * 30}))} />
      <YearTag text="1887" />
      <Credit text={`Noli Me Tángere, first edition, Berlin 1887 · ${PD}`} />
    </Paper>
  ),
  'A3-5': Censor,
  'A3-6': () => (
    <Paper>
      <Print src="archival/act3/fili_1891.jpg" w={600} h={893} x={960} y={520} rot={-1} zoom={[1, 1.08]} />
      <Label x={1520} y={400} text="Ghent" size={60} delay={10} />
      <Group members={[{who: Ventura, x: 400, y: 900, s: 0.42, at: 150}]} />
      <Label x={400} y={960} text="Valentin Ventura" size={34} delay={160} />
      <YearTag text="1891" />
      <Credit text={`El Filibusterismo cover, dedicated to Gómez, Burgos and Zamora · ${PD}`} />
    </Paper>
  ),
  'A3-7': () => (
    <AbsoluteFill>
      <Pan src="archival/act3/fili_1891.jpg" iw={688} ih={1024} from={{x: 344, y: 560, w: 680}} to={{x: 344, y: 640, w: 420}} filter="sepia(0.3) brightness(0.8)" />
      <Vignette strength={0.7} />
      <Credit text={`El Filibusterismo, 1891 · ${PD}`} />
    </AbsoluteFill>
  ),

  'A4-0': () => <ActCard num="ACT IV" title="Dapitan & The Trial" />,
  'A4-1': () => (
    <Paper>
      <Print src="archival/act4/liga_estatuto_1892.jpg" w={600} h={855} x={760} y={520} rot={-1.5} />
      <Label x={1420} y={420} text="La Liga Filipina" size={58} delay={10} />
      <Label x={1420} y={500} text="Tondo, Manila" size={40} delay={18} />
      <YearTag text="1892" />
      <Credit text={`Statutes of La Liga Filipina, 1892 · ${PD}`} />
    </Paper>
  ),
  'A4-2': () => (
    <AbsoluteFill>
      <DapitanMap />
      <Print src="archival/act4/despujol.jpg" w={240} h={380} x={250} y={560} rot={-2} border={10} delay={10} />
      <Label x={250} y={785} text="Gov.-Gen. Despujol" size={30} delay={28} />
      <Group members={[{who: Despujol, x: 480, y: 800, s: 0.3, at: 24, pose: (t) => point(t, pop((t - 1.6) / 0.4))}]} />
    </AbsoluteFill>
  ),
  'A4-3': () => (
    <AbsoluteFill>
      <Pan src="archival/act4/dapitan_shrine.jpg" iw={2976} ih={3968} from={{x: 1488, y: 2300, w: 2900}} to={{x: 1488, y: 2000, w: 2200}} />
      <Vignette />
      <Label x={960} y={150} text="Talisay, Dapitan" size={54} delay={10} />
      <Credit text="Rizal Shrine, Dapitan · photo by QuianCagandahan, CC BY 4.0, via Wikimedia Commons" />
    </AbsoluteFill>
  ),
  'A4-4': DapitanScene,
  'A4-5': () => (
    <>
      {/* "In August 1896, the Katipunan started the revolution." */}
      <Sequence durationInFrames={146}>
        <Paper>
          <Label x={960} y={150} text="The Katipunan" size={58} delay={6} />
          <Group members={[
            {who: KatipuneroHat, x: 700, y: 940, s: 0.46, at: 8},
            {who: Bonifacio, x: 960, y: 940, s: 0.46},
            {who: Katipunero, x: 1220, y: 940, s: 0.46, at: 16},
          ]} />
          <YearTag text="1896" />
          <Credit text="Illustration: our own drawing" />
        </Paper>
      </Sequence>
      <Sequence from={146} durationInFrames={184}><A45Portraits /></Sequence>
      {/* "...Rizal argued against an armed uprising..." */}
      <Sequence from={330}>
        <Paper>
          <Label x={960} y={150} text="Dapitan, 1896" size={54} delay={6} />
          <Group members={[
            {who: Valenzuela, x: 800, y: 940, s: 0.46, view: 'side', flip: true, at: 0, pose: nod},
            {who: Rizal, x: 1110, y: 940, s: 0.46, view: 'side', at: 6, pose: (t) => talk(t, 0.9)},
          ]} />
          <Label x={800} y={1000} text="Pío Valenzuela" size={32} delay={14} />
          <Label x={1110} y={1000} text="José Rizal" size={32} delay={20} />
          <Credit text="Illustration: our own drawing" />
        </Paper>
      </Sequence>
    </>
  ),
  'A4-6': () => (
    <Two split={0.4}
      a={<AbsoluteFill><Pan src="archival/act4/fort_santiago_1940.jpg" iw={3840} ih={2087} from={{x: 1920, y: 1040, w: 3700}} to={{x: 1900, y: 1100, w: 2600}} filter="sepia(0.35)" /><Vignette /><Label x={960} y={150} text="Fort Santiago, Manila" size={50} delay={10} /><Credit text={`Fort Santiago, c. 1940 · ${PD}`} /></AbsoluteFill>}
      b={<CourtMartial />}
    />
  ),
  'A4-7': () => <Bagumbayan />,
  'A4-8': ThirtyFive,

  'A5-0': () => <ActCard num="ACT V · EPILOGUE" title="Rizal Today" />,
  'A5-1': () => (
    <AbsoluteFill>
      <Pan src="archival/act5/rizal_day_wreath.jpg" iw={800} ih={487} from={{x: 400, y: 250, w: 790}} to={{x: 420, y: 230, w: 560}} />
      <Vignette />
      <Label x={960} y={150} text="Rizal Day · December 30" size={50} delay={10} />
      <Credit text={`Rizal Day commemoration, Rizal Monument, Manila · ${PD}`} />
    </AbsoluteFill>
  ),
  'A5-2': Indolence,
  'A5-3': () => (
    <Two split={0.3}
      a={<AbsoluteFill><Pan src="archival/act5/school_2010.jpg" iw={3840} ih={2560} from={{x: 1920, y: 1280, w: 3800}} to={{x: 1900, y: 1300, w: 3000}} /><Vignette /><Credit text={`A Philippine public school classroom, 2010 · ${PD} (U.S. DVIDS)`} /></AbsoluteFill>}
      b={<PisaChart />}
    />
  ),
  'A5-4': Feed,
  'A5-5': () => <Two split={0.584} a={<Split />} b={<Classroom />} />,
  'A5-6': Network,
  'A5-7': GlassCase,
  'A5-8': Closing,
};

export const Missing: React.FC<{id: string}> = ({id}) => (
  <AbsoluteFill style={{backgroundColor: C.night, color: '#fff', fontSize: 60, justifyContent: 'center', alignItems: 'center'}}>missing shot {id}</AbsoluteFill>
);
