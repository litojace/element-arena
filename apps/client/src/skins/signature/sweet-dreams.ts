import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  billow,
  cutStar,
  softPool,
  stageAt,
  type G,
  type Stage,
} from "./shapes";
import { faded } from "./pens";
import { sleepingMoon, STAR } from "./sleeping-moon";
import type { DrawnVictory } from "./victory";

/**
 * Sweet Dreams (Snoozaku's feat): a long low cloud full of stars drifts in
 * behind the winner, a little moon fast asleep on it at the left
 * (sleeping-moon.ts), and stars float up out of the cloud.
 *
 * Seconds: in place at 0.6; breathing from then on; 2.35–2.95 the moon
 * sinks deep into the cloud, and the cloud thins away puff by puff.
 */
const LENGTH = 3;

/** The shade it throws on the floor. */
const DUSK = 0x33235c;
const CLOUD = { ink: 0x7d6cb8, base: 0xe3dafc, lit: 0xffffff, shade: 0xb7a6e8 };

/** The cloud's puffs, back row then front: place, size. */
interface Puff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  seed: number;
}
const BACK: Puff[] = [
  { x: 27, y: -21, rx: 17, ry: 11, seed: 4 },
  { x: 12, y: -31, rx: 27, ry: 17, seed: 2 },
  { x: -22, y: -37, rx: 34, ry: 22, seed: 5 },
  { x: -58, y: -34, rx: 36, ry: 21, seed: 1 },
  { x: -96, y: -28, rx: 30, ry: 17, seed: 3 },
];
const FRONT: Puff[] = [
  { x: 15, y: -14, rx: 21, ry: 10, seed: 8 },
  { x: -4, y: -16, rx: 34, ry: 15, seed: 6 },
  { x: -106, y: -13, rx: 27, ry: 9, seed: 9 },
  { x: -42, y: -16, rx: 36, ry: 15, seed: 10 },
  { x: -76, y: -12, rx: 36, ry: 11, seed: 7 },
];

/** In from the left, then slowly on. */
const driftAt = (t: number) =>
  -20 * (1 - easeOut(span(t, 0, 0.6))) + 3 * Math.sin(t * 1.3) + 2.5 * t;
/** How big a puff is: they gather one by one and draw in the same way. */
const fullAt = (t: number, seed: number) =>
  easeOut(span(t, 0.018 * seed, 0.2 + 0.03 * seed)) *
  (1 - 0.35 * smoothstep(2.4 + 0.022 * seed, 2.72 + 0.022 * seed, t));
/** The cloud thins into the air, once the moon has sunk into it. */
const shownAt = (t: number) => 1 - smoothstep(2.62, 2.92, t);

/** One row of the cloud as one thing: rim, body, light on top. */
function cloud(g: G, s: Stage, row: Puff[], t: number, plain: boolean) {
  const n = plain ? 18 : 30,
    shapes = row.flatMap((o) => {
      const k = fullAt(t, o.seed);
      if (k <= 0.02) return [];
      const shape = billow(1, 1, o.seed, { n, roll: t * 0.7, puffs: 5 }),
        layer = (size: number, up: number, more = 0) =>
          shape.map((p) =>
            s.at({
              x: o.x + p.x * (o.rx * size * k + more),
              // Flat below, as a cloud lies on the air.
              y: o.y + up * k + Math.min(0.62, p.y) * (o.ry * size * k + more),
            }),
          );
      return [layer];
    });
  g.fillStyle(CLOUD.ink);
  for (const l of shapes) g.fillPoints(l(1, 0, 1.9), true);
  g.fillStyle(CLOUD.shade);
  for (const l of shapes) g.fillPoints(l(1, 0), true);
  g.fillStyle(CLOUD.base);
  for (const l of shapes) g.fillPoints(l(0.88, -1.8), true);
  g.fillStyle(CLOUD.lit);
  for (const l of shapes) g.fillPoints(l(0.62, -4), true);
}

/** Stars caught in it, twinkling in turn. */
function stars(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 6 : 11;
  for (let i = 0; i < n; i++) {
    const x = mix(-114, 46, (i + 0.5 * hash(i)) / n),
      k = fullAt(t, i % 10),
      shown = Math.min(1, k * 1.5) * shownAt(t),
      glow = 0.8 + 0.2 * Math.sin(t * 4 + i * 2.1),
      p = s.at({ x, y: -13 - 13 * hash(i + 7) });
    cutStar(
      g,
      p.x,
      p.y,
      mix(4, 7, hash(i + 3)) * glow * k * s.u,
      STAR,
      shown,
      0.2 * Math.sin(t * 2 + i),
    );
  }
  // Dreams: a few let go of the cloud and float up.
  for (let i = 0; i < (plain ? 4 : 8); i++) {
    const at = 0.5 + i * 0.21,
      k = span(t, at, at + 1.15);
    if (k <= 0 || k >= 1) continue;
    const x = [50, 26, 62, 40, 70, 34, 58, 46][i],
      p = s.at({ x: x + 6 * Math.sin(k * 6 + i), y: -34 - 62 * k });
    cutStar(
      g,
      p.x,
      p.y,
      mix(4.6, 7.4, hash(i + 13)) * s.u,
      STAR,
      Math.min(1, k * 5, (1 - k) * 2.6),
      k * 2 + i,
    );
  }
}

export const SWEET_DREAMS: DrawnVictory = {
  length: LENGTH,
  still: 0.95,
  reach: { w: 290, h: 164, feet: 0.66 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x + driftAt(t) * sc, y, sc),
      a = smoothstep(0, 0.4, t) * (1 - smoothstep(2.4, 2.9, t));
    // It floats low: its shade lies on the floor under all of it.
    softPool(
      under,
      s,
      { x: -38, y: 4, w: 172, flat: flat * 0.8 },
      DUSK,
      0.38 * a,
      plain ? 5 : 12,
    );
    const air = faded(under, shownAt(t));
    cloud(air, s, BACK, t, plain);
    sleepingMoon(under, s, t, plain);
    cloud(air, s, FRONT, t, plain);
    stars(under, s, t, plain);
  },
};
