import type { Move, MovePart, MovePartName, MoveStage } from "./champion-moves";

/**
 * A champion's entrance or victory played without drawing it, to know where it
 * carries the body: how high the head goes (move-rise.ts), how much room the
 * fighter takes (fighter-box.ts).
 */

/** A body with nothing drawn, for a move to act on. */
const PARTS: MovePartName[] = [
  "head",
  "body",
  "armL",
  "armR",
  "legL",
  "legR",
  "tail",
  "wings",
  "flame",
  "ears",
  "scarf",
];
const part = (): MovePart => ({
  x: 0,
  y: 0,
  rotation: 0,
  scaleX: 0.5,
  scaleY: 0.5,
  setScale() {},
});

/** Where a move has the whole body: shifted (rig units, y down), stretched
 *  about the feet, and leaning (radians). */
export interface BodyPlace {
  dx: number;
  dy: number;
  wide: number;
  tall: number;
  turn: number;
}

/** The body `t` seconds into a move. */
export function bodyAt(move: Move, t: number): BodyPlace {
  const at: BodyPlace = { dx: 0, dy: 0, wide: 1, tall: 1, turn: 0 };
  const stage: MoveStage = {
    t,
    calm: false,
    facing: "down",
    side: 1,
    p: Object.fromEntries(
      PARTS.map((name) => [name, part()]),
    ) as MoveStage["p"],
    move(dx, dy) {
      at.dx += dx;
      at.dy += dy;
    },
    squash(x, y) {
      at.wide *= x;
      at.tall *= y;
    },
    spin: (angle) => void (at.turn += angle),
    mood() {},
    shut() {},
    fade() {},
    sway: (speed, phase = 0) => Math.sin(t * speed + phase),
    passed: () => false,
    accent() {},
  };
  move(stage);
  return at;
}
