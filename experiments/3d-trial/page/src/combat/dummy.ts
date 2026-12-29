import * as THREE from "three";
import { outlineMaterial, toonMaterial } from "../render/toon";
import type { Spot } from "../world/layout";
import type { Pieces } from "../world/pieces";

const FULL = 120,
  DOWN = 1.45;

/** A straw training dummy on a springy post: it rocks, spins, goes down, and gets back up. */
export class Dummy {
  readonly root = new THREE.Group();
  readonly body = new THREE.Group();
  hp = FULL;
  readonly full = FULL;
  down = 0;
  stunned = 0;
  private lean = new THREE.Vector2();
  private leanSpeed = new THREE.Vector2();
  private fallen = new THREE.Vector2();
  private squash = 0;
  private squashSpeed = 0;
  private turn: number;
  private twist = 0;
  private twistSpeed = 0;
  private flash: THREE.Color;

  constructor(pieces: Pieces, spot: Spot, floor: number, ink: { value: number }) {
    const base = pieces.make("dummyBase"),
      skin = toonMaterial({ map: pieces.material.map, rim: 0.4, warm: 0.5 }),
      shape = pieces.make("dummyBody", skin),
      shell = new THREE.Mesh(withInk(shape.geometry), outlineMaterial(pieces.material.map, ink));
    this.flash = skin.userData.uniforms.flash.value as THREE.Color;
    this.body.add(shape, shell);
    this.root.add(base, this.body);
    this.root.position.set(spot.x, floor, spot.z);
    this.turn = THREE.MathUtils.degToRad(spot.turn);
    base.rotation.y = this.turn;
  }

  /** The middle of the sack, where shots land. */
  heart(into = new THREE.Vector3()) {
    return this.body.localToWorld(into.set(0, 0.95, 0));
  }

  /** Takes a blow from a direction. True if it was the one that knocked it down. */
  hit(damage: number, from: THREE.Vector3, force: number, stun = 0) {
    const way = new THREE.Vector2(this.root.position.x - from.x, this.root.position.z - from.z).normalize();
    this.leanSpeed.addScaledVector(way, force * 5.2);
    this.squashSpeed -= force * 3.4;
    this.twistSpeed += force * 4 * (Math.random() < 0.5 ? -1 : 1);
    this.flash.setRGB(0.85, 0.72, 0.42).multiplyScalar(0.55 + 0.35 * force);
    this.stunned = Math.max(this.stunned, stun);
    this.hp = Math.max(0, this.hp - damage);
    if (this.hp || this.down) return false;
    this.down = 2.6;
    this.fallen.copy(way).multiplyScalar(DOWN);
    return true;
  }

  /** Whirls round once, arms out. */
  whirl() {
    this.twistSpeed += 15 * Math.sign(this.twistSpeed || 1);
  }

  /** True on the frame it stands up again. */
  update(dt: number) {
    let up = false;
    if (this.down > 0 && (this.down -= dt) <= 0) {
      this.down = 0;
      this.hp = FULL;
      this.squashSpeed = 5;
      up = true;
    }
    this.stunned = Math.max(0, this.stunned - dt);
    const rest = this.down > 0 ? this.fallen : ZERO,
      stiff = this.down > 0 ? 70 : 120,
      damp = this.down > 0 ? 7.5 : 4.6,
      steps = Math.ceil(dt / 0.008),
      h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.leanSpeed.addScaledVector(this.lean, -stiff * h).addScaledVector(rest, stiff * h).multiplyScalar(Math.exp(-damp * h));
      this.lean.addScaledVector(this.leanSpeed, h);
      this.squashSpeed = (this.squashSpeed - this.squash * 320 * h) * Math.exp(-11 * h);
      this.squash += this.squashSpeed * h;
      this.twistSpeed = (this.twistSpeed - this.twist * 26 * h) * Math.exp(-2.6 * h);
      this.twist += this.twistSpeed * h;
    }
    // It never goes through the ground.
    const l = this.lean.length();
    if (l > DOWN) {
      this.lean.multiplyScalar(DOWN / l);
      this.leanSpeed.multiplyScalar(-0.3);
    }
    const shiver = this.stunned > 0 ? Math.sin(this.stunned * 95) * 0.03 : 0;
    this.body.quaternion.setFromAxisAngle(new THREE.Vector3(this.lean.y, 0, -this.lean.x).normalize(), this.lean.length());
    this.body.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(UP, this.turn + this.twist + shiver));
    this.body.position.y = 0.09;
    const s = THREE.MathUtils.clamp(this.squash, -0.28, 0.28);
    this.body.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5);
    this.flash.multiplyScalar(Math.exp(-dt * 11));
    return up;
  }
}
const ZERO = new THREE.Vector2(),
  UP = new THREE.Vector3(0, 1, 0);

/** The outline's width, which only the hero's own mesh carries. */
function withInk(shape: THREE.BufferGeometry) {
  const g = shape.clone(),
    n = g.getAttribute("position").count;
  g.setAttribute("uv1", new THREE.Float32BufferAttribute(new Float32Array(n * 2).fill(1), 2));
  return g;
}
