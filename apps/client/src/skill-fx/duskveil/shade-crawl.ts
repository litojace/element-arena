import type Phaser from "phaser";
import { CHARACTERS, type Ability, type Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { flightInto, noteFlight } from "../../fx-bits/flight";
import { inBackOf, inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { ease, type G, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { rounded } from "../../ultimate-fx/rounded";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import { WRAITH } from "../../ultimate-fx/wraith-figure";
import type { HitFx, MoveFx } from "../move";
import { soot } from "./cold-flame";

/**
 * Shade Crawl: Duskveil's shadow is a cheeky little mitten: three round
 * fingers, a thumb and a ghost's wavy tail. It glides flat along the floor,
 * and where it reaches the first one it pops up out of a dark pool under
 * their feet and holds them for as long as the root does.
 */
const FEET = 19;
/** The mitten on a palm of 1: each finger's round tip, along the way it
 * points and to its side, the way it leans (radians) and half its width. The
 * thumb last. */
const FINGERS = [
  { tip: [1.12, -0.86], leans: -0.5, half: 0.4 },
  { tip: [1.5, 0], leans: 0, half: 0.42 },
  { tip: [1.12, 0.86], leans: 0.5, half: 0.4 },
  { tip: [0.02, 1.42], leans: 1.2, half: 0.38 },
] as const;
/** Where the outline dips in after each finger. */
const BETWEEN = [
  [0.86, -0.42],
  [0.86, 0.42],
  [0.34, 0.92],
  [-0.62, 0.8],
] as const;
interface Tones {
  shade: number;
  /** The edge that shows it on a dark floor. */
  rim: number;
  /** Light from above. */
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

/** The way along the floor and across it, from (x, y) at `r` a unit. */
const flat = (x: number, y: number, r: number, dir: number) => {
  const cos = Math.cos(dir),
    sin = Math.sin(dir);
  return (on: number, side: number): Pt => ({
    x: x + (cos * on - sin * side) * r,
    y: y + (sin * on + cos * side) * r * SQ,
  });
};

/** How many points go round a fingertip. */
const ROUND = 7;
/**
 * The mitten flat on the floor, `at` its palm. `wave` wiggles its fingers one
 * after the other. It is one outline, so that it shows no joints when it is
 * see-through; `tailed` leaves its wrist open for the tail.
 */
function mitten(
  g: G,
  at: ReturnType<typeof flat>,
  wave: number,
  tones: Tones,
  alpha: number,
  tailed: boolean,
) {
  const fingers = FINGERS.flatMap(({ tip, leans, half }, i) => {
      const sway = 0.1 * Math.sin(wave - i * 1.1),
        way = leans + sway;
      return [
        ...Array.from({ length: ROUND }, (_, j) => {
          const a = way + (j / (ROUND - 1) - 0.5) * 3.3;
          return at(
            tip[0] + Math.cos(a) * half,
            tip[1] + sway + Math.sin(a) * half,
          );
        }),
        at(BETWEEN[i][0], BETWEEN[i][1]),
      ];
    }),
    // From one side of the wrist round the fingers to the other.
    whole = rounded(
      [
        at(WRIST.on, -WRIST.half),
        at(-0.5, -0.88),
        at(0.1, -1),
        ...fingers,
        at(WRIST.on, WRIST.half),
      ],
      1,
    );
  g.lineStyle(3.4, tones.rim, alpha).strokePoints(whole, !tailed, !tailed);
  g.fillStyle(tones.shade, alpha).fillPoints(whole, true);
  // Light from above on its plump back.
  const back = at(0.25, -0.28);
  g.fillStyle(tones.lit, 0.55 * alpha).fillEllipse(back.x, back.y, 11, 6);
}

/** Where the tail joins the palm, and half its width there. */
const WRIST = { on: -0.85, half: 0.52 };
const JOINTS = 18;
/** Its tail: thinner and fainter towards its end, as a ghost's. */
function tail(g: G, at: ReturnType<typeof flat>, sway: number, tones: Tones) {
  const spine = Array.from({ length: JOINTS + 1 }, (_, i) => {
    const t = i / JOINTS;
    return {
      on: WRIST.on + 0.16 - 2.6 * t,
      off: 0.34 * t * Math.sin(sway - t * 5),
      half: WRIST.half * (1 - t) ** 0.8,
    };
  });
  for (let i = 0; i < JOINTS; i++) {
    const a = spine[i],
      b = spine[i + 1],
      alpha = 1 - smoothstep(0.35, 1, i / (JOINTS - 1));
    g.fillStyle(tones.shade, alpha).fillPoints(
      [
        at(a.on, a.off - a.half),
        at(b.on, b.off - b.half),
        at(b.on, b.off + b.half),
        at(a.on, a.off + a.half),
      ],
      true,
    );
    for (const s of [-1, 1]) {
      const p = at(a.on, a.off + s * a.half),
        q = at(b.on, b.off + s * b.half);
      g.lineStyle(1.8, tones.rim, alpha).lineBetween(p.x, p.y, q.x, q.y);
    }
  }
}

/** Half its palm's width, against the shot's radius. */
const PALM_WIDE = 0.86;
function crawl(g: G, pr: Projectile, now: number) {
  noteFlight(g.scene, pr);
  const fx = fxFor(g.scene),
    r = pr.ability.radius * PALM_WIDE,
    dir = Math.atan2(pr.vy, pr.vx),
    at = flat(pr.x, pr.y + FEET - 6, r, dir),
    seconds = fx.reduced ? 0 : now / 1000,
    tones = tonesOf(pr.color);
  mitten(fx.floorSolid, at, seconds * 15, tones, 1, true);
  tail(fx.floorSolid, at, seconds * 13, tones);
  if (fx.lavish)
    fx.trail(`sc${pr.id}`, 0.1, () => {
      const end = at(-3, 0);
      soot(fx, end.x, end.y, 1);
    });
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
/** Where it lands the flat mitten sinks back into the floor. */
const sinks: NonNullable<MoveFx["impact"]> = (scene, a, x, y, color, shot) => {
  const fx = fxFor(scene),
    dir = flightInto(scene, a.id, x, y) ?? 0;
  shot(SINKS, (k) =>
    mitten(
      fx.floorSolid,
      flat(x, y + FEET - 6, a.radius * PALM_WIDE, dir),
      0,
      tonesOf(color),
      1 - smoothstep(0, 1, k),
      false,
    ),
  );
};

/** The fingers close in this long, on the snap in its sound (seconds). */
const SHUTS = 0.28;
/** Its fingers sink whole into the pool, then the pool fades (seconds). */
const GOES_DOWN = 0.13,
  LETS_GO = 0.24;
/** How long it holds: the move's own root (a hit is not told of the move). */
const ROOTS =
  CHARACTERS.duskveil.skills.find((s) => s.id === "shade-crawl")
    ?.statusDuration ?? SHUTS;
/** The pool under the feet, half its width and height. */
const POOL = { wide: 28, high: 15 };
/** Where each finger comes over the pool's rim (radians, 0 to the right and
 * a quarter turn in front), how high it curls and half its width: a mitten
 * cupped round the feet, the thumb across from the fingers and last. */
const GRIPS = [
  { way: -0.62, high: 15, half: 5.6 },
  { way: 0.24, high: 16, half: 6 },
  { way: 1.12, high: 14, half: 5.6 },
  { way: 2.86, high: 15, half: 6 },
];
/** Points along a finger. */
const ALONG = 12;
/** One finger's middle line: a single short curve up out of the pool and over
 * its rim, open at `shut` 0 and curled in at 1, `down` of it (0 to 1) still
 * in the pool. */
function finger(
  { way, high }: (typeof GRIPS)[number],
  x: number,
  foot: number,
  shut: number,
  down: number,
) {
  const mix = (a: number, b: number) => a + (b - a) * shut,
    // How far out from the middle, and how high: from the rim over a bend.
    over = { out: mix(1.2, 1.5), up: mix(1, 1.8) * high },
    end = { out: mix(1.45, 0.72), up: mix(1.6, 0.8) * high },
    line: Pt[] = [];
  for (let i = 0; i <= ALONG; i++) {
    const t = i / ALONG,
      a = (1 - t) ** 2,
      b = 2 * t * (1 - t),
      c = t * t,
      // It goes down inside the rim.
      out = (0.94 * a + b * over.out + c * end.out) * (1 - 0.24 * down),
      up = b * over.up + c * end.up - down * high * 1.4;
    // What is under the pool's surface is not seen.
    if (up >= 0)
      line.push({
        x: x + Math.cos(way) * POOL.wide * out,
        y: foot + Math.sin(way) * POOL.high * out - up,
      });
  }
  return line;
}

/** The mitten out of the pool, its fingers curling in round the feet. */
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
      rises = fx.reduced ? 0 : 1 - clamp01((t + 0.03) / 0.1),
      down = Math.max(rises, smoothstep(root, root + GOES_DOWN, t)),
      fade = 1 - smoothstep(root + GOES_DOWN, lasts, t);
    for (const [grow, tone] of [
      [2, tones.rim],
      [0, tones.shade],
    ])
      fx.floorSolid
        .fillStyle(tone, 0.95 * fade)
        .fillEllipse(x, foot, (POOL.wide + grow) * 2, (POOL.high + grow) * 2);
    // In the pool it has the pool's colour.
    const skin = mixColour(tones.finger, tones.shade, down),
      edge = mixColour(tones.rim, tones.shade, down);
    for (const grip of GRIPS) {
      const line = finger(grip, x, foot, shut, down),
        rim = Math.sin(grip.way) * POOL.high;
      if (!line.length) continue;
      const g = fx.stand(rim < -3 ? inBackOf(y) : inFrontOf(y) + rim);
      for (const [grow, tone] of [
        [1.7, edge],
        [0, skin],
      ])
        for (const p of line)
          g.fillStyle(tone, 1).fillEllipse(
            p.x,
            p.y,
            (grip.half + grow) * 2,
            (grip.half + grow) * 2,
          );
      // Light from above where it bends.
      const top = line.reduce((a, b) => (b.y < a.y ? b : a));
      g.fillStyle(edge, 0.8).fillEllipse(
        top.x,
        top.y - grip.half * 0.4,
        grip.half,
        grip.half * 0.55,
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
