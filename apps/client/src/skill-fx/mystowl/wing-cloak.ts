import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { flutter } from "../../fx-bits/feather";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor, type Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { clamp01, mix, pop } from "../../skins/fx-timing";
import { hold, type Moment } from "../../ultimate-fx/held";
import { MIND } from "../../ultimate-fx/mind-maze";
import type { Pt } from "../../ultimate-fx/solids";
import type { Lasting, MoveFx } from "../move";

/**
 * Wing Cloak: "Block 60% of damage for 3 seconds." Two great wings open wide
 * behind it, fold round it from the shoulders and cross in front, under its
 * face; on each a false eye stares out, as an owlet moth's does. They stand
 * for as long as the guard does and open again the moment it is over.
 */
const /** Below its middle: what stands here is just in front of it. */
  FRONT = WORLD_ART.fighterFeet + 6,
  /** Seconds: they spread, then they are wrapped; and they are gone after. */
  SPREAD = 0.09,
  WRAPPED = 0.24,
  GOES = 0.32;

/** How far under its middle its belly is: the feathers below count from there. */
const BELLY = 9;

/** A feather's root, the bend it curves round and its tip, from the body. */
type Curve = readonly [root: Pt, bend: Pt, tip: Pt];
const pt = (x: number, y: number): Pt => ({ x, y });
/**
 * One wing's long feathers, top one first, on its right: wrapped round the
 * body with its tip past the middle, and spread out behind.
 */
const LONG: readonly { shut: Curve; open: Curve }[] = [
  {
    shut: [pt(12, 3), pt(20, 10), pt(-7, 11)],
    open: [pt(9, 0), pt(26, -26), pt(47, -25)],
  },
  {
    shut: [pt(13, 4), pt(22, 14), pt(-6, 15.5)],
    open: [pt(9, 1), pt(30, -17), pt(50, -13)],
  },
  {
    shut: [pt(14, 5), pt(22, 18), pt(-4, 20)],
    open: [pt(9, 2), pt(30, -8), pt(48, -1)],
  },
  {
    shut: [pt(14, 6), pt(21, 21), pt(0, 24)],
    open: [pt(9, 3), pt(28, 1), pt(42, 10)],
  },
  {
    shut: [pt(14, 7), pt(19, 22), pt(5, 26)],
    open: [pt(8, 4), pt(22, 8), pt(33, 18)],
  },
];
const HALF = 5.2;

/** Steps along a feather, closer together at its tip, so that it is round. */
const along = (u: number) => 1 - (1 - u) ** 1.7;

/** A feather bent along `curve`: ink, its tone, its lit upper edge. */
function bent(
  g: G,
  [root, bend, tip]: Curve,
  half: number,
  tone: number,
  alpha: number,
) {
  const n = 10,
    spine = Array.from({ length: n + 1 }, (_, i) => {
      const u = along(i / n),
        v = 1 - u;
      return {
        x: v * v * root.x + 2 * v * u * bend.x + u * u * tip.x,
        y: v * v * root.y + 2 * v * u * bend.y + u * u * tip.y,
      };
    }),
    // Off the spine: `s` -1 its upper side, 1 its lower one, round at the tip.
    row = (s: number, grow: number) =>
      spine.map((p, i) => {
        const [a, b] = [spine[Math.max(0, i - 1)], spine[Math.min(n, i + 1)]],
          long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          u = along(i / n),
          w =
            s *
            (half * Math.sqrt(Math.max(0, 1 - ((u - 0.3) / 0.7) ** 2)) + grow);
        return {
          x: p.x - ((b.y - a.y) / long) * w,
          y: p.y + ((b.x - a.x) / long) * w,
        };
      }),
    vane = (from: number, to: number, grow = 0) => [
      ...row(from, grow),
      ...row(to, grow).reverse(),
    ];
  g.fillStyle(MIND.ink, alpha).fillPoints(vane(-1, 1, 1.6), true);
  g.fillStyle(tone, alpha).fillPoints(vane(-1, 1), true);
  g.fillStyle(mixColour(tone, MIND.pale, 0.45), alpha).fillPoints(
    vane(-1, -0.35),
    true,
  );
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
    g = fx.stand(ground + (shut > 0.7 ? FRONT : FRONT - 12));
  // The left one first: the right one's tips lie over it.
  for (const side of [-1, 1]) {
    const on = (open: Pt, folded: Pt): Pt => ({
      x: x + side * (mix(open.x, folded.x, shut) * grown + breath),
      y: y + mix(open.y, folded.y, shut) * grown,
    });
    // The lowest first, so each lies over the one below it like tiles.
    [...LONG].reverse().forEach(({ shut: s, open: o }, i) => {
      bent(
        g,
        [on(o[0], s[0]), on(o[1], s[1]), on(o[2], s[2])],
        HALF,
        mixColour(color, MIND.violet, 0.62 - 0.12 * i),
        alpha,
      );
    });
    eyespot(
      g,
      on(pt(30, -11), pt(9.5, 13)),
      5.4 * clamp01(grown),
      color,
      alpha,
    );
  }
}
/** A small give as the wings clap shut. */
const bump = (age: number) =>
  Math.sin(clamp01((age - WRAPPED + 0.02) / 0.14) * Math.PI);

/** Feathers shaken loose as the wings clap shut. */
const cast: MoveFx["cast"] = (scene, _a, x, y, _angle, color, shot) => {
  const fx = fxFor(scene),
    lasts = 0.7;
  shot(lasts * 1000, (k) =>
    flutter(
      fx,
      { x, y: y + 6 },
      12,
      fx.lavish ? 5 : 2,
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
