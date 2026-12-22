/** A clipped hedge of the maze, seen from the trail: its face and its top. */
import {
  css,
  hash01,
  ink,
  mix,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import {
  catEyes,
  leafEdge,
  leafage,
} from "../../../../comic/scenery/paint/gardens-plants";
import type { Stand } from "../stand";

type P = readonly [number, number];

/** `w` wide and `h` tall, cats' eyes looking out of it. */
export function hedgeWall(c: Ctx, s: Stand, w: number, h: number) {
  const x0 = s.x - w / 2,
    x1 = s.x + w / 2,
    lip = s.y - h * 0.78,
    back = s.y - h,
    inset = w * 0.05;
  const face = (pts: readonly P[], light: (v: number) => number, k: number) => {
    const ys = pts.map((p) => p[1]);
    const y = Math.min(...ys),
      tall = Math.max(...ys) - y;
    trace(c, pts);
    c.fillStyle = css(GARDEN.hedge);
    c.fill();
    trace(c, pts);
    leafage(c, { x: x0, y, w, h: tall }, s.seed + k, 6, (_, py) =>
      light((py - y) / tall),
    );
    trace(c, pts);
    ink(c, 1.5, 0.5);
  };
  // The front, dark to its foot; the top, silver.
  face(
    [
      [x0, s.y],
      [x1, s.y],
      [x1, lip],
      [x0, lip],
    ],
    (v) => 0.5 - v * 0.42,
    2,
  );
  face(
    [
      [x0, lip],
      [x1, lip],
      [x1 - inset, back],
      [x0 + inset, back],
    ],
    () => 0.86,
    3,
  );
  leafEdge(
    c,
    [x0, lip],
    [x1, lip],
    5,
    s.seed,
    mix(GARDEN.hedgeLit, GARDEN.hedge, 0.35),
  );
  const e = 0.3 + hash01(s.seed) * 0.4;
  s.burner?.light(catEyes(c, x0 + w * e, s.y - h * 0.42, 6 * s.k));
}
