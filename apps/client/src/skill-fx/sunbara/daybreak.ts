import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash, type Follow, type Shot } from "../../fx-kits";
import { cutAtFloor } from "../../ultimate-fx/cut-at-floor";
import { floorEdge, struckEdge } from "../../ultimate-fx/floor-edge";
import { leaf, onRing, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { sunTones, type SunTones } from "./sun-tones";

/**
 * Sunbara · Daybreak: the sun comes up out of the floor behind it, and its
 * light opens over the ground like a sunflower: broad petals, as far as it
 * stuns. Then it sets where it rose, behind its own horizon.
 */
const LASTS = 760,
  /** The sun's radius, and the petals round the floor. */
  SUN = 47,
  PETALS = 14,
  /** Half the length of the horizon it stands behind. */
  HORIZON = 86,
  /** The floor under Sunbara's feet, against its middle. */
  FEET = 16;

/** The light on the floor, `out` of the way to its true edge. */
function petals(
  fx: Fx,
  at: Pt,
  r: number,
  out: number,
  tones: SunTones,
  alpha: number,
) {
  if (alpha <= 0) return;
  const g = fx.ground,
    turn = TAU / PETALS;
  for (const [shift, reach, half, tone, strength] of [
    [0.5, 0.86, 0.2, tones.deep, 0.5],
    [0, 0.985, 0.175, tones.body, 0.72],
    [0, 0.8, 0.08, tones.pale, 0.75],
  ])
    for (let i = 0; i < PETALS; i++) {
      const way = (i + shift) * turn;
      leaf(
        g,
        onRing(at.x, at.y, r * 0.16 * out, way),
        onRing(at.x, at.y, r * reach * out, way),
        r * half * out,
        tone,
        strength * alpha,
        0.35,
      );
    }
}

/** The half of the sun that is up, a crown of short rays round it. */
export function sun(
  fx: Fx,
  x: number,
  floor: number,
  up: number,
  turn: number,
  tones: SunTones,
  alpha: number,
) {
  if (up <= 0 || alpha <= 0) return;
  const g = cutAtFloor(fx.stand(floor - FEET - 2), floor),
    y = floor + SUN * (0.95 - 0.8 * up),
    disc = (r: number, dx = 0) =>
      Array.from({ length: 40 }, (_, i) => ({
        x: x + dx + Math.cos((i / 40) * TAU) * r,
        y: y + dx + Math.sin((i / 40) * TAU) * r,
      }));
  for (let i = 0; i < 16; i++) {
    const way = (i / 16) * TAU + turn,
      long = SUN * (i % 2 ? 1.36 : 1.56),
      point = (a: number, d: number): Pt => ({
        x: x + Math.cos(way + a) * d,
        y: y + Math.sin(way + a) * d,
      }),
      ray = (k: number) => [
        point(-0.13 * k, SUN * 1.1),
        point(0, SUN * 1.1 + (long - SUN * 1.1) * k),
        point(0.13 * k, SUN * 1.1),
      ];
    g.lineStyle(3.4, tones.ink, alpha).strokePoints(ray(1), true, true);
    g.fillStyle(tones.gold, alpha).fillPoints(ray(1), true);
  }
  g.fillStyle(tones.ink, alpha).fillPoints(disc(SUN + 2.4), true);
  g.fillStyle(tones.deep, alpha).fillPoints(disc(SUN), true);
  g.fillStyle(tones.body, alpha).fillPoints(disc(SUN * 0.88, -1.5), true);
  g.fillStyle(tones.gold, alpha).fillPoints(disc(SUN * 0.7, -3), true);
  g.fillStyle(tones.pale, 0.85 * alpha).fillPoints(disc(SUN * 0.44, -5), true);
}

/** The line it rises from and sets behind: a slit of light in the floor. */
function horizon(fx: Fx, x: number, floor: number, tones: SunTones, k: number) {
  const g = fx.stand(floor - FEET - 2);
  for (const [long, half, tone] of [
    [HORIZON, 2.9, tones.ink],
    [HORIZON - 9, 1.5, tones.gold],
  ])
    leaf(
      g,
      { x: x - long, y: floor },
      { x: x + long, y: floor },
      half,
      tone,
      k,
      0,
    );
}

function breaks(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = sunTones(color),
    // The day breaks where it stood; the sun stays there too.
    from = { ...(at?.() ?? { x, y }) },
    r = a.radius;
  fx.shake(130, 0.0035);
  shot(LASTS, (k) => {
    // It hits as it breaks, so the first petals are there at once.
    const out = fx.reduced ? 1 : 0.34 + 0.66 * ease(smoothstep(0, 0.2, k)),
      shows = 0.6 + 0.4 * smoothstep(0, 0.05, k),
      floorLeft = shows * (1 - smoothstep(0.45, 0.9, k)),
      up = fx.reduced
        ? 1
        : 0.3 +
          0.7 * ease(smoothstep(0, 0.32, k)) -
          // It sinks at its full size, and is dark before little of it is up.
          0.72 * smoothstep(0.46, 0.94, k),
      sunLeft = shows * (1 - smoothstep(0.72, 0.96, k));
    fx.essential(() => {
      petals(fx, from, r, out, tones, floorLeft);
      floorEdge(
        fx,
        from.x,
        from.y,
        r * out,
        { width: 4, color: tones.gold, ink: tones.ink },
        floorLeft * struckEdge((k * LASTS) / 1000),
      );
      sun(
        fx,
        from.x,
        from.y + FEET,
        up,
        fx.reduced ? 0 : k * 0.5,
        tones,
        sunLeft,
      );
      horizon(fx, from.x, from.y + FEET, tones, sunLeft);
    });
    fx.glow(from.x, from.y - 14, 76, tones.gold, 0.45 * up * floorLeft, true);
  });
}

/** Petals knocked off by the light, falling past whoever it caught. */
const FALLS = 460;
function caught(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = sunTones(color),
    n = fx.lavish ? 6 : 4;
  shot(FALLS, (k) => {
    const me = at?.() ?? { x, y },
      alpha = fadeInOut(k, 0.08, 0.4);
    for (let i = 0; i < n; i++) {
      const way = ((i + 0.5 * hash(i + x)) / n) * TAU,
        far = 15 + 20 * ease(k),
        px = me.x + Math.cos(way) * far,
        py = me.y + Math.sin(way) * far * 0.8 + 22 * k * k,
        turn = way + (fx.reduced ? 0 : 3 * k),
        [dx, dy] = [Math.cos(turn), Math.sin(turn)],
        [base, tip] = [-1, 1].map((d) => ({
          x: px + dx * 8 * d,
          y: py + dy * 8 * d,
        }));
      leaf(fx.solid, base, tip, 6, tones.ink, alpha);
      leaf(
        fx.solid,
        { x: px - dx * 6.4, y: py - dy * 6.4 },
        { x: px + dx * 5.6, y: py + dy * 5.6 },
        4,
        tones.gold,
        alpha,
      );
    }
  });
}

export const daybreak: MoveFx = { cast: breaks, hit: caught };
