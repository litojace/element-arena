import type { Heading } from "../../hub-art/animals/heading";

/**
 * Which way an animal faces, one of eight, and turning from one to the next
 * by way of those between, as a body does.
 */
export interface Facing {
  heading: Heading;
  face: 1 | -1;
}
/** Clockwise from the right, as seen on the screen. */
const ROUND: readonly Facing[] = [
  { heading: "side", face: 1 },
  { heading: "frontSide", face: 1 },
  { heading: "front", face: 1 },
  { heading: "frontSide", face: -1 },
  { heading: "side", face: -1 },
  { heading: "backSide", face: -1 },
  { heading: "back", face: 1 },
  { heading: "backSide", face: 1 },
];
const EIGHTH = Math.PI / 4;
/** Seconds on each of the eight as it turns. */
const STEP_S = 0.085;
/** It keeps the way it faces until the new one is this much nearer, so a
 *  walk between two of them doesn't flicker. */
const STICK = 0.16;
/** The ground is seen from above: up and down the screen looks shorter. */
const SEEN = 1.3;

export class Turner {
  private at = 0;
  private wants = 0;
  private held = 0;

  /** Turn toward a point this far off; no point, no change. */
  toward(dx: number, dy: number) {
    if (Math.hypot(dx, dy) < 0.01) return;
    const a = Math.atan2(dy * SEEN, dx) / EIGHTH,
      off = Math.abs(((a - this.wants + 12) % 8) - 4);
    if (off > 0.5 + STICK) this.wants = (Math.round(a) + 8) % 8;
  }
  /** Turn side on, for what it can only do so. */
  sideways(face: 1 | -1) {
    this.wants = face > 0 ? 0 : 4;
  }
  step(dt: number) {
    if (this.at === this.wants) {
      this.held = 0;
      return;
    }
    this.held += dt;
    while (this.held >= STEP_S && this.at !== this.wants) {
      this.held -= STEP_S;
      const way = (this.wants - this.at + 8) % 8;
      this.at = (this.at + (way <= 4 ? 1 : 7)) % 8;
    }
  }
  /** Facing where it means to. */
  get there() {
    return this.at === this.wants;
  }
  get now(): Facing {
    return ROUND[this.at];
  }
  /** Which side it has to us, for a pose drawn side on. */
  get side(): 1 | -1 {
    return ROUND[this.at].face;
  }
}
