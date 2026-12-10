import {AbsoluteFill} from 'remotion';
import {Figure, type Character} from './characters/Figure';
import {INK, InkDefs} from './characters/ink';
import * as People from './characters/People';
import {PaperGrain} from './look/PaperGrain';

const ROWS: [string, Character][][] = [
  [['Gomez', People.Gomez], ['Burgos', People.Burgos], ['Zamora', People.Zamora], ['M. H. del Pilar', People.DelPilar], ['G. López Jaena', People.LopezJaena], ['V. Ventura', People.Ventura], ['Student in Madrid', People.Student1], ['Student in Madrid', People.Student2]],
  [['Gov. Terrero', People.Terrero], ['Archbishop Payo', People.Payo], ['Gov. Despujol', People.Despujol], ['Civil Guard', People.Guard], ['Court officer', People.Officer1], ['Friar', People.Friar], ['A. Bonifacio', People.Bonifacio], ['P. Valenzuela', People.Valenzuela]],
  [['Katipunero', People.Katipunero1], ['Katipunero', People.Katipunero2], ['Farmer', People.Farmer], ['Mayor (a type)', People.Alcalde], ['Official today', People.Official], ['Teacher today', People.Teacher], ['Pupil today', People.Pupil], ['Pupil today', People.PupilGirl]],
];

/** The supporting cast, front and side, on one sheet for the gate. */
export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#dcdad6'}}>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <InkDefs />
      {ROWS.flatMap((row, r) => row.map(([label, who], i) => (
        <g key={who.name} transform={`translate(${72 + i * 240} ${34 + r * 354}) scale(0.285)`}>
          <Figure who={who} view="front" />
          <g transform="translate(410 0)"><Figure who={who} view="side" /></g>
          <text x={200} y={1030} textAnchor="middle" fontFamily="Georgia, serif" fontSize={62} fill={INK}>{label}</text>
        </g>
      )))}
    </svg>
    <PaperGrain />
  </AbsoluteFill>
);
