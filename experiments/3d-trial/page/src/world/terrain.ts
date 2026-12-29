import * as THREE from "three";
import { unpacked } from "../assets";
import { toonMaterial } from "../render/toon";
import { layout } from "./layout";

const { land } = layout,
  ROW = land.steps + 1;

/** The ground as blender/marsh/ground.py shaped it: heights and turf on a grid. */
export class Terrain {
  private heights = new Float32Array(ROW * ROW);
  private turf: Uint8Array;
  readonly mesh: THREE.Mesh;

  static async load(picture: THREE.Texture) {
    return new Terrain(await unpacked("land.bin"), picture);
  }

  private constructor(
    raw: ArrayBuffer,
    readonly picture: THREE.Texture,
  ) {
    if (raw.byteLength !== ROW * ROW * 3) throw new Error(`land.bin: ${raw.byteLength} bytes, wanted ${ROW * ROW * 3}`);
    const mm = new Int16Array(raw, 0, ROW * ROW);
    this.heights.forEach((_, i) => (this.heights[i] = mm[i]! / 1000));
    this.turf = new Uint8Array(raw, ROW * ROW * 2);
    this.mesh = new THREE.Mesh(this.geometry(), toonMaterial({ map: picture, rim: 0, warm: 0.15 }));
    this.mesh.receiveShadow = true;
  }

  private read(from: ArrayLike<number>, x: number, z: number) {
    const u = THREE.MathUtils.clamp(((x - land.x) / land.size) * land.steps, 0, land.steps - 0.001),
      v = THREE.MathUtils.clamp(((z - land.z) / land.size) * land.steps, 0, land.steps - 0.001);
    const i = Math.floor(u),
      j = Math.floor(v),
      s = u - i,
      t = v - j,
      at = j * ROW + i;
    return (from[at]! * (1 - s) + from[at + 1]! * s) * (1 - t) + (from[at + ROW]! * (1 - s) + from[at + ROW + 1]! * s) * t;
  }

  height(x: number, z: number) {
    return this.read(this.heights, x, z);
  }

  /** How thick grass grows here, 0 to 1. */
  grass(x: number, z: number) {
    return this.read(this.turf, x, z) / 255;
  }

  /** Heights as a picture, so water knows how deep it is. */
  heightMap() {
    const t = new THREE.DataTexture(Uint16Array.from(this.heights, THREE.DataUtils.toHalfFloat), ROW, ROW, THREE.RedFormat, THREE.HalfFloatType);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }

  private geometry() {
    const pos: number[] = [],
      uv: number[] = [],
      normal: number[] = [],
      index: number[] = [],
      n = new THREE.Vector3(),
      step = land.size / land.steps;
    for (let j = 0; j < ROW; j++)
      for (let i = 0; i < ROW; i++) {
        const x = land.x + i * step,
          z = land.z + j * step;
        pos.push(x, this.heights[j * ROW + i]!, z);
        uv.push(i / land.steps, j / land.steps);
        n.set(this.height(x - step, z) - this.height(x + step, z), step * 2, this.height(x, z - step) - this.height(x, z + step)).normalize();
        normal.push(n.x, n.y, n.z);
      }
    for (let j = 0; j < land.steps; j++)
      for (let i = 0; i < land.steps; i++) {
        const a = j * ROW + i,
          quad = [a, a + 1, a + ROW, a + ROW + 1];
        // Deep under the lake nothing shows.
        if (quad.every((k) => this.heights[k]! < layout.levels.lake - 0.75)) continue;
        index.push(a, a + ROW, a + 1, a + 1, a + ROW, a + ROW + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    return g;
  }
}
