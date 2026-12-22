/**
 * The maze's clipped hedges, seen from the trail: each one's face and its
 * top, and a corner of the maze built of them.
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  rng,
  texture,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import {
  catEyes,
  leafEdge,
  leafage,
  topiaryCat,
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
  const round = Math.min(h * 0.34, w * 0.4, 19 * s.k),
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

/**
 * `w` wide and `h` tall on the picture: `face` of that is its front, the
 * rest its top (long for a hedge running away from us). Cats' eyes look out
 * of it if it is `watched`.
 */
export function hedgeWall(
  c: Ctx,
  s: Stand,
  w: number,
  h: number,
  { face = h * 0.8, watched = true } = {},
) {
  const x0 = s.x - w / 2,
    top = s.y - h,
    lip = s.y - face;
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
    (_, y) => (y < lip ? 0.92 : 0.62 - clamp01((y - lip) / (s.y - lip)) * 0.52),
  );
  sprigs(c, s, { x0: x0 + 6, x1: x0 + w - 6, y0: lip, y1: s.y });
  const e = 0.3 + hash01(s.seed) * 0.4;
  if (watched)
    s.burner?.light(catEyes(c, x0 + w * e, s.y - face * 0.52, 6 * s.k));
}

/** How tall the maze's hedges stand, and how much of that is their face. */
const TALL = 54;
const FACE = 43;
const SHADE = GARDEN.stoneDeep;

/**
 * A corner of the maze, back to front: `x` from its middle, `up` the
 * picture from its foot, how wide, and how far it runs `back` from there to
 * meet the row behind. The way in is the gap in the front row; it turns
 * left and right between them.
 */
const MAZE: readonly {
  x: number;
  up: number;
  w: number;
  back?: number;
  watched?: boolean;
}[] = [
  { x: 0, up: 158, w: 104, watched: true },
  { x: -42, up: 84, w: 24, back: 74 },
  { x: 16, up: 84, w: 80 },
  { x: 43, up: 8, w: 24, back: 76 },
  { x: -23, up: 0, w: 66, watched: true },
];
/** The cat cut from the green, in the maze's front way. */
const MAZE_CAT = { x: -20, up: 50, h: 62 } as const;

/** Pale gravel in the maze's ways, worn into the grass at its edges. */
function ways(c: Ctx, s: Stand) {
  const half = 54 * s.k,
    back = s.y - 160 * s.k,
    front = s.y + 7 * s.k;
  texture(c, s.x - half, back, half * 2, front - back, 1, (x, y) => {
    const edge = Math.min(half - Math.abs(x - s.x), front - y) / s.k;
    const worn = clamp01(
      edge / 9 + (fbm(x / 9, y / 6, s.seed + 31, 3) - 0.5) * 1.6,
    );
    const grit = fbm(x / 2.4, y / 1.8, s.seed + 32, 2) - 0.5;
    return [
      ...mix(GARDEN.cobble, GARDEN.stoneLit, clamp01(0.3 + grit * 1.2)),
      worn * 175,
    ] as [number, number, number, number];
  });
}

/** The maze's corner, a green cat in it or not; turned round with `s.flip`. */
export function hedgeMaze(c: Ctx, s: Stand, { cat = true } = {}) {
  const side = s.flip ? -1 : 1;
  const [bx, by] = [s.x, s.y];
  ways(c, s);
  const piece = (m: (typeof MAZE)[number], i: number) => {
    const foot: P = [bx + m.x * side * s.k, by - m.up * s.k];
    blob(c, foot[0] + 5 * s.k, foot[1], m.w * 0.6 * s.k, 8 * s.k, SHADE, 0.6);
    hedgeWall(
      c,
      {
        ...s,
        x: foot[0],
        y: foot[1],
        seed: s.seed + i * 7,
      },
      m.w * s.k,
      (TALL + (m.back ?? 0)) * s.k,
      { face: FACE * s.k, watched: m.watched ?? false },
    );
  };
  MAZE.slice(0, -1).forEach(piece);
  if (cat)
    topiaryCat(
      c,
      bx + MAZE_CAT.x * side * s.k,
      by - MAZE_CAT.up * s.k,
      MAZE_CAT.h * s.k,
      s.seed,
      side,
    );
  piece(MAZE[MAZE.length - 1], MAZE.length - 1);
}
