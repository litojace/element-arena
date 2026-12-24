import { BATTLE_GROUND_FLAT } from "../../ground";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, life, mix, span } from "../fx-timing";
import { blend } from "../auras/aura-kit";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  disc,
  cutStar,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Skyfall (Borealis, Mythical): "Ribbons of light fall from the sky". Two
 * heavy drapes of northern light drop from the sky, their hems pool on the
 * floor behind the fighter, and they swing open on a strip of night with
 * the pole star in it.
 *
 * Seconds: falls 0–0.45, opens 0.5–0.95, open to 1.75, thins away from the
 * hem up by 2.5.
 */
const LENGTH = 2.5;

const DARK = 0x0a2340,
  NIGHT = 0x0b1236;
/** The light from the drapes' tops to their hems. */
const TOP_LIGHT = 0x7a45e6,
  MID_LIGHT = 0x2f9fd8,
  LOW_LIGHT = 0x3ff0a0;
const HEM = 0xe9fff2;
const STAR = { ink: 0x24406e, lit: 0xffffff, shade: 0xaeefff };

/** Where they hang from, and the line on the floor their hems stand on. */
const SKY = -184,
  BACK = -15;
const FOLDS = 5,
  ALONG = FOLDS * 11;

/** One drape at a moment: its inner edge, how far down, how far up again. */
interface Drape {
  side: 1 | -1;
  open: number;
  drop: number;
  lift: number;
  t: number;
}

/**
 * A point of the cloth: `k` from the inner edge (0) to the outer (1), `h`
 * from the sky (0) to the hem (1). Opened, the inner edge is tied back: it
 * leans out and hangs from there.
 */
function cloth(d: Drape, k: number, h: number): Pt {
  const inner = mix(-3, mix(26, 74, smoothstep(0, 0.75, h)), d.open),
    outer = mix(144, 155, h),
    fold = k * FOLDS * TAU + 0.8,
    sway = Math.sin(d.t * 2.6 + k * 5 - h * 2) * 3 * h,
    down =
      easeOut(span(d.drop, 0.08 + 0.08 * Math.sin(k * 9), 1)) *
      (1 - 0.45 * d.lift),
    floor = BACK + 17 * k * k + 3.6 * Math.sin(fold),
    top = SKY + 4 * Math.sin(k * 7);
  return {
    x:
      d.side *
        // Each fold laps a little over the next, never back past itself.
        (mix(inner, outer, k) +
          ((0.75 * (outer - inner)) / (FOLDS * TAU)) * Math.cos(fold)) +
      sway,
    y: mix(top, floor, h * down),
  };
}

function drape(g: G, s: Stage, d: Drape, alpha: number, plain: boolean) {
  if (alpha <= 0 || d.drop <= 0) return;
  const line = (h: (k: number) => number, from = 0, to = 1, n = ALONG) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const k = mix(from, to, i / n);
        return s.at(cloth(d, k, h(k)));
      }),
    row = (h: number, from?: number, to?: number, n?: number) =>
      line(() => h, from, to, n),
    /** All of it from about `h` down to the hem: its rays end unevenly. */
    below = (h: number) => [
      ...line(
        (k) =>
          h +
          (1 - h) *
            (0.05 * Math.sin(k * 11 + d.t) +
              0.075 * Math.abs(Math.sin(k * 47 + 1.4 * Math.sin(k * 9)))),
        0,
        1,
        plain ? 24 : 38,
      ),
      // The hem's own line covers this edge's corners.
      ...row(1, 0, 1, FOLDS * 5).reverse(),
    ],
    bands = plain ? 6 : 12,
    dark = plain ? 3 : 5;
  // The cloth itself: dark first, so it stands on a pale court, then its
  // light, violet above and green toward the hem.
  for (let i = 0; i < dark; i++) {
    const h = mix(0.03, 0.85, i / dark);
    g.fillStyle(DARK, (1.7 / dark) * alpha).fillPoints(below(h), true);
  }
  for (let i = 0; i < bands; i++) {
    const k = (i + 0.5) / bands,
      colour =
        k < 0.5
          ? mixColour(TOP_LIGHT, MID_LIGHT, k * 2)
          : mixColour(MID_LIGHT, LOW_LIGHT, k * 2 - 1);
    g.fillStyle(colour, (mix(2.6, 5, k) / bands) * alpha).fillPoints(
      below(0.02 + k * 0.84),
      true,
    );
  }
  // Its folds: each turned away from the light on one side, lit on the other.
  for (let f = 0; f < FOLDS; f++) {
    const at = (f + 0.12) / FOLDS,
      shade = [
        ...row(0.26, at + 0.18 / FOLDS, at + 0.2 / FOLDS, 1),
        ...row(1, at, at + 0.36 / FOLDS, 4).reverse(),
      ],
      lit = [
        ...row(0.36, at + 0.62 / FOLDS, at + 0.64 / FOLDS, 1),
        ...row(1, at + 0.52 / FOLDS, at + 0.74 / FOLDS, 3).reverse(),
      ];
    g.fillStyle(0x0b2f5c, 0.42 * alpha).fillPoints(shade, true);
    g.fillStyle(0xc9ffe0, 0.38 * alpha).fillPoints(lit, true);
  }
  // Rays standing in it, each breathing on its own.
  if (!plain)
    for (let i = 0; i < 12; i++) {
      const k = (i + 0.3 + 0.5 * hash(i + 3)) / 12,
        tall = mix(0.25, 0.7, 0.5 + 0.5 * Math.sin(d.t * 3 + i * 2.1)),
        p = s.at(cloth(d, k, 1)),
        q = s.at(cloth(d, Math.min(1, k + 0.03), 1)),
        tip = s.at(cloth(d, k + 0.01, 1 - tall));
      g.fillStyle(HEM, 0.32 * alpha).fillTriangle(
        p.x,
        p.y,
        q.x,
        q.y,
        tip.x,
        tip.y,
      );
    }
  // The hem, heavy and bright, and the edge it opened along.
  const hem = row(1),
    edge = Array.from({ length: 13 }, (_, i) => s.at(cloth(d, 0, i / 12))),
    /** Leaving, the hem is the first to thin into mist. */
    firm = alpha * (1 - span(d.lift, 0, 0.45));
  g.lineStyle(6.5 * s.u, DARK, 0.75 * firm).strokePoints(hem);
  g.lineStyle(4.2 * s.u, LOW_LIGHT, firm).strokePoints(hem);
  g.lineStyle(1.8 * s.u, HEM, firm).strokePoints(hem);
  if (d.open > 0) {
    const low = edge.slice(4);
    g.lineStyle(3.4 * s.u, DARK, 0.6 * d.open * firm).strokePoints(low);
    g.lineStyle(1.7 * s.u, HEM, 0.9 * d.open * firm).strokePoints(low);
  }
}

/** How dark the night is, from the floor (`h` 1) to where it has thinned
 *  away: it has no top edge. */
const NIGHTFALL = [
  [1, 0.93],
  [0.62, 0.93],
  [0.55, 0.9],
  [0.48, 0.84],
  [0.42, 0.74],
  [0.36, 0.62],
  [0.3, 0.48],
  [0.24, 0.34],
  [0.18, 0.21],
  [0.12, 0.1],
  [0.06, 0.03],
  [0, 0],
] as const;
/** On a 2D canvas, the steps from one of those to the next: each too faint a
 *  change to show as a band. */
const NIGHT_STEPS = 5;

/** The strip of night they open on, darkest low, and its stars. */
function night(g: G, s: Stage, d: Drape, alpha: number, plain: boolean) {
  if (alpha <= 0 || d.open <= 0) return;
  const across = (h: number) =>
    ([-1, 1] as const).map((side) => s.at(cloth({ ...d, side }, 0.03, h)));
  blend(
    g,
    NIGHTFALL.map(([h, dark]) => [across(h), [NIGHT, dark * alpha]]),
    NIGHT_STEPS,
  );
  for (let i = 0; i < 9; i += plain ? 2 : 1) {
    const p = s.at({
      x: mix(-34, 34, hash(i + 11)) * d.open,
      y: mix(-150, -84, hash(i + 31)),
    });
    g.fillStyle(0xffffff, alpha * (0.6 + 0.35 * Math.sin(d.t * 4 + i * 1.7)));
    disc(g, p.x, p.y, mix(0.9, 1.7, hash(i)) * s.u);
  }
  const pole = s.at({ x: -41, y: -51 }),
    shine = d.open * (0.94 + 0.06 * Math.sin(d.t * 5));
  disc(
    disc(
      g.fillStyle(0x8fe9ff, 0.22 * alpha * d.open),
      pole.x,
      pole.y,
      15 * shine * s.u,
    ),
    pole.x,
    pole.y,
    9.5 * shine * s.u,
  );
  cutStar(g, pole.x, pole.y, 11 * shine * s.u, STAR, alpha * d.open);
}

/** The hems' light on the floor: a streak under every fold, running to us. */
function reflect(g: G, s: Stage, d: Drape, flat: number, alpha: number) {
  if (alpha <= 0) return;
  for (let f = 0; f < FOLDS * 2; f++) {
    const k = (f + 0.5) / (FOLDS * 2),
      p = cloth({ ...d, lift: 0 }, k, 1),
      w = 10 + 3 * Math.sin(d.t * 3 + f * 2),
      long = mix(46, 78, hash(f + 4)) * flat * 1.4,
      [a, b, c] = [
        s.at({ x: p.x - w, y: p.y }),
        s.at({ x: p.x + w, y: p.y }),
        s.at({ x: p.x * 1.07, y: p.y + long }),
      ];
    g.fillStyle(f % 2 ? HEM : LOW_LIGHT, 0.14 * alpha);
    g.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
  }
}
/** Mist along the foot of the night, where it meets the floor. */
function mist(g: G, s: Stage, d: Drape, alpha: number) {
  for (let i = 0; i < 10; i++) {
    const p = s.at({
        x: mix(-76, 76, i / 9) * d.open + 3 * Math.sin(d.t * 2 + i),
        y: BACK - 2 + 2 * Math.sin(i * 2.3),
      }),
      w = mix(40, 62, hash(i + 70)) * s.u;
    for (const k of [1, 0.6])
      g.fillStyle(k === 1 ? LOW_LIGHT : HEM, 0.12 * alpha).fillEllipse(
        p.x,
        p.y,
        w * k,
        w * 0.42 * k,
        18,
      );
  }
}

export const SKYFALL: DrawnEntrance = {
  length: LENGTH,
  still: 1.15,
  reach: { w: 350, h: 260, feet: 0.665 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      stay = Math.min(1, t * 9) * (1 - easeIn(span(t, 1.75, LENGTH))),
      open = smoothstep(0.5, 0.95, t),
      drop = span(t, 0, 0.45),
      lift = span(t, 1.82, LENGTH),
      light = life(t, 0.3, 0.55, 1.75, 2.35);
    // Dusk on its own floor, then the light the hems throw on it.
    softPool(under, s, { x: 0, y: 0, w: 336, flat }, NIGHT, 0.5 * light);
    for (const side of [-1, 1])
      softPool(
        under,
        s,
        { x: side * mix(60, 92, open), y: 4, w: 160, flat },
        LOW_LIGHT,
        0.6 * light,
      );
    const both = ([-1, 1] as const).map((side): Drape => ({
      side,
      open,
      drop,
      lift,
      t,
    }));
    // The night goes first, then the drapes lift off it like mist.
    const dark = open * (1 - span(t, 1.6, 1.95));
    night(under, s, { ...both[0], lift: 0 }, dark, plain);
    mist(under, s, both[0], dark);
    for (const d of both) {
      reflect(under, s, d, flat, light);
      drape(under, s, d, stay, plain);
    }
  },
};
