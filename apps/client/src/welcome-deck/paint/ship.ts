/**
 * The ship herself, wider and taller than any screen: the main deck with its
 * rail, the upper deck on the left where she is steered, and the mast on the
 * right. What someone stands behind is a picture of its own (stations.ts).
 */
import { FRAME } from "../../story/comic/scenery/vale-frame";
import type { Ctx } from "../../story/comic/scenery/paint/brush";
import { balloon, rope } from "../../story/comic/scenery/paint/heights-balloon";
import {
  barrel,
  coil,
  crate,
} from "../../story/comic/scenery/paint/heights-cargo";
import { form, solid } from "../../story/comic/scenery/paint/heights-form";
import { planks } from "../../story/comic/scenery/paint/heights-planks";
import {
  along,
  RAIL_UP,
  railing,
  railPoint,
  type Rail,
} from "../../story/comic/scenery/paint/heights-rail";
import {
  scaleAt,
  seen,
  type Point3,
  type View,
} from "../../story/comic/scenery/paint/heights-view";
import { BALLOON, FLOOR } from "../layout";
import {
  C,
  cord,
  footShade,
  gleam,
  LIGHT,
  line,
  oval,
  px,
  py,
  slab,
  studs,
  UNIT,
} from "./deck-pen";

/** The scenery's own camera: 0.95 m over the main deck. */
const VIEW: View = { x: FRAME.w / 2, eye: 0.95, focal: 1200 };
/** How high the upper deck is, and that deck's own view (its floor at 0). */
const UPPER = { high: 0.82, near: 4.6, away: 6.2, right: -1.9 };
const UPPER_VIEW: View = { ...VIEW, eye: VIEW.eye - UPPER.high };
const FAR = 7.2;
/** Below the bottom of the picture. */
const FOOT = FRAME.h * 1.4;

const steps = (from: number, to: number, by: number) =>
  Array.from(
    { length: Math.floor((to - from) / by) + 1 },
    (_, i) => from + i * by,
  );
/** A straight rail across the view, `s` in metres. */
const across = (
  view: View,
  away: number,
  from: number,
  to: number,
  posts: number[],
): Rail => ({
  view,
  at: (s, out = 0): Point3 => [s, 0, away + out],
  from,
  to,
  balusters: steps(from + 0.1, to - 0.05, 0.225),
  posts,
});
const BACK_RAIL = across(VIEW, FAR, -9, 9, [-0.95, 0.35, 1.65, 4.6, 6.4]);
const UPPER_RAIL = across(UPPER_VIEW, UPPER.away, -8, UPPER.right, [
  -5.6,
  -3.9,
  -2.6,
  UPPER.right,
]);

export function ship(c: Ctx) {
  for (const s of [-0.95, 4.6]) stay(c, railPoint(BACK_RAIL, s, RAIL_UP), s);
  mainDeck(c);
  railing(c, BACK_RAIL, LIGHT);
  cargo(c);
  mast(c);
  hammockPost(c);
  upperDeck(c);
}

/** A rope up to the balloon, leaning in to where it is made fast. */
function stay(c: Ctx, [x, y]: readonly [number, number], s: number) {
  rope(c, [x - Math.sign(s) * 150, -FRAME.h], [x, y], 5, LIGHT);
}

function mainDeck(c: Ctx) {
  planks(
    c,
    {
      view: VIEW,
      floor: [...along(BACK_RAIL, 0, 0), [FRAME.w + 400, FOOT], [-400, FOOT]],
      box: { x: px(-560), y: 640, w: 1120 * UNIT, h: FOOT - 640 },
      far: FAR,
      wide: 0.31,
      rows: 20,
      from: -12,
      to: 12,
      joints: -11,
    },
    LIGHT,
  );
}

/** What lies along the back rail. */
function cargo(c: Ctx) {
  crate(
    c,
    VIEW,
    { across: -0.1, away: 6.3, w: 0.62, h: 0.4, deep: 0.4 },
    LIGHT,
  );
  coil(c, px(66), py(92), 40 * UNIT, LIGHT);
  const [x, y] = seen(VIEW, [5.0, 0, 6.3]);
  barrel(c, x, y, 0.62 * scaleAt(VIEW, 6.3), LIGHT);
}

/** The upper deck: its floor, the rail behind, its front with a door. */
function upperDeck(c: Ctx) {
  const corner = (x: number, up: number, away: number) =>
    seen(VIEW, [x, up, away]);
  const { high, near, away, right } = UPPER;
  // The end that faces the middle of the ship.
  solid(
    c,
    [
      corner(right, high, near),
      corner(right, high, away),
      corner(right, 0, away),
      corner(right, 0, near),
    ],
    C.woodLit,
    LIGHT,
    { wood: 0, grain: 0.9, seed: 24, line: 2.4, round: 0.4 },
  );
  railing(c, UPPER_RAIL, LIGHT);
  planks(
    c,
    {
      view: UPPER_VIEW,
      floor: [
        corner(-9, high, away),
        corner(right, high, away),
        corner(right, high, near),
        corner(-9, high, near),
      ],
      box: { x: px(-560), y: py(168), w: 420 * UNIT, h: 20 * UNIT },
      far: away,
      wide: 0.27,
      rows: 6,
      from: -9,
      to: right,
      joints: -8.6,
    },
    LIGHT,
  );
  bulkhead(c);
  staff(c);
}

/** The pennant's staff, at the end of the upper deck. */
function staff(c: Ctx) {
  slab(c, -234, 158, 3.6, 138, C.woodLit, { wood: "upright", line: 2.2 });
  slab(c, -237, 156, 9.6, 5, C.gold, { line: 1.8, grain: 0.2 });
  oval(c, -232.2, 297, 3.4, 3.4, C.gold, { line: 2, grain: 0.1 });
}

/** The wall under the upper deck: boards, a gold-edged lip, a door, lights. */
function bulkhead(c: Ctx) {
  const right = -215,
    foot = 64.5,
    top = 155;
  slab(
    c,
    -556,
    foot,
    right + 556,
    top - foot,
    C.wood,
    { wood: "upright", grain: 0.9, seed: 25, line: 2.6, round: 0.3 },
    0,
  );
  for (let x = right - 15; x > -556; x -= 15)
    line(
      c,
      [
        [x, foot + 2],
        [x, top - 8],
      ],
      1.8,
      0.45,
    );
  slab(c, -556, foot, right + 556, 5, C.woodDeep, {
    wood: 0,
    line: 2,
    round: 0.3,
  });
  // Its lip, over the wall, with a gold line under it.
  slab(c, -556, top - 7, right + 559, 8, C.woodLit, {
    wood: 0,
    grain: 0.8,
    line: 2.6,
    round: 0.3,
    seed: 26,
  });
  slab(c, -556, top - 9.6, right + 557, 3, C.gold, { line: 1.8, grain: 0.2 });
  door(c, -279, foot);
  for (const x of [-452, -404, -318]) porthole(c, x, 128);
}

function door(c: Ctx, x: number, foot: number) {
  const arch = (grow: number, col = C.goldDeep, seed = 27) => {
    const w = 15 + grow,
      h = 34 + grow;
    return {
      path: (p: Ctx) => {
        p.beginPath();
        p.moveTo(px(x - w), py(foot));
        p.lineTo(px(x - w), py(foot + h - 8));
        p.quadraticCurveTo(
          px(x - w),
          py(foot + h + 6),
          px(x),
          py(foot + h + 6),
        );
        p.quadraticCurveTo(
          px(x + w),
          py(foot + h + 6),
          px(x + w),
          py(foot + h - 8),
        );
        p.lineTo(px(x + w), py(foot));
        p.closePath();
      },
      box: { x: px(x - w), y: py(foot + h + 6), w: w * 2 * UNIT, h: h * UNIT },
      col,
      seed,
    };
  };
  for (const a of [arch(3), arch(0, C.cloth.rose, 28)]) {
    c.save();
    a.path(c);
    c.restore();
    shapeOf(c, a);
  }
  for (const k of [-7.5, 0, 7.5])
    line(
      c,
      [
        [x + k, foot],
        [x + k, foot + 36],
      ],
      1.6,
      0.4,
    );
  studs(c, [[x + 10, foot + 18]], 1.7);
}
type Arch = {
  path: (p: Ctx) => void;
  box: { x: number; y: number; w: number; h: number };
  col: typeof C.wood;
  seed: number;
};
const shapeOf = (c: Ctx, { path, box, col, seed }: Arch) =>
  form(c, path, box, col, LIGHT, { line: 2.4, wood: "upright", seed });

function porthole(c: Ctx, x: number, up: number) {
  oval(c, x, up, 12, 12, C.gold, { line: 2.6, grain: 0.2 });
  oval(c, x, up, 8.6, 8.6, C.cloth.sky, { line: 2, grain: 0.15 });
  gleam(
    c,
    [
      [x + 1, up + 6],
      [x + 5.4, up + 1.6],
    ],
    3,
  );
  studs(
    c,
    [45, 135, 225, 315].map((a) => {
      const r = (a * Math.PI) / 180;
      return [x + Math.cos(r) * 10.3, up + Math.sin(r) * 10.3] as const;
    }),
    0.8,
    C.goldDeep,
  );
}

const MAST_X = 240;
/** The mast up to the balloon, its rungs, and the arm a lantern hangs from. */
function mast(c: Ctx) {
  const foot = 92;
  footShade(c, MAST_X, foot, 16);
  slab(c, MAST_X - 5.2, foot, 10.4, 700, C.wood, {
    wood: "upright",
    grain: 0.9,
    line: 2.6,
    seed: 61,
  });
  slab(c, MAST_X - 7.4, foot - 1, 14.8, 8, C.gold, { line: 2, grain: 0.2 });
  for (const up of [124, 168])
    for (const k of [0, 1, 2])
      slab(c, MAST_X - 6.6, up + k * 2.7, 13.2, 2.8, C.rope, {
        line: 1.6,
        grain: 0.3,
      });
  // Rungs up to the nest.
  for (let up = 112; up < FLOOR.nest - 12; up += 13)
    slab(c, MAST_X - 11, up, 22, 2.6, C.goldDeep, { line: 1.8, grain: 0.2 });
  slab(c, 192, 194, 48, 4, C.woodLit, { wood: 0, line: 2.2, seed: 63 });
  cord(
    c,
    [
      [222, 195],
      [236, 181],
    ],
    3,
  );
}

/** What the hammock's far end is tied to. */
function hammockPost(c: Ctx) {
  const x = 350,
    foot = 90;
  footShade(c, x, foot, 9);
  slab(c, x - 4, foot, 8, 90, C.wood, { wood: "upright", line: 2.4, seed: 64 });
  slab(c, x - 6, foot - 1, 12, 6, C.gold, { line: 1.8, grain: 0.2 });
  for (const k of [0, 1, 2])
    slab(c, x - 5, 167 + k * 2.6, 10, 2.7, C.rope, { line: 1.5, grain: 0.3 });
  oval(c, x, 182.4, 5, 4.6, C.gold, { line: 2.2, grain: 0.1 });
}

/** The balloon's belly, on a picture of its own: it hangs from the top. */
export function belly(c: Ctx) {
  const h = (BALLOON.h - 6) * UNIT;
  balloon(
    c,
    { x: (BALLOON.w / 2) * UNIT, y: h - 462, rx: 1320, ry: 462 },
    LIGHT,
  );
}
