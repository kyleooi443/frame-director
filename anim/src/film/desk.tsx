import {AbsoluteFill} from 'remotion';
import {Books, Candle, flicker, Inkwell} from '../look/props';
import {Ground, World, type Sheet, type V3} from '../look/World';
import {useShot} from './parts';

// The desk where papers, maps and phones lie. The drawing is laid out at 1920x1080, 1000 units to the meter, with (960, 540) in the middle.

const MOODS = {
  /** By candle light. */
  desk: {wood: '#6b4a32', sky: ['#a8a0a4', '#5a4434', 0.38] as [string, string, number], light: {at: [-60, -260, 1150] as V3, color: '#ffdcaa', power: 1.2, rest: 0.26}},
  /** By daylight. */
  day: {wood: '#a8743f', sky: ['#e8ecf0', '#a08060', 0.6] as [string, string, number], light: {at: [300, -900, 2600] as V3, color: '#fff6e6', power: 1.06, rest: 0.16}},
  /** In the dark, for phones that give their own light. */
  dark: {wood: '#4a2e22', sky: ['#6a78a0', '#3a2a28', 0.3] as [string, string, number], light: undefined},
};

export type Stand = {x: number; y: number; node: React.ReactNode; size?: number};

/**
 * A desk top seen by a moving camera: it starts low and from one side, then rises over the papers and goes closer to `focus`.
 * `tilt` is the side where the camera is at the start and at the end, from -1 to 1. Things in `stand` stand up on the paper, with their feet at (x, y).
 */
export const Stage: React.FC<{on?: keyof typeof MOODS; zoom?: [number, number]; focus?: [number, number]; tilt?: [number, number]; high?: [number, number]; stand?: Stand[]; /** Solid things on the desk, in meters. */ solid?: React.ReactNode; children: React.ReactNode}> = ({
  on = 'desk', zoom = [1, 1.05], focus = [960, 540], tilt = [-0.9, 0.5], high = [42, 24], stand = [], solid, children,
}) => {
  const {t} = useShot();
  const {wood, sky, light} = MOODS[on];
  const stops = [0, 1].map((i) => {
    const [z, up, side] = [zoom[i], (high[i] * Math.PI) / 180, tilt[i] * 0.42];
    const look: V3 = [(focus[0] - 960) * (1 - 1 / z) / 1000, 0, (focus[1] - 540) * (1 - 1 / z) / 1000];
    const d = 1.98 / z;
    return {p: [look[0] + d * Math.sin(up) * Math.sin(side), d * Math.cos(up), look[2] + d * Math.sin(up) * Math.cos(side)] as V3, look};
  });
  const sheets: Sheet[] = [
    {at: [-0.96, 0.001, -0.54], x: [1, 0, 0], y: [0, 0, 1], box: [-480, -270, 2880, 1620], light, node: <>{children}{stand.map((s, i) => <ellipse key={i} cx={s.x + 14} cy={s.y} rx={60 * (s.size ?? 1)} ry={17 * (s.size ?? 1)} fill="#12060a" opacity={0.38} />)}</>},
    // Standing things lean back a little, so that a camera above them still sees them at full height.
    ...stand.map(({x, y, node, size = 1}): Sheet => ({at: [(x - 960) / 1000, 0.002, (y - 540) / 1000], x: [0.36 * size, 0, 0], y: [0, -0.31 * size, 0.18 * size], box: [-420, -1060, 840, 1090], node})),
  ];
  return (
    <>
      <World
        path={stops} sky={sky} sheets={sheets} focus={[0, 0, -0.1]} lens={{blur: 0.02, vignette: 0.2}} dust={on === 'day' ? false : '#ffd9a0'} dustBox={undefined}
        sun={on === 'day' ? {from: [-4, 7, -5], to: [0, 0, 0], color: '#fff2da', power: 0.8, area: 3} : undefined}
        bulbs={on === 'desk' ? [{at: [-1.0, 0.82, -0.84], color: '#ffc078', power: 1.15 * flicker(t), reach: 1.2, shadow: true}, {at: [0.5, 1.7, -0.2], color: '#ffe4c4', power: 0.42, reach: 1.6}] : on === 'dark' ? [{at: [0, 1.1, 0], color: '#a8c0f0', power: 0.55, reach: 1.1}] : []}
      >
        <Ground w={9} d={7} of="planks" color={wood} relief={3} />{solid}
        {on === 'dark' ? null : (
          <>
            {on === 'desk' ? <group position={[-1.0, 0, -0.86]} scale={2.2}><Candle at={[0, 0, 0]} t={t} h={0.26} /></group> : null}
            <group position={[0.92, 0, -0.8]} scale={2.4}><Inkwell at={[0, 0, 0]} /></group><group position={[1.36, 0, -0.62]} rotation={[0, -0.35, 0]} scale={1.7}><Books at={[0, 0, 0]} n={4} seed={3} /></group>
          </>
        )}
      </World>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 48%, transparent 46%, rgba(16,6,3,${on === 'day' ? 0.42 : 0.66}) 100%)`}} />
    </>
  );
};
