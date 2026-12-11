import {useMemo} from 'react';
import {AdditiveBlending, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, Matrix4, MeshStandardMaterial, PlaneGeometry, Quaternion, ShaderMaterial, SRGBColorSpace, TubeGeometry, Vector3, Euler, type InstancedMesh} from 'three';
import {Photo} from './Drawing';
import {Glow} from './light';
import {random, tint, type SurfaceName} from './surfaces';
import {Ball, Block, Of, Round, Wall, type Hole, type Skin, type V3} from './World';

// Solid things for the sets. Meters. (0, 0, 0) of a thing is where it touches the floor, unless its note says otherwise.

const seeded = (n: number) => { const r = random(n * 7919 + 13); return () => r(); };

/** Many copies of one shape, each with its own place, size, turn and color. Cheap, even by the hundred. */
export const Many: React.FC<Skin & {items: {at: V3; size?: V3; rot?: V3; color?: string}[]; shape?: 'box' | 'ball' | 'post'; shadow?: boolean}> = ({items, shape = 'box', shadow = true, ...s}) => {
  const set = (m: InstancedMesh | null) => {
    if (!m) return;
    const [q, e, mat] = [new Quaternion(), new Euler(), new Matrix4()];
    items.forEach((it, i) => {
      m.setMatrixAt(i, mat.compose(new Vector3(...it.at), q.setFromEuler(e.set(...(it.rot ?? [0, 0, 0]))), new Vector3(...(it.size ?? [1, 1, 1]))));
      if (it.color) m.setColorAt(i, new Color(it.color));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.frustumCulled = false;
  };
  return (
    <instancedMesh ref={set} args={[undefined, undefined, items.length]} castShadow={shadow} receiveShadow>
      {shape === 'box' ? <boxGeometry /> : shape === 'ball' ? <sphereGeometry args={[0.5, 12, 8]} /> : <cylinderGeometry args={[0.5, 0.5, 1, 10]} />}
      <Of color="#ffffff" relief={0} {...s} />
    </instancedMesh>
  );
};

// Windows, lamps and light ------------------------------------------------------------------------------------------------

/** A wooden window that fills an opening at the same place. The glass glows; `power` above 1 makes it bloom. */
export const Window: React.FC<{hole: Hole; glass?: string; power?: number; frame?: string; cols?: number; rows?: number; thick?: number; children?: React.ReactNode}> = ({hole: {x, y, w, h}, glass = '#fff0cc', power = 2.4, frame = '#4a2d1c', cols = 2, rows = 3, thick = 0.22, children}) => (
  <group position={[x, y, 0]}>
    <mesh position={[0, h / 2, -thick - 0.02]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={new Color(glass).multiplyScalar(power)} toneMapped={false} fog={false} /></mesh>
    {children}
    {[-1, 1].map((s) => <Block key={s} at={[s * (w / 2 + 0.02), h / 2, -0.02]} size={[0.09, h + 0.12, 0.14]} color={frame} />)}
    <Block at={[0, h + 0.03, -0.02]} size={[w + 0.2, 0.1, 0.16]} color={frame} /><Block at={[0, -0.03, 0.02]} size={[w + 0.26, 0.07, 0.24]} color={frame} />
    {Array.from({length: cols - 1}, (_, i) => <Block key={i} at={[((i + 1) / cols - 0.5) * w, h / 2, -0.1]} size={[0.045, h, 0.05]} color={frame} />)}
    {Array.from({length: rows - 1}, (_, i) => <Block key={i} at={[0, ((i + 1) / rows) * h, -0.1]} size={[w, 0.045, 0.05]} color={frame} />)}
  </group>
);

/** Heavy curtains at both sides of a window. */
export const Curtains: React.FC<{hole: Hole; color?: string}> = ({hole: {x, y, w, h}, color = '#6b2430'}) => {
  const g = useMemo(() => {
    const p = new PlaneGeometry(0.44, h + 0.5, 40, 12);
    const pos = p.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const [px, v] = [pos.getX(i), pos.getY(i) / (h + 0.5) + 0.5];
      const tied = 1 - 0.45 * Math.exp(-((v - 0.36) ** 2) / 0.02);
      pos.setX(i, (px + 0.22) * tied - 0.22);
      pos.setZ(i, 0.05 * Math.sin(px * 62) * tied + 0.06);
    }
    p.computeVertexNormals();
    return p;
  }, [h]);
  return (
    <group position={[x, y + h / 2, 0.08]}>
      <Round at={[0, h / 2 + 0.24, 0.05]} r={0.025} h={w + 1.1} rot={[0, 0, Math.PI / 2]} color="#b08a3e" metal={0.5} rough={0.4} />
      {[-1, 1].map((s) => <group key={s} position={[s * (w / 2 + 0.2), -0.02, 0]} scale={[-s, 1, 1]}><mesh geometry={g} castShadow receiveShadow><Of color={color} both relief={0} /></mesh></group>)}
    </group>
  );
};

/** A flame never burns evenly. Returns a number around 1. */
export const flicker = (t: number, seed = 0) => 1 + 0.07 * Math.sin(t * 9 + seed) + 0.05 * Math.sin(t * 14.3 + seed * 2) + 0.03 * Math.sin(t * 23 + seed);

/** A candle in a brass holder. Give the scene a bulb at the flame: 0.03 m above `h`. */
export const Candle: React.FC<{at: V3; t: number; h?: number; seed?: number; size?: number}> = ({at, t, h = 0.2, seed = 0, size = 1}) => {
  const f = flicker(t, seed) * size;
  return (
    <group position={at}>
      <Round at={[0, 0.012, 0]} r={[0.085, 0.06]} h={0.024} color="#b08a3e" metal={0.6} rough={0.35} /><Round at={[0, 0.045, 0]} r={0.032} h={0.05} color="#b08a3e" metal={0.6} rough={0.35} />
      <Round at={[0, h / 2 + 0.03, 0]} r={[0.02, 0.024]} h={h} color="#f4e6c4" glow="#ff9a4a" glowPower={0.25} shadow={false} />
      <mesh position={[0.004 * Math.sin(t * 5 + seed), h + 0.075 * size, 0]} scale={[0.62 * size, f * 1.5, 0.62 * size]}><sphereGeometry args={[0.026, 12, 10]} /><meshBasicMaterial color={[7, 4.2, 1.6]} toneMapped={false} /></mesh>
      <Glow at={[0, h + 0.08, 0.04]} size={1.1 * f} color="#ffae4e" power={0.5} />
    </group>
  );
};

/** A lamp with a glass globe. `hang` is the length of its chain; a negative number puts it on a wall arm. */
export const Globe: React.FC<{at: V3; hang?: number; r?: number; color?: string; power?: number}> = ({at, hang = 0.7, r = 0.11, color = '#ffc878', power = 3}) => (
  <group position={at}>
    <mesh><sphereGeometry args={[r, 24, 16]} /><meshBasicMaterial color={new Color(color).multiplyScalar(power)} toneMapped={false} /></mesh>
    {hang > 0 ? <><Round at={[0, r + hang / 2, 0]} r={0.012} h={hang} color="#2a1d16" /><Round at={[0, r + 0.02, 0]} r={[0.03, 0.16]} h={0.1} color="#3f5a3a" both /></> : <><Round at={[0, -r - 0.03, 0]} r={0.05} h={0.07} color="#b08a3e" metal={0.6} rough={0.35} /><Block at={[0, -r - 0.05, -0.09]} size={[0.03, 0.03, 0.2]} color="#b08a3e" /></>}
    <Glow at={[0, 0, 0.1]} size={r * 9} color={color} power={0.32} />
  </group>
);

// Furniture ----------------------------------------------------------------------------------------------------------------

export const Table: React.FC<{at?: V3; w?: number; d?: number; h?: number; color?: string; closed?: boolean; turn?: number}> = ({at = [0, 0, 0], w = 1.3, d = 0.62, h = 0.62, color = '#7a4a2e', closed, turn = 0}) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Block at={[0, h - 0.025, 0]} size={[w, 0.05, d]} color={color} seed={at[0]} />
    {closed ? (
      <><Block at={[0, (h - 0.05) / 2, 0]} size={[w - 0.1, h - 0.05, d - 0.1]} color={tint(color, -0.2)} />
        {Array.from({length: Math.max(2, Math.round(w / 0.5))}, (_, i, n = Math.max(2, Math.round(w / 0.5))) => <Block key={i} at={[((i + 0.5) / n - 0.5) * (w - 0.1), (h - 0.05) / 2, d / 2 - 0.045]} size={[(w - 0.1) / n - 0.08, h - 0.2, 0.025]} color={tint(color, 0.05)} seed={i} />)}</>
    ) : (
      <><Block at={[0, h - 0.1, 0]} size={[w - 0.14, 0.1, d - 0.12]} color={tint(color, -0.2)} />
        {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Block key={`${a}${b}`} at={[a * (w / 2 - 0.07), (h - 0.05) / 2, b * (d / 2 - 0.07)]} size={[0.065, h - 0.05, 0.065]} color={tint(color, -0.15)} seed={a + b * 2} />))}</>
    )}
  </group>
);

/** A chair. Its back is toward -x, so it faces +x; `turn` rotates it. */
export const Chair: React.FC<{at: V3; seat?: number; turn?: number; color?: string}> = ({at, seat = 0.28, turn = 0, color = '#5f3a24'}) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Block at={[0, seat, 0]} size={[0.42, 0.045, 0.42]} color={color} />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Block key={`${a}${b}`} at={[a * 0.17, seat / 2, b * 0.17]} size={[0.045, seat, 0.045]} color={tint(color, -0.2)} />))}
    {[-1, 1].map((b) => <Block key={b} at={[-0.19, seat + 0.27, b * 0.17]} size={[0.04, 0.54, 0.045]} color={tint(color, -0.1)} />)}
    {[0.2, 0.36, 0.51].map((y) => <Block key={y} at={[-0.19, seat + y, 0]} size={[0.028, 0.07, 0.32]} color={color} />)}
  </group>
);

/** A café chair with a round seat and a bent back. */
export const CafeChair: React.FC<{at: V3; turn?: number; seat?: number}> = ({at, turn = 0, seat = 0.26}) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Round at={[0, seat, 0]} r={0.2} h={0.04} color="#4a2416" of="wood" rough={0.5} />
    {[0.8, 2.35, 3.93, 5.5].map((a) => <Round key={a} at={[0.17 * Math.cos(a), seat / 2, 0.17 * Math.sin(a)]} r={[0.018, 0.022]} h={seat} rot={[0.08 * Math.sin(a), 0, -0.08 * Math.cos(a)]} color="#33170e" />)}
    <mesh position={[0, seat + 0.02, -0.17]} castShadow><torusGeometry args={[0.18, 0.018, 10, 30, Math.PI]} /><Of color="#33170e" /></mesh>
    {[-1, 1].map((s) => <Round key={s} at={[s * 0.18, seat + 0.0, -0.17]} r={0.018} h={0.06} color="#33170e" />)}
    <mesh position={[0, seat + 0.02, -0.17]} scale={[1, 1.75, 1]} castShadow><torusGeometry args={[0.18, 0.016, 10, 30, Math.PI]} /><Of color="#33170e" /></mesh>
  </group>
);

/** A café table: marble top on an iron foot. */
export const RoundTable: React.FC<{at: V3; r?: number; h?: number}> = ({at, r = 0.42, h = 0.5}) => (
  <group position={at}>
    <Round at={[0, h - 0.02, 0]} r={r} h={0.04} sides={48} color="#cfc3ae" rough={0.35} /><Round at={[0, h - 0.045, 0]} r={r * 0.96} h={0.02} sides={48} color="#4a3a30" />
    <Round at={[0, h / 2, 0]} r={[0.03, 0.045]} h={h} color="#d8cfbd" rough={0.5} /><Round at={[0, 0.025, 0]} r={[0.1, 0.22]} h={0.05} color="#c9bfac" rough={0.5} />
  </group>
);

const SPINES = ['#7c2f28', '#3f5a56', '#8a6a35', '#33405f', '#6a4a3a', '#8e8467', '#5a2f45', '#4b5b36'];

/** Closed books in a stack. */
export const Books: React.FC<{at: V3; n?: number; seed?: number}> = ({at, n = 3, seed = 0}) => {
  const r = seeded(seed + 3);
  return (
    <group position={at}>
      {Array.from({length: n}, (_, i) => {
        const [w, c, turn] = [0.3 - 0.04 * r(), SPINES[(i * 3 + seed * 2) % SPINES.length], 0.4 * (r() - 0.5)];
        return <group key={i} position={[0.03 * (r() - 0.5), 0.03 + i * 0.06, 0]} rotation={[0, turn, 0]}><Block size={[w, 0.054, 0.22]} of="plain" color={c} /><Block at={[0.006, 0, 0.004]} size={[w - 0.002, 0.036, 0.222]} of="plain" color="#e9dcba" ink={0} /></group>;
      })}
    </group>
  );
};

/** A bookcase full of books. It stands against a wall at its back. */
export const Bookcase: React.FC<{at: V3; w?: number; rows?: number; turn?: number; seed?: number; color?: string}> = ({at, w = 1.6, rows = 5, turn = 0, seed = 0, color = '#4c2d1b'}) => {
  const step = 0.4;
  const h = rows * step + 0.16;
  const books = useMemo(() => {
    const r = seeded(seed + 40);
    return Array.from({length: rows}, (_, k) => {
      const list: {at: V3; size: V3; rot?: V3; color: string}[] = [];
      let x = -w / 2 + 0.08;
      while (x < w / 2 - 0.12) {
        const [bw, bh] = [0.035 + 0.045 * r(), 0.22 + 0.11 * r()];
        if (r() > 0.94) { x += 0.12; continue; }
        list.push({at: [x + bw / 2, 0.11 + k * step + bh / 2, 0.05 + 0.02 * r()], size: [bw * 0.94, bh, 0.2], color: tint(SPINES[Math.floor(r() * 8)], (r() - 0.5) * 0.3), rot: r() > 0.94 ? [0, 0, -0.16] : undefined});
        x += bw;
      }
      return list;
    }).flat();
  }, [w, rows, seed]);
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Block at={[0, h / 2, -0.12]} size={[w, h, 0.04]} color={tint(color, -0.5)} />
      {[-1, 1].map((s) => <Block key={s} at={[s * (w / 2 - 0.025), h / 2, 0.03]} size={[0.05, h, 0.32]} color={color} />)}
      {Array.from({length: rows + 1}, (_, k) => <Block key={k} at={[0, 0.07 + k * step, 0.03]} size={[w, 0.045, 0.32]} color={color} seed={k} />)}
      <Block at={[0, h + 0.05, 0.04]} size={[w + 0.12, 0.08, 0.4]} color={tint(color, 0.08)} />
      <Many items={books} /><Many items={books.flatMap((b) => [0.34, -0.34].map((y) => ({at: [b.at[0], b.at[1] + b.size[1] * y, b.at[2] + 0.1005] as V3, size: [b.size[0] * 0.96, 0.012, 0.004] as V3, color: '#d9b457'})))} shadow={false} />
    </group>
  );
};

/** A real picture (media/props/) in a frame on a wall. `at` is its center. */
export const Picture: React.FC<{at: V3; w: number; h: number; file?: string; color?: string; fill?: string; children?: React.ReactNode}> = ({at, w, h, file, color = '#a8842f', fill = '#3a3f4a', children}) => (
  <group position={at}>
    {[-1, 1].map((s) => <Block key={s} at={[s * (w / 2 + 0.03), 0, 0.03]} size={[0.07, h + 0.13, 0.06]} color={color} of="plain" rough={0.45} metal={0.35} />)}
    {[-1, 1].map((s) => <Block key={s} at={[0, s * (h / 2 + 0.03), 0.03]} size={[w + 0.13, 0.07, 0.065]} color={color} of="plain" rough={0.45} metal={0.35} />)}
    {file ? <Photo file={file} w={w} h={h} position={[0, 0, 0.02]} /> : <mesh position={[0, 0, 0.015]} receiveShadow><planeGeometry args={[w, h]} /><Of color={fill} rough={0.3} /></mesh>}
    {children}
  </group>
);

export const Bottle: React.FC<{at: V3; color?: string; s?: number}> = ({at, color = '#1f4a2c', s = 1}) => (
  <group position={at} scale={s}><Round at={[0, 0.09, 0]} r={0.038} h={0.18} color={color} rough={0.18} /><Round at={[0, 0.2, 0]} r={[0.014, 0.038]} h={0.05} color={color} rough={0.18} /><Round at={[0, 0.25, 0]} r={0.014} h={0.07} color={color} rough={0.18} /><Round at={[0, 0.09, 0]} r={0.0388} h={0.07} color="#e0cfa4" /></group>
);

export const Glass: React.FC<{at: V3; wine?: boolean}> = ({at, wine = true}) => (
  <group position={at}><Round at={[0, 0.004, 0]} r={0.034} h={0.008} color="#c9d4cf" rough={0.2} /><Round at={[0, 0.035, 0]} r={0.006} h={0.06} color="#c9d4cf" rough={0.2} /><Round at={[0, 0.09, 0]} r={[0.036, 0.02]} h={0.06} color={wine ? '#6b1420' : '#c9d4cf'} rough={0.15} /></group>
);

/** A bench of one plank. Its long side is x. */
export const Bench: React.FC<{at: V3; w?: number; h?: number; turn?: number; color?: string}> = ({at, w = 1.8, h = 0.3, turn = 0, color = '#8a5a30'}) => (
  <group position={at} rotation={[0, turn, 0]}><Block at={[0, h, 0]} size={[w, 0.05, 0.26]} color={color} seed={at[2]} />{[-1, 1].map((s) => <Block key={s} at={[s * (w / 2 - 0.16), h / 2, 0]} size={[0.06, h, 0.22]} color={tint(color, -0.2)} />)}</group>
);

/** A school chair with a writing arm. It faces -z. */
export const ArmChair: React.FC<{at: V3; turn?: number}> = ({at, turn = 0}) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Block at={[0, 0.3, 0]} size={[0.38, 0.035, 0.36]} color="#a8683c" /><Block at={[0, 0.6, 0.18]} size={[0.38, 0.28, 0.03]} color="#a8683c" seed={1} />
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Block key={`${a}${b}`} at={[a * 0.17, b > 0 ? 0.36 : 0.15, b * 0.16]} size={[0.035, b > 0 ? 0.72 : 0.3, 0.035]} of="plain" color="#34414c" />))}
    <Block at={[0.23, 0.56, -0.1]} size={[0.24, 0.03, 0.5]} color="#b8753f" seed={2} /><Block at={[0.3, 0.42, -0.02]} size={[0.03, 0.28, 0.03]} of="plain" color="#34414c" />
  </group>
);

export const Rug: React.FC<{at: V3; w: number; d: number; color?: string}> = ({at, w, d, color = '#7a2a2e'}) => (
  <mesh position={[at[0], at[1] + 0.012, at[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w, d]} /><Of of="rug" color={color} rough={1} relief={0.5} /></mesh>
);

/** An open book or paper lying flat is drawn; this is a blank sheet with lines, standing or lying by `rot`. */
export const Paper: React.FC<{at: V3; w?: number; h?: number; rot?: V3; color?: string}> = ({at, w = 0.24, h = 0.32, rot = [-Math.PI / 2, 0, 0], color = '#e8dcba'}) => (
  <group position={at} rotation={rot}><mesh castShadow receiveShadow><boxGeometry args={[w, h, 0.004]} /><Of color={color} relief={0} /></mesh><Many shadow={false} items={Array.from({length: 9}, (_, i) => ({at: [-0.02 * (i % 3), h * (0.36 - i * 0.09), 0.003] as V3, size: [w * (0.74 - 0.12 * (i % 3)), 0.005, 0.001] as V3, color: '#5b4a38'}))} /></group>
);

export const Inkwell: React.FC<{at: V3}> = ({at}) => (
  <group position={at}><Round at={[0, 0.03, 0]} r={[0.03, 0.045]} h={0.06} color="#26304f" rough={0.25} /><Round at={[0.03, 0.13, 0]} r={[0.012, 0.004]} h={0.22} rot={[0, 0, -0.5]} color="#efe6cf" /></group>
);

// Work and cargo ---------------------------------------------------------------------------------------------------------------

/** An iron hand press. `down` (0 to 1) presses the plate and pulls the lever. */
export const Press: React.FC<{at: V3; turn?: number; down?: number; sheet?: string}> = ({at, turn = 0, down = 0, sheet}) => {
  const iron = {of: 'plain' as const, color: '#2a2d35', rough: 0.42, metal: 0.55, ink: 0.006};
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Block at={[0, 0.06, 0]} size={[1.25, 0.12, 0.95]} {...iron} />
      {[-1, 1].map((s) => <group key={s}><Block at={[s * 0.48, 0.8, 0]} size={[0.15, 1.4, 0.2]} {...iron} /><Block at={[s * 0.48, 0.16, 0]} size={[0.24, 0.12, 0.34]} {...iron} /></group>)}
      <Block at={[0, 1.46, 0]} size={[1.2, 0.17, 0.26]} {...iron} /><Block at={[0, 1.46, 0.135]} size={[0.56, 0.08, 0.02]} of="plain" color="#b88a2c" metal={0.6} rough={0.35} />
      <Round at={[0, 1.2 - down * 0.05, 0]} r={0.055} h={0.46} color="#b88a2c" metal={0.7} rough={0.3} />
      <Block at={[0, 0.94 - down * 0.07, 0]} size={[0.76, 0.08, 0.56]} {...iron} />
      <Block at={[0, 0.7, 0.12]} size={[0.9, 0.06, 1.3]} color="#6b4428" /><Block at={[0, 0.745, 0.12]} size={[0.7, 0.03, 0.9]} of="plain" color="#4a4d55" metal={0.5} rough={0.4} />
      {sheet ? <Photo file={sheet} w={0.42} h={0.56} position={[0, 0.765, 0.38]} rotation={[-Math.PI / 2, 0, 0]} /> : <Paper at={[0, 0.765, 0.36]} w={0.44} h={0.56} />}
      <group position={[0.1, 1.1, 0.06]} rotation={[0, -0.5 - 0.7 * down, -0.35]}><Round at={[0.32, 0, 0]} r={0.02} h={0.62} rot={[0, 0, Math.PI / 2]} {...iron} /><Round at={[0.66, 0, 0]} r={0.032} h={0.16} rot={[0, 0, Math.PI / 2]} of="wood" color="#7a4a2e" /></group>
    </group>
  );
};

/** Sheets that hang from a line along a wall, from `from` to `to`. */
export const Drying: React.FC<{from: V3; to: V3; n: number; file?: string; t?: number; w?: number; h?: number; children?: (i: number) => React.ReactNode}> = ({from, to, n, file, t = 0, w = 0.4, h = 0.55, children}) => {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const turn = Math.atan2(-dz, dx);
  return (
    <>
      <Round at={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]} r={0.008} h={Math.hypot(dx, dy, dz)} rot={[0, turn, Math.PI / 2]} color="#2a1d16" />
      {Array.from({length: n}, (_, i) => {
        const k = (i + 0.5) / n;
        return (
          <group key={i} position={[from[0] + dx * k, from[1] + dy * k, from[2] + dz * k]} rotation={[0.05 * Math.sin(t * 1.2 + i * 1.7), turn, 0.03 * Math.sin(i * 2.3)]}>
            {children ? children(i) : file ? <Photo file={file} w={w} h={h} position={[0, -h / 2, 0.01]} /> : <Paper at={[0, -h / 2, 0]} w={w} h={h} rot={[0, 0, 0]} />}
            {[-1, 1].map((s) => <Block key={s} at={[s * w * 0.4, 0.0, 0.01]} size={[0.02, 0.07, 0.03]} color="#9a6a3c" />)}
          </group>
        );
      })}
    </>
  );
};

/** A wooden cargo box. `open` removes the lid and leans it on the side. */
export const Crate: React.FC<{at: V3; size?: V3; turn?: number; open?: boolean; seed?: number; children?: React.ReactNode}> = ({at, size: [w, h, d] = [0.7, 0.5, 0.5], turn = 0, open, seed = 0, children}) => {
  const c = {of: 'crate' as const, ink: 0.008, seed};
  if (!open) return <group position={at} rotation={[0, turn, 0]}><Block at={[0, h / 2, 0]} size={[w, h, d]} {...c} />{[-1, 1].map((s) => <Block key={s} at={[s * (w / 2 - 0.05), h / 2, 0]} size={[0.07, h + 0.02, d + 0.03]} {...c} color="#8f6230" />)}</group>;
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Block at={[0, 0.02, 0]} size={[w, 0.04, d]} {...c} />
      {[-1, 1].map((s) => <Block key={s} at={[s * (w / 2 - 0.02), h / 2, 0]} size={[0.04, h, d]} {...c} />)}{[-1, 1].map((s) => <Block key={s} at={[0, h / 2, s * (d / 2 - 0.02)]} size={[w, h, 0.04]} {...c} />)}
      <Block at={[w / 2 + 0.19, h * 0.53, 0.02]} size={[0.035, h * 1.25, d * 1.02]} rot={[0, 0, 0.36]} {...c} />
      {children}
    </group>
  );
};

export const Barrel: React.FC<{at: V3; s?: number}> = ({at, s = 1}) => (
  <group position={at} scale={s}><Round at={[0, 0.16, 0]} r={[0.23, 0.19]} h={0.32} of="boards" color="#8a5a34" /><Round at={[0, 0.48, 0]} r={[0.19, 0.23]} h={0.32} of="boards" color="#8a5a34" />{[0.06, 0.24, 0.4, 0.58].map((y) => <Round key={y} at={[0, y, 0]} r={y > 0.2 && y < 0.5 ? 0.232 : 0.207} h={0.035} color="#3a3436" metal={0.5} rough={0.5} />)}</group>
);

export const Bollard: React.FC<{at: V3}> = ({at}) => <group position={at}><Round at={[0, 0.16, 0]} r={[0.1, 0.13]} h={0.32} color="#3a3d46" metal={0.4} rough={0.5} /><Round at={[0, 0.34, 0]} r={[0.12, 0.13]} h={0.06} color="#3a3d46" metal={0.4} rough={0.5} /></group>;

// Nature ---------------------------------------------------------------------------------------------------------------------

/** A lumpy ball, for clouds and leaves. */
const puff = (seed: number, detail: number, rough: number) => {
  const g = new IcosahedronGeometry(1, detail);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = 1 + rough * (Math.sin(x * 5.1 + seed) * Math.cos(y * 4.3 + seed * 1.7) + 0.6 * Math.sin(z * 8.7 + x * 3.1 + seed * 2.3));
    p.setXYZ(i, x * k, y * k, z * k);
    g.getAttribute('normal').setXYZ(i, x, y, z); // round shading, without facets
  }
  return g;
};

/** A heap of round white puffs. Give `warm` a color for the side of the sun. */
export const Cloud: React.FC<{at: V3; s?: number; seed?: number; light?: string; shade?: string; sun?: V3}> = ({at, s = 1, seed = 0, light = '#ffffff', shade = '#a9b4cc', sun = [0.5, 0.8, 0.3]}) => {
  const balls = useMemo(() => {
    const r = seeded(seed + 70);
    return Array.from({length: 13}, (_, i) => {
      const x = (i / 12 - 0.5) * 6;
      const big = 1.25 * (1 - (x / 3.9) ** 2) + 0.35;
      return {at: [x + 0.5 * (r() - 0.5), big * 0.55 + 0.3 * r() * (i % 2), 0.9 * (r() - 0.5)] as V3, r: big * (0.75 + 0.4 * r()), g: puff(seed + i, 5, 0.035)};
    });
  }, [seed]);
  const material = useMemo(() => new ShaderMaterial({
    uniforms: {light: {value: new Color()}, shade: {value: new Color()}, sun: {value: new Vector3()}},
    vertexShader: 'varying vec3 n, e; varying float y; void main() { vec4 w = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * normal); e = normalize(cameraPosition - w.xyz); y = normal.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'varying vec3 n, e; varying float y; uniform vec3 light, shade, sun; void main() { vec3 N = normalize(n); float k = smoothstep(-0.55, 0.75, dot(N, normalize(sun)) * 0.6 + N.y * 0.55); float edge = smoothstep(0.02, 0.5, dot(N, normalize(e))); gl_FragColor = vec4(mix(shade, light, k) * mix(0.78, 1.0, edge), 1.0); }',
  }), []);
  material.uniforms.light.value.set(light);
  material.uniforms.shade.value.set(shade);
  material.uniforms.sun.value.set(...sun);
  return <group position={at} scale={s}>{balls.map((b, i) => <mesh key={i} geometry={b.g} position={b.at} scale={[b.r, b.r * 0.86, b.r * 0.8]}><primitive object={material} attach="material" /></mesh>)}</group>;
};

export const Clouds: React.FC<{items: [x: number, y: number, z: number, s: number][]; t?: number; light?: string; shade?: string; sun?: V3}> = ({items, t = 0, ...c}) => <>{items.map(([x, y, z, s], i) => <Cloud key={i} at={[x + t * 0.06, y, z]} s={s} seed={i * 5} {...c} />)}</>;

const LEAF = {of: 'grass' as SurfaceName, relief: 3, rough: 1};

export const Tree: React.FC<{at: V3; s?: number; seed?: number; color?: string}> = ({at, s = 1, seed = 0, color = '#4f7338'}) => {
  const balls = useMemo(() => {
    const r = seeded(seed + 11);
    return Array.from({length: 9}, (_, i) => ({g: puff(seed + i * 3, 4, 0.09), at: [Math.cos(i * 2.4) * 0.62 * (i ? 1 : 0), 1.9 + 0.75 * r(), Math.sin(i * 2.4) * 0.62] as V3, r: 0.5 + 0.28 * r(), c: Math.floor(r() * 3)}));
  }, [seed]);
  return (
    <group position={at} scale={s}>
      <Round at={[0, 0.8, 0]} r={[0.09, 0.15]} h={1.6} of="wood" color="#5d4028" />{[-1, 1].map((k) => <Round key={k} at={[k * 0.2, 1.55, 0]} r={[0.035, 0.06]} h={0.8} rot={[0, 0, -k * 0.6]} of="wood" color="#5d4028" />)}
      {balls.map((b, i) => <mesh key={i} geometry={b.g} position={b.at} scale={[b.r, b.r * 0.85, b.r]} castShadow receiveShadow><Of {...LEAF} color={tint(color, [-0.18, 0, 0.12][b.c])} /></mesh>)}
    </group>
  );
};

let frondMaterial: MeshStandardMaterial | null = null;
/** A leaf of a palm, painted with its leaflets. */
const frond = () => {
  if (frondMaterial) return frondMaterial;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [1024, 384];
  const c = canvas.getContext('2d')!;
  const r = random(21);
  for (const side of [-1, 1]) for (let i = 0; i < 34; i++) {
    const x = 30 + i * 28;
    const l = 180 * Math.sin(Math.min(1, 0.22 + i / 26) * 1.5) * (i > 26 ? 1 - (i - 26) / 11 : 1);
    c.beginPath();
    c.moveTo(x, 192);
    c.quadraticCurveTo(x + 40, 192 + side * l * 0.5, x + 74, 192 + side * l);
    c.quadraticCurveTo(x + 62, 192 + side * l * 0.45, x + 26, 192);
    c.fillStyle = tint('#5f8a35', (r() - 0.5) * 0.5);
    c.strokeStyle = '#1c2a12';
    c.lineWidth = 5;
    c.stroke();
    c.fill();
  }
  c.strokeStyle = '#a3a04e';
  c.lineWidth = 12;
  c.beginPath(); c.moveTo(0, 192); c.lineTo(1004, 192); c.stroke();
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  frondMaterial = new MeshStandardMaterial({map, alphaTest: 0.45, side: DoubleSide, roughness: 0.8});
  return frondMaterial;
};

const frondShape = (long: number, droop: number) => {
  const g = new PlaneGeometry(long, long * 0.42, 12, 2);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / long + 0.5;
    const v = p.getY(i);
    p.setXYZ(i, long * Math.sin(u * 1.35) / 1.35 * 1.25, 0.34 * long * Math.sin(u * 1.7) - droop * long * u * u - Math.abs(v) * 0.5, v);
  }
  g.computeVertexNormals();
  return g;
};

export const Palm: React.FC<{at: V3; h?: number; lean?: number; seed?: number; t?: number}> = ({at, h = 4.2, lean = 0.5, seed = 0, t = 0}) => {
  const {trunk, top, leaves} = useMemo(() => {
    const curve = new CatmullRomCurve3([new Vector3(0, -0.1, 0), new Vector3(lean * 0.25, h * 0.35, 0), new Vector3(lean * 0.62, h * 0.7, 0.05), new Vector3(lean, h, 0.05)]);
    const g = new TubeGeometry(curve, 30, 0.12, 14);
    const [pos, uv, n] = [g.getAttribute('position'), g.getAttribute('uv'), g.getAttribute('normal')];
    for (let i = 0; i < pos.count; i++) {
      const k = uv.getX(i);
      const r = 0.12 * (0.75 - 0.6 * k + 0.55 * Math.exp(-k * 9)); // thick foot, thin top
      pos.setXYZ(i, pos.getX(i) + n.getX(i) * r * 0.5, pos.getY(i) + n.getY(i) * r * 0.5, pos.getZ(i) + n.getZ(i) * r * 0.5);
      uv.setXY(i, uv.getY(i) * 0.75, k * h);
    }
    const rnd = seeded(seed + 91);
    return {trunk: g, top: curve.getPoint(1), leaves: Array.from({length: 13}, (_, i) => ({turn: (i / 13) * 6.283 + 0.4 * rnd(), tilt: 0.1 + 0.5 * rnd(), g: frondShape(1.7 + 0.5 * rnd(), 0.42 + 0.4 * rnd())}))};
  }, [h, lean, seed]);
  return (
    <group position={at}>
      <mesh geometry={trunk} castShadow receiveShadow><Of of="trunk" /></mesh>
      <group position={top}>
        {leaves.map((l, i) => <group key={i} rotation={[0, l.turn, l.tilt - 0.2 + 0.03 * Math.sin(t * 1.3 + i)]}><mesh geometry={l.g} castShadow receiveShadow><primitive object={frond()} attach="material" dispose={null} /></mesh></group>)}
        {[0, 2.1, 4.2].map((a) => <Ball key={a} at={[0.13 * Math.cos(a), -0.1, 0.13 * Math.sin(a)]} r={0.1} color="#6b7a32" />)}
      </group>
    </group>
  );
};

let caneMaterial: MeshStandardMaterial | null = null;
const cane = () => {
  if (caneMaterial) return caneMaterial;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [512, 1024];
  const c = canvas.getContext('2d')!;
  const r = random(33);
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 49;
    const top = 250 + 150 * r();
    c.lineWidth = 26; c.strokeStyle = '#1c2410'; c.beginPath(); c.moveTo(x, 1024); c.lineTo(x + 8, top); c.stroke();
    c.lineWidth = 17; c.strokeStyle = tint('#8fa04a', (r() - 0.5) * 0.5); c.stroke();
    c.strokeStyle = '#4b5526'; c.lineWidth = 4;
    for (let y = 1000; y > top; y -= 74) { c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 16, y); c.stroke(); }
    for (let k = 0; k < 7; k++) {
      const [y, s, l] = [top + 46 * k - 20, k % 2 ? 1 : -1, 110 + 120 * r()];
      c.beginPath(); c.moveTo(x + 4, y); c.quadraticCurveTo(x + s * l * 0.4, y - 170, x + s * l, y - 20 + 60 * r()); c.quadraticCurveTo(x + s * l * 0.4, y - 120, x + 4, y + 26); c.closePath();
      c.fillStyle = tint('#7d9a3e', (r() - 0.5) * 0.6); c.strokeStyle = '#1c2410'; c.lineWidth = 5; c.stroke(); c.fill();
    }
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  caneMaterial = new MeshStandardMaterial({map, alphaTest: 0.45, side: DoubleSide, roughness: 0.9});
  return caneMaterial;
};

/** A field of sugar cane: rows of plants that stand in depth. */
export const Cane: React.FC<{x: [number, number]; z: [number, number]; rows: number; per: number; h?: number; seed?: number}> = ({x, z, rows, per, h = 2, seed = 0}) => {
  const set = (m: InstancedMesh | null) => {
    if (!m) return;
    const r = seeded(seed + 5);
    const mat = new Matrix4();
    for (let i = 0; i < rows * per; i++) {
      const [a, b] = [i % per, Math.floor(i / per)];
      const s = h * (0.85 + 0.3 * r());
      mat.compose(new Vector3(x[0] + ((a + 0.5 + 0.5 * (r() - 0.5)) / per) * (x[1] - x[0]), s / 2 - 0.03, z[0] + ((b + 0.4 * r()) / Math.max(1, rows - 1)) * (z[1] - z[0])), new Quaternion().setFromEuler(new Euler(0, 0.9 * (r() - 0.5), 0)), new Vector3(r() > 0.5 ? s * 0.62 : -s * 0.62, s, 1));
      m.setMatrixAt(i, mat);
      m.setColorAt(i, new Color().setHSL(0.2 + 0.03 * r(), 0.1, 0.72 + 0.28 * r()));
    }
    m.instanceMatrix.needsUpdate = true;
    m.frustumCulled = false;
  };
  return <instancedMesh ref={set} args={[undefined, undefined, rows * per]} castShadow receiveShadow><planeGeometry /><primitive object={cane()} attach="material" dispose={null} /></instancedMesh>;
};

/** Short blades of grass that stand up from the ground. */
export const Tufts: React.FC<{x: [number, number]; z: [number, number]; n: number; color?: string; h?: number; seed?: number}> = ({x, z, n, color = '#7f9a45', h = 0.1, seed = 0}) => {
  const items = useMemo(() => {
    const r = seeded(seed + 17);
    return Array.from({length: n}, () => ({at: [x[0] + r() * (x[1] - x[0]), h * 0.3, z[0] + r() * (z[1] - z[0])] as V3, size: [0.012, h * (0.5 + r()), 0.012] as V3, rot: [0.7 * (r() - 0.5), r() * 3, 0.7 * (r() - 0.5)] as V3, color: tint(color, (r() - 0.5) * 0.6)}));
  }, [n, h, seed, color, x.join(), z.join()]);
  return <Many items={items} shadow={false} />;
};

/** A range of hills at distance `z`. */
export const Hills: React.FC<{z: number; w?: number; h?: number; color?: string; seed?: number}> = ({z, w = 120, h = 7, color = '#5f8450', seed = 0}) => {
  const g = useMemo(() => {
    const p = new PlaneGeometry(w, 26, 110, 22);
    p.rotateX(-Math.PI / 2);
    const a = p.getAttribute('position');
    const uv = p.getAttribute('uv');
    for (let i = 0; i < a.count; i++) {
      const [x, d] = [a.getX(i), a.getZ(i) / 26 + 0.5];
      const ridge = 0.55 + 0.25 * Math.sin(x * 0.11 + seed) + 0.16 * Math.sin(x * 0.27 + seed * 2.1) + 0.06 * Math.sin(x * 0.9 + seed);
      a.setY(i, h * ridge * Math.sin(Math.min(1, (1 - d) * 1.25) * Math.PI * 0.5) ** 1.5 + 0.22 * Math.sin(x * 2.1 + d * 19) * (1 - d));
      uv.setXY(i, x * 0.25, d * 6);
    }
    p.computeVertexNormals();
    return p;
  }, [w, h, seed]);
  return <mesh geometry={g} position={[0, -0.05, z]} receiveShadow><Of of="grass" color={color} rough={1} /></mesh>;
};

/** The sea, with bands of small waves that move with `t`, and the glitter of a low sun at `sunX`. */
export const Sea: React.FC<{at: V3; w?: number; d?: number; t: number; near?: string; far?: string; glitter?: number; sunX?: number; sunColor?: string}> = ({at, w = 160, d = 90, t, near = '#2f7f94', far = '#1d5f80', glitter = 0, sunX = 0, sunColor = '#ffd08a'}) => {
  const material = useMemo(() => new ShaderMaterial({
    uniforms: {t: {value: 0}, near: {value: new Color()}, far: {value: new Color()}, glitter: {value: 0}, sunX: {value: 0}, sunColor: {value: new Color()}},
    vertexShader: 'varying vec3 w; varying vec2 vUv; void main() { vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 w; varying vec2 vUv; uniform float t, glitter, sunX; uniform vec3 near, far, sunColor;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float s = noise(vec2(w.x * 0.5 + t * 0.12, w.z * 2.4 + t * 0.5)) * 0.6 + noise(vec2(w.x * 1.3 - t * 0.2, w.z * 5.0 + t * 0.7)) * 0.4;
        vec3 c = mix(near, far, smoothstep(0.0, 0.7, vUv.y));
        c *= 0.82 + 0.4 * smoothstep(0.35, 0.75, s);
        c += vec3(0.5, 0.6, 0.6) * smoothstep(0.72, 0.8, s) * 0.35;
        float path = exp(-pow((w.x - sunX) / (1.6 + 5.0 * vUv.y), 2.0));
        c += sunColor * glitter * path * (0.35 + 1.6 * smoothstep(0.5, 0.75, s));
        gl_FragColor = vec4(c, 1.0);
      }`,
  }), []);
  const u = material.uniforms;
  u.t.value = t; u.glitter.value = glitter; u.sunX.value = sunX;
  u.near.value.set(near); u.far.value.set(far); u.sunColor.value.set(sunColor);
  return <mesh position={[at[0], at[1], at[2] - d / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, d]} /><primitive object={material} attach="material" /></mesh>;
};

// Buildings --------------------------------------------------------------------------------------------------------------------

/** A roof with two slopes and gable ends. The ridge runs along x. (0, 0, 0) is the middle of the eaves. */
export const Roof: React.FC<Skin & {at: V3; w: number; d: number; h: number; hip?: number}> = ({at, w, d, h, hip = 0.5, ...s}) => {
  const g = useMemo(() => {
    const [a, b, r] = [w / 2, d / 2, w / 2 - hip];
    const p: V3[] = [[-a, 0, b], [a, 0, b], [r, h, 0], [-r, h, 0], [a, 0, -b], [-a, 0, -b]];
    const faces = [[0, 1, 2], [0, 2, 3], [4, 5, 3], [4, 3, 2], [1, 4, 2], [5, 0, 3], [0, 4, 1], [0, 5, 4]];
    const slope = Math.hypot(b, h);
    const [pos, uv]: [number[], number[]] = [[], []];
    for (const f of faces) for (const i of f) {
      pos.push(...p[i]);
      const side = f === faces[4] || f === faces[5];
      uv.push(side ? p[i][2] : p[i][0], (p[i][1] / h) * slope);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    return geo;
  }, [w, d, h, hip]);
  return <mesh geometry={g} position={at} castShadow receiveShadow><Of both {...s} /></mesh>;
};

/** A house of bamboo and nipa on posts. It faces +z. */
export const Hut: React.FC<{at: V3; turn?: number; w?: number; d?: number; s?: number}> = ({at, turn = 0, w = 3.4, d = 2.8, s = 1}) => {
  const door: Hole = {x: 0.55, y: 0, w: 0.8, h: 1.5};
  const win: Hole = {x: -0.75, y: 0.55, w: 0.9, h: 0.75};
  const skin = {of: 'sawali' as const};
  return (
    <group position={at} rotation={[0, turn, 0]} scale={s}>
      {[-1, 0, 1].flatMap((a) => [-1, 1].map((b) => <Round key={`${a}${b}`} at={[a * (w / 2 - 0.1), 0.32, b * (d / 2 - 0.1)]} r={0.07} h={0.66} of="trunk" color="#8a6a3c" />))}
      <Block at={[0, 0.68, 0]} size={[w + 0.3, 0.1, d + 0.3]} of="crate" color="#8a6234" />
      <group position={[0, 0.72, 0]}>
        <Wall at={[0, 0, d / 2]} w={w} h={1.75} thick={0.06} holes={[door, win]} {...skin} /><Wall at={[0, 0, -d / 2]} w={w} h={1.75} thick={0.06} rot={[0, Math.PI, 0]} {...skin} />
        {[-1, 1].map((k) => <Wall key={k} at={[(k * w) / 2, 0, 0]} w={d} h={1.75} thick={0.06} rot={[0, (k * Math.PI) / 2, 0]} {...skin} />)}
        <Block at={[0, 0.9, -0.2]} size={[w - 0.3, 1.6, 0.05]} of="plain" color="#1d120d" />
        {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Round key={`${a}${b}`} at={[(a * w) / 2, 0.88, (b * d) / 2]} r={0.055} h={1.8} of="trunk" color="#b08a4c" />))}
        <Round at={[0, 0.04, d / 2 + 0.02]} r={0.045} h={w} rot={[0, 0, Math.PI / 2]} of="trunk" color="#b08a4c" /><Round at={[0, 1.74, d / 2 + 0.02]} r={0.045} h={w} rot={[0, 0, Math.PI / 2]} of="trunk" color="#b08a4c" />
        <Roof at={[0, 1.6, 0]} w={w + 1.1} d={d + 1.3} h={1.5} hip={0.75} of="thatch" relief={4} />
        <Round at={[0, 3.1, 0]} r={0.08} h={w - 0.3} rot={[0, 0, Math.PI / 2]} of="thatch" />
      </group>
      {[0, 1, 2].map((i) => <Block key={i} at={[0.55, 0.12 + i * 0.2, d / 2 + 0.68 - i * 0.2]} size={[0.8, 0.05, 0.2]} of="crate" />)}
    </group>
  );
};

/** A flag on a pole that waves with `t`. The cloth starts at x = 0 and is `w` long. */
export const Banner: React.FC<{at: V3; t: number; h?: number; w?: number; tall?: number; color: string; children?: React.ReactNode; map?: CanvasTexture}> = ({at, t, h = 3.2, w = 1.5, tall = 0.95, color, map}) => {
  const g = useMemo(() => new PlaneGeometry(w, tall, 36, 6), [w, tall]);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5;
    p.setZ(i, 0.11 * Math.sin(u * 7 - t * 5.2) * u + 0.03 * Math.sin(u * 15 - t * 8 + p.getY(i) * 2) * u);
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  return (
    <group position={at}>
      <Round at={[0, h / 2, 0]} r={[0.028, 0.038]} h={h} of="wood" color="#5a3a24" /><Ball at={[0, h + 0.03, 0]} r={0.05} color="#b88a2c" metal={0.6} rough={0.3} />
      <mesh geometry={g} position={[w / 2 + 0.02, h - tall / 2 - 0.08, 0]} castShadow>{map ? <meshStandardMaterial map={map} side={DoubleSide} roughness={0.9} /> : <Of color={color} both />}</mesh>
    </group>
  );
};

const painted = new Map<string, CanvasTexture>();
/** A picture painted on a canvas once, for flags and boards. */
export const paint = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const old = painted.get(key);
  if (old) return old;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [w, h];
  draw(canvas.getContext('2d')!);
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 16;
  painted.set(key, t);
  return t;
};

/** A blackboard in a frame, with chalk lines. `at` is its center. */
export const Blackboard: React.FC<{at: V3; w: number; h: number; lines: string[]; turn?: number; size?: number; draw?: (c: CanvasRenderingContext2D) => void; legs?: boolean}> = ({at, w, h, lines, turn = 0, size = 0.14, draw, legs}) => {
  const map = paint(`board${w}${h}${lines.join()}`, Math.round(w * 800), Math.round(h * 800), (c) => {
    c.fillStyle = '#2c4a3a';
    c.fillRect(0, 0, w * 800, h * 800);
    const r = random(3);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(225,235,215,${0.03 * r()})`; c.beginPath(); c.ellipse(r() * w * 800, r() * h * 800, 260 * r(), 60 * r(), r(), 0, 7); c.fill(); }
    c.fillStyle = '#eef0e0';
    c.textAlign = 'center';
    c.font = `italic ${size * 800}px Baskerville, serif`;
    lines.forEach((l, i) => c.fillText(l, w * 400, h * 800 * ((i + 1) / (lines.length + 1)) + size * 280));
    draw?.(c);
  });
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <mesh receiveShadow><planeGeometry args={[w, h]} /><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      {[-1, 1].map((s) => <Block key={s} at={[s * (w / 2 + 0.03), 0, 0]} size={[0.07, h + 0.13, 0.06]} color="#8a5a34" />)}{[-1, 1].map((s) => <Block key={s} at={[0, s * (h / 2 + 0.03), 0]} size={[w + 0.13, 0.07, 0.06]} color="#8a5a34" />)}
      <mesh position={[0, 0, -0.02]} castShadow><planeGeometry args={[w, h]} /><Of color="#5a3a24" both /></mesh>
      {legs ? [-1, 1].map((s) => <Block key={s} at={[s * (w / 2 - 0.15), -h / 2 - (at[1] - h / 2) / 2, -0.06]} size={[0.06, at[1] - h / 2 + 0.1, 0.06]} color="#8a5a34" />) : null}
    </group>
  );
};

/** Light that hangs in the air as a soft cone, under a lamp at `at`. */
export const Cone: React.FC<{at: V3; h: number; r: number; color?: string; power?: number}> = ({at, h, r, color = '#ffc878', power = 0.12}) => {
  const material = useMemo(() => new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: {color: {value: new Color()}, power: {value: 0}},
    vertexShader: 'varying vec2 vUv; varying vec3 n, e; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * normal); e = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'varying vec2 vUv; varying vec3 n, e; uniform vec3 color; uniform float power; void main() { gl_FragColor = vec4(color * power * vUv.y * vUv.y * pow(abs(dot(normalize(n), normalize(e))), 1.6), 1.0); }',
  }), []);
  material.uniforms.color.value.set(color);
  material.uniforms.power.value = power;
  return <mesh position={[at[0], at[1] - h / 2, at[2]]} renderOrder={4}><cylinderGeometry args={[0.1, r, h, 40, 1, true]} /><primitive object={material} attach="material" /></mesh>;
};
