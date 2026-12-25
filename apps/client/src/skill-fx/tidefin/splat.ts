import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { WATER, foamBank } from "../../fx-bits/water";
import { fxFor } from "../../fx-engine";
import { hash, type G, type Shot } from "../../fx-kits";
import { fillBetween } from "../../graphics-list/band-shape";
import type { Pt } from "../../ultimate-fx/solids";
import type { HitFx } from "../move";
import type Phaser from "phaser";

/** The ways water leaves what it hit: a low fan, the long ones to the sides. */
const WAYS = [-3.05, -2.7, -2.4, -0.74, -0.42, -0.05];
/** How fast the air slows them, a second. */
const DRAG = 8;
/** Points along a drop from its tail to its round head: [along, thick]. */
const DROP = [
  [0, 0],
  [0.3, 0.22],
  [0.55, 0.55],
  [0.75, 0.92],
  [0.9, 0.96],
  [1, 0.6],
  [1.05, 0],
] as const;

/** One drop flying: pointed behind, round in front, lit from above. */
function drop(
  g: G,
  at: Pt,
  way: number,
  long: number,
  fat: number,
  color: number,
  alpha: number,
) {
  const [dx, dy] = [Math.cos(way), Math.sin(way)],
    side = (s: number, share: number) =>
      DROP.map(([along, thick]) => ({
        x: at.x + dx * (along - 0.8) * long - dy * thick * fat * s * share,
        y: at.y + dy * (along - 0.8) * long + dx * thick * fat * s * share,
      })),
    left = side(-1, 1),
    right = side(1, 1);
  g.lineStyle(2.6, WATER.ink, alpha).strokePoints(
    [...left, ...[...right].reverse()],
    true,
    true,
  );
  fillBetween(
    g.fillStyle(mixColour(color, WATER.deep, 0.2), alpha),
    left,
    right,
  );
  g.fillStyle(mixColour(color, WATER.foam, 0.75), alpha).fillCircle(
    at.x - fat * 0.25,
    at.y - fat * 0.32,
    fat * 0.48,
  );
}

/**
 * One splash, `t` seconds in: drops thrown from (x, y) in a low fan, each on
 * its own arc.
 */
export function splat(
  g: G,
  x: number,
  y: number,
  r: number,
  color: number,
  t: number,
  life: number,
  seed: number,
) {
  const alpha = 1 - smoothstep(0.7, 1, t / life);
  WAYS.forEach((base, i) => {
    const own = hash(seed + i * 3),
      way = base + 0.35 * (own - 0.5),
      speed = r * (10 + 6 * hash(seed + i * 7)),
      slowed = Math.exp(-DRAG * t),
      far = r * 0.3 + (speed * (1 - slowed)) / DRAG,
      falls = 130 + 5 * r,
      at = {
        x: x + Math.cos(way) * far,
        y: y + Math.sin(way) * far * 0.62 + falls * t * t,
      },
      heads = Math.atan2(
        Math.sin(way) * speed * slowed + 2 * falls * t,
        Math.cos(way) * speed * slowed,
      ),
      fat = (1.4 + r * 0.085) * (0.7 + 0.6 * own);
    drop(g, at, heads, fat * (5.6 - 9 * Math.min(0.3, t)), fat, color, alpha);
  });
}

/** Seconds the foam a splash leaves holds, and until it has faded. */
const HOLDS = 0.12,
  FOAMS = 0.32;
/** The lump of foam a splash leaves on what it hit, sliding apart. */
export function lather(
  g: G,
  x: number,
  y: number,
  r: number,
  t: number,
  seed: number,
) {
  if (t >= FOAMS) return;
  const lump = r * 0.3 * smoothstep(-0.02, 0.03, t);
  foamBank(
    g,
    [-0.9, 0.95, 0.1].map((off, i) => ({
      x: x + off * lump * (1 + 1.6 * t),
      y: y - (i === 2 ? lump * 0.5 : 0),
      r: lump * (0.8 + 0.3 * hash(seed + i)),
    })),
    1 - smoothstep(HOLDS, FOAMS, t),
  );
}

/**
 * Tidefin's water breaking on a body or a wall, `r` px wide: what each of
 * its moves throws off, sized by the move. The drops fall where it broke.
 */
export function splash(
  scene: Phaser.Scene,
  x: number,
  y: number,
  r: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    seed = hash(x + y * 3) * 50,
    life = 0.24 + r * 0.006;
  shot(life * 1000, (k) =>
    // Low on the body, so a face is never covered.
    splat(fx.solid, x, y + 9, r, color, k * life, life, seed),
  );
}

/**
 * The foam it leaves on whoever it hit, `r` px wide: it goes with them when
 * the blow throws them back.
 */
export const foamOn =
  (r: number): HitFx =>
  (scene, x, y, _color, shot, at) => {
    const fx = fxFor(scene),
      seed = hash(x + y * 3) * 50;
    shot(360, (k) => {
      const here = at?.() ?? { x, y };
      lather(fx.solid, here.x, here.y + 9, r, k * 0.36, seed);
    });
  };

/** A blow with no shot of its own: drops thrown where it hit, foam on whom. */
export const soaked =
  (r: number): HitFx =>
  (scene, x, y, color, shot, at) => {
    splash(scene, x, y, r, color, shot);
    foamOn(r)(scene, x, y, color, shot, at);
  };
