/** The loose end of the box's rope: twisted, along any line, frayed where it
 *  ends. In cm, y down, as an upright drawing about (0, 0). */
import type { Picture } from "../../../engine/paint";
import { evenly, type Pt } from "../../ep3/props/ink-tube";
import { INK } from "../../ep2/kitchen/materials";
import { drawnAt } from "../lake/shore-things";

const HALF = 1.25,
  TWIST = 2.3;
export function paintRopeEnd(line: readonly Pt[]): Picture {
  const xs = line.map(([x]) => x),
    ys = line.map(([, y]) => y),
    pad = 7,
    [x, y] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  const area = {
    ...{ x, y },
    ...{ w: Math.max(...xs) + pad - x, h: Math.max(...ys) + pad - y },
  };
  return drawnAt(area, 8, (c) => {
    const spine = evenly(line, 240),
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
  });
}
