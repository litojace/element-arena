import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, life, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { seasonLook } from "./season";
import {
  cutStar,
  disc,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  tapered,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Tidal Voyage entrance (a season's entrance): a swell of sea lifts a folded
 * paper boat up behind the fighter. It tips over the crest, settles, and the
 * season's stars splash down round it and float.
 *
 * Seconds: the swell 0–0.45, the boat at its highest 0.5, down and bobbing
 * by 0.95; stars land 0.35–1.1; the water runs off 1.6–2.3.
 */
const LENGTH = 2.4;
const LOOK = seasonLook("tide");

const SEA = {
  ink: 0x0f2c57,
  deep: 0x1b5aa6,
  mid: 0x2f8bd6,
  lit: LOOK.color,
  glass: LOOK.accent,
  foam: LOOK.core,
};
/** Paper: its lit side, the side in shade, and the blue lines printed on it. */
const PAPER = {
  ink: 0x3a4a63,
  lit: 0xfffdf4,
  base: 0xeee6d3,
  shade: 0xc9c3bd,
  deep: 0x97a0b1,
  line: 0x7fb4e8,
};
/**
 * Half the sea's width on the floor; the line the swell and boat stand on,
 * behind the feet; the middle of the water on the floor round them.
 */
const WIDE = 112,
  BACK = -14,
  POOL = -6;

/** How high the swell stands in its middle at `t`. */
const swell = (t: number) =>
  52 * easeOut(span(t, 0.02, 0.45)) -
  24 * smoothstep(0.55, 0.95, t) +
  3 * Math.sin(t * 5) * span(t, 0.9, 1.2);

/** How far out the water lies at `t`, 1 at its widest: it runs back as it goes. */
const spread = (t: number) =>
  mix(0.52, 1, easeOut(span(t, 0.02, 0.5))) *
  (1 - 0.25 * smoothstep(1.55, 2.3, t));

/** The water's top line at `x` from its middle, up from the floor. */
const surface = (x: number, t: number, high: number) => {
  const k = Math.min(1, Math.abs(x) / WIDE);
  return (
    (high + 6) * (0.5 + 0.5 * Math.cos(Math.PI * k)) ** 0.8 +
    (1 - k * k) *
      (3.2 * Math.sin(x * 0.085 - t * 7) + 1.8 * Math.sin(x * 0.19 + t * 5))
  );
};

/** The hump of sea: deep below, lit through at the top, foam on its line. */
function sea(
  g: G,
  s: Stage,
  t: number,
  a: number,
  near: boolean,
  plain: boolean,
) {
  const high = swell(t) * (near ? 0.62 : 1),
    y = BACK + (near ? 11 : 0),
    // It stands within the water on the floor, never past its shore.
    wide = (near ? 0.94 : 0.86) * spread(t),
    n = plain ? 24 : 40,
    top = (sink: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const x = mix(-WIDE, WIDE, i / n);
        return s.at({
          x: x * wide,
          y: y - surface(x, t + (near ? 0.4 : 0), high) * (1 - sink),
        });
      }),
    /** The foot of it: round, as it lies on the floor. */
    foot = Array.from({ length: 13 }, (_, i) => {
      const turn = (i / 12) * Math.PI;
      return s.at({
        x: Math.cos(turn) * WIDE * wide,
        y: y + Math.sin(turn) * 9,
      });
    }),
    body = (sink: number) => [...top(sink), ...foot];
  // Its edge only along the top, run out to a point at each end: below, it
  // runs into the water on the floor.
  g.fillStyle(SEA.ink, a).fillPoints(tapered(top(0.02), 6.4 * s.u), true);
  g.fillStyle(near ? SEA.mid : SEA.deep, a).fillPoints(body(0), true);
  const steps = plain ? 3 : 6;
  for (let i = 0; i < steps; i++) {
    const k = i / steps;
    // Light comes in through the thin top: lit above, deep at its foot.
    g.fillStyle(
      near ? mixColour(SEA.lit, SEA.mid, k) : mixColour(SEA.mid, SEA.deep, k),
      0.55 * a,
    ).fillPoints(
      [...top(0.1 + k * 0.6), ...top(0.24 + k * 0.62).reverse()],
      true,
    );
  }
  if (near)
    for (let i = 0; i < 7; i++) {
      // Slow bright lines that slide along it.
      const x0 = ((hash(i + 3) + t * 0.16) % 1) * 170 - 85,
        depth = 0.3 + 0.55 * hash(i + 9),
        line = [-12, -4, 4, 12].map((dx) =>
          s.at({
            x: x0 + dx,
            y: y - surface(x0 + dx, t + 0.4, high) * (1 - depth) + 2,
          }),
        );
      g.fillStyle(SEA.glass, 0.65 * a).fillPoints(
        tapered(line, 1.9 * s.u, 0.33),
        true,
      );
    }
  g.fillStyle(SEA.foam, a).fillPoints(tapered(top(0.02), 3.6 * s.u), true);
  if (near)
    g.fillStyle(SEA.lit, 0.8 * a).fillPoints(
      tapered(top(0.13), 1.4 * s.u),
      true,
    );
}

/**
 * The boat, folded from one sheet: a sail that stands up in the middle, and
 * a hull whose ends rise to two points. `at` turns its own space, keel at
 * (0, 0), into the picture's.
 */
function boat(g: G, at: (p: Pt) => Pt, u: number, a: number) {
  const pts = (...xy: number[]) =>
      Array.from({ length: xy.length / 2 }, (_, i) =>
        at({ x: xy[i * 2], y: xy[i * 2 + 1] }),
      ),
    face = (colour: number, ...xy: number[]) =>
      g.fillStyle(colour, a).fillPoints(pts(...xy), true);
  // The far side of the hull, seen over the near one.
  solidShape(
    g,
    pts(-86, -48, -30, -36, 30, -36, 86, -48, 40, -16, -40, -16),
    PAPER.deep,
    PAPER.ink,
    1.7 * u,
    a,
  );
  // The sail: two faces that meet on the fold.
  solidShape(
    g,
    pts(-46, -20, 0, -108, 46, -20),
    PAPER.base,
    PAPER.ink,
    1.9 * u,
    a,
  );
  face(PAPER.lit, -46, -20, 0, -108, 5, -20);
  face(PAPER.shade, 5, -20, 0, -108, 46, -20);
  g.lineStyle(1.3 * u, PAPER.line, 0.75 * a);
  for (const k of [0.34, 0.5, 0.66, 0.82]) {
    const y = mix(-108, -20, k),
      half = 46 * k;
    g.strokePoints(pts(-half * 0.92, y, mix(0, 5, k), y));
    g.strokePoints(pts(mix(0, 5, k) + 1, y, half * 0.9, y + 2));
  }
  // The near side of the hull, its fold turned over along the top.
  solidShape(
    g,
    pts(-92, -50, -46, -26, 0, -14, 46, -26, 92, -50, 58, 0, -58, 0),
    PAPER.base,
    PAPER.ink,
    1.9 * u,
    a,
  );
  face(PAPER.lit, -92, -50, -46, -26, 0, -14, -14, 0, -58, 0);
  face(PAPER.shade, 92, -50, 58, 0, 30, 0, 46, -26);
  g.lineStyle(1.3 * u, PAPER.line, 0.75 * a);
  g.strokePoints(pts(-76, -30, -50, -14, -12, -6));
  g.strokePoints(pts(76, -30, 52, -14, 14, -6));
  g.lineStyle(1.2 * u, PAPER.deep, 0.8 * a);
  g.strokePoints(pts(0, -14, 14, 0));
  g.strokePoints(pts(0, -14, -14, 0));
}

/** Where each star comes down, when, and how big: they float, both sides. */
const STARS = [
  { x: -78, at: 0.42, r: 10 },
  { x: 70, at: 0.52, r: 11 },
  { x: -50, at: 0.66, r: 8 },
  { x: 92, at: 0.74, r: 8 },
  { x: -96, at: 0.84, r: 8 },
  { x: 48, at: 0.94, r: 9 },
  { x: -66, at: 1.06, r: 9 },
];
const FALL = 0.36;

function stars(g: G, s: Stage, t: number, a: number, plain: boolean) {
  const high = swell(t) * 0.62,
    /** The near water's line, where they float. */
    line = (x: number) => BACK + 11 - surface(x, t + 0.4, high);
  STARS.forEach((star, i) => {
    const k = span(t, star.at - FALL, star.at);
    if (k <= 0) return;
    const down = t - star.at,
      drift = star.x + 3 * Math.sin(t * 1.5 + i),
      sway = Math.max(0, down),
      y =
        k < 1
          ? mix(-150, line(star.x), k * k)
          : line(drift) - 2 + 9 * Math.exp(-6 * sway) * Math.sin(sway * 15),
      p = s.at({ x: k < 1 ? star.x : drift, y }),
      shown = a * Math.min(1, k * 4);
    if (k < 1) {
      const tip = s.at({ x: star.x, y: y - 30 * k - 8 }),
        w = star.r * 0.4 * s.u;
      g.fillStyle(SEA.lit, 0.75 * shown).fillTriangle(
        p.x - w,
        p.y,
        p.x + w,
        p.y,
        tip.x,
        tip.y,
      );
    }
    cutStar(g, p.x, p.y, star.r * s.u, LOOK.star, shown);
    const splash = span(down, 0, 0.42);
    if (splash <= 0 || splash >= 1) return;
    // It throws up a small crown of drops and leaves a ring on the water.
    const at = s.at({ x: star.x, y: line(star.x) + 3 });
    g.lineStyle(1.8 * s.u, SEA.foam, (1 - splash) * a).strokeEllipse(
      at.x,
      at.y,
      mix(10, 44, easeOut(splash)) * s.u,
      mix(3, 12, easeOut(splash)) * s.u,
      20,
    );
    for (let j = 0; j < (plain ? 4 : 7); j++) {
      const way = mix(-1, 1, (j + hash(i * 3 + j)) / 7),
        d = s.at({
          x: star.x + way * 26 * splash,
          y:
            line(star.x) -
            4 * splash * (1 - splash) * mix(18, 36, hash(i + j * 5)),
        }),
        r = mix(1.7, 3.2, hash(i * 2 + j)) * (1 - 0.5 * splash) * s.u,
        fade = a * Math.min(1, splash * 9) * (1 - splash ** 3);
      disc(g.fillStyle(SEA.ink, 0.8 * fade), d.x, d.y, r * 1.45);
      disc(g.fillStyle(SEA.foam, fade), d.x, d.y, r);
    }
  });
}

/** The thin sheet of water that runs over the floor, foam at its lip. */
function wash(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const gone = smoothstep(1.55, 2.3, t),
    a = Math.min(1, t * 7) * (1 - gone);
  if (a <= 0) return;
  const n = plain ? 34 : 52,
    rx = 116 * spread(t),
    edge = (k: number) =>
      Array.from({ length: n }, (_, i) => {
        const turn = (i / n) * TAU,
          r =
            rx * k +
            2.6 * Math.sin(turn * 5 + t * 3) +
            1.7 * Math.sin(turn * 8 - t * 2);
        return s.at({
          x: Math.cos(turn) * r,
          y: POOL + Math.sin(turn) * r * flat * 0.62,
        });
      });
  g.fillStyle(SEA.ink, 0.32 * a).fillPoints(edge(1.04), true);
  g.fillStyle(SEA.foam, 0.95 * a).fillPoints(edge(1), true);
  g.fillStyle(SEA.lit, a).fillPoints(edge(0.95), true);
  g.fillStyle(SEA.mid, 0.75 * a).fillPoints(edge(0.86), true);
  g.lineStyle(1.6 * s.u, SEA.foam, 0.55 * a).strokePoints(
    edge(0.72),
    true,
    true,
  );
}

export const PAPER_BOAT: DrawnEntrance = {
  length: LENGTH,
  still: 0.95,
  reach: { w: 250, h: 212, feet: 0.7 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      gone = smoothstep(1.6, 2.3, t),
      a = Math.min(1, t * 8) * (1 - easeIn(gone));
    if (a <= 0) return;
    softPool(
      under,
      s,
      { x: 0, y: -4, w: 236, flat },
      SEA.deep,
      0.45 * a,
      plain ? 4 : 9,
    );
    wash(under, s, t, flat, plain);
    // Leaving, the sea sinks and takes the boat down with it.
    const sunk = 118 * easeIn(gone),
      sea0: Stage = {
        ...s,
        at: (p) => s.at({ x: p.x, y: mix(p.y, BACK, gone * 0.7) }),
      };
    sea(under, sea0, t, a, false, plain);
    const rise = easeOut(span(t, 0.06, 0.5)),
      ride = BACK - swell(t) * 0.78 + 20 + sunk + mix(26, 0, rise),
      tilt =
        -0.2 * life(t, 0.1, 0.32, 0.36, 0.56) +
        0.17 * life(t, 0.5, 0.68, 0.7, 0.95) +
        0.045 * Math.sin(t * 5) * span(t, 0.95, 1.2),
      cos = Math.cos(tilt),
      sin = Math.sin(tilt),
      size = mix(0.7, 1, rise);
    boat(
      under,
      (p) =>
        s.at({
          x: (p.x * cos - p.y * sin) * size,
          // What is under the water isn't seen.
          y: Math.min(BACK + 6, ride + (p.x * sin + p.y * cos) * size),
        }),
      s.u,
      a,
    );
    sea(under, sea0, t, a, true, plain);
    stars(under, sea0, t, a, plain);
  },
};
