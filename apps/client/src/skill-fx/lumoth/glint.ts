import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { shotLayer } from "../../fx-bits/aimed";
import { TAU, ease, hash, type G, type Shot } from "../../fx-kits";
import type { WingLook } from "../../ultimate-fx/moth-wings";
import { footShade, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { mothLook } from "./moth-look";

/**
 * Lumoth · Glint: one scale off its wing, thin as glass and scalloped like a
 * shell, flipping over and over as it flies: green on one face, gold on the
 * other. It flashes each time it turns to the light, and breaks into slivers.
 */
const SCALE = 20,
  STREAK = 58,
  /** Half a turn takes this long (ms): under three flashes a second. */
  FLIPS = 360;
/** Its outline, stalk at the back: [along its flight, across]. */
const OUTLINE: [number, number][] = [
  [-1, 0],
  [-0.45, -0.62],
  [0.3, -0.86],
  [0.62, -0.56],
  [0.86, -0.42],
  [0.82, -0.14],
  [1.04, 0],
  [0.82, 0.14],
  [0.86, 0.42],
  [0.62, 0.56],
  [0.3, 0.86],
  [-0.45, 0.62],
];

/** The scale: `face` 1 is broadside, 0 on edge, negative its gold side. */
function wingScale(
  g: G,
  at: Pt,
  size: number,
  way: number,
  face: number,
  look: WingLook,
  alpha: number,
) {
  const [cos, sin] = [Math.cos(way), Math.sin(way)],
    wide = Math.max(0.2, Math.abs(face)),
    put = (u: number, v: number): Pt => ({
      x: at.x + (cos * u - sin * v * wide) * size,
      y: at.y + (sin * u + cos * v * wide) * size,
    }),
    edge = OUTLINE.map(([u, v]) => put(u, v)),
    body = face > 0 ? look.wing : look.gold;
  g.lineStyle(3.6, look.ink, alpha).strokePoints(edge, true, true);
  g.fillStyle(body, alpha).fillPoints(edge, true);
  // One half of it in the light: it is bent along its middle.
  g.fillStyle(mixColour(body, look.light, 0.62), alpha).fillPoints(
    [...edge.slice(0, 7), put(-1, 0)],
    true,
  );
  g.lineStyle(1.3, mixColour(body, look.ink, 0.5), 0.8 * alpha);
  for (const v of [-0.42, 0, 0.42]) {
    const [p, q] = [put(-0.8, v * 0.2), put(0.76, v)];
    g.lineBetween(p.x, p.y, q.x, q.y);
  }
}

function flying(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    layer = shotLayer(fx, pr),
    look = mothLook(pr.color),
    way = Math.atan2(pr.vy, pr.vx),
    face = fx.reduced ? 1 : Math.cos(((now + pr.id * 137) / FLIPS) * Math.PI),
    flown = Math.min(STREAK, pr.ability.range - pr.remaining),
    [cos, sin] = [Math.cos(way), Math.sin(way)];
  footShade(fx, pr.x, pr.y + 20, 17, 0.7);
  // The light it leaves: a thread that narrows to nothing.
  for (const [wide, tone, strength] of [
    [9, look.wing, 0.55],
    [3.6, look.light, 0.9],
  ])
    layer
      .fillStyle(tone, strength)
      .fillTriangle(
        pr.x - sin * (wide / 2),
        pr.y + cos * (wide / 2),
        pr.x + sin * (wide / 2),
        pr.y - cos * (wide / 2),
        pr.x - cos * flown,
        pr.y - sin * flown,
      );
  fx.glow(pr.x, pr.y, 22, pr.color, 0.45);
  wingScale(layer, pr, SCALE, way, face, look, 1);
  if (!fx.reduced) gleam(layer, pr, smoothstep(0.8, 1, Math.abs(face)), look);
}

/** The flash off it, four thin points. */
export function gleam(g: G, at: Pt, k: number, look: WingLook) {
  if (k <= 0) return;
  for (const [long, wide] of [
    [19 * k, 2.6],
    [2.6, 13 * k],
  ])
    g.fillStyle(look.light, k).fillPoints(
      [
        { x: at.x - long, y: at.y },
        { x: at.x, y: at.y - wide },
        { x: at.x + long, y: at.y },
        { x: at.x, y: at.y + wide },
      ],
      true,
    );
}

const BREAKS = 340;
/** It breaks: slivers of both its faces spin out and drop. */
function breaks(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    look = mothLook(color),
    seed = x + y * 3,
    n = fx.lavish ? 6 : 4;
  shot(BREAKS, (k) => {
    const left = 1 - smoothstep(0.5, 1, k);
    fx.glow(x, y, 26, color, 0.7 * fadeInOut(k, 0.08, 0.5));
    gleam(fx.solid, { x, y }, fadeInOut(k, 0.12, 0.6), look);
    for (let i = 0; i < n; i++) {
      const way = ((i + 0.6 * hash(seed + i)) / n) * TAU,
        far = 8 + 24 * ease(k),
        turn = way + (fx.reduced ? 0 : 6 * k),
        at = {
          x: x + Math.cos(way) * far,
          y: y + Math.sin(way) * far * 0.8 + 26 * k * k,
        },
        point = (a: number, d: number) => ({
          x: at.x + Math.cos(turn + a) * d,
          y: at.y + Math.sin(turn + a) * d,
        }),
        sliver = [point(0, 10), point(2, 4.5), point(Math.PI, 7), point(-2, 4)];
      fx.solid
        .lineStyle(3, look.ink, left)
        .strokePoints(sliver, true, true)
        .fillStyle(i % 2 ? look.gold : mixColour(color, look.light, 0.4), left)
        .fillPoints(sliver, true);
    }
  });
}

export const glint: MoveFx = {
  // It is off the wing at once: the shot itself is the flash.
  cast: () => undefined,
  projectile: flying,
  impact: breaks,
  hit: drawnByImpact,
};
