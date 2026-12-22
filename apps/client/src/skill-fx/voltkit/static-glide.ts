import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { ease, hash, TAU, type Follow, type Shot } from "../../fx-kits";
import { floorEdge } from "../../ultimate-fx/floor-edge";
import { footShade, onRing } from "../../ultimate-fx/solids";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { INK, boltTones, type BoltTones } from "../../fx-bits/current";
import type { MoveFx } from "../move";
import { cutBolt } from "./bolt";

/**
 * Voltkit · Static Glide: rubbed fur lets go. A ring of little bolts standing
 * on end runs out over the floor as far as it shoves and topples there. While
 * Voltkit glides, bits of static drop off it and lie where they fall.
 */
const POPS = 460,
  /** The share of it the ring takes to reach its edge. */
  RUNS = 0.5,
  TINES = 22;

function pop(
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
    tones = boltTones(color),
    r = a.pop?.radius ?? 150,
    seed = Math.round(x * 7 + y);
  shot(fx.reduced ? 320 : POPS, (k) => {
    fx.essential(() => {
      const shows = fadeInOut(k, 0.12, 0.5);
      fx.floorSolid
        .fillStyle(color, 0.13 * shows)
        .fillEllipse(x, y, r * 2, r * 2 * 0.82, 56);
      floorEdge(fx, x, y, r, { width: 3, color, ink: INK }, 0.9 * shows);
    });
    standingRing(fx, x, y, r, k, tones);
  });
  const glides = a.duration * 1000;
  shot(glides, (k) => {
    const me = at?.();
    if (me && k < 0.85)
      fx.trail(`glide${seed}`, fx.lavish ? 0.11 : 0.2, () =>
        shed(fx, me, tones, shot),
      );
  });
}

/** The ring of bolts on end: up as it leaves, over as it stops. */
function standingRing(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  k: number,
  tones: BoltTones,
) {
  const n = fx.lavish ? TINES : 14,
    out = ease(Math.min(1, k / RUNS)),
    falls = smoothstep(RUNS * 0.8, 0.95, k),
    alpha = fadeInOut(k, 0.06, 0.28);
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5 * hash(i * 3.7)) / n) * TAU,
      reach = (r - 6) * (0.18 + 0.82 * out);
    return { a, i, ...onRing(x, y, reach, a) };
  })
    .sort((p, q) => p.y - q.y)
    .forEach(({ a, i, x: px, y: py }) => {
      const high =
          (17 + 9 * hash(i * 9.1)) * (0.55 + 0.45 * smoothstep(0, 0.2, k)),
        // It leans the way it runs, then lies down that way.
        lean = Math.cos(a) * (0.25 + 1.15 * falls),
        angle = -Math.PI / 2 + lean,
        half = high / 2;
      footShade(fx, px, py, 11, 0.8 * alpha);
      cutBolt(
        fx.stand(py),
        {
          x: px + Math.cos(angle) * half,
          y: py + Math.sin(angle) * half,
          angle: angle + Math.PI,
          long: high,
          wide: 11,
        },
        tones,
        alpha,
      );
    });
}

/** One bit of static: it drops off Voltkit, lands and goes out. */
function shed(
  fx: Fx,
  from: { x: number; y: number },
  tones: BoltTones,
  shot: Shot,
) {
  const seed = fx.time,
    x = from.x + (hash(seed) - 0.5) * 34,
    drift = (hash(seed + 1) - 0.5) * 16,
    turn = hash(seed + 2) * TAU,
    floor = from.y + WORLD_ART.fighterFeet + (hash(seed + 3) - 0.5) * 10,
    falls = 0.45;
  shot(fx.reduced ? 300 : 480, (k) => {
    const down = Math.min(1, k / falls) ** 2,
      at = { x: x + drift * Math.min(1, k / falls), y: from.y + 6 },
      alpha = fadeInOut(k, 0.08, 0.35);
    footShade(fx, at.x, floor + 2, 9, 0.7 * alpha * down);
    cutBolt(
      fx.stand(floor),
      {
        ...at,
        y: at.y + (floor - at.y) * down,
        angle: turn + 2.4 * down,
        long: 15,
        wide: 8,
      },
      tones,
      alpha,
    );
  });
}

export const staticGlide: MoveFx = { cast: pop };
