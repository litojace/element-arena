import type Phaser from "phaser";
import { CHARACTERS, type Ability, type Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { flightInto, noteFlight } from "../../fx-bits/flight";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { ease, type G, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { rounded } from "../../ultimate-fx/rounded";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import { WRAITH } from "../../ultimate-fx/wraith-figure";
import type { HitFx, MoveFx } from "../move";
import { soot } from "./cold-flame";

/**
 * Shade Crawl: Duskveil's shadow is a big soft paw. It slides flat along the
 * floor on the end of a stretchy arm, and pats down on the feet of the first
 * one it reaches, four round toes holding them for as long as the root does.
 */
const FEET = 19;
/** Its four toes: how far ahead and to the side of the pad, how big. */
const TOES = [
  { on: 0.62, side: -1.02, r: 0.4 },
  { on: 1.12, side: -0.38, r: 0.46 },
  { on: 1.12, side: 0.38, r: 0.46 },
  { on: 0.62, side: 1.02, r: 0.4 },
];
interface Tones {
  shade: number;
  /** The edge that shows it on a dark floor. */
  rim: number;
  /** The soft pads on its underside. */
  bean: number;
}
const tonesOf = (color: number): Tones => ({
  shade: WRAITH.hollow,
  rim: mixColour(WRAITH.lit, color, 0.35),
  bean: mixColour(WRAITH.mid, color, 0.4),
});

/** The paw flat on the floor, `r` half its pad's width, pointing along `dir`. */
function paw(
  g: G,
  x: number,
  y: number,
  r: number,
  dir: number,
  /** How far its toes are spread, 0 to 1. */
  spread: number,
  tones: Tones,
  alpha: number,
) {
  const cos = Math.cos(dir),
    sin = Math.sin(dir),
    at = (on: number, side: number): Pt => ({
      x: x + (cos * on - sin * side) * r,
      y: y + (sin * on + cos * side) * r * SQ,
    }),
    pad = (size: number, back: number) =>
      rounded(
        [
          at(0.62 * size - back, 0),
          at(0.42 * size - back, 0.7 * size),
          at(-0.3 * size - back, 0.96 * size),
          at(-0.8 * size - back, 0.5 * size),
          at(-0.8 * size - back, -0.5 * size),
          at(-0.3 * size - back, -0.96 * size),
          at(0.42 * size - back, -0.7 * size),
        ],
        1,
      ),
    toes = TOES.map((t) => ({
      ...at(t.on * (0.86 + 0.14 * spread), t.side * (0.86 + 0.14 * spread)),
      r: t.r * r,
    }));
  for (const [grow, tone] of [
    [2, tones.rim],
    [0, tones.shade],
  ]) {
    g.fillStyle(tone, alpha).fillPoints(pad(1 + grow / r, 0), true);
    for (const t of toes)
      g.fillEllipse(t.x, t.y, (t.r + grow) * 2, (t.r * SQ + grow) * 2);
  }
  g.fillStyle(tones.bean, alpha).fillPoints(pad(0.55, 0.06), true);
  for (const t of toes) g.fillEllipse(t.x, t.y, t.r * 1.05, t.r * 1.05 * SQ);
}

const JOINTS = 9;
/** Half its pad's width, against the shot's radius. */
const PAW = 0.86;
function crawl(g: G, pr: Projectile, now: number) {
  noteFlight(g.scene, pr);
  const fx = fxFor(g.scene),
    r = pr.ability.radius * PAW,
    dir = Math.atan2(pr.vy, pr.vx),
    cos = Math.cos(dir),
    sin = Math.sin(dir),
    x = pr.x,
    y = pr.y + FEET - 6,
    seconds = fx.reduced ? 0 : now / 1000,
    tones = tonesOf(pr.color),
    // The arm: soft and as thick as the wrist, to a rounded end.
    arm = (grow: number) => {
      const line = (s: 1 | -1) =>
        Array.from({ length: JOINTS + 1 }, (_, i) => {
          const t = i / JOINTS,
            back = r * (0.5 + 3.6 * t) + grow * t,
            off =
              s * (r * 0.56 * Math.sqrt(1 - t ** 4) + grow) +
              Math.sin(seconds * 13 - t * 4) * r * 0.16 * t;
          return {
            x: x - cos * back - sin * off,
            y: y - (sin * back - cos * off) * SQ,
          };
        });
      return [...line(1), ...line(-1).reverse()];
    };
  fx.floorSolid.fillStyle(tones.rim, 0.95).fillPoints(arm(2), true);
  fx.floorSolid.fillStyle(tones.shade, 0.95).fillPoints(arm(0), true);
  paw(
    fx.floorSolid,
    x,
    y,
    r,
    dir,
    fx.reduced ? 1 : 0.5 + 0.5 * Math.sin(seconds * 21),
    tones,
    0.95,
  );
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
/** Where it lands the flat paw sinks back into the floor. */
const sinks: NonNullable<MoveFx["impact"]> = (scene, a, x, y, color, shot) => {
  const fx = fxFor(scene),
    dir = flightInto(scene, a.id, x, y) ?? 0;
  shot(SINKS, (k) =>
    paw(
      fx.floorSolid,
      x,
      y + FEET - 6,
      a.radius * PAW * (1 + 0.1 * ease(k)),
      dir,
      1,
      tonesOf(color),
      0.95 * (1 - smoothstep(0, 1, k)),
    ),
  );
};

/** The toes close in this long, on the snap in its sound (seconds). */
const SHUTS = 0.28;
const LETS_GO = 0.2;
/** How long it holds: the move's own root (a hit is not told of the move). */
const ROOTS =
  CHARACTERS.duskveil.skills.find((s) => s.id === "shade-crawl")
    ?.statusDuration ?? SHUTS;
/** Where the toes stand round the feet (radians, the front half first), at
 * the paw's own size. */
const HOLDS_AT = [0.22, 1.12, 2.02, 2.92];
/** The paw under the feet, its toes folded up round them, no higher. */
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
      up =
        (fx.reduced ? 1 : clamp01((t + 0.02) / 0.09)) *
        (1 - smoothstep(root, lasts, t)),
      fade = 1 - smoothstep(root + 0.04, lasts, t);
    fx.floorSolid
      .fillStyle(tones.rim, 0.95 * fade)
      .fillEllipse(x, foot, 66, 40)
      .fillStyle(tones.shade, 0.95 * fade)
      .fillEllipse(x, foot, 62, 36);
    for (const way of HOLDS_AT) {
      const out = 37 - 8 * shut,
        tx = x + Math.cos(way) * out,
        base = foot + Math.sin(way) * out * 0.58,
        r = 7,
        ty = base - (3 + 6 * shut) * up,
        g = fx.stand(inFrontOf(y) + base - foot);
      for (const [grow, tone] of [
        [2, tones.rim],
        [0, tones.shade],
      ])
        g.fillStyle(tone, fade)
          .fillEllipse(tx, base, (r + grow) * 2, (r * 0.7 + grow) * 2)
          .fillEllipse(tx, ty, (r + grow) * 2, (r + grow) * 2);
      // Light from above on the round of each toe.
      g.fillStyle(tones.rim, 0.8 * fade).fillEllipse(
        tx - r * 0.2,
        ty - r * 0.34,
        r * 1.05,
        r * 0.62,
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
