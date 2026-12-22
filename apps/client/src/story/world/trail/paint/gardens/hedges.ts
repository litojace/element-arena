/** A clipped hedge of the maze, seen from the trail: its face and its top. */
import {
  clamp01,
  css,
  hash01,
  mix,
  rng,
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

/** Leaf clumps standing out of its face: lit on top, dark below. */
function sprigs(
  c: Ctx,
  s: Stand,
  box: { x0: number; x1: number; y0: number; y1: number },
) {
  const r = rng(s.seed + 21);
  for (let i = 0; i < 46; i++) {
    const x = box.x0 + 5 + r() * (box.x1 - box.x0 - 10),
      v = r(),
      y = box.y0 + 5 + v * (box.y1 - box.y0 - 9),
      size = (2.4 + r() * 2.4) * s.k;
    for (const [dy, col, alpha] of [
      [1.2, GARDEN.hedgeDeep, 0.7],
      [0, mix(GARDEN.hedgeLit, GARDEN.hedge, 0.35 + v * 0.5), 0.75],
    ] as const) {
      c.fillStyle = css(col, alpha);
      c.beginPath();
      c.ellipse(x, y + dy * s.k, size, size * 0.7, 0, 0, Math.PI * 2);
      c.ellipse(
        x + size,
        y + dy * s.k + 1,
        size * 0.7,
        size * 0.5,
        0,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }
}

/**
 * Its outline, `w` wide and `h` tall: clipped along the top, its shoulders
 * and sides rounded and lumpy where the leaves have grown since.
 */
function hedgeOutline(s: Stand, w: number, h: number): P[] {
  const round = h * 0.34,
    left = s.x - w / 2,
    right = s.x + w / 2,
    top = s.y - h;
  const run: P[] = [];
  const line = (a: P, b: P, n: number) => {
    for (let i = 0; i < n; i++)
      run.push([
        a[0] + ((b[0] - a[0]) * i) / n,
        a[1] + ((b[1] - a[1]) * i) / n,
      ]);
  };
  const turn = (x: number, y: number, from: number) => {
    for (let i = 0; i < 6; i++) {
      const a = from + (i / 6) * (Math.PI / 2);
      run.push([x + Math.cos(a) * round, y + Math.sin(a) * round]);
    }
  };
  line([left + 2, s.y], [left, top + round], 7);
  turn(left + round, top + round, Math.PI);
  line([left + round, top], [right - round, top], 18);
  turn(right - round, top + round, Math.PI * 1.5);
  line([right, top + round], [right - 2, s.y], 7);
  run.push([right - 2, s.y]);
  return run.map(([x, y], i) => {
    if (y >= s.y) return [x, y];
    return [
      x + (hash01(i, s.seed) - 0.5) * 3.4 * s.k,
      y + (hash01(i, s.seed + 1) - 0.5) * 3 * s.k,
    ];
  });
}

/** `w` wide and `h` tall, cats' eyes looking out of it. */
export function hedgeWall(c: Ctx, s: Stand, w: number, h: number) {
  const x0 = s.x - w / 2,
    top = s.y - h,
    lip = s.y - h * 0.8;
  const edge = hedgeOutline(s, w, h);
  // Leaf tips all along its edge, behind it, so no side is a ruled line.
  for (let i = 1; i < edge.length; i++) {
    const high = clamp01((s.y - edge[i][1]) / h);
    leafEdge(
      c,
      edge[i - 1],
      edge[i],
      4.6 * s.k,
      s.seed + i,
      mix(GARDEN.hedgeDeep, GARDEN.hedgeLit, high * 0.7),
    );
  }
  trace(c, edge);
  c.fillStyle = css(GARDEN.hedge);
  c.fill();
  trace(c, edge);
  // The moon on its clipped top, rolling over into a face dark to its foot.
  leafage(
    c,
    { x: x0 - 4, y: top - 4, w: w + 8, h: h + 6 },
    s.seed,
    6,
    (_, y) => (y < lip ? 0.84 : 0.62 - clamp01((y - lip) / (s.y - lip)) * 0.52),
  );
  sprigs(c, s, { x0: x0 + 6, x1: x0 + w - 6, y0: lip, y1: s.y });
  const e = 0.3 + hash01(s.seed) * 0.4;
  s.burner?.light(catEyes(c, x0 + w * e, s.y - h * 0.42, 6 * s.k));
}
