/**
 * A small plank bridge, seen along the brook it goes over: planks from beam to
 * beam, a rail behind whoever walks on it, two short posts before them, and
 * the piles it stands on in the water. In the woods' units.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  ink,
  mix,
  tone,
  trace,
  type RGB,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import { AHEAD_X, DECK, DROP, spot } from "../places/brook-ground";
import { EYE_LINE } from "../places/woods-ground";
import { paintWetBand, trimAtWater, type Standing } from "./in-water";

type C = CanvasRenderingContext2D;
/** The piece of the picture it is in. */
export const BRIDGE_AT = { x: 1190, y: 570, w: 700, h: 420 } as const;

const PLANKS = 19,
  WIDE = (DECK.half * 2) / PLANKS;
/** How thick a plank is, and the beam under them, in champions. */
const THICK = 0.042,
  BEAM = 0.1;
/** How far each plank comes past the beam: no two are sawn alike. */
const nearEdge = (i: number) => DECK.near + (hash01(i, 5) - 0.5) * 4.5;
const farEdge = (i: number) => DECK.far + (hash01(i, 6) - 0.5) * 3;

/** Weathered wood: `along` the grain and `over` it, in the same units. */
function woodAt(along: number, over: number, seed: number): RGB {
  const bends = fbm(along / 40, over / 9, seed, 2) * 5;
  const fine = fbm(along / 34, (over + bends) / 1.3, seed + 1, 3) - 0.5,
    broad = fbm(along / 70, over / 8, seed + 2, 2) - 0.5;
  return tone(
    mix(VALE.wood, VALE.woodLit, clamp01(0.5 + broad * 0.9)),
    fine * 0.62,
  );
}
const plankAt = (i: number) => {
  const from = -DECK.half + i * WIDE + 0.004;
  return { from, to: from + WIDE - 0.008, near: nearEdge(i), far: farEdge(i) };
};
/** No two are quite the same shade. */
const shadeOf = (i: number) => (hash01(i, 9) - 0.5) * 0.26;
/** A plank's sawn end, toward us. */
function sawnEnd(c: C, i: number) {
  const { from, to, near } = plankAt(i),
    end = [
      spot(from, near),
      spot(to, near),
      spot(to, near, -THICK),
      spot(from, near, -THICK),
    ] as const;
  trace(c, end);
  c.fillStyle = css(tone(VALE.woodLit, 0.12 + shadeOf(i)));
  c.fill();
  trace(c, end);
  ink(c, 1.5, 0.75);
}
function plank(c: C, i: number) {
  const { from, to, near, far } = plankAt(i);
  const top = [
    spot(from, far),
    spot(to, far),
    spot(to, near),
    spot(from, near),
  ] as const;
  const shade = shadeOf(i);
  trace(c, top);
  const xs = top.map(([x]) => x);
  const box = {
    x: Math.min(...xs) - 1,
    y: EYE_LINE + far - 1,
    w: Math.max(...xs) - Math.min(...xs) + 2,
    h: near - far + 2,
  };
  grain(c, box, 0.24, (x, y) => {
    const tall = y - EYE_LINE,
      over = ((x - AHEAD_X) / tall - from) / WIDE;
    // A step on it is as long in the distance as it is near.
    const along = 26000 / tall;
    const side = Math.min(over, 1 - over);
    // Rounded at both long edges, and worn pale in the middle by feet.
    const worn = clamp01(1 - Math.abs(tall - 226) / 60) * 0.14;
    return tone(
      woodAt(along, over * 27, 100 + i * 7),
      shade + worn - clamp01(1 - side / 0.11) * 0.38,
    );
  });
  trace(c, top);
  ink(c, 1.5, 0.75);
  sawnEnd(c, i);
  // Nailed down over each beam.
  for (const tall of [near - 9, far + 5])
    for (const at of [0.3, 0.7]) {
      const [x, y] = spot(from + WIDE * at, tall),
        r = tall * 0.0036;
      c.fillStyle = css(hex("#3d2f2a"), 0.9);
      c.beginPath();
      c.ellipse(x, y, r, r * 0.72, 0, 0, 7);
      c.fill();
      c.fillStyle = css(hex("#cbb9a4"), 0.7);
      c.beginPath();
      c.ellipse(x - r * 0.3, y - r * 0.3, r * 0.35, r * 0.25, 0, 0, 7);
      c.fill();
    }
}
/** A round pole from one end to the other, lit from above or from its left. */
function pole(
  c: C,
  [ax, ay]: readonly [number, number],
  [bx, by]: readonly [number, number],
  thick: number,
  seed: number,
  light = 0,
) {
  const long = Math.hypot(bx - ax, by - ay);
  c.save();
  c.translate(ax, ay);
  c.rotate(Math.atan2(by - ay, bx - ax));
  const body = () => {
    c.beginPath();
    c.roundRect(-thick * 0.1, -thick / 2, long + thick * 0.2, thick, thick / 3);
  };
  const upright = Math.abs(by - ay) > Math.abs(bx - ax);
  body();
  grain(
    c,
    { x: -thick, y: -thick, w: long + thick * 2, h: thick * 2 },
    0.3,
    (x, y) => {
      const over = y / (thick / 2),
        // (An upright one's lit side is its left: over = 1 there.)
        lit = upright ? over * 0.3 : -over * 0.34;
      return tone(woodAt(x, y * 1.4, seed), lit - over * over * 0.16 + light);
    },
  );
  body();
  ink(c, 1.8, 0.8);
  c.restore();
}
/** An upright post, its foot on the ground there, with a sawn top. */
function post(
  c: C,
  across: number,
  tall: number,
  high: number,
  thick: number,
  seed: number,
) {
  const [x, foot] = spot(across, tall),
    top = foot - high * tall,
    wide = thick * tall;
  pole(c, [x, foot], [x, top], wide, seed);
  c.beginPath();
  c.ellipse(x, top, wide / 2, wide * 0.16, 0, 0, 7);
  c.fillStyle = css(tone(VALE.woodLit, 0.3));
  c.fill();
  ink(c, 1.5, 0.75);
}
/** Behind them: it goes on along the road on both banks. */
const RAIL = { tall: 169, high: 0.46, middle: 0.25 } as const;
function rail(c: C) {
  const at = [-1.86, -1.34, -DECK.half, -0.31, 0.31, DECK.half, 1.34, 1.86];
  const run = (up: number, thick: number, seed: number) =>
    pole(
      c,
      spot(at[0] - 0.1, RAIL.tall, up),
      spot(at.at(-1)! + 0.1, RAIL.tall, up),
      thick,
      seed,
    );
  run(RAIL.middle, 6.4, 31);
  at.forEach((across, i) =>
    post(c, across, RAIL.tall, RAIL.high + 0.03, 0.062, 40 + i),
  );
  run(RAIL.high, 9.5, 37);
}
/** Its two piles stand this near to us, each in the water there. */
const PILES_AT = DECK.near - 4;
export const PILES: readonly Standing[] = [-0.5, 0.5].map((across) => {
  const [x, y] = spot(across, PILES_AT, -DROP);
  return { x, y, wide: 21 };
});
/** What it stands on: a beam along its near edge, let into both banks, and two
 *  piles down into the water. */
function under(c: C) {
  PILES.forEach((it, i) => {
    const [, top] = spot(0, PILES_AT, -THICK);
    c.save();
    trimAtWater(c, it, top - 10);
    pole(c, [it.x, it.y + 9], [it.x, top], it.wide, 69 + i * 4, -0.16);
    paintWetBand(c, it);
    c.restore();
  });
  const down = THICK + BEAM / 2;
  pole(
    c,
    spot(-DECK.half - 0.07, DECK.near - 3, -down),
    spot(DECK.half + 0.07, DECK.near - 3, -down),
    BEAM * DECK.near,
    83,
    -0.12,
  );
}
/** What the water before it has in it: all that is seen of it from down there. */
export function paintBridgeFront(c: C) {
  under(c);
  for (let i = 0; i < PLANKS; i++) sawnEnd(c, i);
  nearPosts(c);
}
/** Its two short posts on our side stand there: whoever goes over it passes
 *  behind them. */
const POSTS_AT = DECK.near - 6;
export const NEAR_POSTS_FOOT = spot(0, POSTS_AT)[1];
export const nearPosts = (c: C) => {
  for (const side of [-1, 1])
    post(c, side * (DECK.half - 0.03), POSTS_AT, 0.34, 0.075, 60 + side);
};
/** All of it but the posts nearest to us (nearPosts). */
export function paintFootbridge(c: C) {
  // The rail's posts and the planks' far ends stand on the road's far edge.
  castShade(
    c,
    (s) => {
      trace(s, [
        spot(-DECK.half - 0.05, DECK.far - 3),
        spot(DECK.half + 0.05, DECK.far - 3),
        spot(DECK.half + 0.05, DECK.far + 8),
        spot(-DECK.half - 0.05, DECK.far + 8),
      ]);
      s.fill();
    },
    3,
  );
  under(c);
  // It is dark in the gaps.
  trace(c, [
    spot(-DECK.half, DECK.far),
    spot(DECK.half, DECK.far),
    spot(DECK.half, DECK.near, -THICK),
    spot(-DECK.half, DECK.near, -THICK),
  ]);
  c.fillStyle = css(hex("#2b1c17"));
  c.fill();
  for (let i = 0; i < PLANKS; i++) plank(c, i);
  // The beam lies in the planks' shade.
  const wide = DECK.half + 0.09,
    [x, y] = spot(-wide, DECK.near, -THICK);
  const g = c.createLinearGradient(0, y, 0, y + 14);
  g.addColorStop(0, "rgba(40,24,16,.5)");
  g.addColorStop(1, "rgba(40,24,16,0)");
  c.fillStyle = g;
  c.fillRect(x, y, wide * 2 * DECK.near, 14);
  rail(c);
}
