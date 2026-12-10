import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Closing, Feed, GlassCase, Indolence, Network, PisaChart, Split} from './actv/ActV';
import {Bagumbayan, Censor, CourtMartial, Demands, Ledger, Passport, Registry, Surveillance, ThirtyFive} from './docs/Docs';
import {DapitanMap, LagunaMap, VoyageMap} from './maps/Maps';
import {BerlinScene, BrothersScene, DapitanScene, SteamerScene} from './scenes/scenes';
import {BagumbayanScene, BeachScene, CafeScene, ClassroomScene, CorridorScene, GhentScene, KatipunanScene, PortScene, SolidaridadScene} from './scenes/sets';
import {Group} from './characters/Group';
import {Burgos, Despujol, Gomez, Zamora} from './characters/cast';
import {point, pop} from './characters/motions';
import {C, F} from './style';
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

/** "In the dedication, Rizal openly named Gomburza": the Fili's cover, the three names underlined, the priests behind them. */
const Dedication: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Paper>
      <Print src="archival/act3/fili_1891.jpg" w={420} h={625} x={400} y={520} rot={-2} />
      <Group members={[Gomez, Burgos, Zamora].map((who, i) => ({who, x: 960 + i * 330, y: 770, s: 0.36, at: 80 + i * 18}))} />
      <div style={{position: 'absolute', left: 760, top: 560, width: 1060, height: 290, backgroundColor: '#f3ead4', boxShadow: '0 20px 60px rgba(0,0,0,0.35)', transform: 'rotate(-1deg)'}}>
        <div style={{textAlign: 'center', marginTop: 40, fontFamily: F.body, fontStyle: 'italic', fontSize: 36, color: '#5a4a38'}}>Dedicated to the three priests</div>
        <div style={{display: 'flex', justifyContent: 'space-around', marginTop: 30}}>
          {['Gómez', 'Burgos', 'Zamora'].map((name, i) => (
            <div key={name} style={{position: 'relative', fontFamily: F.title, fontWeight: 700, fontSize: 76, color: C.ink}}>
              {name}
              <div style={{position: 'absolute', left: 0, bottom: -4, height: 6, borderRadius: 3, backgroundColor: C.red,
                width: `${interpolate(frame, [92 + i * 18, 106 + i * 18], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}%`}} />
            </div>
          ))}
        </div>
      </div>
      <YearTag text="1891" />
      <Credit text={`El Filibusterismo, 1891 · ${PD} · priests: our own drawing`} />
    </Paper>
  );
};

export const SHOTS: Record<string, React.FC> = {
  O0: TitleCard,
  O1: SteamerScene,
  O2: Passport,
  O3: Surveillance,
  O4: () => <BagumbayanScene year={1896} />,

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
  'A1-4': () => <BagumbayanScene year={1872} />,
  'A1-5': CorridorScene,
  'A1-6': BrothersScene,
  'A1-7': Registry,

  'A2-0': () => <ActCard num="ACT II" title="The Madrid Reality" />,
  'A2-1': VoyageMap,
  'A2-2': CafeScene,
  'A2-3': () => (
    <Two split={0.35}
      a={<AbsoluteFill><Pan src="archival/act2/ilustrados_1890.jpg" iw={2000} ih={1029} from={{x: 1000, y: 520, w: 1900}} to={{x: 980, y: 470, w: 1300}} filter="sepia(0.3)" /><Vignette /><Credit text={`Filipino expatriates in Spain, c. 1890 · ${PD}`} /></AbsoluteFill>}
      b={<SolidaridadScene />}
    />
  ),
  'A2-4': () => <Demands />,
  'A2-5': () => <Demands ignored />,

  'A3-0': () => <ActCard num="ACT III" title="Printing Under Pressure" />,
  'A3-1': () => <Portrait src="archival/open/rizal_1890s.jpg" w={520} h={740} credit={`José Rizal · ${PD}`} filter="sepia(0.4)" />,
  'A3-2': BerlinScene,
  'A3-3': Ledger,
  'A3-4': PortScene,
  'A3-5': Censor,
  'A3-6': () => <Two split={226 / 421} a={<GhentScene />} b={<Dedication />} />,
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
      <Sequence durationInFrames={146}><KatipunanScene /></Sequence>
      <Sequence from={146} durationInFrames={184}><A45Portraits /></Sequence>
      {/* "...Rizal argued against an armed uprising because they lacked weapons, naval control, and funds." */}
      <Sequence from={330}><BeachScene /></Sequence>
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
  'A5-5': () => <Two split={0.584} a={<Split />} b={<ClassroomScene />} />,
  'A5-6': Network,
  'A5-7': GlassCase,
  'A5-8': Closing,
};

export const Missing: React.FC<{id: string}> = ({id}) => (
  <AbsoluteFill style={{backgroundColor: C.night, color: '#fff', fontSize: 60, justifyContent: 'center', alignItems: 'center'}}>missing shot {id}</AbsoluteFill>
);
