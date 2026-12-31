import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { landmark } from "../../fx-bits/landmarks";
import { inBackOf, inFrontOf } from "../../fx-bits/around";
import { flightInto, noteFlight } from "../../fx-bits/flight";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import { TAU, ease, type G, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { rounded } from "../../ultimate-fx/rounded";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { INK, inkDrops } from "./ink";

/**
 * Ink Jet: a fat glossy slug of ink, its tail breaking up into drops behind
 * it. It bursts into a blot thrown onward over the floor, its drips running
 * out thin and loose drops lying past them.
 */
const JOINTS = 6;

/** The slug's outline, `grow` wider than it is, heading `dir`. */
function slug(
  x: number,
  y: number,
  r: number,
  dir: number,
  seconds: number,
  grow: number,
) {
  const cos = Math.cos(dir),
    sin = Math.sin(dir),
    at = (back: number, side: number): Pt => ({
      x: x - cos * back - sin * side,
      y: y - sin * back + cos * side,
    }),
    side = (s: 1 | -1) =>
      Array.from({ length: JOINTS }, (_, i) => {
        const t = i / (JOINTS - 1),
          // It bulges and necks as liquid does before it parts.
          bulge = 1 + 0.2 * Math.sin(seconds * 24 - t * 9 + s * 0.6);
        return at(
          r * (-0.2 + 3 * t),
          s * (r * (1 - t) ** 0.75 * (t ? bulge : 1) + grow),
        );
      });
  return rounded(
    [at(-r * 1.02 - grow, 0), ...side(1), ...side(-1).reverse()],
    2,
  );
}

function flight(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius * 0.95,
    dir = Math.atan2(pr.vy, pr.vx),
    x = pr.x,
    y = pr.y - 10,
    seconds = fx.reduced ? 0 : now / 1000 + pr.id;
  noteFlight(g.scene, pr);
  fx.floorSolid
    .fillStyle(0x17132b, 0.24)
    .fillEllipse(pr.x - Math.cos(dir) * r, pr.y + 16, r * 3.4, r * 0.9);
  const s = shotLayer(fx, pr);
  s.fillStyle(mixColour(INK.sheen, pr.color, 0.4), 1).fillPoints(
    slug(x, y, r, dir, seconds, 2),
    true,
  );
  s.fillStyle(INK.edge, 1).fillPoints(slug(x, y, r, dir, seconds, 0), true);
  // Wet: a bright window at its shoulder and a long sheen below it.
  s.fillStyle(INK.sheen, 0.8).fillEllipse(
    x - Math.cos(dir) * r * 0.9,
    y + r * 0.28,
    r * 1.5,
    r * 0.3,
  );
  s.fillStyle(INK.wet, 0.95)
    .fillEllipse(x - r * 0.22, y - r * 0.42, r * 0.7, r * 0.34)
    .fillCircle(x + r * 0.36, y - r * 0.3, r * 0.1);
  // Drops that have already parted from the tail.
  for (let i = 0; i < (fx.lavish ? 3 : 2); i++) {
    const far = r * (3.3 + i * 0.95 + 0.4 * Math.sin(seconds * 20 + i)),
      off = Math.sin(seconds * 15 + i * 2) * r * 0.24,
      p = {
        x: x - Math.cos(dir) * far - Math.sin(dir) * off,
        y: y - Math.sin(dir) * far + Math.cos(dir) * off,
      };
    s.fillStyle(INK.edge, 1).fillCircle(p.x, p.y, r * (0.34 - 0.08 * i));
  }
}

const SPLAT = 620;
/** A long thin run of ink out of the blot: which way from the shot's, how far
 * past the blot's edge, and how wide it leaves it (radians). */
interface Drip {
  a: number;
  far: number;
  wide: number;
}
/** Thrown mostly onward, no two alike; one slips out to the side. */
const DRIPS: Drip[] = [
  { a: 0.1, far: 1.75, wide: 0.13 },
  { a: -0.42, far: 1.05, wide: 0.1 },
  { a: 0.62, far: 1.25, wide: 0.09 },
  { a: -0.95, far: 0.6, wide: 0.12 },
  { a: 1.5, far: 0.45, wide: 0.15 },
];
/** Drops that came off it: which way, how far from its middle, how big. */
const LOOSE = [
  { a: 0.32, far: 3.2, r: 0.3 },
  { a: -0.2, far: 3.45, r: 0.2 },
  { a: -0.68, far: 2.85, r: 0.24 },
  { a: 1.02, far: 2.6, r: 0.17 },
  { a: 2.5, far: 2.05, r: 0.15 },
];

/** How far the blot reaches going `a` off the shot's way, in shot widths. */
export function blotAt(a: number, seed: number) {
  const onward = Math.cos(a),
    // Longer onward than back, with uneven bays all round.
    body =
      1.35 +
      0.42 * onward +
      0.16 * Math.sin(a * 3 + seed) +
      0.1 * Math.sin(a * 5 - seed * 2);
  return DRIPS.reduce((far, d) => {
    const off = Math.atan2(Math.sin(a - d.a), Math.cos(a - d.a)) / d.wide;
    // Wide where it leaves the blot, drawn out thin.
    return far + d.far / (1 + off * off * 1.6) ** 2;
  }, body);
}

function splat(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius,
    foot = y + 17,
    way = flightInto(scene, a.id, x, y) ?? 0,
    // The same blot is thrown one way round or the other.
    hand = Math.floor(x + y) % 2 ? 1 : -1,
    seed = x % 7,
    n = fx.lavish ? 96 : 64,
    place = (at: number, far: number): Pt => ({
      x: x + Math.cos(way + at * hand) * far,
      y: foot + Math.sin(way + at * hand) * far * SQ,
    }),
    outline = (size: number, grow: number) =>
      Array.from({ length: n }, (_, i) => {
        const at = (i / n) * TAU;
        return place(at, blotAt(at, seed) * r * size + grow);
      });
  inkDrops(fx, x, y, fx.lavish ? 9 : 5, [60, 220], { angle: way, spread: 0.9 });
  shot(SPLAT, (k) => {
    const out = fx.reduced ? 1 : ease(clamp01((k * SPLAT + 20) / 130)),
      fade = 1 - smoothstep(0.5, 1, k),
      g = fx.floorSolid;
    g.fillStyle(INK.sheen, 0.8 * fade).fillPoints(outline(out, 1.6), true);
    g.fillStyle(INK.edge, fade).fillPoints(outline(out, 0), true);
    // Wet: long low lights lying in it, on the side the light comes from.
    for (const [dx, dy, w] of [
      [-0.35, -0.5, 1.3],
      [0.5, -0.3, 0.6],
      [-0.1, 0.35, 0.8],
    ]) {
      const at = { x: x + dx * r * out, y: foot + dy * r * out };
      g.fillStyle(INK.sheen, 0.75 * fade).fillEllipse(
        at.x,
        at.y,
        w * r * out,
        w * r * 0.26 * out,
      );
      g.fillStyle(INK.wet, 0.75 * fade).fillEllipse(
        at.x - w * r * 0.14,
        at.y - 0.6,
        w * r * 0.42 * out,
        w * r * 0.1 * out,
      );
    }
    for (const d of LOOSE) {
      const p = place(d.a, d.far * r * out),
        size = d.r * r * 2 * out;
      g.fillStyle(INK.edge, fade).fillEllipse(p.x, p.y, size * 1.25, size * SQ);
    }
  });
}

const SQUIRTS = 150;
/** Squeezed out of the siphon: one short neck of ink along the aim. */
const squirt: NonNullable<MoveFx["cast"]> = (
  scene,
  a,
  x,
  y,
  angle,
  _color,
  shot,
  at,
) => {
  const fx = fxFor(scene),
    siphon = () => landmark(at, "shadopus", "siphon") ?? at?.() ?? { x, y },
    from = siphon(),
    // Aimed away from us, it leaves from behind the head.
    away = Math.sin(angle) < -0.3;
  // Loose drops fall over everyone: behind the head they would not show.
  if (!away)
    inkDrops(fx, from.x, from.y + 8, 3, [60, 150], { angle, spread: 0.45 });
  shot(SQUIRTS, (k) => {
    const p = siphon();
    fx.stand(away ? inBackOf(y) : inFrontOf(y))
      .fillStyle(INK.edge, 1 - smoothstep(0.35, 1, k))
      .fillPoints(
        slug(
          p.x + Math.cos(angle) * (18 + 16 * k),
          p.y + Math.sin(angle) * (15 + 14 * k),
          a.radius * 0.6 * (1 - 0.5 * k),
          angle,
          k,
          0,
        ),
        true,
      );
  });
};

export const inkJet: MoveFx = {
  cast: squirt,
  projectile: flight,
  impact: splat,
  hit: drawnByImpact,
};
