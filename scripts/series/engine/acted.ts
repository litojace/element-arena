/** What an act does to a body, read without drawing it: which way it leans, how
 *  far it goes. For what follows a body (engine/spring-lag.ts). */
import type {
  MovePart,
  MovePartName,
  MoveStage,
} from "../../../apps/client/src/animation/champion-moves";
import type { Facing } from "../../../apps/client/src/animation/controller";

const PARTS: readonly MovePartName[] = [
  ...(["head", "body", "armL", "armR", "legL", "legR"] as const),
  ...(["tail", "wings", "flame", "ears", "scarf"] as const),
];
const atRest = (): MovePart => ({
  ...{ x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
  setScale(x, y = x) {
    this.scaleX = x;
    this.scaleY = y;
  },
});
export interface Acted {
  /** In rig units, to the picture's right and down. */
  x: number;
  y: number;
  /** In radians, clockwise: all of it, and its head besides. */
  leans: number;
  nods: number;
  /** Only how far all of it is sent, and its legs besides. */
  sent: { x: number; y: number; legs: number };
}
export function acted(
  act: ((s: MoveStage) => void) | undefined,
  facing: Facing,
): Acted {
  const p = Object.fromEntries(
      PARTS.map((name) => [name, atRest()]),
    ) as unknown as MoveStage["p"],
    all = { x: 0, y: 0, leans: 0 };
  act?.({
    ...{ t: 0, calm: false, facing, side: facing === "left" ? -1 : 1, p },
    move(dx, dy) {
      all.x += dx;
      all.y += dy;
    },
    spin(angle) {
      all.leans += angle;
    },
    ...{ squash() {}, mood() {}, shut() {}, fade() {}, accent() {} },
    ...{ sway: () => 0, passed: () => false },
  });
  return {
    x: all.x + p.body.x,
    y: all.y + p.body.y,
    leans: all.leans + p.body.rotation,
    nods: p.head.rotation,
    sent: {
      ...{ x: all.x, y: all.y },
      legs: [p.legL, p.legR].reduce(
        (sum, it) =>
          sum + Math.abs(it.x) + Math.abs(it.y) + Math.abs(it.rotation),
        0,
      ),
    },
  };
}
