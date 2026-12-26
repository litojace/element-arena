/**
 * A picture that goes from one thing to the next in slow, eased moves
 * (plaza-scene.ts CameraMove): the owner's pace, 0.8 s or more each.
 */
import { Eased } from "./orb-camera";
import type { CameraMove, Place } from "./plaza-scene";

/** A move settles in about three of these (s). */
const EASE = 0.4;

export class MoveCamera {
  private x?: Eased;
  private y?: Eased;
  private zoom?: Eased;
  constructor(private moves: CameraMove[]) {}
  look(
    t: number,
    dt: number,
    bodies: Record<string, { x: number; y: number }>,
  ) {
    const move = this.moves.filter((m) => m.at <= t).at(-1) ?? this.moves[0],
      { on, off = [0, 0], zoom = 1 } = move;
    const spots = on.map((o) => (typeof o === "string" ? bodies[o] : null));
    const middle: Place = spots[0]
      ? [
          spots.reduce((s, b) => s + b!.x, 0) / spots.length,
          spots.reduce((s, b) => s + b!.y, 0) / spots.length,
        ]
      : (on as Place);
    const want = [middle[0] + off[0], middle[1] + off[1]];
    this.x ??= new Eased(want[0], EASE);
    this.y ??= new Eased(want[1], EASE);
    this.zoom ??= new Eased(zoom, EASE);
    return {
      over: [this.x.to(want[0], dt), this.y.to(want[1], dt)] as Place,
      zoom: this.zoom.to(zoom, dt),
    };
  }
}
