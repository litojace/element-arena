import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, life, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { between, faded } from "../signature/pens";
import {
  contactShadow,
  softPool,
  stageAt,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import {
  drawSkirt,
  drawSkirtBack,
  FLOOR,
  onSkirt,
  type Skirt,
} from "./dance-skirt";

/**
 * Alma Mexicana's entrance: the fighter spins in, and the big skirt of a
 * folklórico dance whirls open round their waist with the turn, its folds
 * running round and dust curling at its hem. They lift one side, then the
 * other; then a full spin flings both high at once, with a shower of marigold
 * petals. It falls to the floor round their feet, the last of the turn draws
 * it in, and it is let go: it lies round the feet a moment and is gone.
 *
 * Seconds: it whirls open by 0.36, one side up by 0.7 and the other by 1.02,
 * both up 1.12 to 1.62, down by 1.82, drawn in by 1.95, let go
 * by 2.03, gone at 2.13; the petals land by
 * 2.4.
 */
const LENGTH = 2.4;
const THROWN = 1.16;
/** When both sides come down, are on the floor, are drawn in, when the
 *  waistband has dropped too, and when it is all gone. */
const FALLS = 1.62,
  DOWN = 1.82,
  DRAWN = 1.95,
  LIES = 2.03,
  GONE = 2.13;
/** How wide it is drawn in to: never to a strip before the belly. */
const NARROW = 0.55;
/** Where the hem then lies: how far out at either side, and how low. */
const FALLEN: Pt = { x: 68, y: 2 };
/** Half how much of it is in front of the wearer. */
const WORN = 50;
const PETAL = { ink: 0x8a3a06, tones: [0xffa31f, 0xffc93d, 0xff7a26] };

/** How far the fighter has turned, in skirts gone by: what moves the cloth. */
const turn = (t: number) =>
  1.3 * easeOut(span(t, 0, 0.5)) +
  0.16 * Math.sin((t - 0.2) * 9.6) * (1 - smoothstep(0.98, 1.14, t)) +
  2.2 * easeOut(span(t, 0.98, 1.95));

/** How the dancer lifts side `way`: -1 down to 1 up. */
function hand(t: number, way: number): number {
  const sway =
      way * Math.sin((t - 0.2) * 9.6) * (1 - smoothstep(0.98, 1.14, t)),
    both = smoothstep(1.02, 1.24, t);
  return sway * smoothstep(0.1, 0.36, t) + both;
}
/** Where that hand holds the hem. */
function held(t: number, way: number): Pt {
  const up = hand(t, way),
    high = Math.max(0, up),
    low = Math.max(0, -up),
    // Let go, it falls.
    fell = easeIn(span(t, FALLS, DOWN));
  return {
    x: mix(106 + 8 * high - 10 * low, FALLEN.x, fell),
    y: mix(-44 - 24 * high + 26 * low, FALLEN.y, fell),
  };
}
export function skirtAt(t: number, hop: number): Skirt {
  return {
    left: held(t, -1),
    right: held(t, 1),
    open: easeOut(span(t, 0.02, 0.36)),
    wide: mix(1, NARROW, smoothstep(DOWN - 0.04, DRAWN, t)),
    dropped: easeIn(span(t, DRAWN, LIES)),
    hop,
    lag:
      1.4 * (1 - easeOut(span(t, 0.02, 0.4))) +
      0.7 * (hand(Math.max(0, t - 0.09), 1) - hand(t, 1)),
    turned: turn(t),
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
      o = onSkirt(skirtAt(from, 0), 1, way * mix(0.3, 1, hash(i + 5)), from),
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
  draw(under, x, y, sc, t, front, flat = 0.42, plain = false, hop = 0) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      left = 1 - span(t, LIES, GONE),
      skirt = skirtAt(t, hop);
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
      // Under the hem's front, and as wide.
      { x: 0, y: FLOOR - 3, w: 150 * skirt.open * skirt.wide },
      0.6 * Math.min(1, 3 * skirt.open) * left,
    );
    swirl(under, s, t, flat, plain);
    if (left > 0) {
      drawSkirtBack(faded(under, left), s, skirt, t);
      drawSkirt(faded(under, left), s, skirt, t, plain);
    }
    // Worn: its front hangs before the belly and the feet. Only that part is
    // drawn over the fighters, so its sides never cover the next one.
    if (left > 0 && front && front !== under)
      drawSkirt(
        between(
          faded(front, left),
          s.at({ x: -WORN, y: 0 }).x,
          s.at({ x: WORN, y: 0 }).x,
        ),
        s,
        skirt,
        t,
        plain,
      );
    petals(under, s, t, plain);
  },
};
