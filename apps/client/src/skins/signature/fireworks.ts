import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  billow,
  contactShadow,
  cutStar,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { aboveFloor, faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Fireworks (Festival's finale): two rockets climb out of striped tubes at
 * the winner's sides and open beside the name plate: a round red and gold
 * peony at the left, a gold willow at the right that droops and rains. Two
 * small ones follow, lower.
 *
 * Seconds: lit at 0.08, both open at 0.5 (full at 0.8), the small ones at
 * 1.15 and 1.4; all embers out by 2.65, the tubes gone by 2.95.
 */
const LENGTH = 3;
/** Drawn a little larger than it shows, to keep to an Epic's room. */
const SIZE = 0.86;

const PAPER = { ink: 0x5a1424, base: 0xe5394f, shade: 0xa9203a, lit: 0xff8a8f };
const CREAM = { base: 0xfff1d2, shade: 0xe0bf8d };
const GOLD = { ink: 0x6b3a08, base: 0xffb52e, lit: 0xfff0b0 };
const RED = { ink: 0x5e0f22, base: 0xf5405a, lit: 0xffb0a8 };
const PINK = { ink: 0x5b1552, base: 0xff6fcf, lit: 0xffd5f2 };
const TEAL = { ink: 0x0d4152, base: 0x2fc6d8, lit: 0xc6fbff };

/** A shell: where it opens, from which tube, when, and how. */
interface Shell {
  at: Pt;
  from: number;
  lit: number;
  opens: number;
  kind: "peony" | "willow" | "small";
  tone: typeof GOLD;
}
const SHELLS: Shell[] = [
  {
    at: { x: -109, y: -112 },
    from: -106,
    lit: 0.08,
    opens: 0.48,
    kind: "peony",
    tone: RED,
  },
  {
    at: { x: 107, y: -122 },
    from: 106,
    lit: 0.1,
    opens: 0.52,
    kind: "willow",
    tone: GOLD,
  },
  {
    at: { x: -92, y: -66 },
    from: -106,
    lit: 0.86,
    opens: 1.15,
    kind: "small",
    tone: TEAL,
  },
  {
    at: { x: 94, y: -60 },
    from: 106,
    lit: 1.1,
    opens: 1.4,
    kind: "small",
    tone: PINK,
  },
];

/** One star of a shell at `k` of its life, with its tail behind it. */
interface Star {
  tip: Pt;
  tail: Pt;
  wide: number;
  tone: typeof GOLD;
}
function streaks(g: G, s: Stage, stars: Star[], a: number, plain: boolean) {
  const shape = ({ tip, tail, wide }: Star, grow: number) => {
    const l = Math.hypot(tip.x - tail.x, tip.y - tail.y) || 1,
      nx = -((tip.y - tail.y) / l),
      ny = (tip.x - tail.x) / l,
      w = wide * grow,
      on = (k: number, side: number) =>
        s.at({
          x: mix(tail.x, tip.x, k) + nx * side * w,
          y: mix(tail.y, tip.y, k) + ny * side * w,
        });
    return [
      on(0, 0),
      on(0.72, -1),
      on(1 + w / l / 2, -0.5),
      on(1 + w / l / 2, 0.5),
      on(0.72, 1),
    ];
  };
  for (const o of stars)
    g.fillStyle(o.tone.ink, 0.8 * a).fillPoints(shape(o, 1.75), true);
  for (const o of stars)
    g.fillStyle(o.tone.base, a).fillPoints(shape(o, 1), true);
  if (plain) return;
  for (const o of stars)
    g.fillStyle(o.tone.lit, a).fillPoints(shape(o, 0.45), true);
}

/** Rows of stars flying out evenly, round as a flower. */
function peony(o: Shell, k: number, big: number): Star[] {
  const rows: [number, number, typeof GOLD][] = [
    [14, 1, o.tone],
    [10, 0.66, o.kind === "small" ? o.tone : GOLD],
    [6, 0.34, o.kind === "small" ? GOLD : { ...GOLD, base: GOLD.lit }],
  ];
  return rows
    .slice(0, o.kind === "small" ? 2 : 3)
    .flatMap(([n, far, tone], row) =>
      Array.from(
        { length: o.kind === "small" ? n - 4 : n },
        (_, i, l = o.kind === "small" ? n - 4 : n) => {
          const a = ((i + row / 2) / l) * TAU,
            r = big * far * easeOut(Math.min(1, k * 1.5)),
            // The tail catches up as it slows, and all of it sinks a little.
            back = mix(0.35, 0.8, Math.min(1, k * 1.6)),
            fall = 13 * k * k,
            on = (d: number): Pt => ({
              x: o.at.x + Math.cos(a) * d,
              y: o.at.y + Math.sin(a) * d + fall * (d / (r || 1)),
            });
          return {
            tip: on(r),
            tail: on(r * back),
            wide: big * 0.07 * (1 - 0.55 * k),
            tone,
          };
        },
      ),
    );
}

/** Long gold branches that open like an umbrella, bend over and hang. */
function willow(
  g: G,
  s: Stage,
  o: Shell,
  k: number,
  a: number,
  plain: boolean,
) {
  const n = plain ? 9 : 14,
    paths = Array.from({ length: n }, (_, i) => {
      // Seen from the side, an umbrella's ribs crowd toward its edges.
      const v = -Math.cos((Math.PI * i) / (n - 1)),
        far = 37 + 5 * hash(i),
        lift = 34 * Math.sqrt(1 - 0.8 * v * v) + 5 * (hash(i + 7) - 0.5),
        on = (q: number): Pt => {
          // Thrown out hard, then only falling.
          const e = 1 - (1 - q) ** 8;
          return {
            x: o.at.x + v * far * e,
            y:
              o.at.y -
              lift * 1.35 * e +
              92 * q ** 1.9 * (0.8 + 0.2 * hash(i + 3)),
          };
        },
        tail = 0.5 * smoothstep(0.45, 1, k) * k;
      // The branch burns out from its root.
      return Array.from({ length: 7 }, (_, f) =>
        on(mix(tail, k * 0.78, f / 6)),
      );
    }),
    row = (w: number, tone: number, alpha: number) => {
      g.fillStyle(tone, alpha);
      for (const p of paths)
        g.fillPoints(
          limb(p, (f) => w * mix(0.3, 1, f), plain ? 6 : 10).map(s.at),
          true,
        );
    };
  row(2.5, o.tone.ink, 0.75 * a);
  row(1.35, o.tone.base, a);
  if (!plain) row(0.6, o.tone.lit, a);
  for (const [i, p] of paths.entries()) {
    if (i % 2) continue;
    const end = s.at(p[6]);
    cutStar(
      g,
      end.x,
      end.y,
      4.4 * s.u,
      { ink: o.tone.ink, lit: 0xffffff, shade: o.tone.lit },
      a * (0.75 + 0.25 * Math.sin(k * 14 + i)),
    );
  }
}

function burst(g: G, s: Stage, o: Shell, t: number, plain: boolean) {
  const last = o.kind === "small" ? 0.85 : o.kind === "peony" ? 1.35 : 2.15,
    k = span(t, o.opens, o.opens + last);
  if (k <= 0 || k >= 1) return;
  const a = smoothstep(0, 0.05, k) * (1 - smoothstep(0.62, 1, k)),
    big = o.kind === "small" ? 23 : 36;
  if (o.kind === "willow") willow(g, s, o, k, a, plain);
  else streaks(g, s, peony(o, k, big), a, plain);
  // The heart of it, as it opens.
  const heart = s.at(o.at),
    open = Math.sin(Math.PI * span(t, o.opens - 0.03, o.opens + 0.22));
  if (open > 0)
    cutStar(
      g,
      heart.x,
      heart.y,
      big * 0.62 * open * s.u,
      { ink: o.tone.base, lit: 0xffffff, shade: o.tone.lit },
      open,
      0.4,
    );
}

/** A rocket on its stick, climbing on a tail of sparks. */
function rocket(g: G, s: Stage, o: Shell, t: number, plain: boolean) {
  const k = span(t, o.lit, o.opens);
  if (k <= 0 || k >= 1) return;
  const way = (q: number): Pt => {
      const e = 1 - (1 - q) ** 1.7;
      return { x: mix(o.from, o.at.x, e ** 1.6), y: mix(-30, o.at.y, e) };
    },
    p = way(k),
    b = way(Math.max(0, k - 0.05)),
    lean = Math.atan2(p.x - b.x, b.y - p.y),
    at = (x: number, y: number) =>
      s.at({
        x: p.x + x * Math.cos(lean) - y * Math.sin(lean),
        y: p.y + x * Math.sin(lean) + y * Math.cos(lean),
      }),
    a = 1 - smoothstep(0.9, 1, k);
  // The tail: a tongue of fire, sparks dropping off it.
  const flame = 14 + 5 * Math.sin(t * 60);
  g.fillStyle(GOLD.base, a).fillPoints(
    [at(-3, 8), at(0, 8 + flame), at(3, 8)],
    true,
  );
  g.fillStyle(0xffffff, a).fillPoints(
    [at(-1.5, 8), at(0, 8 + flame * 0.55), at(1.5, 8)],
    true,
  );
  for (let i = 0; i < (plain ? 4 : 9); i++) {
    const q = k - 0.05 - i * 0.055;
    if (q <= 0) continue;
    const c = s.at({
      x: way(q).x + 5 * (hash(i + o.from) - 0.5),
      y: way(q).y + 16 + 14 * i * 0.2,
    });
    g.fillStyle(i % 2 ? GOLD.base : GOLD.lit, a * (1 - i / 10));
    disc(g, c.x, c.y, mix(2.6, 1, i / 9) * s.u);
  }
  g.lineStyle(1.8 * s.u, GOLD.ink, a).strokePoints([at(3.4, -2), at(3.4, 20)]);
  solidShape(
    g,
    [at(-3.6, 8), at(-3.6, -5), at(0, -13), at(3.6, -5), at(3.6, 8)],
    o.tone.base,
    o.tone.ink,
    1.5 * s.u,
    a,
  );
  g.fillStyle(o.tone.lit, a).fillPoints(
    [at(-3.6, 8), at(-3.6, -5), at(-1, -9), at(-1, 8)],
    true,
  );
  g.fillStyle(CREAM.base, a).fillPoints(
    [at(-3.6, 3), at(-3.6, -1), at(3.6, -1), at(3.6, 3)],
    true,
  );
}

/** How far under the floor a tube waits. */
const DEEP = 40;
/** A paper tube on the floor, striped, a little smoke at its mouth. */
function tube(g: G, s: Stage, x: number, t: number, plain: boolean) {
  const up = easeOut(span(t, 0, 0.14)) * (1 - smoothstep(2.62, 2.95, t));
  if (up <= 0.02) return;
  const lean = Math.sign(x) * 0.1,
    // It kicks down a little as each rocket leaves.
    kick = SHELLS.filter((o) => o.from === x).reduce(
      (k, o) => k + Math.sin(Math.PI * span(t, o.lit, o.lit + 0.16)),
      0,
    ),
    tall = 32 - 5 * kick,
    // It rises out of the floor whole, and sinks back into it; its mouth
    // fades as it goes under.
    pen =
      up < 1
        ? faded(aboveFloor(g, s.at({ x, y: 3 }).y), smoothstep(0.2, 0.45, up))
        : g,
    half = 8.5 + kick,
    at = (u: number, v: number) =>
      s.at({
        x: x + u * half + lean * v * tall,
        y: 2 - v * tall + (1 - up) * DEEP,
      }),
    band = (v0: number, v1: number, u0 = -1, u1 = 1) => [
      at(u0, v0),
      at(u0, v1),
      at(u1, v1),
      at(u1, v0),
    ];
  contactShadow(g, s, { x, y: 2, w: 21 * up }, up);
  solidShape(pen, band(0, 1), PAPER.base, PAPER.ink, 1.7 * s.u);
  for (const v of [0.18, 0.62]) {
    pen.fillStyle(CREAM.base).fillPoints(band(v, v + 0.2), true);
    pen.fillStyle(CREAM.shade).fillPoints(band(v, v + 0.2, 0.35, 1), true);
  }
  for (const v of [0, 0.38, 0.82])
    pen
      .fillStyle(PAPER.shade)
      .fillPoints(
        band(v, v + (v ? 0.24 : 0.18) - (v > 0.8 ? 0.06 : 0), 0.35, 1),
        true,
      );
  if (!plain)
    pen
      .fillStyle(PAPER.lit, 0.8)
      .fillPoints(band(0.05, 0.98, -0.8, -0.5), true);
  const mouth = at(0, 1);
  pen
    .fillStyle(PAPER.ink)
    .fillEllipse(mouth.x, mouth.y, half * 2.3 * s.u, 6.5 * s.u, 14);
  for (const [i, o] of SHELLS.entries()) {
    const k = span(t, o.lit, o.lit + 0.75);
    if (o.from !== x || k <= 0 || k >= 1) continue;
    for (let j = 0; j < (plain ? 1 : 3); j++) {
      const r = (5 + 8 * k) * mix(0.7, 1.1, hash(i + j * 3));
      g.fillStyle(0xe9e2ee, 0.5 * Math.min(1, k * 8) * (1 - k)).fillPoints(
        billow(r, r * 0.8, i + j, { n: 30, puffs: 4, roll: k * 3 }).map((p) =>
          s.at({
            x: x + lean * 32 + (j - 1) * 8 * (0.4 + k) + p.x,
            y: -32 - 16 * k - 5 * j + p.y,
          }),
        ),
        true,
      );
    }
  }
}

export const FIREWORKS: DrawnVictory = {
  length: LENGTH,
  still: 0.85,
  reach: { w: 266, h: 171, feet: 0.713 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE);
    // Their light on the floor under each.
    for (const o of SHELLS)
      softPool(
        under,
        s,
        { x: o.at.x * 0.8, y: 6, w: o.kind === "small" ? 90 : 130, flat },
        o.tone.base,
        (o.kind === "small" ? 0.35 : 0.6) *
          smoothstep(o.opens - 0.02, o.opens + 0.1, t) *
          (1 - smoothstep(o.opens + 0.3, o.opens + 1.1, t)),
        plain ? 3 : 7,
      );
    for (const o of SHELLS) {
      rocket(under, s, o, t, plain);
      burst(under, s, o, t, plain);
    }
    for (const x0 of [-106, 106]) tube(under, s, x0, t, plain);
  },
};
