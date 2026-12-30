import * as THREE from "three";
import { stayClear } from "../world/collide";
import { layout } from "../world/layout";
import type { Grasp, Side } from "./hands";
import type { HeroModel } from "./model";
import type { MoodName } from "./moods";
import { Motion } from "./motion";
import type { SoundShape } from "./mouth-shape";
import { Springs } from "./springs";

const SPEED = 4.3,
  RADIUS = 0.34;
const UP = new THREE.Vector3(0, 1, 0);

/** Voltkit in the marsh: where he is, which way he faces, how he moves. */
export class Hero {
  readonly at = new THREE.Vector3(layout.start.x, 0, layout.start.z);
  readonly motion: Motion;
  facing = 0.35;
  /** Seconds he may not walk (the storm's leap, a bump). */
  held = 0;
  private springs: Springs;
  private go = new THREE.Vector3();
  private knock = new THREE.Vector3();
  private aim: { to: THREE.Vector3; left: number } | null = null;
  private mood = 0;
  private charge = 0;
  private stride = 0;
  /** How far his head is turned to the side. */
  private look = 0;

  constructor(
    readonly model: HeroModel,
    private floor: (x: number, z: number) => number,
  ) {
    this.motion = new Motion(model);
    this.springs = new Springs(model, model.look.swings);
    model.face.feel("calm");
  }

  get pace() {
    return this.go.length() / SPEED;
  }

  /** Turns to a spot and keeps to it while an attack lasts. */
  face(to: THREE.Vector3, seconds: number) {
    this.aim = { to, left: seconds };
  }

  /** Where his words go: beside his cheek, on the right of whoever looks from this yaw, or over his crown. */
  mouthpiece(yaw: number) {
    const head = this.model.bones.get("head")!.getWorldPosition(new THREE.Vector3());
    return {
      cheek: head.clone().add(new THREE.Vector3(Math.cos(yaw) * 0.56, 0.5, -Math.sin(yaw) * 0.56)),
      crown: head.setY(head.y + 1),
    };
  }

  hand(side: "R" | "L", into = new THREE.Vector3()) {
    return this.model.bones.get(`hand${side}`)!.getWorldPosition(into);
  }

  heart(into = new THREE.Vector3()) {
    return this.model.bones.get("chest")!.getWorldPosition(into);
  }

  /** Light gathers in him: eyes, bolts and tail. */
  power(k: number) {
    this.charge = Math.max(this.charge, k);
  }

  feel(mood: MoodName, seconds: number) {
    this.model.face.feel(mood);
    this.mood = seconds;
  }

  /** His lips make this sound until the next; null: silent. */
  say(sound: SoundShape | null) {
    this.model.face.say(sound);
  }

  /** What his fingers do, on top of the clip; then they go back to resting, or to fists as he runs. */
  grasp(side: Side | "both", as: Grasp, seconds: number) {
    this.model.hands?.hold(side, as, seconds);
  }

  bump(from: THREE.Vector3, speed: number) {
    this.knock
      .subVectors(this.at, from)
      .setY(0)
      .normalize()
      .multiplyScalar(speed);
    this.held = 0.32;
    this.motion.play("hit");
    this.feel("hurt", 0.55);
    this.grasp("both", "open", 0.45);
    this.model.flash.setRGB(0.9, 0.35, 0.25);
  }

  /** want: which way the player pushes, in the world, up to length 1. True when a foot lands. */
  update(dt: number, want: THREE.Vector3, eye: THREE.Vector3) {
    this.held = Math.max(0, this.held - dt);
    const target =
      this.held > 0 ? new THREE.Vector3() : want.clone().multiplyScalar(SPEED);
    this.go.lerp(target, 1 - Math.exp(-dt * (target.lengthSq() ? 15 : 19)));
    this.knock.multiplyScalar(Math.exp(-dt * 7));
    this.at.addScaledVector(this.go, dt).addScaledVector(this.knock, dt);
    stayClear(this.at, RADIUS);
    this.at.y = this.floor(this.at.x, this.at.z);

    if (this.aim && (this.aim.left -= dt) <= 0) this.aim = null;
    const before = this.facing;
    let to = this.facing;
    if (this.aim)
      to = Math.atan2(this.aim.to.x - this.at.x, this.aim.to.z - this.at.z);
    else if (want.lengthSq() > 0.01 && !this.held)
      to = Math.atan2(want.x, want.z);
    this.facing +=
      turnTo(this.facing, to) * (1 - Math.exp(-dt * (this.aim ? 22 : 13)));

    const { root, bones, face, flash, glow } = this.model;
    root.position.copy(this.at);
    const twist = turnTo(before, this.facing) / Math.max(dt, 0.001);
    root.quaternion.setFromAxisAngle(UP, this.facing);
    this.motion.update(dt, this.pace);
    this.glance(dt, bones.get("head")!, eye);
    // He leans into his turns.
    bones
      .get("chest")!
      .quaternion.premultiply(
        LEAN.setFromAxisAngle(
          AWAY,
          THREE.MathUtils.clamp(twist * 0.018 * this.pace, -0.2, 0.2),
        ),
      );
    root.updateMatrixWorld(true);
    this.springs.update(Math.max(dt, 0.001), this.facing, twist);

    if (this.mood > 0 && (this.mood -= dt) <= 0) face.feel("calm");
    face.update(dt);
    this.model.hands?.update(dt, this.pace);
    flash.multiplyScalar(Math.exp(-dt * 10));
    this.charge *= Math.exp(-dt * 5);
    glow.value = 1 + this.charge * 1.6;

    const was = this.stride;
    this.stride =
      this.pace > 0.35
        ? (this.stride + dt * 3.75 * (0.7 + 0.45 * this.pace)) % 1
        : 0;
    return this.stride < was;
  }

  /** At rest he turns his head towards the player, level: the clips alone say how it tips. */
  private glance(dt: number, head: THREE.Bone, eye: THREE.Vector3) {
    const free = this.motion.doing === null && this.pace < 0.15,
      side = turnTo(
        this.facing,
        Math.atan2(eye.x - this.at.x, eye.z - this.at.z),
      ),
      near = Math.abs(side) < 1.9;
    const yaw =
      free && near ? THREE.MathUtils.clamp(side, -0.75, 0.75) * 0.7 : 0;
    this.look += (yaw - this.look) * (1 - Math.exp(-dt * 6));
    head.quaternion.premultiply(LEAN.setFromAxisAngle(SKY, this.look));
  }
}
// The bones' own axes: y away from the viewer, z up.
const AWAY = new THREE.Vector3(0, 1, 0),
  SKY = new THREE.Vector3(0, 0, 1),
  LEAN = new THREE.Quaternion();

function turnTo(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}
