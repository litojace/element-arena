/**
 * Orb Ball's goals: posts, crossbar and net, cut into slices along the
 * goal's mouth (plaza-scene.ts goalDrawables) so someone in it stands
 * between its posts. Each slice's strands are one path built once and
 * stroked: a net is some sixty lines a slice, and laying them out anew in
 * every frame cost more than drawing them. (Painted pictures of the slices
 * cost more still: docs/orb-ball.md, "What it costs".)
 */
import { PLAZA_PITCH } from "../../../../packages/shared/src/plaza";
import { PLAZA_SCALE } from "./plaza-surround";

/** How deep a goal is, behind its line (px). */
export const GOAL_DEPTH = 46;
export const GOAL_SLICES = 6;

interface GoalSlice {
  /** The mesh, its ribs and long strands, the posts (each a little to the
   * side for its shade and its lit edge), and the crossbar. */
  mesh: Path2D;
  ribs: Path2D;
  posts: Path2D | null;
  bar: Path2D;
}

/** Each goal's slices, laid out the first time it is drawn. */
const made: { left?: GoalSlice[]; right?: GoalSlice[] } = {};
const slicesOf = (left: boolean, n: number) =>
  (made[left ? "left" : "right"] ??= Array.from({ length: n }, (_, i) =>
    layOut(left, i, n),
  ));

function layOut(left: boolean, i: number, n: number): GoalSlice {
  const { gy0: y0, gy1: y1, x0, x1 } = PLAZA_PITCH,
    x = left ? x0 : x1,
    d = left ? -GOAL_DEPTH : GOAL_DEPTH,
    hgt = PLAZA_SCALE.goal,
    ya = y0 + ((y1 - y0) * i) / n,
    yb = y0 + ((y1 - y0) * (i + 1)) / n,
    last = i === n - 1;
  // The mesh: strands across the back and the roof every 8 px.
  const mesh = new Path2D();
  for (let yy = Math.ceil(ya / 8) * 8; yy < yb; yy += 8) {
    mesh.moveTo(x, yy - hgt);
    mesh.lineTo(x + d, yy - hgt * 0.6);
    mesh.lineTo(x + d, yy);
  }
  for (let k = 1; k < 8; k++) {
    const hh = (hgt * 0.6 * k) / 8;
    mesh.moveTo(x + d, ya - hh);
    mesh.lineTo(x + d, yb - hh);
  }
  for (let k = 1; k < 4; k++) {
    const t = k / 4;
    mesh.moveTo(x + d * t, ya - hgt + hgt * 0.4 * t);
    mesh.lineTo(x + d * t, yb - hgt + hgt * 0.4 * t);
  }
  const ribs = new Path2D();
  // The net's rib at this slice's far edge (and the last one's near edge).
  for (const yy of last ? [ya, yb] : [ya]) {
    ribs.moveTo(x, yy - hgt);
    ribs.lineTo(x + d, yy - hgt * 0.6);
    ribs.lineTo(x + d, yy);
  }
  // The net's long strands along this slice, at the back and the top.
  for (let k = 0; k <= 4; k++) {
    const hh = (hgt * k) / 4;
    ribs.moveTo(x, ya - hh);
    ribs.lineTo(x, yb - hh);
  }
  ribs.moveTo(x + d, ya - hgt * 0.6);
  ribs.lineTo(x + d, yb - hgt * 0.6);
  ribs.moveTo(x + d, ya);
  ribs.lineTo(x + d, yb);
  const posts = i === 0 || last ? new Path2D() : null;
  for (const y of [...(i === 0 ? [y0] : []), ...(last ? [y1] : [])]) {
    posts!.moveTo(x, y);
    posts!.lineTo(x, y - hgt);
  }
  const bar = new Path2D();
  bar.moveTo(x, ya - hgt);
  bar.lineTo(x, yb - hgt);
  return { mesh, ribs, posts, bar };
}

/** Draw slice `i` of the GOAL_SLICES, from `ya` to `yb`, where it stands in
 * the Plaza. */
export function drawGoalSlice(
  g: CanvasRenderingContext2D,
  left: boolean,
  i: number,
  ya: number,
  yb: number,
) {
  const { mesh, ribs, posts, bar } = slicesOf(left, GOAL_SLICES)[i];
  // The net's light shadow on the grass inside the goal.
  g.fillStyle = "rgba(40,100,50,.14)";
  g.fillRect(
    left ? PLAZA_PITCH.x0 - GOAL_DEPTH : PLAZA_PITCH.x1,
    ya,
    GOAL_DEPTH,
    yb - ya,
  );
  g.strokeStyle = "rgba(255,255,255,.32)";
  g.lineWidth = 0.8;
  g.stroke(mesh);
  g.strokeStyle = "rgba(255,255,255,.55)";
  g.lineWidth = 1;
  g.stroke(ribs);
  // The posts: white, with a grey shaded side and a lit edge.
  if (posts) {
    g.lineCap = "round";
    let at = 0;
    for (const [w, c, dx] of [
      [6, "#b9c2cc", 0.8],
      [4.6, "#ffffff", 0],
      [1.4, "#ffffff", -1.4],
    ] as const) {
      g.translate(dx - at, 0);
      at = dx;
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke(posts);
    }
    g.translate(-at, 0);
  }
  // The crossbar, in the team's colour.
  g.lineCap = "butt";
  g.strokeStyle = left ? "#5ab0ff" : "#ff5d6c";
  g.lineWidth = 6;
  g.stroke(bar);
}
