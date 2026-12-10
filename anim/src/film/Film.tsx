import {AbsoluteFill, Sequence, Series} from 'remotion';
import {PaperGrain} from '../look/PaperGrain';
import {ClassroomAndChart, Closing, GlassCase, HoaxFeed, ManyPhones, OldPapers, RankingSystem, SplitNow, SplitThen} from './actv';
import {Black, Bookshelf, CafeTable, ExecutionDate, Lamp, Ledger, LotteryAndLand, Passport, Petitions, Register, Title, TwoDates, Year1896} from './graphics';
import {Archival, RED, TITLE, TYPED, useShot} from './parts';
import shots from './shots.json';

const FPS = 30;
const WORDS_PER_MINUTE = 130;
const words = (s: string) => s.split(/[\s—]+/).filter(Boolean).length;

/** Estimated length until the narration exists. Then each shot takes the length of its audio. */
const SHOTS = shots.map((s) => ({...s, frames: Math.round(FPS * ((words(s.line) / WORDS_PER_MINUTE) * 60 + s.silence + (s.line ? 0.3 : 0)))}));
export const FILM_FRAMES = SHOTS.reduce((n, s) => n + s.frames, 0);

const Waiting: React.FC<{what: string}> = ({what}) => (
  <AbsoluteFill style={{background: '#2a1a14', color: '#efe3c4', justifyContent: 'center', alignItems: 'center', textAlign: 'center', border: `10px dashed ${RED}`, font: `48px ${TYPED}`, padding: 160}}>{what}</AbsoluteFill>
);

const VISUALS: Record<string, React.FC> = {
  'O1': Title,
  'O2': () => <Waiting what="Character scene: Rizal boards the steamer" />,
  'O3': Passport,
  'O4': () => <Archival file="proceso_1.jpg" from={[50, 10, 1.1]} to={[50, 90, 1.25]} />,
  'O5': Year1896,
  '1.1': () => <Archival file="atlas_laguna.jpg" from={[50, 50, 1]} to={[40, 60, 1.6]} label="Calamba, Laguna" />,
  '1.2': Bookshelf,
  '1.3': TwoDates,
  '1.4': () => <Archival fit="frame" file="teodora.jpg" label="Teodora Alonso" />,
  '1.5': () => <Archival file="atlas_laguna.jpg" from={[40, 60, 1.6]} to={[60, 60, 1.9]} label="Calamba to Santa Cruz" />,
  '1.6': () => <Archival fit="frame" file="gomburza.jpg" label="Gomez, Burgos, Zamora" />,
  '1.7': () => <Archival fit="frame" file="burgos.jpg" label="Father José Burgos" />,
  '1.8': () => <Waiting what="Character scene: Paciano talks to Pepe" />,
  '1.9': Register,
  '2.1': () => <Waiting what="Animated map: Manila, Singapore, Suez, Barcelona, Madrid" />,
  '2.2': () => <Archival file="ilustrados_1890.jpg" from={[15, 40, 1.25]} to={[85, 40, 1.25]} label="Filipinos in Madrid, about 1890" />,
  '2.3': CafeTable,
  '2.4': () => <Archival file="rizal_delpilar_madrid.jpg" label="Madrid" />,
  '2.5': () => <Archival fit="frame" file="delpilar.jpg" label="Marcelo H. del Pilar" />,
  '2.6': () => <Archival fit="frame" file="la_solidaridad.jpg" label="La Solidaridad, 1889" />,
  '2.7': Petitions,
  '3.1': () => <Archival fit="frame" file="noli_manuscript.png" label="Manuscript of the Noli" />,
  '3.2': () => <Waiting what="Character scene: Rizal writes the Noli in Berlin" />,
  '3.3': Ledger,
  '3.4': () => <Waiting what="Animated map: Berlin, Hong Kong, Manila" />,
  '3.5': () => <Archival fit="frame" file="noli_cover.jpg" label="Noli Me Tángere, 1887" />,
  '3.6': () => <Archival fit="frame" file="terrero.jpg" label="Governor-General Emilio Terrero" />,
  '3.7': () => <Archival fit="frame" file="fili_cover.jpg" label="El Filibusterismo, Ghent, 1891" />,
  '3.8': () => <Archival fit="frame" file="fili_dedication.jpg" label="Dedicated to Gomez, Burgos and Zamora" />,
  '3.9': Lamp,
  '4.1': () => <Archival fit="frame" file="liga.jpg" label="La Liga Filipina, 1892" />,
  '4.2': () => <Archival fit="frame" file="despujol.jpg" label="Governor-General Eulogio Despujol" />,
  '4.3': LotteryAndLand,
  '4.4': () => <Waiting what="Character scene: Rizal teaches in Dapitan" />,
  '4.5': () => <Archival fit="frame" file="bonifacio.jpg" label="Andrés Bonifacio, 1896" />,
  '4.6': () => <Archival fit="frame" file="valenzuela.jpg" label="Pío Valenzuela" />,
  '4.7': () => <Archival file="fort_santiago_gate.jpg" label="Fort Santiago, 1880" />,
  '4.8': () => <Archival file="proceso_2.jpg" from={[50, 20, 1.2]} to={[50, 70, 1.4]} label="Record of the trial" />,
  '4.9': ExecutionDate,
  '4.10': Black,
  '5.1': () => <Archival file="rizal_monument.jpg" label="Rizal Monument, Manila" />,
  '5.2': () => <Archival fit="frame" file="rizal.jpg" from={[50, 20, 1]} to={[50, 22, 1.25]} />,
  '5.3': () => <Archival fit="frame" file="la_solidaridad.jpg" label="Sobre la indolencia de los filipinos, 1890" />,
  '5.4': OldPapers,
  '5.5': ClassroomAndChart,
  '5.6': HoaxFeed,
  '5.7': ManyPhones,
  '5.8': SplitThen,
  '5.9': SplitNow,
  '5.10': RankingSystem,
  '5.11': GlassCase,
  '5.12': Closing,
};

/** Splits each sentence into captions of about equal length, at most 64 characters, so no word is left alone. */
const captionsOf = (line: string) =>
  (line.match(/.+?[.?!](?=\s|$)|.+$/g) ?? []).flatMap((sentence) => {
    const rest = sentence.trim();
    const target = rest.length / Math.ceil(rest.length / 60);
    const out: string[] = [];
    for (const w of rest.split(' ')) {
      const last = out[out.length - 1];
      if (last && last.length + w.length / 2 < target) out[out.length - 1] = `${last} ${w}`;
      else out.push(w);
    }
    return out;
  });

const Captions: React.FC<{line: string; silence: number}> = ({line, silence}) => {
  const {t, dur} = useShot();
  const parts = captionsOf(line);
  const spoken = dur - silence;
  let end = 0;
  const now = parts.find((p) => t < (end += (spoken * words(p)) / words(line)));
  return now ? (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
      <span style={{background: 'rgba(15,8,5,0.8)', color: '#fff6e2', font: `46px ${TITLE}`, padding: '10px 28px 14px', borderRadius: 8}}>{now}</span>
    </div>
  ) : null;
};

const Shot: React.FC<{shot: (typeof SHOTS)[number]}> = ({shot}) => {
  const Visual = VISUALS[shot.id];
  return (
    <>
      <Visual />
      {shot.line ? <Captions line={shot.line} silence={shot.silence} /> : null}
    </>
  );
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Series>{SHOTS.map((s) => <Series.Sequence key={s.id} durationInFrames={s.frames}><Shot shot={s} /></Series.Sequence>)}</Series>
    <PaperGrain opacity={0.1} />
  </AbsoluteFill>
);

/** One still with every shot of an act, for review. `at` is the moment shown, as a share of each shot's length. */
export const FilmSheet: React.FC<{act: string; at: number}> = ({act, at}) => {
  const list = SHOTS.filter((s) => s.act === act);
  return (
    <AbsoluteFill style={{background: '#111'}}>
      {list.map((s, i) => (
        <div key={s.id} style={{position: 'absolute', left: (i % 4) * 480, top: Math.floor(i / 4) * 270, width: 1920, height: 1080, transform: 'scale(0.245)', transformOrigin: '0 0', overflow: 'hidden'}}>
          <Sequence from={-Math.floor(s.frames * at)} durationInFrames={s.frames}><Shot shot={s} /></Sequence>
          <div style={{position: 'absolute', left: 0, top: 0, background: '#000', color: '#fff', font: '54px sans-serif', padding: '4px 16px'}}>{s.id}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
