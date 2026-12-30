/** The loose end of the box's rope: twisted, along any line, frayed where it
 *  ends. In cm, y down, as an upright drawing about (0, 0). */
import { put, type Picture } from "../../../engine/paint";
import type { DrawsOn } from "../../ep3/cast/roof-actors";
import { penAt } from "../../ep3/props/on-sheet";
import { evenly, rounded, type Pt } from "../../ep3/props/ink-tube";
import { INK } from "../../ep2/kitchen/materials";
import { drawnAt } from "../lake/shore-things";

const HALF = 1.25,
  TWIST = 2.3;
function paintRopeEnd(line: readonly Pt[]): Picture {
  const xs = line.map(([x]) => x),
    ys = line.map(([, y]) => y),
    pad = 7,
    [x, y] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  const area = {
    ...{ x, y },
    ...{ w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y },
  };
  return drawnAt(area, 8, (c) => {
    const spine = evenly(rounded(evenly(line, 60), 8), 240),
      path = new Path2D();
    for (const p of spine) path.lineTo(...p);
    const [ex, ey] = spine[spine.length - 1],
      [bx, by] = spine[spine.length - 8],
      way = Math.atan2(ey - by, ex - bx);
    for (const [color, wide] of [
      [INK, 1.5],
      ["#d9b777", 0.75],
    ] as const) {
      c.strokeStyle = color;
      c.lineWidth = wide;
      for (const turn of [-0.5, -0.22, 0.05, 0.3, 0.56]) {
        c.beginPath();
        c.moveTo(ex, ey);
        c.quadraticCurveTo(
          ex + Math.cos(way + turn * 0.4) * 3,
          ey + Math.sin(way + turn * 0.4) * 3,
          ex + Math.cos(way + turn) * 5.4,
          ey + Math.sin(way + turn) * 5.4,
        );
        c.stroke();
      }
    }
    for (const [color, wide] of [
      [INK, HALF * 2 + 1.4],
      ["#d6b06c", HALF * 2],
    ] as const) {
      c.strokeStyle = color;
      c.lineWidth = wide;
      c.stroke(path);
    }
    let gone = 0;
    c.strokeStyle = "rgba(122,78,34,.85)";
    c.lineWidth = 0.6;
    for (let i = 1; i < spine.length; i++) {
      const [px, py] = spine[i - 1],
        [qx, qy] = spine[i];
      gone += Math.hypot(qx - px, qy - py);
      if (gone < TWIST) continue;
      gone = 0;
      const a = Math.atan2(qy - py, qx - px),
        [ax, ay] = [Math.cos(a), Math.sin(a)];
      c.beginPath();
      c.moveTo(qx - ay * HALF - ax, qy + ax * HALF - ay);
      c.lineTo(qx + ay * HALF + ax, qy - ax * HALF + ay);
      c.stroke();
    }
    drawHitch(c, spine[0]);
  });
}

/** It leaves the box's own rope low at the left corner, on our side: clear of
 *  the face and the mitts of whoever pushes. Down to the ice and along it, from
 *  the middle of the box's foot. It stays so wherever the box stands. */
const LIES: readonly Pt[] = [
  [-26.5, -11],
  [-27.2, -4],
  [-29.5, 3],
  [-35, 6.5],
  [-45, 5.5],
  [-52, 7.5],
];
/** It comes out from under the rope round the box in a half hitch. */
function drawHitch(c: CanvasRenderingContext2D, [x, y]: Pt) {
  const loop = new Path2D();
  loop.ellipse(x, y, 3.6, 2.3, 0.35, 0, 7);
  c.fillStyle = "#c79c56";
  c.fill(loop);
  c.strokeStyle = INK;
  c.lineWidth = 0.75;
  c.stroke(loop);
  c.strokeStyle = "rgba(122,78,34,.85)";
  c.lineWidth = 0.6;
  c.stroke(
    new Path2D(
      `M${x - 1.6} ${y - 1.6}L${x - 0.5} ${y + 2}M${x + 1} ${y - 2}L${x + 2} ${y + 1.6}`,
    ),
  );
}
/** While the box is carried it trails after it. */
const TRAILS: readonly Pt[] = [
  [-26.5, -16],
  [-29, -8],
  [-35, 0],
  [-47, 5],
  [-64, 7],
  [-84, 5],
  [-104, 8],
  [-116, 6],
];
/** Its first stretch goes up with the box, the rest stays on the ice. */
const liftedBy = (rope: readonly Pt[], by: number): Pt[] =>
  rope.map(([x, down], i) => [x, down - by * Math.max(0, 1 - i / 2)]);
let lying: Picture | undefined;
/** The loose end of a box that somebody has at `x`, over all of them: it is on
 *  our side of the box, whose left end is `lifted` so many cm. */
export const looseRope =
  (x: number, how: "lies" | "trails" = "lies", lifted = 0): DrawsOn =>
  ({ c, p }) => {
    c.save();
    penAt(c, p, { x, up: 0 });
    put(
      c,
      how === "lies" && !lifted
        ? ropeAtRest()
        : paintRopeEnd(liftedBy(how === "lies" ? LIES : TRAILS, lifted)),
    );
    c.restore();
  };
/** Pulled taut from the box's right bow to the paws of somebody who hangs on
 *  it, in cm from the middle of the box's foot. */
export const tautRope = (from: Pt, to: Pt): Picture =>
  paintRopeEnd([
    from,
    [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 0.8],
    to,
    // (What hangs out of its paws lies back over its own chest.)
    [to[0] + 7, to[1] - 0.5],
    [to[0] + 14, to[1] + 4],
  ]);
/** And of one that stands alone. */
export const ropeAtRest = () => (lying ??= paintRopeEnd(LIES));
