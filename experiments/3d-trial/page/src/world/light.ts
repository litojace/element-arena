import * as THREE from "three";
import { lightRig } from "../render/toon";

const REACH = 8.5;

/** The sun, its shadow kept round the hero, and the sky's own soft light. */
export class Daylight {
  readonly sun = new THREE.DirectionalLight("#fff0d2", 2.75);
  readonly sky = new THREE.HemisphereLight("#dcefff", "#c2b173", 1.6);

  constructor() {
    const s = this.sun.shadow;
    this.sun.castShadow = true;
    s.radius = 3.2;
    s.normalBias = 0.028;
    s.bias = -0.0004;
    Object.assign(s.camera, { left: -REACH, right: REACH, top: REACH, bottom: -REACH, near: 1, far: 34 });
    this.sharpness(2048);
  }

  sharpness(size: number) {
    const s = this.sun.shadow;
    if (s.mapSize.x === size) return;
    s.mapSize.set(size, size);
    s.map?.dispose();
    s.map = null;
  }

  /** Whole texels at a time, or shadow edges crawl as he walks. */
  follow(at: THREE.Vector3) {
    const step = (REACH * 2) / this.sun.shadow.mapSize.x,
      x = Math.round(at.x / step) * step,
      z = Math.round(at.z / step) * step;
    this.sun.target.position.set(x, 0, z);
    this.sun.position.copy(lightRig.sun).multiplyScalar(18).add(this.sun.target.position);
  }
}
