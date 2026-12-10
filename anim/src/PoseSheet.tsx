import {AbsoluteFill} from 'remotion';
import {Figure, type Character, type Pose} from './characters/Figure';
import {Pen, Pointer, Suitcase} from './characters/held';
import {INK, InkDefs, type View} from './characters/ink';
import {SIT, talk, walk, write} from './characters/motions';
import {Paciano} from './characters/Paciano';
import {Pepe} from './characters/Pepe';
import {Rizal, YoungRizal} from './characters/Rizal';
import {STUDENTS} from './characters/Students';
import {Teodora} from './characters/Teodora';
import {PaperGrain} from './look/PaperGrain';

const suitcase = {holdR: {item: <Suitcase />, hangs: true}};

const POSES: {label: string; who: Character; view: View; pose?: Pose; flip?: boolean; seat?: number}[] = [
  {label: 'Rizal at 20', who: YoungRizal, view: 'front'},
  {label: 'Walks with a suitcase', who: YoungRizal, view: 'side', pose: {...walk(0.2), ...suitcase}, flip: true},
  {label: 'Looks back', who: YoungRizal, view: 'side', pose: {...walk(0), ...suitcase, look: 'front', head: -4}, flip: true},
  {label: 'Paciano sits and talks', who: Paciano, view: 'side', pose: {...talk(0.2, 1), ...SIT}, flip: true, seat: 1},
  {label: 'Pepe sits, head down', who: Pepe, view: 'side', pose: {...SIT, head: -14, armL: [24, 30], armR: [24, 30], blink: true}, seat: 1},
  {label: 'Rizal writes', who: Rizal, view: 'side', pose: {...write(0.8), ...SIT, holdL: {item: <Pen />}}, flip: true, seat: 1},
  {label: 'Rizal teaches', who: Rizal, view: 'front', pose: {armL: [88, 8], armR: [4, 10], holdL: {item: <Pointer />}}},
  {label: 'Student raises a hand', who: STUDENTS[0], view: 'back', pose: {armR: [100, 62]}},
  {label: 'Students', who: STUDENTS[1], view: 'back'},
  {label: 'Teodora walks', who: Teodora, view: 'side', pose: {...walk(0.2, 0.6), head: -5}},
];

/** Every pose the character scenes need, on one sheet for the stage 3 gate. */
export const PoseSheet: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#dcdad6'}}>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <InkDefs />
      {POSES.map(({label, who, view, pose, flip, seat}, i) => (
        <g key={label} transform={`translate(${200 + (i % 5) * 380} ${30 + Math.floor(i / 5) * 530}) scale(0.48)`}>
          {seat ? <rect x={-120 * who.scale} y={960 - 152 * who.scale} width={200 * who.scale} height={152 * who.scale} fill="#8a5a38" stroke={INK} strokeWidth={10} /> : null}
          <g transform={`scale(${flip ? -1 : 1} 1)`}><Figure who={who} view={view} pose={pose} /></g>
          <text y={1024} textAnchor="middle" fontFamily="Georgia, serif" fontSize={38} fill={INK}>{label}</text>
        </g>
      ))}
    </svg>
    <PaperGrain />
  </AbsoluteFill>
);
