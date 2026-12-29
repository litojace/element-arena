import * as THREE from "three";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { toonMaterial } from "../render/toon";
import { layout } from "./layout";
import type { Terrain } from "./terrain";

const BANK = 6;

/** The marsh's sculpted pieces, by name, and one painted material for all. */
export class Pieces {
  readonly material: THREE.MeshLambertMaterial;
  private shapes = new Map<string, THREE.BufferGeometry>();

  constructor(gltf: GLTF, picture: THREE.Texture) {
    this.material = toonMaterial({ map: picture, rim: 0.32, warm: 0.45 });
    gltf.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) this.shapes.set(o.name, (o as THREE.Mesh).geometry);
    });
  }

  make(name: string, material: THREE.Material = this.material) {
    const g = this.shapes.get(name);
    if (!g) throw new Error(`marsh.glb: no piece ${name} in ${[...this.shapes.keys()]}`);
    const m = new THREE.Mesh(g, material);
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  /** Everything that never moves, where the layout puts it. */
  scenery(land: Terrain) {
    const all = new THREE.Group();
    const put = (name: string, x: number, y: number, z: number, turn: number, size = 1) => {
      const m = this.make(name);
      m.position.set(x, y, z);
      m.rotation.y = THREE.MathUtils.degToRad(turn);
      m.scale.setScalar(size);
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      all.add(m);
    };
    for (const p of layout.pieces) put(p.piece, p.x, land.height(p.x, p.z), p.z, p.turn, p.size);
    for (const w of layout.willows) put("willow", w.x, layout.levels.plateau, w.z, w.turn, w.size);
    for (let i = 0; i < 4; i++) put("bank", (i - 1.5) * BANK, 0, layout.field.north, 0);
    for (const s of [-1, 1]) {
      put("rockA", s * 11.7, -0.3, layout.field.north + 0.15, 40 * s, 1.25);
      put("rockB", s * 10.6, -0.15, layout.field.north + 0.55, 130 * s, 1.1);
    }
    return all;
  }
}
