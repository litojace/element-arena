import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, lerpColor, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { aboveFloor } from "./pens";
import {
  arc,
  contactShadow,
  cutStar,
  ribbon,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Winners' Podium (Epic, an achievement's reward): the three steps of a
 * winners' podium roll up out of the floor, the fighter already on the top
 * one (the rig lifts it by `podiumHeight`). A gold, a silver and a bronze
 * medal shine on their fronts, and a party popper at each end goes off.
 *
 * Seconds: the top step up at 0.34, second 0.46, third 0.56; the poppers go
 * off at 0.6; from 1.8 the steps roll back down, all gone by 2.4.
 */
const LENGTH = 2.5;
const BANG = 0.6;

/** How high the top step is. */
const HIGH = 24;
/** When the steps come up and go down again. */
const outAt = (t: number, from: number, gone: number) =>
  pop(span(t, from, from + 0.3)) * (1 - smoothstep(gone - 0.42, gone, t));
/** How high the podium lifts its fighter's feet at `t`, in effect units. */
export const podiumHeight = (t: number) =>
  t <= 0 || t >= LENGTH ? 0 : HIGH * outAt(t, 0.04, 2.36);

const STONE = {
  ink: 0x2f2748,
  front: 0xe6e0f2,
  side: 0xb9aed2,
  low: 0xcfc6e2,
  top: 0xfffdf6,
  back: 0xefe9f4,
};
const CARPET = {
  ink: 0x5a1020,
  base: 0xd8433f,
  shade: 0xa92a33,
  lit: 0xf27b68,
};
const TRIM = { ink: 0x4a2710, base: 0xf6bd3c, lit: 0xffe28a, shade: 0xc07a1a };
interface Metal {
  ink: number;
  shade: number;
  base: number;
  lit: number;
  ribbon: number;
}
const GOLD: Metal = {
  ink: 0x4a2710,
  shade: 0xd08a20,
  base: 0xffc53a,
  lit: 0xfff0b0,
  ribbon: 0xd8433f,
};
const SILVER: Metal = {
  ink: 0x2c3650,
  shade: 0x8694ad,
  base: 0xc9d3e2,
  lit: 0xffffff,
  ribbon: 0x3f7fd0,
};
const BRONZE: Metal = {
  ink: 0x43200f,
  shade: 0x9a5426,
  base: 0xd98a4e,
  lit: 0xffd0a0,
  ribbon: 0x3aa06a,
};

/** The steps, the two beside the top one first: it stands in front of them. */
interface Step {
  /** Its sides, across from the fighter. */
  x0: number;
  x1: number;
  high: number;
  from: number;
  gone: number;
  medal: Metal;
  size: number;
}
const STEPS: Step[] = [
  {
    x0: -87,
    x1: -34,
    high: 18,
    from: 0.16,
    gone: 2.24,
    medal: SILVER,
    size: 6.3,
  },
  {
    x0: 34,
    x1: 85,
    high: 13,
    from: 0.26,
    gone: 2.16,
    medal: BRONZE,
    size: 4.9,
  },
  {
    x0: -36,
    x1: 36,
    high: HIGH,
    from: 0.04,
    gone: 2.36,
    medal: GOLD,
    size: 7.8,
  },
];
/** How far its front stands before the feet's line, and its top runs back. */
const FRONT = 8;
const DEEP = 14;

/** A disc of metal on a folded ribbon, a star cut in it. */
function medal(g: G, s: Stage, c: Pt, r: number, metal: Metal) {
  const u = s.u,
    tail = (way: number) => [
      { x: c.x - way * r * 0.2 * u, y: c.y - r * 0.5 * u },
      { x: c.x - way * r * 0.95 * u, y: c.y - r * 1.55 * u },
      { x: c.x - way * r * 0.2 * u, y: c.y - r * 1.55 * u },
      { x: c.x + way * r * 0.35 * u, y: c.y - r * 0.6 * u },
    ];
  for (const way of [-1, 1])
    solidShape(
      g,
      tail(way),
      way < 0 ? metal.ribbon : lerpColor(metal.ribbon, 0, 0.25),
      metal.ink,
      0.8 * u,
    );
  const round = (k: number, tone: number, dx = 0, dy = 0) =>
    g
      .fillStyle(tone, 1)
      .fillEllipse(
        c.x + dx * u,
        c.y + dy * u,
        2 * r * k * u,
        2 * r * k * u,
        18,
      );
  round(1.16, metal.ink);
  round(1, metal.shade);
  round(0.9, metal.base, -0.3, -0.3);
  round(0.66, metal.shade);
  cutStar(
    g,
    c.x,
    c.y,
    r * 0.74 * u,
    { ink: metal.shade, lit: metal.lit, shade: metal.base },
    1,
  );
  // The light along its rim.
  g.lineStyle(r * 0.17 * u, metal.lit, 1).strokePoints(
    arc(c, r * 0.8 * u, r * 0.8 * u, Math.PI * 1.06, Math.PI * 1.5, 6),
  );
}

/** One step: its lit top, its front with a gold edge and its medal. */
function step(
  g: G,
  s: Stage,
  o: Step,
  t: number,
  flat: number,
  plain: boolean,
) {
  const out = outAt(t, o.from, o.gone);
  if (out <= 0.01) return;
  const up = o.high * out,
    lean = flat / BATTLE_GROUND_FLAT,
    front = FRONT * lean,
    back = DEEP * lean,
    /** On its top: `k` 0 at the front edge, 1 at the back. */
    top = (x: number, k: number) =>
      s.at({
        // The far edge is a little shorter.
        x: mix(x, mix((o.x0 + o.x1) / 2, x, 0.93), k),
        y: front - up - k * back,
      }),
    /** On its front: `down` from its top edge. */
    face = (x: number, down: number) => s.at({ x, y: front - up + down }),
    wide = o.x1 - o.x0,
    slab = (x0: number, x1: number, d0: number, d1: number) => [
      face(x0, d0),
      face(x1, d0),
      face(x1, d1),
      face(x0, d1),
    ];
  solidShape(
    g,
    [
      top(o.x0, 1),
      top(o.x1, 1),
      top(o.x1, 0),
      face(o.x1, o.high),
      face(o.x0, o.high),
      top(o.x0, 0),
    ],
    STONE.front,
    STONE.ink,
    1.6 * s.u,
  );
  g.fillStyle(STONE.top, 1).fillPoints(
    [top(o.x0, 0), top(o.x0, 1), top(o.x1, 1), top(o.x1, 0)],
    true,
  );
  // Its far side is a little in the shade.
  g.fillStyle(STONE.back, 1).fillPoints(
    [top(o.x0, 0.62), top(o.x0, 1), top(o.x1, 1), top(o.x1, 0.62)],
    true,
  );
  // Its front, in the shade toward its foot and its right.
  g.fillStyle(STONE.low, 1).fillPoints(
    slab(o.x0, o.x1, o.high * 0.66, o.high),
    true,
  );
  g.fillStyle(STONE.side, 1).fillPoints(
    slab(o.x1 - wide * 0.14, o.x1, 0, o.high),
    true,
  );
  if (o.medal === GOLD) {
    // A red carpet over the top one, down its front.
    const half = 19;
    solidShape(
      g,
      [top(-half, 0.96), top(half, 0.96), top(half, 0), top(-half, 0)],
      CARPET.lit,
      CARPET.ink,
      0.9 * s.u,
    );
    solidShape(
      g,
      slab(-half, half, 0, o.high),
      CARPET.base,
      CARPET.ink,
      0.9 * s.u,
    );
    g.fillStyle(CARPET.shade, 1).fillPoints(
      slab(half * 0.62, half, 3.2, o.high),
      true,
    );
    for (const way of [-1, 1])
      g.fillStyle(TRIM.base, 1).fillPoints(
        slab(way * half * 0.86 - 0.8, way * half * 0.86 + 0.8, 3.2, o.high),
        true,
      );
  }
  // The gold edge along its top.
  solidShape(
    g,
    slab(o.x0 - 1.4, o.x1 + 1.4, -0.4, 2.8),
    TRIM.base,
    TRIM.ink,
    0.9 * s.u,
  );
  g.fillStyle(TRIM.lit, 1).fillPoints(
    slab(o.x0 - 1, o.x1 + 1, -0.2, 0.9),
    true,
  );
  if (plain && o.medal !== GOLD && o.size < 6) return;
  medal(g, s, face((o.x0 + o.x1) / 2, 1.6 + o.high * 0.56), o.size, o.medal);
}

/** The fighter's shade on the top step. */
function shade(g: G, s: Stage, t: number, flat: number) {
  const up = podiumHeight(t);
  if (up < 2) return;
  const c = s.at({ x: 0, y: -up + 0.5 });
  for (const [w, a] of [
    [54, 0.14],
    [44, 0.18],
  ])
    g.fillStyle(STONE.ink, a * Math.min(1, up / HIGH)).fillEllipse(
      c.x,
      c.y,
      w * s.u,
      Math.min(w * flat, 16) * s.u,
      20,
    );
}

const PAPER = [0xe8414b, 0xffc53a, 0x3f9be8, 0x58c98a, 0xb07cf0];
/** Where a popper lies, and how it leans outward. */
const POPPER = { x: 104, lean: 0.22 };

/** How deep in the floor the poppers still are, or are again. */
const popperDown = (t: number) => (1 - outAt(t, 0.3, 2.2)) * 34;

/** A popper at one end: a striped cone, its mouth up and inward. */
function popper(g: G, s: Stage, way: 1 | -1, t: number) {
  if (popperDown(t) >= 33) return;
  const kick = t > BANG ? 3 * Math.exp(-(t - BANG) * 9) : 0,
    c = Math.cos(POPPER.lean),
    n = Math.sin(POPPER.lean),
    at = (along: number, across: number) =>
      s.at({
        x: way * (POPPER.x - (along - kick) * n + across * c),
        y: 7 - (along - kick) * c - across * n + popperDown(t),
      }),
    wide = (along: number) => 3 + along * 0.21,
    band = (a: number, b: number) => [
      at(a, -wide(a)),
      at(b, -wide(b)),
      at(b, wide(b)),
      at(a, wide(a)),
    ];
  solidShape(g, band(0, 25), 0x8d5be0, STONE.ink, 1.4 * s.u);
  g.fillStyle(0xffd65b, 1).fillPoints(band(6, 11), true);
  g.fillStyle(0xffd65b, 1).fillPoints(band(16, 21), true);
  g.fillStyle(STONE.ink, 0.28).fillPoints(
    [
      at(0, wide(0) * 0.3),
      at(25, wide(25) * 0.3),
      at(25, wide(25)),
      at(0, wide(0)),
    ],
    true,
  );
  // Its mouth.
  const mouth = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * TAU;
    return at(25 + Math.sin(a) * 2.5, Math.cos(a) * (wide(25) + 0.8));
  });
  solidShape(g, mouth, 0x4a2a8c, STONE.ink, 1.2 * s.u);
}

/** Each streamer's reach, outward and up, and its curls. */
const STRANDS = [
  { out: 6, up: 92, curls: 3.2 },
  { out: -17, up: 66, curls: 2.6 },
  { out: 16, up: 58, curls: 2.2 },
  { out: -6, up: 46, curls: 2 },
];
/** What a popper throws: curled streamers, then confetti. */
function party(g: G, s: Stage, way: 1 | -1, t: number, plain: boolean) {
  const age = t - BANG;
  if (age <= 0) return;
  const shown = 1 - smoothstep(1.6, 2.05, t),
    from = { x: way * (POPPER.x - 7), y: -16 + popperDown(t) };
  if (shown <= 0) return;
  // Streamers, uncurling up and hanging over, each in curls of its own.
  const strands = plain ? 2 : 4;
  for (let i = 0; i < strands; i++) {
    const k = easeOut(span(age, 0, 0.45)),
      { out, up, curls } = STRANDS[i],
      droop = 12 * smoothstep(0.3, 1.5, age),
      n = plain ? 20 : 24,
      line = Array.from({ length: n + 1 }, (_, j) => {
        const q = (j / n) * k,
          a = q * curls * TAU - age * 1.5 + i,
          wide = 5.4 * smoothstep(0.1, 0.6, q);
        return s.at({
          x: from.x + way * out * q + Math.cos(a) * wide,
          y:
            from.y -
            up * Math.sin((q * Math.PI) / 1.75) +
            Math.sin(a) * wide * 0.5 +
            droop * q * q,
        });
      }),
      band = ribbon(line, (q) => 1.5 * s.u * (1 - 0.7 * q ** 6)),
      tone = PAPER[(i + (way > 0 ? 2 : 0)) % PAPER.length];
    g.lineStyle(1.7 * s.u, STONE.ink, shown).strokePoints(band, true, true);
    g.fillStyle(tone, shown).fillPoints(band, true);
  }
  // Confetti: up with the bang, then down slowly, turning over.
  const bits = plain ? 7 : 16;
  for (let i = 0; i < bits; i++) {
    const a = hash(i * 3 + (way > 0 ? 50 : 1)),
      b = hash(i * 7 + (way > 0 ? 9 : 4)),
      rise = 1 - Math.exp(-age * 5),
      x = from.x - way * (a * 52 - 22) * rise + 3 * Math.sin(age * 4 + i),
      y = from.y - (34 + 62 * b) * rise + 26 * age * age * (0.6 + 0.5 * a),
      p = s.at({ x, y }),
      turn = age * (4 + 4 * a) + i,
      [w, h] = [2.8 * s.u, (0.5 + 1.5 * Math.abs(Math.cos(turn))) * s.u],
      [c, n] = [Math.cos(i), Math.sin(i)],
      seen = shown * smoothstep(0, 0.12, age) * (1 - smoothstep(-4, 6, y));
    if (seen <= 0.02) continue;
    g.fillStyle(PAPER[i % PAPER.length], seen).fillPoints(
      [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ].map(([u, v]) => ({ x: p.x + u * c - v * n, y: p.y + u * n + v * c })),
      true,
    );
  }
}

export const WINNERS_PODIUM: DrawnEntrance = {
  length: LENGTH,
  still: 0.95,
  reach: { w: 252, h: 134, feet: 0.72 },
  lift: podiumHeight,
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      lean = flat / BATTLE_GROUND_FLAT,
      // What is still under the floor isn't seen.
      g = aboveFloor(under, s.at({ x: 0, y: FRONT * lean + 1.6 }).y);
    for (const o of STEPS)
      contactShadow(
        under,
        s,
        { x: (o.x0 + o.x1) / 2, y: FRONT * lean - 3, w: (o.x1 - o.x0) * 0.82 },
        0.7 * Math.min(1, outAt(t, o.from, o.gone)),
      );
    for (const way of [-1, 1] as const) party(under, s, way, t, plain);
    for (const o of STEPS) step(g, s, o, t, flat, plain);
    for (const way of [-1, 1] as const) popper(g, s, way, t);
    shade(g, s, t, flat);
  },
};
