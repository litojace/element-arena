import * as THREE from "three";

const TAU = Math.PI / 180;

/** Degrees the camera looks down: as today, or lower, so that more of his face shows. */
export const HEIGHTS = { usual: 43, low: 34 } as const;
export type Height = keyof typeof HEIGHTS;
const FAR = 11.6;
/** For a chat: near, and almost level with his eyes. */
const CLOSE = { far: 5, pitch: 13 * TAU };

/** The slanted view over his shoulder: follows, turns with a drag, feels a blow. */
export class View {
  readonly camera = new THREE.PerspectiveCamera(30, 1, 0.5, 220);
  yaw = 0;
  pitch = HEIGHTS.low * TAU;
  height: Height = "low";
  far = FAR;
  private want = { yaw: 0, pitch: HEIGHTS.low * TAU, far: FAR };
  private at = new THREE.Vector3();
  private shake = 0;
  private kick = 0;
  private clock = 0;

  size(width: number, height: number) {
    this.camera.aspect = width / height;
    // A tall window sees as much ground across as a wide one.
    this.camera.fov = this.camera.aspect > 1.3 ? 30 : Math.min(62, 30 * (1.3 / this.camera.aspect));
    this.camera.updateProjectionMatrix();
  }

  turn(dx: number, dy: number) {
    this.want.yaw -= dx;
    this.want.pitch = THREE.MathUtils.clamp(this.want.pitch + dy, 14 * TAU, 72 * TAU);
  }

  zoom(k: number) {
    this.want.far = THREE.MathUtils.clamp(this.want.far * k, 5, 17);
  }

  /** From now on it stands this high, and comes back here. */
  stand(height: Height) {
    this.height = height;
    this.want.pitch = HEIGHTS[height] * TAU;
  }

  /** Near him for a chat, or back where it stood. */
  close(yes: boolean) {
    this.want.far = yes ? CLOSE.far : FAR;
    this.want.pitch = yes ? CLOSE.pitch : HEIGHTS[this.height] * TAU;
  }

  reset() {
    this.want.yaw = Math.round(this.want.yaw / (Math.PI * 2)) * Math.PI * 2;
    this.close(false);
  }

  punch(k: number) {
    this.shake = Math.min(1, Math.max(this.shake, k));
    this.kick = Math.min(1, this.kick + k);
  }

  snap(at: THREE.Vector3) {
    this.at.copy(at);
    Object.assign(this, this.want);
  }

  update(dt: number, hero: THREE.Vector3, ahead: THREE.Vector3) {
    this.clock += dt;
    const k = 1 - Math.exp(-dt * 12);
    this.yaw += (this.want.yaw - this.yaw) * k;
    this.pitch += (this.want.pitch - this.pitch) * k;
    this.far += (this.want.far - this.far) * k;
    this.at.lerp(hero.clone().addScaledVector(ahead, 0.55), 1 - Math.exp(-dt * 7));
    this.shake *= Math.exp(-dt * 6.5);
    this.kick *= Math.exp(-dt * 9);
    const s = this.shake * this.shake * 0.35 + this.shake * 0.05,
      t = this.clock * 31,
      far = this.far * (1 - this.kick * 0.045),
      look = this.at.clone().add(new THREE.Vector3(0, 0.75, 0)),
      flat = Math.cos(this.pitch) * far;
    look.x += Math.sin(t) * s;
    look.y += Math.sin(t * 1.3 + 2) * s;
    this.camera.position.set(look.x + Math.sin(this.yaw) * flat, Math.max(0.45, look.y + Math.sin(this.pitch) * far), look.z + Math.cos(this.yaw) * flat);
    this.camera.lookAt(look);
    this.camera.rotateZ(Math.sin(t * 0.9 + 1) * s * 0.05);
    this.camera.updateMatrixWorld();
  }
}
