import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { seasonLook } from "./season";
import {
  cutStar,
  disc,
  contactShadow,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Astral Carnival entrance (a season's entrance): a night market's popcorn
 * cart rolls out from behind the fighter to one side. What pops in its
 * kettle is the season's stars: they leap over to the other side, fill a
 * striped paper tub there, and a few miss it and bounce on the floor.
 *
 * Seconds: the cart rolls out 0–0.42, the tub stands up 0.28–0.48, stars pop
 * 0.46–1.1 and are down by 1.6; cart and tub leave 1.75–2.4.
 */
const LENGTH = 2.45;
const LOOK = seasonLook("astral");

const INK = 0x2b1f4d;
const WOOD = { shade: 0x4b3591, base: 0x6b4fc0, lit: 0x9a7fe6 };
const GOLD = { shade: 0xc07f2a, base: 0xf2b84b, lit: 0xffe9a8 };
const STRIPE = {
  pink: 0xff8cc4,
  pinkShade: 0xd9609c,
  cream: 0xfff4fb,
  creamShade: 0xd9c6ea,
};
const GLASS = { back: 0x3a2c74, glow: 0xffd6a0, shine: 0xffffff };
const TONES = [
  LOOK.star,
  { ink: INK, lit: 0xfffaff, shade: mixColour(LOOK.accent, STRIPE.pink, 0.5) },
  { ink: INK, lit: 0xfff9dc, shade: 0xffcf5c },
];

/** Where the cart stops (its middle), the line it stands on, and the tub. */
const CART = -83,
  BACK = -13;
const TUB = { x: 84, y: 1, low: 17, wide: 24, high: 44 };
/** Where the kettle throws them from, in the cart's own space. */
const SPOUT: Pt = { x: 14, y: -92 };

/** The stars, in the order they pop: where each comes down, and how high. */
const POPS = Array.from({ length: 15 }, (_, i) => {
  const missed = i % 4 === 2;
  return {
    at: 0.46 + i * 0.045,
    time: mix(0.44, 0.52, hash(i + 3)),
    to: missed
      ? { x: [48, 116, 58, 110][(i - 2) / 4], y: [4, 3, 13, 14][(i - 2) / 4] }
      : {
          // Clear of the tub's wall: no point of it sticks out behind.
          x: TUB.x + mix(-13, 13, ((i * 5) % 7) / 6) * (i < 8 ? 1 : 0.8),
          y: TUB.y - TUB.high + 2 - 1.35 * i,
        },
    missed,
    high: mix(26, 44, hash(i + 13)),
    r: mix(8, 10.5, hash(i + 23)),
    tone: TONES[i % 3],
  };
});
/** How hard it has just popped, 0 to 1. */
const jolt = (t: number) =>
  Math.max(0, ...POPS.map((p) => (t < p.at ? 0 : Math.exp(-(t - p.at) * 18))));

function wheel(
  g: G,
  at: (p: Pt) => Pt,
  u: number,
  c: Pt,
  r: number,
  turn: number,
  a: number,
) {
  const m = at(c);
  disc(g.fillStyle(INK, a), m.x, m.y, (r + 1.8) * u);
  disc(g.fillStyle(GOLD.shade, a), m.x, m.y, r * u);
  disc(g.fillStyle(GOLD.base, a), m.x - 0.7 * u, m.y - 0.8 * u, (r - 0.9) * u);
  disc(g.fillStyle(INK, a), m.x, m.y, (r - 4) * u);
  g.lineStyle(2.4 * u, GOLD.base, a);
  for (let i = 0; i < 4; i++) {
    const b = turn + (i * Math.PI) / 4,
      dx = Math.cos(b) * (r - 3) * u,
      dy = Math.sin(b) * (r - 3) * u;
    g.lineBetween(m.x - dx, m.y - dy, m.x + dx, m.y + dy);
  }
  disc(g.fillStyle(GOLD.lit, a), m.x, m.y, 3.4 * u);
}

/** The cart, in its own space: its middle at x 0, standing on y 0. */
function cart(
  g: G,
  at: (p: Pt) => Pt,
  u: number,
  t: number,
  turn: number,
  a: number,
  plain: boolean,
) {
  const box = (x0: number, y0: number, x1: number, y1: number, lean = 0) =>
      [
        { x: x0, y: y0 },
        { x: x1, y: y0 },
        { x: x1 - lean, y: y1 },
        { x: x0 + lean, y: y1 },
      ].map(at),
    fill = (pts: Pt[], colour: number, alpha = 1) =>
      g.fillStyle(colour, a * alpha).fillPoints(pts, true),
    hit = jolt(t),
    glow = 0.55 + 0.25 * hit;

  // The glass box: dark inside, lit from the kettle, stars heaped in it.
  solidShape(g, box(-34, -100, 34, -56), GLASS.back, INK, 1.9 * u, a);
  for (let i = 0; i < (plain ? 2 : 5); i++)
    fill(
      box(-32 + i * 4, -98 + i * 5, 32 - i * 4, -57),
      GLASS.glow,
      glow * 0.2,
    );
  for (let i = 0; i < (plain ? 6 : 10); i++) {
    const row = i > 6 ? 1 : 0,
      p = at({
        x: (row ? -13 + (i - 7) * 13 : -28 + i * 9.4) + 1.5 * hash(i),
        y: -62 - row * 8 - 1.8 * hit * (i % 2),
      });
    cutStar(g, p.x, p.y, 7.4 * u, TONES[i % 3], a, hash(i + 7) * 1.4);
  }
  // The kettle hangs from the roof and shakes when one pops.
  const sway = 0.13 * Math.sin(t * 31) * hit;
  solidShape(
    g,
    [
      { x: -14, y: -96 },
      { x: 14, y: -96 },
      { x: 10, y: -80 },
      { x: -10, y: -80 },
    ].map((p) => at({ x: p.x + (p.y + 98) * sway, y: p.y - 2.5 * hit })),
    GOLD.base,
    INK,
    1.5 * u,
    a,
  );
  fill(
    [
      { x: 3, y: -95 },
      { x: 13, y: -95 },
      { x: 9, y: -81 },
      { x: 3, y: -81 },
    ].map((p) => at({ x: p.x + (p.y + 98) * sway, y: p.y - 2.5 * hit })),
    GOLD.shade,
  );
  // One slanted shine on the glass, and its gold corner posts.
  fill(
    [
      { x: -27, y: -98 },
      { x: -18, y: -98 },
      { x: -27, y: -58 },
      { x: -33, y: -58 },
    ].map(at),
    GLASS.shine,
    0.22,
  );
  for (const x of [-34, 31])
    solidShape(g, box(x, -101, x + 4, -55), GOLD.base, INK, 1.1 * u, a);

  // The wagon under it: planks, a gold rail, one star for a sign.
  solidShape(g, box(-40, -57, 40, -20, 3), WOOD.shade, INK, 1.9 * u, a);
  fill(box(-38, -52, 37, -34, 1), WOOD.base);
  fill(box(-38, -52, 37, -47, 0), WOOD.lit, 0.9);
  g.lineStyle(1.2 * u, INK, 0.45 * a);
  for (const x of [-25, -12, 12, 25]) {
    const p = at({ x, y: -47 }),
      q = at({ x: x * 0.97, y: -22 });
    g.lineBetween(p.x, p.y, q.x, q.y);
  }
  solidShape(g, box(-43, -59, 43, -53), GOLD.base, INK, 1.5 * u, a);
  fill(box(-42, -58.5, 42, -56.5), GOLD.lit);
  const sign = at({ x: 0, y: -36 });
  cutStar(g, sign.x, sign.y, 12 * u, TONES[2], a);

  wheel(g, at, u, { x: -23, y: -15 }, 15, turn, a);
  wheel(g, at, u, { x: 23, y: -15 }, 15, turn, a);

  // The awning: stripes that come down to scallops, a knob on its peak.
  const top = -122 - 1.5 * hit,
    low = -101,
    n = 7;
  solidShape(
    g,
    [
      { x: -47, y: low },
      { x: -26, y: top },
      { x: 26, y: top },
      { x: 47, y: low },
    ].map(at),
    STRIPE.pink,
    INK,
    1.9 * u,
    a,
  );
  for (let i = 0; i < n; i++) {
    const x0 = -47 + (94 * i) / n,
      x1 = x0 + 94 / n,
      up = (x: number) => (x * 26) / 47,
      pink = i % 2 === 0,
      // The side turned from the light is in shade.
      shade = i > 4,
      mid = at({ x: (x0 + x1) / 2, y: low }),
      w = (94 / n) * u;
    g.fillStyle(INK, a).fillEllipse(
      mid.x,
      mid.y + 1.4 * u,
      w + 3.4 * u,
      15 * u,
      16,
    );
    g.fillStyle(
      pink
        ? shade
          ? STRIPE.pinkShade
          : STRIPE.pink
        : shade
          ? STRIPE.creamShade
          : STRIPE.cream,
      a,
    );
    g.fillEllipse(mid.x, mid.y + 0.8 * u, w, 12.4 * u, 16);
    g.fillPoints(
      [
        at({ x: x0, y: low + 1 }),
        at({ x: up(x0), y: top }),
        at({ x: up(x1), y: top }),
        at({ x: x1, y: low + 1 }),
      ],
      true,
    );
  }
  const knob = at({ x: 0, y: top - 5 });
  cutStar(g, knob.x, knob.y, 9 * u, TONES[2], a);
}

/** The paper tub: `part` its far inside wall, or its near side. */
function tub(g: G, s: Stage, up: number, part: "inside" | "side", a: number) {
  if (up <= 0) return;
  const { low, wide, high } = TUB,
    at = (x: number, y: number) =>
      s.at({ x: TUB.x + x * up, y: TUB.y + y * up }),
    rim = at(0, -high);
  if (part === "inside") {
    g.fillStyle(INK, a).fillEllipse(
      rim.x,
      rim.y,
      (wide * 2 + 4) * up * s.u,
      15 * up * s.u,
      22,
    );
    g.fillStyle(STRIPE.creamShade, a).fillEllipse(
      rim.x,
      rim.y,
      wide * 2 * up * s.u,
      11.5 * up * s.u,
      22,
    );
    return;
  }
  /** Round its near side at height `k` (0 the foot), from `b0` to `b1`. */
  const arc = (k: number, b0: number, b1: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const b = mix(b0, b1, i / 5),
        r = mix(low, wide, k);
      return at(-Math.cos(b) * r, -high * k + Math.sin(b) * 5.6);
    });
  solidShape(
    g,
    [...arc(1, 0, Math.PI), ...arc(0, 0, Math.PI).reverse()],
    STRIPE.cream,
    INK,
    1.9 * s.u,
    a,
  );
  for (let i = 0; i < 6; i++) {
    const b0 = (i / 6) * Math.PI,
      b1 = ((i + 1) / 6) * Math.PI,
      pink = i % 2 === 0;
    g.fillStyle(
      pink
        ? i > 3
          ? STRIPE.pinkShade
          : STRIPE.pink
        : i > 3
          ? STRIPE.creamShade
          : STRIPE.cream,
      a,
    ).fillPoints([...arc(1, b0, b1), ...arc(0, b0, b1).reverse()], true);
  }
  g.lineStyle(1.5 * s.u, STRIPE.cream, a).strokePoints(arc(0.97, 0, Math.PI));
}

/** One star: popped, flying over, then in the tub or bouncing to rest. */
function star(g: G, s: Stage, t: number, i: number, a: number) {
  const o = POPS[i],
    k = span(t, o.at, o.at + o.time);
  if (k <= 0) return;
  const from = {
      x: CART + SPOUT.x + 14 * (hash(i + 33) - 0.5),
      y: BACK + SPOUT.y,
    },
    after = Math.max(0, t - o.at - o.time),
    hop = o.missed
      ? 15 * Math.abs(Math.sin(after * 9.5)) * Math.exp(-4.2 * after)
      : 0,
    p = s.at({
      x:
        mix(from.x, o.to.x, k) +
        (o.missed ? 9 * easeOut(span(after, 0, 0.6)) : 0),
      y:
        mix(from.y, o.to.y, k ** 1.15) -
        4 * o.high * k * (1 - k) -
        hop -
        (o.missed && k >= 1 ? o.r * 0.6 : 0),
    }),
    r = o.r * mix(0.45, 1, easeOut(span(k, 0, 0.3))) * s.u,
    turn =
      (k < 1 ? k * 8 : 8) +
      (o.missed ? 3 * easeOut(span(after, 0, 0.6)) : 0) +
      i;
  if (o.missed) {
    const floor = s.at({ x: 0, y: o.to.y - 2 });
    g.fillStyle(INK, 0.32 * a * smoothstep(0.7, 1, k)).fillEllipse(
      p.x,
      floor.y,
      o.r * 1.7 * s.u,
      o.r * 0.55 * s.u,
      12,
    );
  }
  cutStar(g, p.x, p.y, r, o.tone, a * Math.min(1, k * 8), turn);
}

/** The puff of steam each pop lets out over the kettle's side. */
function steam(g: G, s: Stage, t: number, a: number) {
  for (const [i, o] of POPS.entries()) {
    const k = span(t, o.at - 0.02, o.at + 0.34);
    if (k <= 0 || k >= 1) continue;
    const p = s.at({
        x: CART + SPOUT.x + 24 + 12 * k,
        y: BACK + SPOUT.y - 4 - 13 * k + 5 * (hash(i) - 0.5),
      }),
      r = mix(4, 10, easeOut(k)) * s.u;
    disc(
      g.fillStyle(LOOK.core, 0.6 * a * Math.min(1, k * 6) * (1 - k)),
      p.x,
      p.y,
      r,
    );
  }
}

export const STAR_POPCORN: DrawnEntrance = {
  length: LENGTH,
  still: 1.12,
  reach: { w: 272, h: 222, feet: 0.74 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      stay = 1 - smoothstep(1.95, LENGTH, t),
      a = Math.min(1, t * 8) * stay,
      out = easeOut(span(t, 0, 0.5)) ** 1.3,
      back = smoothstep(1.72, 2.4, t),
      steps = plain ? 4 : 8;
    if (a <= 0) return;
    const at0 = mix(-14, CART, out) + 34 * back,
      roll = (at0 - CART) / 15,
      // It rocks once on its wheels as it stops.
      rock =
        0.06 * Math.sin(span(t, 0.36, 0.62) * TAU) * (1 - span(t, 0.36, 0.62)),
      place = (p: Pt) =>
        s.at({ x: at0 + p.x - p.y * rock, y: BACK + p.y + p.x * rock * 0.6 }),
      stood = pop(span(t, 0.28, 0.48));
    softPool(
      under,
      s,
      { x: at0, y: BACK + 2, w: 98, flat },
      INK,
      0.62 * a,
      steps,
    );
    softPool(
      under,
      s,
      { x: at0 + 4, y: BACK + 4, w: 104, flat },
      STRIPE.pink,
      0.34 * a * out,
      steps,
    );
    softPool(
      under,
      s,
      { x: TUB.x, y: TUB.y + 2, w: 66 * stood, flat },
      INK,
      0.6 * a,
      steps,
    );
    contactShadow(under, s, { x: at0, y: BACK, w: 64 }, a);
    contactShadow(under, s, { x: TUB.x, y: TUB.y, w: 36 * stood }, a);
    cart(under, place, s.u, t, roll, a, plain);
    steam(under, s, t, a);
    // Those on their way are behind the tub's near side only once in it.
    const landed = (i: number) => t >= POPS[i].at + POPS[i].time * 0.86;
    tub(under, s, stood, "inside", a);
    POPS.forEach((o, i) => {
      if (!o.missed && landed(i)) star(under, s, t, i, a);
    });
    tub(under, s, stood, "side", a);
    POPS.forEach((o, i) => {
      if (o.missed || !landed(i)) star(under, s, t, i, a);
    });
  },
};
