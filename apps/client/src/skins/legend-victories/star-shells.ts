import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  branches,
  streaks,
  type EmberTone,
  type Star,
} from "../signature/embers";
import {
  cutStar,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import { fireStripes } from "./fire-stripes";

/**
 * Stars & Stripes' victory: shells that open as five-pointed stars at the
 * winner's sides, under the name and the health bar, and weep gold: a red one
 * at the left, a blue one at the right, then a small white one past each. Then
 * they draw up and aside, and the stripes come: five trails of fire, red and white, fly in behind the winner
 * from one side to the other and wave there like a flag (fire-stripes.ts).
 *
 * Seconds: the stars open at 0.3, 0.44, 0.6 and 0.74, the stripes fly in
 * 0.95 to 1.4 and burn out after their heads by 2.55.
 */
const LENGTH = 2.6;

const RED: EmberTone = { ink: 0x5e0f22, base: 0xf0384e, lit: 0xffc0b8 };
const BLUE: EmberTone = { ink: 0x14235e, base: 0x4a7cf0, lit: 0xd0e2ff };
const GOLD: EmberTone = { ink: 0x6b3a08, base: 0xffbe45, lit: 0xfff3c0 };
const WHITE: EmberTone = { ink: 0x3a3550, base: 0xfff3dc, lit: 0xffffff };

interface Shell {
  at: Pt;
  /** Where it makes way to as the stripes come, and how large it is there. */
  aside: Pt & { size: number };
  opens: number;
  /** From its middle to a point. */
  r: number;
  tone: EmberTone;
  /** The small star inside. */
  heart: EmberTone;
  /** What it sheds. */
  sparks: EmberTone;
}
const SHELLS: Shell[] = [
  {
    at: { x: -72, y: -68 },
    aside: { x: -84, y: -79, size: 0.8 },
    opens: 0.3,
    r: 36,
    tone: RED,
    heart: WHITE,
    sparks: GOLD,
  },
  {
    at: { x: 72, y: -68 },
    aside: { x: 84, y: -79, size: 0.8 },
    opens: 0.44,
    r: 36,
    tone: BLUE,
    heart: WHITE,
    sparks: GOLD,
  },
  {
    at: { x: -116, y: -34 },
    aside: { x: -124, y: -86, size: 0.72 },
    opens: 0.6,
    r: 21,
    tone: WHITE,
    heart: RED,
    sparks: WHITE,
  },
  {
    at: { x: 116, y: -33 },
    aside: { x: 124, y: -86, size: 0.72 },
    opens: 0.74,
    r: 21,
    tone: WHITE,
    heart: BLUE,
    sparks: WHITE,
  },
];
/** How long a shell climbs, and how long it burns. */
const CLIMB = 0.28,
  BURN = 1.75;

/** When the stars make way for the stripes. */
const ASIDE = [0.88, 1.3] as const;
function madeWay(o: Shell, t: number): Shell {
  const k = smoothstep(...ASIDE, t);
  return {
    ...o,
    at: { x: mix(o.at.x, o.aside.x, k), y: mix(o.at.y, o.aside.y, k) },
    r: o.r * mix(1, o.aside.size, k),
  };
}

/** The corners of a five-pointed star of radius 1, point up. */
const CORNERS: Pt[] = Array.from({ length: 10 }, (_, i) => {
  const a = -TAU / 4 + (i * TAU) / 10,
    d = i % 2 ? 0.45 : 1;
  return { x: Math.cos(a) * d, y: Math.sin(a) * d };
});
/** Which corners shed a trail of fire: the points, then the hollows. */
const SHEDS = [2, 8, 4, 6, 3, 7, 5];

/** The star's outline in fire: a dark edge, its colour, a lit thread. */
function outline(
  g: G,
  s: Stage,
  pts: Pt[],
  wide: number,
  tone: EmberTone,
  a: number,
) {
  const line = pts.map(s.at);
  for (const [w, color, alpha] of [
    [wide * 2, tone.ink, 0.8],
    [wide * 1.25, tone.base, 1],
    [wide * 0.5, tone.lit, 1],
  ])
    g.lineStyle(w * s.u, color, alpha * a).strokePoints(line, true, true);
}

/** The shell `k` of the way through its burn: a star that opens and weeps. */
function burst(g: G, s: Stage, o: Shell, k: number, plain: boolean) {
  const a = smoothstep(0, 0.06, k) * (1 - smoothstep(0.76, 1, k)),
    r = o.r * easeOut(Math.min(1, k * 4.2)),
    sink = 6 * k * k,
    star = (d: number) =>
      CORNERS.map((p) => ({
        x: o.at.x + p.x * d,
        y: o.at.y + p.y * d + sink,
      })),
    rim = star(r);
  // The fire it sheds, falling from its corners in long bent trails.
  const shed = smoothstep(0.16, 0.7, k);
  if (shed > 0)
    branches(
      g,
      s,
      SHEDS.map((c, i) => {
        const from = rim[c],
          // Down to the floor at most.
          long = Math.min(
            o.r * (0.75 + 0.45 * hash(i + o.opens * 90)) * shed,
            -3 - from.y,
          ),
          out = CORNERS[c].x * o.r * 0.3 * shed;
        // Root on the star, tip lowest: each burns out from the root.
        return [0, 0.35, 0.7, 1].map((q) => ({
          x: from.x + out * Math.sqrt(q),
          y: from.y + long * q ** 1.4,
        }));
      }),
      o.sparks,
      a,
      plain,
    );
  // The light inside it.
  g.fillStyle(
    o.tone.base,
    0.42 * a * (1 - smoothstep(0.6, 0.98, k)),
  ).fillPoints(rim.map(s.at), true);
  outline(g, s, rim, o.r * 0.1, o.tone, a);
  outline(g, s, star(r * 0.46), o.r * 0.07, o.heart, a);
  if (plain) return;
  // A bright spark on each of its points.
  for (const c of [0, 2, 4, 6, 8]) {
    const p = s.at(rim[c]),
      glint = 0.75 + 0.25 * Math.sin(k * 16 + c);
    cutStar(
      g,
      p.x,
      p.y,
      o.r * 0.24 * glint * s.u,
      { ink: o.tone.ink, lit: 0xffffff, shade: o.tone.lit },
      a,
    );
  }
}
/** Its heart, bright as it opens. */
function flash(g: G, s: Stage, o: Shell, t: number) {
  const open = Math.sin(Math.PI * span(t, o.opens - 0.05, o.opens + 0.2)),
    p = s.at(o.at),
    tones = { ink: o.tone.base, lit: 0xffffff, shade: o.tone.lit };
  cutStar(g, p.x, p.y, o.r * 0.6 * open * s.u, tones, open);
}
/** The rocket that carries it up from the floor, a spark on a long tail. */
function climb(g: G, s: Stage, o: Shell, t: number, plain: boolean) {
  const k = span(t, o.opens - CLIMB, o.opens);
  if (k <= 0 || k >= 1) return;
  const y = (q: number) => mix(-4, o.at.y, easeOut(Math.max(0, q))),
    x = o.at.x,
    spark: Star = {
      tip: { x, y: y(k) },
      tail: { x, y: y(k - 0.22) },
      wide: 2,
      tone: o.tone,
    };
  streaks(
    g,
    s,
    [spark],
    smoothstep(0, 0.2, k) * (1 - smoothstep(0.85, 1, k)),
    plain,
  );
}

export const STAR_SHELLS: DrawnVictory = {
  length: LENGTH,
  // The stripes are across, and all four stars still bright.
  still: 1.45,
  reach: { w: 300, h: 132, feet: 0.86 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc);
    fireStripes(under, s, t, plain);
    for (const o of SHELLS) {
      climb(under, s, o, t, plain);
      const k = span(t, o.opens, o.opens + BURN);
      if (k > 0 && k < 1) burst(under, s, madeWay(o, t), k, plain);
      flash(under, s, o, t);
    }
  },
};
