import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { shotLayer } from "../../fx-bits/aimed";
import { TAU, ease, type G, type Shot } from "../../fx-kits";
import { footShade, leaf, type Pt } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { sunTones, type SunTones } from "./sun-tones";

/**
 * Sunbara · Sunseed: a plump striped sunflower seed, point first, rolling on
 * its long axis in a streak of sun. It splits where it hits, and a little
 * sunflower opens for a moment between the two halves of its shell.
 */
const LONG = 19,
  WIDE = 10.5,
  STREAK = 64;
const SHELL = { ink: 0x1d1512, dark: 0x3b2c28, pale: 0xfff1d6 };

/** The seed, or (`side`) only the half of its shell on that side. */
function seed(
  g: G,
  at: Pt,
  way: number,
  roll: number,
  alpha: number,
  side?: -1 | 1,
) {
  const [cos, sin] = [Math.cos(way), Math.sin(way)],
    put = (u: number, v: number): Pt => ({
      x: at.x + cos * u * LONG - sin * v * WIDE,
      y: at.y + sin * u * LONG + cos * v * WIDE,
    }),
    // Round at the back, drawn out to a point in front.
    wide = (u: number) =>
      u < -0.3
        ? Math.sqrt(1 - ((u + 0.3) / 0.7) ** 2)
        : 1 - ((u + 0.3) / 1.3) ** 1.7,
    steps = [-1, -0.9, -0.65, -0.3, 0.05, 0.4, 0.7, 1],
    line = (v: number) => steps.map((u) => put(u, v * wide(u))),
    band = (from: number, to: number) => [...line(from), ...line(to).reverse()],
    [low, high] = [side === 1 ? 0 : -1, side === -1 ? 0 : 1];
  g.lineStyle(3.6, SHELL.ink, alpha).strokePoints(band(low, high), true, true);
  g.fillStyle(SHELL.dark, alpha).fillPoints(band(low, high), true);
  // Its stripes go round with it, narrow as they near the edge.
  g.fillStyle(SHELL.pale, alpha);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + roll;
    if (Math.cos(a) < 0.1) continue;
    const from = Math.max(low, Math.sin(a - 0.24)),
      to = Math.min(high, Math.sin(a + 0.24));
    if (to > from) g.fillPoints(band(from, to), true);
  }
}

function flying(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    layer = shotLayer(fx, pr),
    tones = sunTones(pr.color),
    way = Math.atan2(pr.vy, pr.vx),
    [cos, sin] = [Math.cos(way), Math.sin(way)],
    flown = Math.min(STREAK, pr.ability.range - pr.remaining);
  footShade(fx, pr.x, pr.y + 20, 20, 0.8);
  for (const [wide, tone, strength] of [
    [15, tones.body, 0.6],
    [7, tones.pale, 0.9],
  ])
    layer
      .fillStyle(tone, strength)
      .fillTriangle(
        pr.x - sin * (wide / 2),
        pr.y + cos * (wide / 2),
        pr.x + sin * (wide / 2),
        pr.y - cos * (wide / 2),
        pr.x - cos * (LONG * 0.6 + flown),
        pr.y - sin * (LONG * 0.6 + flown),
      );
  fx.glow(pr.x, pr.y, 24, tones.gold, 0.5);
  seed(layer, pr, way, fx.reduced ? 0.5 : now / 75 + pr.id, 1);
}

/** A small sunflower's face, `open` 0 to 1. */
function littleFlower(
  g: G,
  at: Pt,
  open: number,
  tones: SunTones,
  alpha: number,
) {
  if (open <= 0.05) return;
  const petals = 9,
    point = (i: number, d: number): Pt => {
      const a = (i / petals) * TAU + 0.2;
      return {
        x: at.x + Math.cos(a) * d * open,
        y: at.y + Math.sin(a) * d * open,
      };
    };
  for (let i = 0; i < petals; i++)
    leaf(g, point(i, 4), point(i, 22), 5.6 * open, tones.ink, alpha);
  for (let i = 0; i < petals; i++)
    leaf(g, point(i, 5), point(i, 19.5), 3.9 * open, tones.gold, alpha);
  g.fillStyle(tones.ink, alpha).fillCircle(at.x, at.y, 7.5 * open);
  g.fillStyle(tones.deep, alpha).fillCircle(at.x, at.y, 5.4 * open);
  g.fillStyle(tones.gold, alpha).fillCircle(at.x - 1.4, at.y - 1.6, 1.9 * open);
}

const SPLITS = 380;
function splits(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = sunTones(color),
    lean = ((x + y) % 5) * 0.12 - 0.24;
  shot(SPLITS, (k) => {
    const left = smoothstep(0, 0.05, k) * (1 - smoothstep(0.6, 1, k));
    fx.glow(x, y, 30, tones.gold, 0.8 * fadeInOut(k, 0.08, 0.6));
    littleFlower(
      fx.solid,
      { x, y },
      fx.reduced ? 1 : smoothstep(0, 0.28, k),
      tones,
      left,
    );
    for (const side of [-1, 1] as const)
      seed(
        fx.solid,
        {
          x: x + side * (8 + 20 * ease(k)),
          y: y - 26 * k * (1 - 1.9 * k) * 2,
        },
        -Math.PI / 2 + lean + side * (fx.reduced ? 0.5 : 0.3 + 3.4 * k),
        0.5,
        left,
        side,
      );
  });
}

export const sunseed: MoveFx = {
  // Off the yuzu's light at once: the seed itself is what shows.
  cast: () => undefined,
  projectile: flying,
  impact: splits,
  hit: drawnByImpact,
};
