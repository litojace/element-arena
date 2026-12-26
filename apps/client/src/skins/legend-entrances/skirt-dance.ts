import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, life, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { faded } from "../signature/pens";
import {
  contactShadow,
  softPool,
  stageAt,
  TAU,
  turned,
  type G,
  type Stage,
} from "../signature/shapes";
import { drawSkirt, onSkirt, type Sweep } from "./dance-skirt";

/**
 * Alma Mexicana's entrance: the fighter spins in, and the big skirt of a
 * folklórico dance whirls open round them with the turn, its folds running
 * round and dust curling at its hem. A turn one way swings one side up, a
 * turn back the other; then a full spin flings both high at once, with a
 * shower of marigold petals. It falls and is gone.
 *
 * Seconds: it whirls open by 0.36, sweeps one way by 0.7 and the other by
 * 1.02, both sides up 1.12 to 1.62, down by 1.95; the petals land by 2.4.
 */
const LENGTH = 2.4;
const THROWN = 1.16;
const FALLS = 1.64;
const PETAL = { ink: 0x8a3a06, tones: [0xffa31f, 0xffc93d, 0xff7a26] };

/** How far the fighter has turned, in skirts gone by: what moves the cloth. */
const turn = (t: number) =>
  1.3 * easeOut(span(t, 0, 0.5)) +
  0.16 * Math.sin((t - 0.2) * 9.6) * (1 - smoothstep(0.98, 1.14, t)) +
  2.2 * easeOut(span(t, 0.98, 1.95));

/** How the skirt answers: -1 down to 1 up, for side `way`. */
function hand(t: number, way: number): number {
  const sway =
      way * Math.sin((t - 0.2) * 9.6) * (1 - smoothstep(0.98, 1.14, t)),
    both = life(t, 1.02, 1.24, FALLS, FALLS + 0.34);
  return sway * smoothstep(0.1, 0.36, t) + both;
}
function sweepAt(t: number, way: number): Sweep {
  const up = hand(t, way),
    late = hand(Math.max(0, t - 0.09), way),
    open = easeOut(span(t, 0.02, 0.36)),
    down = smoothstep(FALLS, 2.02, t),
    whirl = (1 - open) * 2.2;
  return {
    way,
    top:
      mix(mix(0.9, 1.16, Math.max(0, up)), 0.3, Math.max(0, -up)) *
        (1 - 0.6 * down) +
      whirl,
    bottom: mix(-1.72, -0.45, Math.max(0, up)),
    out: mix(0.1, 1, open) * (1 - 0.22 * down),
    high: 76,
    turned: turn(t),
    lag: 0.5 * (up - late) + 0.5 * whirl,
  };
}

/** Marigold petals, shaken off the hem and thrown at the top of the dance. */
function petals(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 14 : 46;
  for (let i = 0; i < n; i++) {
    const burst = i % 3 > 0,
      from = burst ? THROWN + 0.2 * hash(i) : mix(0.2, 1, hash(i)),
      k = span(t, from, from + 0.7 + 0.25 * hash(i + 1));
    if (k <= 0 || k >= 1) continue;
    const way = i % 2 ? 1 : -1,
      o = onSkirt(sweepAt(from, way), 1, hash(i + 5) * 0.8, from),
      far = easeOut(k),
      x = o.x + way * 26 * far * hash(i + 2) + 6 * Math.sin(k * 7 + i),
      y = o.y - 46 * far * hash(i + 3) + 96 * k * k,
      p = turned(
        s.at({
          x: Math.max(-137, Math.min(137, x)),
          y: Math.max(-108, Math.min(4 + 10 * hash(i + 8), y)),
        }),
        i + 6 * k * way,
        s.u * mix(3.6, 5.6, hash(i + 7)) * Math.min(1, k * 8),
      ),
      thin = 0.4 + 0.6 * Math.abs(Math.cos(k * 9 + i)),
      leaf = [
        p(0, 1),
        p(-0.8 * thin, 0),
        p(-0.66 * thin, -0.9),
        p(0, -0.66),
        p(0.66 * thin, -0.9),
        p(0.8 * thin, 0),
      ],
      pen = faded(g, 1 - smoothstep(0.76, 1, k));
    pen.lineStyle(1.8 * s.u, PETAL.ink).strokePoints(leaf, true, true);
    pen.fillStyle(PETAL.tones[i % 3]!).fillPoints(leaf, true);
  }
}

/** Dust the spin draws round the feet, on the floor, going its way. */
function swirl(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const spin = Math.max(
    life(t, 0.02, 0.12, 0.24, 0.62),
    life(t, 1.02, 1.16, 1.4, 1.85),
  );
  if (spin <= 0) return;
  for (let i = 0; i < (plain ? 2 : 4); i++) {
    const from = (i / (plain ? 2 : 4)) * TAU - turn(t) * 4,
      r = mix(56, 104, span(t, 0.02, 0.4)) - 9 * (i % 2),
      at = (q: number, w: number) =>
        s.at({
          x: (r + w) * Math.cos(from + 1.15 * q),
          y: 3 - (r + w) * flat * 0.8 * Math.sin(from + 1.15 * q),
        }),
      n = 10;
    // Thin at both ends, so nothing on it reads as an edge.
    g.fillStyle(0xf2d3a6, 0.62 * spin).fillPoints(
      [
        ...Array.from({ length: n + 1 }, (_, q) =>
          at(q / n, 4.5 * Math.sin((Math.PI * q) / n)),
        ),
        ...Array.from({ length: n - 1 }, (_, q) =>
          at(1 - (q + 1) / n, -2.5 * Math.sin((Math.PI * (q + 1)) / n)),
        ),
      ],
      true,
    );
  }
}

export const SKIRT_DANCE: DrawnEntrance = {
  length: LENGTH,
  still: 1.36,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      stay = 1 - smoothstep(1.86, 2.1, t);
    softPool(
      under,
      s,
      { x: 0, y: 1, w: 168, flat },
      0xffb03a,
      0.5 * life(t, 0.2, THROWN + 0.1, FALLS, 2.25),
      plain ? 5 : 11,
    );
    contactShadow(
      under,
      s,
      { x: 0, y: 2, w: 150 * easeOut(span(t, 0, 0.36)) },
      0.6 * stay,
    );
    if (stay > 0)
      for (const way of [-1, 1])
        drawSkirt(faded(under, stay), s, sweepAt(t, way), t, plain);
    swirl(under, s, t, flat, plain);
    petals(under, s, t, plain);
  },
};
