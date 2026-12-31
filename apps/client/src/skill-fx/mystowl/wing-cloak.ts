import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { inBackOf, inFrontOf } from "../../fx-bits/around";
import { flutter } from "../../fx-bits/feather";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor, type Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { BandShape } from "../../graphics-list/band-shape";
import { StillDrawings } from "../../graphics-list/still-drawings";
import { clamp01, mix, pop } from "../../skins/fx-timing";
import { hold, type Moment } from "../../ultimate-fx/held";
import { MIND } from "../../ultimate-fx/mind-maze";
import type { Pt } from "../../ultimate-fx/solids";
import type { Lasting, MoveFx } from "../move";

/**
 * Wing Cloak: "Block 60% of damage for 3 seconds." Two great wings open wide
 * behind it, then fold as an owl's do: they hang from the shoulders and cross
 * on the chest, up to the chin, their long feathers pointing down past its
 * feet. On each a false eye stares out, as an owlet moth's does. They stand
 * for as long as the guard does and open again the moment it is over.
 */
const /** Seconds: they spread, then they are wrapped; and they are gone after. */
  SPREAD = 0.09,
  WRAPPED = 0.24,
  GOES = 0.32;

/** How far under its middle its belly is: the feathers below count from there. */
const BELLY = 9;

/** A feather's root, the bend it curves round and its tip, from the body. */
type Curve = readonly [root: Pt, bend: Pt, tip: Pt];
const pt = (x: number, y: number): Pt => ({ x, y });
/**
 * One wing's long feathers, top one first, on its right: hanging down, the
 * first along the outer side and the last across the chest, each tip at a
 * height of its own; and spread out behind.
 */
const LONG: readonly { shut: Curve; open: Curve }[] = [
  {
    shut: [pt(14, 4), pt(22, 19), pt(15, 33)],
    open: [pt(9, 0), pt(26, -26), pt(47, -25)],
  },
  {
    shut: [pt(12, 5), pt(17, 22), pt(9, 39)],
    open: [pt(9, 1), pt(30, -17), pt(50, -13)],
  },
  {
    shut: [pt(10, 5), pt(11, 21), pt(3, 36)],
    open: [pt(9, 2), pt(30, -8), pt(48, -1)],
  },
  {
    shut: [pt(8, 5), pt(5, 19), pt(-3, 31)],
    open: [pt(9, 3), pt(28, 1), pt(42, 10)],
  },
  {
    shut: [pt(8, 3), pt(0, 13), pt(-8, 26)],
    open: [pt(8, 4), pt(22, 8), pt(33, 18)],
  },
];
const HALF = 5.2;
/**
 * What lies over their roots once folded, lowest first: the small feathers
 * that close under its chin, and the wing's shoulder, which crosses the chest.
 */
const OVER: readonly { shut: Curve; open: Curve; half: number }[] = [
  {
    shut: [pt(4, -1), pt(6, 8), pt(-1, 19)],
    open: [pt(8, -1), pt(12, -3), pt(16, -5)],
    half: 5.2,
  },
  {
    shut: [pt(13, 0), pt(19, 14), pt(-3, 25)],
    open: [pt(10, -1), pt(17, -5), pt(24, -9)],
    half: 6.4,
  },
];

/** Steps along a shape, closer together at both its ends: they are round. */
const along = (u: number) => (1 - Math.cos(u * Math.PI)) / 2;

/** How wide a shape is along its middle line, `u` 0 at its root to 1. */
type Profile = (u: number) => number;
/** A flight feather with a round end, as the open wing has them. */
const ROUND: Profile = (u) =>
  Math.sqrt(Math.max(0, 1 - ((u - 0.3) / 0.7) ** 2));
/** The same feather hanging: it runs out to a point. */
const POINTED: Profile = (u) => Math.min(ROUND(u), 1.45 * (1 - u) ** 0.8);
/** A drop: round at its root, a point at its end. */
const DROP: Profile = (u) =>
  u < 0.34
    ? Math.sqrt(1 - ((0.34 - u) / 0.34) ** 2)
    : 1 - ((u - 0.34) / 0.66) ** 1.7;

/** How many steps a shape is drawn in along its middle line. */
const STEPS = 16;
/** A middle line's points, each with the way across it (a unit long). */
type Spine = readonly { x: number; y: number; nx: number; ny: number }[];

function spineOf([root, bend, tip]: Curve): Spine {
  const line = Array.from({ length: STEPS + 1 }, (_, i) => {
    const u = along(i / STEPS),
      v = 1 - u;
    return {
      x: v * v * root.x + 2 * v * u * bend.x + u * u * tip.x,
      y: v * v * root.y + 2 * v * u * bend.y + u * u * tip.y,
    };
  });
  return line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(STEPS, i + 1)]],
      long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { ...p, nx: -(b.y - a.y) / long, ny: (b.x - a.x) / long };
  });
}

/** Written over by each shape in turn: no path to cut up every frame. */
const band = new BandShape();
/**
 * The part of a shape round `spine` between two lines along it: `from` and
 * `to` are -1 its upper edge to 1 its lower one, `grow` px past it, and
 * `point` px past its end.
 */
function vane(
  spine: Spine,
  half: number,
  wide: Profile,
  from = -1,
  to = 1,
  grow = 0,
  point = 0,
): BandShape {
  band.begin();
  spine.forEach((p, i) => {
    const w = half * wide(along(i / STEPS)) + grow;
    band.add(
      p.x + p.nx * from * w,
      p.y + p.ny * from * w,
      p.x + p.nx * to * w,
      p.y + p.ny * to * w,
    );
  });
  if (point > 0) {
    const [before, end] = spine.slice(-2),
      past = point / (Math.hypot(end.x - before.x, end.y - before.y) || 1),
      x = end.x + (end.x - before.x) * past,
      y = end.y + (end.y - before.y) * past;
    band.add(x, y, x, y);
  }
  return band;
}

/**
 * A feather bent along `curve`: ink, its tone, its lit upper edge. Its end is
 * round at `sharp` 0, a point at 1.
 */
function feather(
  g: G,
  curve: Curve,
  sharp: number,
  tone: number,
  alpha: number,
) {
  const wide: Profile = (u) => mix(ROUND(u), POINTED(u), sharp),
    spine = spineOf(curve);
  g.fillStyle(MIND.ink, alpha);
  vane(spine, HALF, wide, -1, 1, 1.6, 3.2 * sharp).fill(g);
  g.fillStyle(tone, alpha);
  vane(spine, HALF, wide).fill(g);
  g.fillStyle(mixColour(tone, MIND.pale, 0.45), alpha);
  vane(spine, HALF, wide, -1, -0.35).fill(g);
}

/** A covert: one smooth shape, inked all round, lit from above. */
function covert(g: G, curve: Curve, half: number, tone: number, alpha: number) {
  const spine = spineOf(curve),
    whole = vane(spine, half, DROP);
  g.lineStyle(3.4, MIND.ink, alpha).strokePoints(whole.outline(), true, true);
  g.fillStyle(tone, alpha);
  whole.fill(g);
  g.fillStyle(mixColour(tone, MIND.pale, 0.5), alpha);
  vane(spine, half, DROP, -1, -0.45).fill(g);
}

/** The false eye on a wing: rings of ink, gold and pale round a dark heart. */
function eyespot(g: G, at: Pt, r: number, color: number, alpha: number) {
  for (const [k, tone] of [
    [1.22, MIND.ink],
    [1, 0xffd76a],
    [0.74, mixColour(color, MIND.ink, 0.35)],
    [0.48, MIND.ink],
  ])
    g.fillStyle(tone, alpha).fillEllipse(
      at.x,
      at.y,
      r * 1.8 * k,
      r * 2 * k,
      20,
    );
  g.fillStyle(0xffffff, alpha).fillCircle(
    at.x - r * 0.2,
    at.y - r * 0.28,
    r * 0.2,
  );
}

function cloak(fx: Fx, { held, age, gone }: Moment<Lasting>) {
  const { y: ground, color } = held,
    // Round its body as it hovers, not where it would stand.
    belly = landmark(held.at, "mystowl", "belly"),
    x = belly?.x ?? held.x,
    y = belly ? belly.y - BELLY : ground,
    // Spread wide, wrapped, and flung wide again as it lets go.
    grown = fx.reduced ? 1 : pop(clamp01((age + 0.03) / SPREAD)),
    wraps = fx.reduced
      ? 1
      : smoothstep(SPREAD, WRAPPED, age) + 0.06 * bump(age),
    shut = wraps * (1 - smoothstep(0, 0.5, gone)),
    alpha = smoothstep(-0.02, 0.05, age) * (1 - smoothstep(0.45, 1, gone)),
    breath = fx.reduced ? 0 : 0.7 * Math.sin(age * 5) * shut,
    // Open they are behind it; closing, they come round in front.
    g = fx.stand(shut > 0.7 ? inFrontOf(ground) : inBackOf(ground));
  // The left one first: the right one's tips lie over it.
  for (const side of [-1, 1]) {
    const at = { x: x + side * breath, y };
    if (gone <= 0 && (fx.reduced || age >= SETTLED))
      resting.put(g, `${side} ${color}`, at.x, at.y, alpha, (g, own) =>
        wing(g, HERE, side, 1, 1, color, own),
      );
    else wing(g, at, side, grown, shut, color, alpha);
  }
}

/** Wings once folded: for as long as the guard stands they only breathe. */
const resting = new StillDrawings<string>(12);
const HERE = pt(0, 0);
/** One wing, `side` -1 its left or 1 its right, `grown` and `shut` so far. */
export function wing(
  g: G,
  { x, y }: Pt,
  side: number,
  grown: number,
  shut: number,
  color: number,
  alpha: number,
) {
  const on = (open: Pt, folded: Pt): Pt => ({
    x: x + side * (mix(open.x, folded.x, shut) * grown),
    y: y + mix(open.y, folded.y, shut) * grown,
  });
  const curve = (open: Curve, folded: Curve): Curve => [
    on(open[0], folded[0]),
    on(open[1], folded[1]),
    on(open[2], folded[2]),
  ];
  // The lowest first, so each lies over the one below it like tiles.
  [...LONG].reverse().forEach((f, i) => {
    feather(
      g,
      curve(f.open, f.shut),
      shut,
      mixColour(color, MIND.violet, 0.62 - 0.12 * i),
      alpha,
    );
  });
  // They swell out of the roots as the wing folds.
  if (shut > 0.35)
    OVER.forEach((c, i) =>
      covert(
        g,
        curve(c.open, c.shut),
        c.half * shut,
        mixColour(color, i ? MIND.pale : MIND.violet, 0.22),
        alpha * smoothstep(0.35, 0.8, shut),
      ),
    );
  eyespot(g, on(pt(30, -11), pt(12, 8)), 4.6 * clamp01(grown), color, alpha);
}
/** Seconds they give for, and when they have settled. */
const GIVES = 0.14,
  SETTLED = WRAPPED - 0.02 + GIVES;
/** A small give as the wings clap shut. */
const bump = (age: number) =>
  Math.sin(clamp01((age - WRAPPED + 0.02) / GIVES) * Math.PI);

/** Feathers shaken loose as the wings clap shut. */
const cast: MoveFx["cast"] = (scene, _a, x, y, _angle, color, shot) => {
  const fx = fxFor(scene),
    lasts = 0.7;
  shot(lasts * 1000, (k) =>
    flutter(
      fx,
      { x, y: y + 6 },
      12,
      fx.lavish ? 3 : 2,
      fx.reduced ? 20 : 44,
      k * lasts,
      lasts,
      [mixColour(color, MIND.violet, 0.4), MIND.pale],
      x + y,
    ),
  );
};

export const wingCloak: MoveFx = {
  cast,
  lasting: (scene, on) => hold(scene, `cloak:${on.id}`, { ...on }, GOES, cloak),
};
