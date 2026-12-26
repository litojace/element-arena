import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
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
 * Trail's End entrance (every star of Stonewool Vale, Story mode's own): a
 * mossy boulder of Cragmuff's stone thuds down behind the fighter, cracks
 * along a line of amber light, and falls open in two thick shells round a
 * heap of the ram's own wool. Amber and tufts scatter over the floor.
 *
 * Seconds: lands at 0.3, cracks 0.42–0.6, open by 0.85; the wool goes down
 * 1.6–2.2 and the shells fade last, by 2.45.
 */
const LENGTH = 2.45;
const LANDS = 0.3,
  CRACKS = 0.42,
  OPENS = 0.6;

/** Cragmuff's own look (boss-cragmuff-art.ts, the raid's palette). */
const INK = 0x24160f;
const STONE = {
  deep: 0x4e3a2c,
  shade: 0x7b6149,
  base: 0xa88c6c,
  lit: 0xd6bb93,
};
const MOSS = { shade: 0x4b6a2f, base: 0x7d9c49 };
const WOOL = {
  ink: 0x6b523d,
  shade: 0xcbb89c,
  base: 0xf0e5cf,
  lit: 0xfffaf0,
  curl: 0xb9a285,
};
const AMBER = { ink: 0x7a3a08, shade: 0xe07f12, base: 0xffb43a, lit: 0xfff1c2 };

/** The boulder: where its middle sits once it stands, and its size. */
const BACK = -14,
  RX = 61,
  RY = 52;
const MIDDLE: Pt = { x: 0, y: BACK - RY + 7 };

/** Its outline round its middle, clockwise from the top. */
const ROCK_N = 22;
const OUTLINE = Array.from({ length: ROCK_N }, (_, i): Pt => {
  const a = (i / ROCK_N) * TAU - Math.PI / 2,
    r = 0.95 + 0.1 * hash(i + 3);
  return {
    x: Math.cos(a) * RX * r,
    // It sits flat on the floor.
    y: Math.min(RY - 7, Math.sin(a) * RY * r),
  };
});
/** The crack, top to bottom, between the two shells. */
const CRACK: Pt[] = (() => {
  const top = OUTLINE[0],
    foot = OUTLINE[ROCK_N / 2];
  return Array.from({ length: 8 }, (_, i) => {
    const k = i / 7;
    return {
      x: mix(top.x, foot.x, k) + (i % 7 ? (i % 2 ? 11 : -9) : 0),
      y: mix(top.y, foot.y, k),
    };
  });
})();
const RIGHT = [
    ...OUTLINE.slice(0, ROCK_N / 2 + 1),
    ...[...CRACK].reverse().slice(1, -1),
  ],
  LEFT = [...OUTLINE.slice(ROCK_N / 2), OUTLINE[0], ...CRACK.slice(1, -1)];

/** A half of the boulder, `open` of the way tipped over on its side. */
function shell(
  s: Stage,
  way: 1 | -1,
  open: number,
  lift: number,
  squash: number,
) {
  const turn = way * open * 1.08,
    cos = Math.cos(turn),
    sin = Math.sin(turn),
    /** It rolls over the edge it stands on, and slides out a little. */
    foot = { x: way * 34, y: RY - 7 },
    out = way * 22 * open;
  return (p: Pt) => {
    const dx = p.x - foot.x,
      dy = p.y - foot.y,
      y = dx * sin + dy * cos;
    return s.at({
      x: MIDDLE.x + foot.x + out + (dx * cos - dy * sin) * (1 + squash),
      y: Math.min(
        BACK + 5,
        MIDDLE.y + foot.y + 6 * open + y * (1 - squash) - lift,
      ),
    });
  };
}

/** Its shadow, there before it lands and under each half once it is open. */
function shade(g: G, s: Stage, t: number, open: number, a: number) {
  const near = span(t, 0, LANDS);
  if (open <= 0.02) {
    contactShadow(
      g,
      s,
      { x: 0, y: BACK, w: mix(62, 84, near) },
      a * mix(0.45, 1, near),
    );
    return;
  }
  for (const way of [-1, 1] as const) {
    const xs = (way > 0 ? RIGHT : LEFT)
        .map(shell(s, way, open, 0, 0))
        .map((p) => (p.x - s.x) / s.u),
      from = Math.min(...xs),
      to = Math.max(...xs);
    contactShadow(
      g,
      s,
      { x: (from + to) / 2, y: BACK, w: (to - from) * 0.8 },
      a,
    );
  }
}

function boulder(
  g: G,
  s: Stage,
  t: number,
  open: number,
  a: number,
  plain: boolean,
) {
  const fall = span(t, 0, LANDS),
    lift =
      66 * (1 - fall * fall) +
      9 * Math.sin(Math.PI * span(t, LANDS + 0.03, LANDS + 0.17)),
    squash = 0.09 * life(t, LANDS, LANDS + 0.03, LANDS + 0.05, LANDS + 0.14);
  /** Until it opens it is one stone: no seam shows. */
  const whole = open <= 0.02;
  for (const way of [-1, 1] as const) {
    const at = shell(s, way, open, lift, squash),
      half = whole ? OUTLINE : way > 0 ? RIGHT : LEFT,
      fill = (pts: Pt[], colour: number, alpha = 1) =>
        g.fillStyle(colour, a * alpha).fillPoints(pts.map(at), true),
      /** The half again, smaller, toward the light. */
      inner = (k: number, dx: number, dy: number) =>
        half.map((p) => {
          const m = { x: whole ? 0 : way * 30, y: 0 };
          return {
            x: m.x + (p.x - m.x) * k + dx,
            y: m.y + (p.y - m.y) * k + dy,
          };
        });
    if (!whole) {
      // The hollow it held the wool in, seen past its broken edge.
      const bulge = CRACK.map((p, i) => ({
        x: p.x - way * open * 17 * Math.sin((i / 7) * Math.PI),
        y: p.y,
      }));
      solidShape(
        g,
        [...CRACK, ...bulge.reverse()].map(at),
        STONE.deep,
        INK,
        2 * s.u,
        a,
      );
    }
    if (!whole || way < 0) {
      solidShape(g, half.map(at), STONE.shade, INK, 2.1 * s.u, a);
      fill(inner(0.86, -3.5, -4), STONE.base);
      fill(inner(0.5, -9, -13), STONE.lit, 0.85);
    }
    // Flat faces, as broken stone has, and moss where rain lies.
    fill(
      [
        { x: way * 14, y: 16 },
        { x: way * 34, y: 8 },
        { x: way * 45, y: 24 },
        { x: way * 26, y: 38 },
      ],
      STONE.shade,
      0.8,
    );
    const rim = way > 0 ? OUTLINE.slice(1, 6) : OUTLINE.slice(17, 22),
      hang = rim
        .map((p, i) => ({
          x: p.x * 0.8,
          y: p.y * 0.8 + (i % 2 ? 11 : 3),
        }))
        .reverse();
    fill([...rim, ...hang], MOSS.shade);
    if (!plain)
      fill(
        [
          ...rim,
          ...hang.map((p, i) => ({
            x: p.x * 1.05,
            y: p.y - 3.5 - (i % 2) * 2,
          })),
        ],
        MOSS.base,
      );
    // An amber crystal grown into it.
    crystal(
      g,
      at({ x: way * 44, y: -8 }),
      9 * s.u,
      way * (0.5 + open * 1.08),
      a,
    );
  }
  // The crack: amber light runs down it, then opens.
  const run = span(t, CRACKS, OPENS);
  if (run <= 0 || open > 0.12) return;
  const at = shell(s, 1, 0, lift, squash),
    line = CRACK.slice(0, 1 + Math.ceil(run * 7)).map(at),
    shine = a * (1 - open * 8);
  if (line.length < 2) return;
  g.lineStyle(9 * s.u, AMBER.base, 0.4 * shine).strokePoints(line);
  g.lineStyle(5 * s.u, AMBER.shade, shine).strokePoints(line);
  g.lineStyle(2.6 * s.u, AMBER.lit, shine).strokePoints(line);
}

/** A cut crystal standing on `p`, leaning by `lean`: lit left, shaded right. */
function crystal(g: G, p: Pt, r: number, lean: number, a: number) {
  const cos = Math.cos(lean),
    sin = Math.sin(lean),
    at = (x: number, y: number): Pt => ({
      x: p.x + (x * cos - y * sin) * r,
      y: p.y + (x * sin + y * cos) * r,
    }),
    tip = at(0.1, -1.7);
  solidShape(
    g,
    [at(-0.6, 0.2), at(-0.62, -0.9), tip, at(0.62, -0.8), at(0.55, 0.2)],
    AMBER.base,
    AMBER.ink,
    r * 0.2,
    a,
  );
  g.fillStyle(AMBER.shade, a).fillPoints(
    [at(0.12, 0.2), at(0.16, -0.8), tip, at(0.62, -0.8), at(0.55, 0.2)],
    true,
  );
  g.fillStyle(AMBER.lit, a).fillPoints(
    [at(-0.42, 0), at(-0.44, -0.8), at(-0.12, -1.2), at(-0.16, 0)],
    true,
  );
}

/** The heap of wool: each lobe's place, size, and turn to puff up. */
const LOBES = [
  { x: -62, y: -24, r: 23 },
  { x: 63, y: -23, r: 23 },
  { x: -32, y: -21, r: 25 },
  { x: 33, y: -21, r: 25 },
  { x: 0, y: -24, r: 26 },
  { x: -70, y: -49, r: 19 },
  { x: 70, y: -50, r: 20 },
  { x: -46, y: -61, r: 25 },
  { x: 47, y: -62, r: 25 },
  { x: 0, y: -60, r: 28 },
  { x: -24, y: -87, r: 22 },
  { x: 25, y: -88, r: 22 },
  { x: 0, y: -96, r: 20 },
];

/** Lobes of fleece run together: one edge round them all, curls on each. */
function fleece(
  g: G,
  s: Stage,
  lobes: { x: number; y: number; r: number; seed: number }[],
  a: number,
  plain: boolean,
) {
  const all = (k: number, colour: number, corners: number, alpha = a) => {
    if (alpha <= 0) return;
    g.fillStyle(colour, alpha);
    for (const b of lobes) {
      const off = (1 - Math.min(1, k)) * 0.62,
        p = s.at({ x: b.x - off * b.r * 0.7, y: b.y - off * b.r }),
        w = b.r * 2 * k * s.u;
      g.fillEllipse(p.x, p.y, w * 1.06, w, corners);
    }
  };
  // The edge goes first: ink seen through fading wool would read as grey.
  all(1.1, WOOL.ink, 20, smoothstep(0.7, 1, a));
  all(1, WOOL.shade, 20);
  all(0.8, WOOL.base, 18);
  if (!plain) all(0.44, WOOL.lit, 14);
  // Its curls: small hooks, as the Stonewool frame's fleece has.
  g.lineStyle(1.6 * s.u, WOOL.curl, 0.9 * a);
  for (const b of lobes)
    for (let i = 0; i < (plain || b.r < 12 ? 1 : 3); i++) {
      const turn = (i / 3) * TAU + b.seed * 2.1,
        c = {
          x: b.x + Math.cos(turn) * b.r * 0.42,
          y: b.y + Math.sin(turn) * b.r * 0.42,
        };
      g.strokePoints(
        Array.from({ length: 7 }, (_, j) => {
          const q = turn + (j / 6) * 4.6,
            r = b.r * mix(0.24, 0.07, j / 6);
          return s.at({ x: c.x + Math.cos(q) * r, y: c.y + Math.sin(q) * r });
        }),
      );
    }
}

/** Tufts and crystals thrown out as it opens: each way, how far, how high. */
const THROWN = Array.from({ length: 12 }, (_, i) => {
  const way = i % 2 ? 1 : -1;
  return {
    wool: i % 3 !== 2,
    from: way * mix(20, 50, hash(i + 2)),
    to: way * mix(56, 118, ((i >> 1) + 0.7 * hash(i + 40)) / 6),
    up: mix(46, 104, hash(i + 11)),
    land: mix(-6, 14, hash(i * 3 + 21)),
    r: i % 3 !== 2 ? mix(6, 9.5, hash(i + 31)) : mix(6, 8.5, hash(i + 31)),
    at: OPENS + 0.02 + 0.09 * hash(i + 51),
    time: mix(0.4, 0.62, hash(i + 61)),
  };
});
function thrown(g: G, s: Stage, t: number, a: number, plain: boolean) {
  THROWN.forEach((o, i) => {
    if (plain && i > 6) return;
    const k = span(t, o.at, o.at + o.time);
    if (k <= 0) return;
    const after = Math.max(0, t - o.at - o.time),
      hop = 7 * Math.max(0, Math.sin(after * 11)) * Math.exp(-7 * after),
      p = {
        x: mix(o.from, o.to, k),
        y:
          mix(-52, o.land, k) -
          o.up * 4 * k * (1 - k) * 0.62 -
          (k >= 1 ? hop : 0),
      },
      shown = a * Math.min(1, k * 7),
      floor = s.at({ x: p.x, y: o.land + o.r * 0.5 });
    g.fillStyle(INK, 0.28 * shown * smoothstep(0.75, 1, k)).fillEllipse(
      floor.x,
      floor.y,
      o.r * 2.2 * s.u,
      o.r * 0.7 * s.u,
      12,
    );
    if (o.wool)
      fleece(
        g,
        s,
        [
          { x: p.x - o.r * 0.6, y: p.y, r: o.r * 0.75, seed: i },
          { x: p.x + o.r * 0.62, y: p.y + 0.5, r: o.r * 0.7, seed: i + 1 },
          { x: p.x, y: p.y - o.r * 0.5, r: o.r * 0.85, seed: i + 2 },
        ],
        shown,
        true,
      );
    else
      crystal(
        g,
        s.at(p),
        o.r * s.u,
        k < 1 ? k * 7 : (hash(i) - 0.5) * 1.4,
        shown,
      );
  });
}

/** Dust the landing pushes out along the floor, both ways. */
function dust(g: G, s: Stage, t: number, plain: boolean) {
  const k = span(t, LANDS, LANDS + 0.55),
    a = Math.min(1, k * 9) * (1 - k) ** 1.3;
  if (a <= 0) return;
  for (let i = 0; i < (plain ? 6 : 12); i++) {
    const way = i % 2 ? 1 : -1,
      far = mix(48, mix(86, 122, hash(i + 5)), easeOut(k)),
      p = s.at({
        x: way * far,
        y: BACK + 8 + 12 * (hash(i + 8) - 0.5) - 13 * k * hash(i + 14),
      }),
      r = mix(7, 15, hash(i + 17)) * (0.6 + 0.8 * k) * s.u;
    g.fillStyle(0xb59d7c, 0.75 * a).fillEllipse(p.x, p.y, r * 2.2, r * 1.4, 16);
    g.fillStyle(0xe6d5b8, 0.75 * a).fillEllipse(
      p.x - r * 0.2,
      p.y - r * 0.25,
      r * 1.4,
      r * 0.8,
      14,
    );
  }
}

export const TRAILS_END: DrawnEntrance = {
  length: LENGTH,
  still: 1.05,
  reach: { w: 290, h: 232, feet: 0.72 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      near = span(t, 0, LANDS) ** 2,
      stay = 1 - smoothstep(2.05, LENGTH, t),
      a = Math.min(1, t * 10) * stay,
      open = pop(span(t, OPENS, OPENS + 0.26)),
      sink = smoothstep(1.6, 2.2, t);
    if (a <= 0) return;
    const steps = plain ? 4 : 9;
    softPool(
      under,
      s,
      { x: 0, y: -6, w: mix(70, 236, Math.max(near * 0.6, open)), flat },
      INK,
      0.5 * near * stay,
      steps,
    );
    softPool(
      under,
      s,
      { x: 0, y: -2, w: 230, flat },
      AMBER.base,
      0.55 * life(t, CRACKS, 0.62, 0.8, 2.1),
      steps,
    );
    shade(under, s, t, open, a);
    dust(under, s, t, plain);
    // Shut, the wool is inside it; open, the heap stands before the shells.
    boulder(under, s, t, open, a, plain);
    const puffed = LOBES.map((b, i) => {
      const k = pop(
          span(t, OPENS + 0.02 + i * 0.012, OPENS + 0.26 + i * 0.012),
        ),
        left = 1 - sink;
      return {
        x: (b.x * mix(0.35, 1, k) + 1.4 * Math.sin(t * 2.4 + i)) * left,
        y: BACK + (b.y - BACK + 14) * mix(0.4, 1, k) * left,
        r: b.r * k * left,
        seed: i,
      };
    }).filter((b) => b.r > 0.5);
    // The heap goes down whole behind the fighter: lobes shrinking each in
    // its place would hang in the air, and see-through ones show their seams.
    if (puffed.length) fleece(under, s, puffed, a, plain);
    thrown(under, s, t, a, plain);
  },
};
