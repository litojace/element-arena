/**
 * The shadow of the box while it is in the air: its own shape as the light over
 * it has it, turning as it turns, on the ground right under it. Softer and
 * paler the higher it is; where it comes down it is the shadow it stands on.
 */
import { noteShade } from "../engine/laid-shades";
import { asLayer } from "../engine/watched-layers";
import type { Studio, BoxPose } from "../engine/studio";
import type { Point } from "../engine/perspective";
import { clamp, mix } from "../engine/time";
import { shadePath } from "./box-in-view";
import { BOX } from "./box-size";
import { FRONT, MIDDLE, seenBox, type BoxView, type Spot3 } from "./box-view";

/** The box as a scene has it in the air. */
export type Flying = Pick<BoxPose, "tip" | "turn" | "view"> & {
  x: number;
  y: number;
};
/** Where it is over, and how the camera sees what lies there. */
export interface Under {
  y: number;
  view: BoxView;
  /** Far up over that height it is small, and grows as the box comes down. */
  shrinks?: boolean;
}
const CORNERS: readonly Spot3[] = [-1, 1].flatMap((across) =>
  [0, BOX.tall + BOX.lid].flatMap((up) =>
    [-1, 1].map((away): Spot3 => [
      across * BOX.half,
      up,
      (away * BOX.deep) / 2,
    ]),
  ),
);
/** Right under what is turned round its middle by `turn` and tipped by `tip`
 *  about its foot. */
const middleOf = ({ x, turn = 0, tip }: Flying) =>
  x +
  MIDDLE *
    (Math.sin(tip) * Math.cos(turn) + (1 - Math.cos(tip)) * -Math.sin(turn));

/** Round all of those: the outermost of them, in their order. */
export function roundAll(points: readonly Point[]): Point[] {
  const inOrder = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
    half = (from: readonly Point[]) => {
      const kept: Point[] = [];
      for (const p of from) {
        const turns = ([ax, ay]: Point, [bx, by]: Point) =>
          (bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax);
        while (kept.length > 1 && turns(kept.at(-2)!, kept.at(-1)!) <= 1e-9)
          kept.pop();
        kept.push(p);
      }
      return kept.slice(0, -1);
    };
  return [...half(inOrder), ...half(inOrder.reverse())];
}
/** Its outline on the ground, from the spot right under its middle. */
export function shadowOf({ tip, turn = 0, view }: Flying, on: BoxView) {
  const { inRoom } = seenBox({ ...FRONT, ...view }),
    ground = seenBox({ ...on, turn: 0, tilt: 0 }),
    roll = tip + turn;
  return roundAll(
    CORNERS.map(([x, y, z]) => {
      const [right, up, away] = inRoom([x, y - MIDDLE, z]);
      return ground.at([right * Math.cos(roll) + up * Math.sin(roll), 0, away]);
    }),
  );
}

/** So high it is as soft and as pale as it gets. */
const HIGH = 230;
const DARK = { down: 0.34, high: 0.24 } as const,
  SOFT = 4;
/** `shown`: 0 while it is still on somebody's head. */
export function drawFlyingShadow(
  { c, shades }: Studio,
  box: Flying,
  under: Under,
  shown = 1,
) {
  if (shown <= 0) return;
  const high = clamp((under.y - box.y) / HIGH),
    small = under.shrinks
      ? clamp(HIGH / Math.max(HIGH, under.y - box.y), 0.35, 1)
      : 1,
    dark = shown * mix(DARK.down, DARK.high, high),
    { a, b } = c.getTransform();
  noteShade(c, shades.laid, {
    ...{ x: middleOf(box), y: under.y, dark },
    wide: BOX.half * small,
  });
  asLayer(c, { name: "the flying box's shade", shade: true }, () => {
    c.save();
    c.translate(middleOf(box) + 2, under.y + 1);
    if (high > 0.01)
      c.filter = `blur(${SOFT * high * small * Math.hypot(a, b)}px)`;
    c.scale(small, small);
    c.fillStyle = `rgba(30,14,6,${dark})`;
    c.fill(shadePath(shadowOf(box, under.view), middleOn(under.view)));
    c.restore();
  });
}
const middleOn = (view: BoxView) =>
  seenBox({ ...view, turn: 0, tilt: 0 }).at([0, 0, 0]);
