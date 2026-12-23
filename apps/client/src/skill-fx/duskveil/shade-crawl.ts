import type Phaser from "phaser";
import { CHARACTERS, type Ability, type Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { flightInto, noteFlight } from "../../fx-bits/flight";
import { inBackOf, inFrontOf } from "../../fx-bits/around";
import { fillFinger, type Finger } from "../../fx-bits/finger";
import { fxFor } from "../../fx-engine";
import { ease, type G, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { rounded } from "../../ultimate-fx/rounded";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import { WRAITH } from "../../ultimate-fx/wraith-figure";
import type { HitFx, MoveFx } from "../move";
import { soot } from "./cold-flame";

/**
 * Shade Crawl: Duskveil's shadow is a hand. It glides flat along the floor on
 * the end of a stretchy arm, and where it reaches the first one it comes up
 * out of a dark pool under their feet: four fingers and a thumb, bent over
 * the pool's rim, close on the feet for as long as the root does.
 */
const FEET = 19;
/** Its fingers on the floor, on a palm of 1: where each leaves the palm, how
 * long it is, which way it points (radians off the hand's own way), and half
 * its width at the root. The thumb last. */
const FINGERS = [
  { on: 0.5, side: -0.7, long: 1.5, turn: -0.62, half: 0.21 },
  { on: 0.78, side: -0.27, long: 1.9, turn: -0.19, half: 0.22 },
  { on: 0.78, side: 0.2, long: 1.8, turn: 0.17, half: 0.22 },
  { on: 0.5, side: 0.62, long: 1.35, turn: 0.56, half: 0.2 },
  { on: -0.3, side: 0.66, long: 1.35, turn: 1.2, half: 0.27 },
];
interface Tones {
  shade: number;
  /** The edge that shows it on a dark floor. */
  rim: number;
  /** Light from above, on its knuckles. */
  lit: number;
  /** Its fingers standing up out of the pool, lighter than it. */
  finger: number;
}
const tonesOf = (color: number): Tones => ({
  shade: WRAITH.hollow,
  rim: mixColour(WRAITH.lit, color, 0.35),
  lit: mixColour(WRAITH.mid, color, 0.4),
  finger: mixColour(WRAITH.shade, WRAITH.mid, 0.5),
});

/**
 * The hand flat on the floor, `r` half its palm's width, pointing along `dir`,
 * and the `arm` it is on, from its thumb's side round to the other. `wave`
 * moves its fingers one after the other. It is one outline, so that it shows
 * no joints when it is see-through.
 */
function hand(
  g: G,
  x: number,
  y: number,
  r: number,
  dir: number,
  wave: number,
  tones: Tones,
  alpha: number,
  arm: Pt[] = [],
) {
  const cos = Math.cos(dir),
    sin = Math.sin(dir),
    at = (on: number, side: number): Pt => ({
      x: x + (cos * on - sin * side) * r,
      y: y + (sin * on + cos * side) * r * SQ,
    }),
    fingers = FINGERS.map(({ on, side, long, turn, half }, i) => {
      const bend = 0.16 * Math.sin(wave - i * 0.9),
        last = turn * 0.35 - bend,
        knuckle = {
          on: on + Math.cos(turn + bend) * long * 0.52,
          side: side + Math.sin(turn + bend) * long * 0.52,
        },
        tip = {
          on: knuckle.on + Math.cos(last) * long * 0.48,
          side: knuckle.side + Math.sin(last) * long * 0.48,
        },
        edge = (s: 1 | -1) => [
          at(on - Math.sin(turn) * half * s, side + Math.cos(turn) * half * s),
          at(
            knuckle.on - Math.sin(turn) * half * 0.86 * s,
            knuckle.side + Math.cos(turn) * half * 0.86 * s,
          ),
          at(
            tip.on - Math.sin(last) * half * 0.55 * s,
            tip.side + Math.cos(last) * half * 0.55 * s,
          ),
        ];
      return {
        knuckle: at(knuckle.on, knuckle.side),
        half: half * r,
        outline: [
          ...edge(-1),
          at(
            tip.on + Math.cos(last) * half * 0.6,
            tip.side + Math.sin(last) * half * 0.6,
          ),
          ...edge(1).reverse(),
        ],
      };
    }),
    whole = rounded(
      [
        ...fingers.flatMap((f) => f.outline),
        at(-0.72, 0.62),
        ...arm,
        at(-0.72, -0.62),
        at(0.05, -0.88),
      ],
      2,
    );
  g.lineStyle(4, tones.rim, alpha).strokePoints(whole, true, true);
  g.fillStyle(tones.shade, alpha).fillPoints(whole, true);
  g.fillStyle(tones.lit, alpha);
  for (const { knuckle, half } of fingers)
    g.fillEllipse(knuckle.x, knuckle.y, half * 1.1, half * 1.1 * SQ);
}

const JOINTS = 9;
/** Half its palm's width, against the shot's radius. */
const PALM_WIDE = 0.78;
function crawl(g: G, pr: Projectile, now: number) {
  noteFlight(g.scene, pr);
  const fx = fxFor(g.scene),
    r = pr.ability.radius * PALM_WIDE,
    dir = Math.atan2(pr.vy, pr.vx),
    cos = Math.cos(dir),
    sin = Math.sin(dir),
    x = pr.x,
    y = pr.y + FEET - 6,
    seconds = fx.reduced ? 0 : now / 1000,
    tones = tonesOf(pr.color),
    // The arm: soft and as thick as the wrist, to a rounded end.
    line = (s: 1 | -1) =>
      Array.from({ length: JOINTS + 1 }, (_, i) => {
        const t = i / JOINTS,
          back = r * (1 + 3.1 * t),
          off =
            s * r * 0.56 * Math.sqrt(1 - t ** 4) +
            Math.sin(seconds * 13 - t * 4) * r * 0.16 * t;
        return {
          x: x - cos * back - sin * off,
          y: y - (sin * back - cos * off) * SQ,
        };
      });
  hand(fx.floorSolid, x, y, r, dir, seconds * 16, tones, 1, [
    ...line(1),
    ...line(-1).reverse(),
  ]);
  if (fx.lavish)
    fx.trail(`sc${pr.id}`, 0.1, () => soot(fx, x - cos * r * 3, y - 6, 1));
}

const PEELS = 220;
/** It peels off Duskveil's own shadow: a dark patch drawn out towards the aim. */
function peels(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  shot(PEELS, (k) => {
    const d = 26 * ease(k);
    fx.floorSolid
      .fillStyle(WRAITH.ink, 0.6 * (1 - smoothstep(0.35, 1, k)))
      .fillPoints(
        Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2,
            ahead = Math.max(0, Math.cos(a - angle));
          return {
            x: x + Math.cos(a) * (19 + d * ahead ** 3),
            y: y + FEET + Math.sin(a) * (9 + d * ahead ** 3 * SQ),
          };
        }),
        true,
      );
  });
}

const SINKS = 190;
/** Where it lands the flat hand sinks back into the floor. */
const sinks: NonNullable<MoveFx["impact"]> = (scene, a, x, y, color, shot) => {
  const fx = fxFor(scene),
    dir = flightInto(scene, a.id, x, y) ?? 0;
  shot(SINKS, (k) =>
    hand(
      fx.floorSolid,
      x,
      y + FEET - 6,
      a.radius * PALM_WIDE,
      dir,
      0,
      tonesOf(color),
      1 - smoothstep(0, 1, k),
    ),
  );
};

/** The fingers close in this long, on the snap in its sound (seconds). */
const SHUTS = 0.28;
/** Its fingers go down into the pool, then the pool fades (seconds). */
const GOES_DOWN = 0.12,
  LETS_GO = 0.24;
/** How long it holds: the move's own root (a hit is not told of the move). */
const ROOTS =
  CHARACTERS.duskveil.skills.find((s) => s.id === "shade-crawl")
    ?.statusDuration ?? SHUTS;
/** The pool under the feet, half its width and height. */
const POOL = { wide: 28, high: 15 };
/** Where each finger comes over the pool's rim (radians, 0 to the right and
 * a quarter turn in front), how high its knuckle stands and half its width
 * at the root: a cupped hand, the thumb across from the fingers and last. */
const GRIPS = [
  { way: -0.7, high: 15, half: 3.8 },
  { way: 0.02, high: 17, half: 4.2 },
  { way: 0.62, high: 17, half: 4.2 },
  { way: 1.3, high: 13, half: 3.9 },
  { way: 2.9, high: 16, half: 5.2 },
];
/** Where a finger lies once it has let go: this share of the way out. */
const LIES_AT = 0.68;
/** The hand out of the pool, its fingers folding in over the feet. */
const holds: HitFx = (scene, x0, y0, color, shot, follow) => {
  const fx = fxFor(scene),
    tones = tonesOf(color),
    root = Math.max(SHUTS, ROOTS),
    lasts = root + LETS_GO;
  soot(fx, x0, y0 + FEET - 4, 3);
  shot(lasts * 1000, (k) => {
    const { x, y } = follow?.() ?? { x: x0, y: y0 },
      foot = y + FEET,
      t = k * lasts,
      shut = fx.reduced ? 1 : ease(clamp01(t / SHUTS)),
      // The share of each finger that still stands out of the pool.
      out = 1 - smoothstep(root, root + GOES_DOWN, t),
      up = (fx.reduced ? 1 : clamp01((t + 0.02) / 0.09)) * out,
      fade = 1 - smoothstep(root + GOES_DOWN, lasts, t),
      skin = mixColour(tones.shade, tones.finger, out),
      edge = mixColour(tones.shade, tones.rim, out);
    for (const [grow, tone] of [
      [2, tones.rim],
      [0, tones.shade],
    ])
      fx.floorSolid
        .fillStyle(tone, 0.95 * fade)
        .fillEllipse(x, foot, (POOL.wide + grow) * 2, (POOL.high + grow) * 2);
    if (out <= 0) return;
    for (const { way, high, half } of GRIPS) {
      // It lets go by lying down in the pool, at its full size, and taking the
      // pool's colour.
      const on = (away: number, lift: number): Pt => {
        const to = LIES_AT + (away - LIES_AT) * out;
        return {
          x: x + Math.cos(way) * POOL.wide * to,
          y: foot + Math.sin(way) * POOL.high * to - lift * up,
        };
      };
      // Straight up and open at first, then over the rim and in.
      const finger: Finger = {
          path: [
            on(1, 0),
            on(1.4 - 0.12 * shut, high * (0.7 + 0.3 * shut)),
            on(1.7 - 1.12 * shut, high * (1.5 - 0.92 * shut)),
          ],
          half: [half, half * 0.95, half * 0.5],
        },
        [root, knuckle] = finger.path,
        g = fx.stand(
          root.y < foot - 3 ? inBackOf(y) : inFrontOf(y) + root.y - foot,
        );
      for (const [grow, tone] of [
        [1.8, edge],
        [0, skin],
      ])
        fillFinger(g.fillStyle(tone, 1), finger, grow);
      g.fillStyle(edge, 0.85).fillEllipse(
        knuckle.x,
        knuckle.y - half * 0.2,
        half * 1.1,
        half * 0.75,
      );
    }
  });
};

export const shadeCrawl: MoveFx = {
  cast: peels,
  projectile: crawl,
  impact: sinks,
  hit: holds,
};
