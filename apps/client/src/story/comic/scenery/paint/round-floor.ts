/**
 * A round floor's stones: rings of slabs about one round stone, lying flat
 * (the Sky Terrace's circle, the high steps' festival ring; chapter 6).
 * Which stone is where, and the joints between them, drawn as lines so they
 * stay clean however flat they lie to the eye.
 */
import { ink, type Ctx } from "./brush";
import { circleOn, onPicture, type FloorPlane } from "./floor-plane";

export interface RoundFloor {
  /** The rings' radii from 0 out, and how many stones lie in each. */
  rings: readonly number[];
  stones: readonly number[];
  /** How far each ring is turned past the one inside it, in turns. */
  turn: number;
}

/** The stone at (gx, gz), and how far across it (0 to 1) along its ring. */
export function stoneAt(f: RoundFloor, gx: number, gz: number) {
  const r = Math.hypot(gx, gz - 1);
  const ring = f.rings.findIndex((q, i) => i > 0 && r < q) - 1;
  if (ring < 0) return;
  const n = f.stones[ring];
  const u = (Math.atan2(gz - 1, gx) / (Math.PI * 2) + 0.5 + ring * f.turn) * n;
  return { ring, r, stone: ((Math.floor(u) % n) + n) % n };
}

/** The floor point `u` stones along a ring, at radius `r`. */
export function onRing(
  f: RoundFloor,
  ring: number,
  u: number,
  r: number,
): [number, number] {
  const a = (u / f.stones[ring] - 0.5 - ring * f.turn) * Math.PI * 2;
  return [Math.cos(a) * r, 1 + Math.sin(a) * r];
}

/** The joints: each ring's edge, and the lines between its stones. */
export function roundJoints(c: Ctx, plane: FloorPlane, f: RoundFloor) {
  f.rings.slice(1).forEach((r, i) => {
    c.beginPath();
    circleOn(plane, 0, 1, r).forEach((p, j) =>
      j ? c.lineTo(...p) : c.moveTo(...p),
    );
    c.closePath();
    ink(c, 2.2, 0.55);
    if (f.stones[i] < 2) return;
    for (let u = 0; u < f.stones[i]; u++) {
      c.beginPath();
      c.moveTo(...onPicture(plane, ...onRing(f, i, u, f.rings[i])));
      c.lineTo(...onPicture(plane, ...onRing(f, i, u, r)));
      ink(c, 2.2, 0.55);
    }
  });
}
