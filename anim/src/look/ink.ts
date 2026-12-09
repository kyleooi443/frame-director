import {BackSide, Mesh, MeshBasicMaterial, MeshLambertMaterial, type MeshStandardMaterial, type Object3D} from 'three';

// The project look (docs/characters/prompts.md): flat colors lit softly, with a thick, slightly uneven ink outline.
export const INK = '#1e1612';

// Inverted hull: draw the back faces pushed out along the normal. The width wobbles a little, like hand inking.
const outline = (width: number) => {
  const m = new MeshBasicMaterial({color: INK, side: BackSide});
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      transformed += normalize(normal) * ${width.toFixed(4)} * (0.8 + 0.4 * sin(dot(position, vec3(37.0, 23.0, 31.0))));`,
    );
  };
  return m;
};
const THICK = outline(0.011);
const THIN = outline(0.004);

const NONE = /eye|mustache|highlight|strand|hair_part/; // small marks drawn in ink or hair color already
const THIN_PARTS = /lapel|torso_shirt|tie|waistcoat|cuff|collar/; // interior lines

export const applyLook = (root: Object3D) => {
  if (root.userData.look) return;
  root.userData.look = true;
  const meshes: Mesh[] = [];
  root.traverse((o) => {
    if ((o as Mesh).isMesh) meshes.push(o as Mesh);
  });
  for (const m of meshes) {
    m.material = new MeshLambertMaterial({color: (m.material as MeshStandardMaterial).color});
    if (!NONE.test(m.name)) m.add(new Mesh(m.geometry, THIN_PARTS.test(m.name) ? THIN : THICK));
  }
};
