import {AbsoluteFill} from 'remotion';
import {Figure, type Character} from './characters/Figure';
import {InkDefs} from './characters/ink';
import {Paciano} from './characters/Paciano';
import {Pepe} from './characters/Pepe';
import {Rizal} from './characters/Rizal';
import {Teodora} from './characters/Teodora';
import {PaperGrain} from './look/PaperGrain';

export const CAST: Record<string, Character> = {rizal: Rizal, pepe: Pepe, paciano: Paciano, teodora: Teodora};

/** Model sheet of one drawn character: front, his or her left side, back. */
export const DrawnSheet: React.FC<{name: string}> = ({name}) => (
  <AbsoluteFill style={{backgroundColor: '#dcdad6'}}>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <InkDefs />
      {(['front', 'side', 'back'] as const).map((view, i) => (
        <g key={view} transform={`translate(${420 + i * 540} 74)`}><Figure who={CAST[name]} view={view} /></g>
      ))}
    </svg>
    <PaperGrain />
  </AbsoluteFill>
);
