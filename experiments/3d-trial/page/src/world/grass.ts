import * as THREE from "three";
import { toonMaterial } from "../render/toon";
import { dice, layout } from "./layout";
import { WIND, windUniforms } from "./moment";
import type { Terrain } from "./terrain";

const CELLS = 8,
  /** Tufts on a square metre of the thickest turf, at the highest level. */
  THICK = 46;

/** One tuft: five bent blades. x, y, z of each corner, and how far up its blade it is. */
function tuft() {
  const roll = dice(3),
    pos: number[] = [],
    up: number[] = [],
    index: number[] = [];
  for (let b = 0; b < 5; b++) {
    const a = (b / 5) * Math.PI * 2 + roll(),
      out = 0.035 + 0.05 * roll(),
      lean = 0.16 + 0.34 * roll(),
      tall = 0.62 + 0.38 * roll(),
      wide = 0.075 + 0.03 * roll(),
      [c, s] = [Math.cos(a), Math.sin(a)],
      at = pos.length / 3;
    for (const [side, h] of [[-1, 0], [1, 0], [-0.8, 0.5], [0.8, 0.5], [0, 1]] as const) {
      const r = out + lean * h * h;
      pos.push(c * r - s * side * wide, h * tall, s * r + c * side * wide);
      up.push(h);
    }
    index.push(at, at + 1, at + 2, at + 2, at + 1, at + 3, at + 2, at + 3, at + 4);
  }
  return { pos, up, index };
}

/** Grass that takes its colour from the painted ground, sways, and parts for the hero. */
export class Grass {
  readonly group = new THREE.Group();
  private cells: { mesh: THREE.Mesh; all: number }[] = [];

  constructor(land: Terrain) {
    const material = toonMaterial({
      side: THREE.DoubleSide,
      leaf: true,
      rim: 0,
      warm: 0.1,
      uniforms: { ...windUniforms, groundMap: { value: land.picture }, landAt: { value: new THREE.Vector3(layout.land.x, layout.land.z, layout.land.size) } },
      vertexHead: `attribute float up; attribute vec4 at; attribute vec2 look;
uniform sampler2D groundMap; uniform vec3 landAt; varying vec3 vTurf;${WIND}`,
      vertexBody: /* glsl */ `
	{
		float c = cos( at.w ), s = sin( at.w );
		vec3 p = vec3( c * position.x - s * position.z, position.y, s * position.x + c * position.z ) * look.x;
		float h2 = up * up;
		vec2 push = wind( at.xz ) * 0.055 + blown( at.xz ) * 0.16;
		vec2 away = at.xz - heroAt.xz;
		float near = 1.0 - smoothstep( 0.18, 0.62, length( away ) );
		push += normalize( away + 0.0001 ) * near * 0.24;
		p.xz += push * h2 * ( look.x * 3.2 );
		p.y *= 1.0 - 0.55 * near * up;
		transformed = p + at.xyz;
		vec3 paint = textureLod( groundMap, ( at.xz - landAt.xy ) / landAt.z, 3.0 ).rgb;
		vTurf = paint * mix( 0.62, 1.34, up ) * look.y + vec3( 0.05, 0.045, 0.0 ) * h2;
	}`,
      fragmentHead: "varying vec3 vTurf;",
      colorBody: "diffuseColor.rgb = vTurf;",
    });
    const blade = tuft(),
      roll = dice(77),
      size = layout.land.size / CELLS;
    for (let j = 0; j < CELLS; j++)
      for (let i = 0; i < CELLS; i++) {
        const at: number[] = [],
          look: number[] = [],
          x0 = layout.land.x + i * size,
          z0 = layout.land.z + j * size;
        for (let k = 0; k < THICK * size * size; k++) {
          const x = x0 + roll() * size,
            z = z0 + roll() * size,
            turf = land.grass(x, z),
            keep = roll();
          if (turf < 0.06 || keep > turf * 1.7) continue;
          const plateau = z < layout.field.north + 0.12;
          at.push(x, (plateau ? Math.max(land.height(x, z), layout.levels.plateau - 0.03) : land.height(x, z)) - 0.01, z, roll() * 6.283);
          look.push((0.12 + 0.17 * turf + 0.05 * roll()) * (plateau ? 1.25 : 1), 0.86 + 0.28 * roll());
        }
        if (!at.length) continue;
        const g = new THREE.InstancedBufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(blade.pos, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(blade.up.flatMap(() => [0, 1, 0]), 3));
        g.setAttribute("up", new THREE.Float32BufferAttribute(blade.up, 1));
        g.setIndex(blade.index);
        g.setAttribute("at", new THREE.InstancedBufferAttribute(new Float32Array(at), 4));
        g.setAttribute("look", new THREE.InstancedBufferAttribute(new Float32Array(look), 2));
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 + size / 2, 0.5, z0 + size / 2), size * 0.71 + 0.9);
        const mesh = new THREE.Mesh(g, material);
        mesh.receiveShadow = true;
        this.group.add(mesh);
        this.cells.push({ mesh, all: at.length / 4 });
      }
  }

  /** 0 to 1: how much of the turf is drawn. */
  thickness(k: number) {
    for (const c of this.cells) (c.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.round(c.all * k);
  }
}
