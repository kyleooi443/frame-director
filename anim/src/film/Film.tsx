import {AbsoluteFill, Audio, Img, Sequence, Series, staticFile, useCurrentFrame} from 'remotion';
import {PaperGrain} from '../look/PaperGrain';
import {ClassroomAndChart, HoaxFeed, ManyPhones, OldPapers} from './actv';
import {Black, ExecutionDate, Ledger, Passport, Petitions, Register, TwoDates, Year1896} from './graphics';
import {TITLE, useShot} from './parts';
import {FourDemands, LongWalk, ToSpain} from './papers';
import {Boarding, BrothersTalk, CaneField, Dispute, GetOrganized, Library, Mentor, Newspaper, NoBrotherhood, NotAnArmy, ThreePriests} from './worlds1';
import {BerlinNight, BroughtBack, Cargo, Consulted, Court, DapitanClass, Dedication, Deported, EducatedEnough, Ghent, Indolence, LaLiga, OutOfTheBook, RizalDay, SummonedAndBanned, TurnsToFiction, Uprising} from './worlds2';
import {CafeTable, Closing, GlassCase, Lamp, LotteryAndLand, RankingSystem, SplitNow, SplitThen, Title} from './worlds3';
import board from './board.json';
import shots from './shots.json';
import voice from './voice.json';

const FPS = 30;
/** Quiet time after each line, in seconds. */
const GAP = 0.5;
const VOICE: Record<string, number> = voice;
const words = (s: string) => s.split(/[\s—]+/).filter(Boolean).length;

/** Each shot lasts as long as its recorded line, plus a short gap and any silence from the shot list. */
const SHOTS = shots.map((s) => ({...s, frames: Math.round(FPS * ((s.line ? VOICE[s.id] + GAP : 0) + s.silence))}));
export const FILM_FRAMES = SHOTS.reduce((n, s) => n + s.frames, 0);

const VISUALS: Record<string, React.FC> = {
  'O1': Title,
  'O2': Boarding,
  'O3': Passport,
  'O4': NotAnArmy,
  'O5': Year1896,
  '1.1': CaneField,
  '1.2': Library,
  '1.3': TwoDates,
  '1.4': Dispute,
  '1.5': LongWalk,
  '1.6': ThreePriests,
  '1.7': Mentor,
  '1.8': BrothersTalk,
  '1.9': Register,
  '2.1': ToSpain,
  '2.2': NoBrotherhood,
  '2.3': CafeTable,
  '2.4': GetOrganized,
  '2.5': Newspaper,
  '2.6': FourDemands,
  '2.7': Petitions,
  '3.1': TurnsToFiction,
  '3.2': BerlinNight,
  '3.3': Ledger,
  '3.4': Cargo,
  '3.5': OutOfTheBook,
  '3.6': SummonedAndBanned,
  '3.7': Ghent,
  '3.8': Dedication,
  '3.9': Lamp,
  '4.1': LaLiga,
  '4.2': Deported,
  '4.3': LotteryAndLand,
  '4.4': DapitanClass,
  '4.5': Uprising,
  '4.6': Consulted,
  '4.7': BroughtBack,
  '4.8': Court,
  '4.9': ExecutionDate,
  '4.10': Black,
  '5.1': RizalDay,
  '5.2': EducatedEnough,
  '5.3': Indolence,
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
      {shot.line ? <Captions line={shot.line} silence={shot.silence + GAP} /> : null}
    </>
  );
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Series>{SHOTS.map((s) => <Series.Sequence key={s.id} durationInFrames={s.frames}><Shot shot={s} />{s.line ? <Audio src={staticFile(`voice/${s.id}.wav`)} /> : null}</Series.Sequence>)}</Series>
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

/** Review frames: three moments of every shot, so the route of the camera can be seen. Frame 3n, 3n + 1 and 3n + 2 are the start, middle and end of shot n. */
export const Moves: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SHOTS[Math.min(SHOTS.length - 1, Math.floor(frame / 3))];
  const at = Math.round((s.frames - 1) * [0.07, 0.5, 0.93][frame % 3]);
  return <Sequence key={frame} from={frame - at} durationInFrames={s.frames}><Shot shot={s} /></Sequence>;
};

const PLAN: Record<string, {at: number; action: string}> = board;

/** Storyboard pictures: frame n is shot n, at the moment set in board.json as a share of the shot's length. */
export const Board: React.FC = () => {
  const n = useCurrentFrame();
  const s = SHOTS[n];
  return s ? <Sequence key={s.id} from={n - Math.floor(s.frames * PLAN[s.id].at)} durationInFrames={s.frames}><Shot shot={s} /><PaperGrain opacity={0.1} /></Sequence> : null;
};

/** One storyboard page per act. It reads the pictures that scripts/storyboard.sh rendered into media/board/. */
export const BoardPage: React.FC<{act: string}> = ({act}) => (
  <AbsoluteFill style={{background: '#efe9dc', color: '#17100e', fontFamily: TITLE}}>
    <div style={{position: 'absolute', left: 30, top: 14, fontSize: 34, fontWeight: 700}}>The Accidental Radical: storyboard, {act}</div>
    <div style={{position: 'absolute', right: 30, top: 24, fontSize: 20}}>★ character scene, animated after the poses are approved</div>
    {SHOTS.filter((s) => s.act === act).map((s, i) => (
      <div key={s.id} style={{position: 'absolute', left: 30 + (i % 4) * 468, top: 68 + Math.floor(i / 4) * 338, width: 452}}>
        <Img src={staticFile(`board/${SHOTS.indexOf(s)}.jpeg`)} style={{width: 452, height: 254, display: 'block', outline: '3px solid #17100e'}} />
        <div style={{display: 'flex', gap: 10, marginTop: 8, fontSize: 17.5, lineHeight: 1.18}}><b style={{fontSize: 24, lineHeight: 1}}>{s.id}</b><span>{PLAN[s.id].action}</span></div>
      </div>
    ))}
  </AbsoluteFill>
);
