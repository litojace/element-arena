/**
 * The Lantern Yard from outside: its low wall with capped pillars, and the
 * Keeper's gate, Inkpurr up on its roof and copies along the wall. In the
 * comic's own stone, tiles and timber (gardens-build.ts, gardens-yard.ts).
 */
import { css, rng, type Ctx } from "../../../../comic/scenery/paint/brush";
import {
  stoneBlock,
  tileRoof,
  timber,
  type Pt,
} from "../../../../comic/scenery/paint/gardens-build";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import {
  CHERRY,
  MAPLE,
  cloudTree,
  ivy,
} from "../../../../comic/scenery/paint/gardens-plants";
import { stoneLantern } from "../../../../comic/scenery/paint/gardens-lanterns";
import {
  lanternPost,
  niche,
} from "../../../../comic/scenery/paint/gardens-yard";
import type { Stand } from "../stand";
import { inkCopy, inkpurrHimself } from "./lit-art";

const rect = (x0: number, y0: number, x1: number, y1: number): Pt[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

/** Courses of stone from x0 to x1 standing on y, tiles along the top. */
function courses(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  h: number,
  seed: number,
) {
  const rows = 4,
    tall = h / rows;
  for (let j = 0; j < rows; j++) {
    const r = rng(seed + j);
    for (let x = x0 - (j % 2) * 12; x < x1;) {
      const next = x + 22 + r() * 18;
      const a = Math.max(x0, x),
        b = Math.min(x1, next);
      if (b > a + 1)
        stoneBlock(
          c,
          rect(a, y - (j + 1) * tall, b, y - j * tall),
          Math.round(x) + j * 9,
          -0.06 - (rows - j) * 0.03,
          0.1,
          1.2,
        );
      x = next;
    }
  }
  tileRoof(c, x0 - 4, x1 + 4, y - h + 5, 14, seed, 0.01);
}

/** A capped pillar of the wall, `h` tall, a small flame in its niche. */
function pillar(c: Ctx, s: Stand, x: number, h: number, seed: number) {
  const half = 14 * s.k;
  stoneBlock(
    c,
    [
      [x - half, s.y - h],
      [x + half, s.y - h],
      [x + half + 1.5, s.y + 2],
      [x - half - 1.5, s.y + 2],
    ],
    seed,
    0.02,
    0.08,
    1.5,
  );
  stoneBlock(
    c,
    [
      [x - half - 4, s.y - h],
      [x, s.y - h - 14 * s.k],
      [x + half + 4, s.y - h],
    ],
    seed + 1,
    0.14,
    0.04,
    1.5,
  );
  s.burner?.light(niche(c, x, s.y - h * 0.42, 5.5 * s.k));
}

/** How far apart the wall's pillars stand. */
const SPAN = 112;

/**
 * The Yard's wall, `spans` of it between pillars, ivy over each; it runs on
 * `joined` past its first pillar, to meet the wall before it.
 */
export function yardWall(c: Ctx, s: Stand, spans: number, joined = 0) {
  const u = s.k,
    span = (spans > 1 ? SPAN : 86) * u,
    half = (span * spans) / 2,
    h = 52 * u;
  courses(c, s.x - half - joined * u, s.x + half, s.y, h, s.seed);
  for (let i = 0; i < spans; i++)
    ivy(
      c,
      s.x - half + span * (i + 0.64),
      s.y - h + 2,
      34 * u,
      40 * u,
      3.2,
      s.seed + i,
    );
  for (let i = joined ? 1 : 0; i <= spans; i++)
    pillar(c, s, s.x - half + i * span, 64 * u, s.seed + i * 2);
}

/** The Yard's gate, the wall either side, its Keeper on the roof. */
export function yardGate(c: Ctx, s: Stand) {
  const u = s.k;
  const at = (dx: number, up: number): [number, number] => [
    s.x + dx * u,
    s.y - up * u,
  ];
  // The night garden's trees, over the wall.
  for (const [dx, h, crown, lean] of [
    [-172, 196, CHERRY, 1],
    [168, 190, MAPLE, -1],
  ] as const)
    cloudTree(c, s.x + dx * u, s.y - 6, h * u, s.seed + dx, crown, lean);
  const wallH = 66 * u;
  for (const side of [-1, 1]) {
    const [a, b] = [s.x + side * 60 * u, s.x + side * 222 * u];
    courses(c, Math.min(a, b), Math.max(a, b), s.y, wallH, s.seed + side * 7);
    ivy(
      c,
      s.x + side * 118 * u,
      s.y - wallH + 2,
      46 * u,
      52 * u,
      3.6,
      s.seed + side,
    );
    pillar(c, s, s.x + side * 148 * u, 82 * u, s.seed + side * 3);
    pillar(c, s, s.x + side * 220 * u, 82 * u, s.seed + side * 5);
  }
  // The gate: its doors, its posts, its roof well over them.
  const doorTop = 124;
  for (let i = 0; i < 6; i++) {
    const [x0, y0] = at(-45 + i * 15, doorTop);
    timber(c, rect(x0, y0, x0 + 15 * u, s.y), 1.4, i % 2 ? 0.06 : -0.04);
  }
  for (const up of [28, 92]) {
    const [x0, y0] = at(-45, up);
    c.fillStyle = css(GARDEN.iron);
    c.fillRect(x0, y0, 90 * u, 5 * u);
  }
  for (const side of [-1, 1]) {
    const [px, py] = at(side * 54, doorTop + 8);
    timber(c, rect(px - 9 * u, py, px + 9 * u, s.y + 2), 1.8, 0.12);
  }
  const [bx, by] = at(-72, doorTop + 14);
  timber(c, rect(bx, by, bx + 144 * u, by + 12 * u), 1.8, 0.1);
  const [ex, ey] = at(-100, doorTop + 8);
  tileRoof(c, ex, ex + 200 * u, ey, 46 * u, s.seed, 0.15);
  // Copies along the wall; Inkpurr itself up on the ridge.
  inkCopy(c, s, at(-148, 92), 0.3 * u, 1, "rest");
  inkCopy(c, s, at(148, 92), 0.3 * u, 7, "up");
  inkCopy(c, s, at(-184, 72), 0.24 * u, 1, "rest");
  inkpurrHimself(c, s, at(0, doorTop + 59), 0.82 * u, [
    at(-72, doorTop + 53),
    at(72, doorTop + 53),
    at(94, doorTop + 10),
    at(-94, doorTop + 10),
  ]);
  // Its two great lanterns before the wall.
  for (const side of [-1, 1]) {
    const [x] = at(side * 104, 0);
    s.burner?.light(lanternPost(c, x, s.y + 6, 132 * u));
    s.burner?.light(
      stoneLantern(c, s.x + side * 186 * u, s.y + 8, 62 * u, s.seed + side),
    );
  }
}
