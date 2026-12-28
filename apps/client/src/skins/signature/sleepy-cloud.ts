import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  arc,
  curveAt,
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

/**
 * Dreamdrift (Snoozaku): a cloud in a nightcap drifts down fast asleep and
 * settles round the fighter's feet. It snores: dream bubbles grow at its
 * mouth and at its cap's tip and float up, a moon, a star or a fish in each.
 * They pop; it wakes with a start and floats off.
 *
 * Seconds: down at 0.5, the bubbles 0.5–1.45, awake at 1.42, gone at 2.3.
 */
const LENGTH = 2.35;
const LINE = -7;
const WAKES = 1.42;
/** Drawn larger than it shows, to keep to a Rare's room. */
const SIZE = 0.81;
const CLOUD = {
  ink: 0x7a63b8,
  shade: 0xc3b3ee,
  base: 0xece6ff,
  lit: 0xffffff,
};
const CAP = { ink: 0x3c2f80, shade: 0x5548b0, base: 0x7d70e0, lit: 0xaaa0ff };
const MOON = { ink: 0x9a6a10, base: 0xffd65b, lit: 0xfff3bd, shade: 0xf0b030 };
const FACE = { ink: 0x43357f, blush: 0xffa9cf };
const BUBBLE = {
  rim: 0x8f7be0,
  lit: 0xffffff,
  tints: [0xffb8dc, 0xa9e4ff, 0xd9c2ff],
};

/** Its puffs round its own middle: the head at the left, a long body. */
const PUFFS = [
  { x: -56, y: -27, r: 27 },
  { x: -80, y: -14, r: 15 },
  { x: -28, y: -17, r: 20 },
  { x: 0, y: -24, r: 23 },
  { x: 28, y: -19, r: 21 },
  { x: 55, y: -21, r: 20 },
  { x: 76, y: -12, r: 13 },
];
/**
 * The outline round all of `puffs`: their tops one after another, a crease
 * where two meet, and a base that rests level on the floor at `base`.
 */
function outline(puffs: typeof PUFFS, base: number, n = 56): Pt[] {
  const from = Math.min(...puffs.map((o) => o.x - o.r)),
    to = Math.max(...puffs.map((o) => o.x + o.r)),
    // Closer together toward the round ends.
    xs = Array.from({ length: n + 1 }, (_, i) =>
      mix(from, to, 0.5 - 0.5 * Math.cos((i / n) * Math.PI)),
    ),
    edge = (x: number, way: number) =>
      puffs
        .filter((o) => Math.abs(x - o.x) <= o.r + 1e-6)
        .map(
          (o) =>
            way *
            (o.y + way * Math.sqrt(Math.max(0, o.r ** 2 - (x - o.x) ** 2))),
        )
        .reduce((a, b) => Math.max(a, b), -Infinity) * way;
  return [
    ...xs.map((x) => ({ x, y: edge(x, -1) })),
    ...xs.map((x) => ({ x, y: Math.min(base, edge(x, 1)) })).reverse(),
  ];
}
const BODY = outline(PUFFS, 1);
const BODY_LOW = outline(PUFFS, 1, 26);
/** The low puffs at the near side of its nest, over the fighter's feet. */
const LIP = [
  { x: -34, y: 5, r: 9 },
  { x: -17, y: 7.5, r: 10.5 },
  { x: 2, y: 8.5, r: 10 },
  { x: 20, y: 7.5, r: 11 },
  { x: 37, y: 5, r: 9 },
];

/** Where it floats: down from the upper right, then off to the upper left. */
function drift(t: number): Pt {
  const come = smoothstep(0, 1, span(t, 0, 0.5)),
    go = smoothstep(0, 1, span(t, WAKES + 0.28, LENGTH));
  return {
    x: 2 * (1 - come) - 2 * go + 1 * Math.sin(t * 6) * (1 - come),
    y:
      -31 * (1 - come) -
      34 * go -
      2.2 * (1 + Math.sin(t * 5)) * come +
      // Landing it dips a little and comes back.
      3.4 * Math.sin(Math.PI * span(t, 0.46, 0.66)),
  };
}
/** It breathes: its head swells as it snores in. */
const breath = (t: number) => 0.5 + 0.5 * Math.sin((t - 0.5) * 7.4);

function body(g: G, s: Stage, a: number, plain: boolean) {
  solidShape(
    g,
    (plain ? BODY_LOW : BODY).map(s.at),
    CLOUD.base,
    CLOUD.ink,
    1.9 * s.u,
    a,
  );
  // Each puff is round: shade along its underside, light on its upper left.
  for (const o of PUFFS) {
    const under = [
        ...arc(o, o.r * 0.94, o.r * 0.94, 0.15, Math.PI - 0.5, 9),
        ...arc(
          { x: o.x - o.r * 0.12, y: o.y - o.r * 0.3 },
          o.r,
          o.r,
          Math.PI - 0.72,
          0.42,
          9,
        ),
      ].map((p) => ({ x: p.x, y: Math.min(0.4, p.y) })),
      top = [
        ...arc(o, o.r * 0.9, o.r * 0.9, Math.PI + 0.25, TAU - 0.95, 8),
        ...arc(
          { x: o.x + o.r * 0.12, y: o.y + o.r * 0.2 },
          o.r * 0.86,
          o.r * 0.86,
          TAU - 1.05,
          Math.PI + 0.4,
          8,
        ),
      ];
    g.fillStyle(CLOUD.shade, 0.75 * a).fillPoints(under.map(s.at), true);
    g.fillStyle(CLOUD.lit, a).fillPoints(top.map(s.at), true);
  }
}

/** Asleep: shut eyes, a mouth that opens as it snores. Awake: wide eyes. */
function face(g: G, s: Stage, t: number, a: number) {
  const awake = pop(span(t, WAKES, WAKES + 0.12)),
    c = { x: -60, y: -23 };
  for (const x of [-10.5, 9]) {
    const p = s.at({ x: c.x + x, y: c.y });
    if (awake <= 0)
      g.lineStyle(2.3 * s.u, FACE.ink, a).strokePoints(
        arc({ x: c.x + x, y: c.y - 2 }, 5, 4.2, 0.25, Math.PI - 0.25, 7).map(
          s.at,
        ),
      );
    else {
      g.fillStyle(FACE.ink, a).fillEllipse(
        p.x,
        p.y,
        7 * s.u,
        9.4 * awake * s.u,
        16,
      );
      disc(
        g.fillStyle(0xffffff, a),
        p.x - 1.1 * s.u,
        p.y - 1.9 * s.u,
        1.5 * awake * s.u,
      );
    }
    const b = s.at({ x: c.x + x * 1.45, y: c.y + 7 });
    g.fillStyle(FACE.blush, 0.75 * a).fillEllipse(
      b.x,
      b.y,
      7.4 * s.u,
      4.4 * s.u,
      14,
    );
  }
  const m = s.at({ x: c.x - 0.8, y: c.y + 9 }),
    w = awake > 0 ? 5 : mix(4, 6, breath(t)),
    h = awake > 0 ? 6 : mix(3, 6.4, breath(t));
  g.fillStyle(FACE.ink, a).fillEllipse(m.x, m.y, w * s.u, h * s.u, 14);
  if (h > 4)
    g.fillStyle(0xff8fa8, a).fillEllipse(
      m.x,
      m.y + h * 0.2 * s.u,
      w * 0.6 * s.u,
      h * 0.4 * s.u,
      10,
    );
}

/** The nightcap: a turned-up band and a long tail that flops and swings. */
function nightcap(g: G, s: Stage, t: number, a: number, plain: boolean) {
  const start =
      span(t, WAKES, WAKES + 0.1) * (1 - span(t, WAKES + 0.1, WAKES + 0.4)),
    // It jumps when the cloud wakes.
    up = 9 * Math.sin(Math.PI * span(t, WAKES, WAKES + 0.3)),
    swing = 2.6 * Math.sin(t * 5.4) - 7 * start,
    p = (x: number, y: number): Pt => ({ x: -55 + x, y: -44 - up + y }),
    line = [
      p(1, 1),
      p(1, -15),
      p(-13, -25 - swing * 0.3),
      p(-29, -15 + swing),
      p(-34, -1 + swing * 1.4),
    ],
    half = (k: number) => 16.5 * (1 - k) ** 0.8 + 2.2,
    cone = limb(line, half, plain ? 9 : 16);
  solidShape(g, cone.map(s.at), CAP.base, CAP.ink, 1.9 * s.u, a);
  // Lit along the top of the bend, in shade under it.
  const strip = (from: number, to: number, w0: number, w1: number) => {
    const n = 8,
      edge = (w: number) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const k = mix(from, to, i / n),
            c = curveAt(line, k),
            q = curveAt(line, k + 0.03),
            l = Math.hypot(q.x - c.x, q.y - c.y) || 1;
          return {
            x: c.x - ((q.y - c.y) / l) * half(k) * w,
            y: c.y + ((q.x - c.x) / l) * half(k) * w,
          };
        });
    return [...edge(w0), ...edge(w1).reverse()].map(s.at);
  };
  g.fillStyle(CAP.shade, 0.9 * a).fillPoints(
    strip(0.06, 0.95, 0.92, 0.35),
    true,
  );
  g.fillStyle(CAP.lit, 0.95 * a).fillPoints(
    strip(0.12, 0.9, -0.82, -0.45),
    true,
  );
  // A star or two sewn on.
  for (const [k, w, r] of plain
    ? [[0.2, 0, 4.6]]
    : [
        [0.18, 0.05, 4.8],
        [0.46, -0.05, 3.7],
        [0.7, 0, 2.7],
      ]) {
    const c = curveAt(line, k),
      q = s.at({ x: c.x + w * 10, y: c.y });
    cutStar(g, q.x, q.y, r * s.u, MOON, a, k * 2);
  }
  const tip = s.at(curveAt(line, 1));
  disc(g.fillStyle(CAP.ink, a), tip.x, tip.y + 3 * s.u, 7.4 * s.u);
  disc(g.fillStyle(CLOUD.base, a), tip.x, tip.y + 3 * s.u, 5.8 * s.u);
  disc(g.fillStyle(0xffffff, a), tip.x - 1.4 * s.u, tip.y + 1.4 * s.u, 3 * s.u);
  const band = limb([p(-20, 3), p(-8, -1.6), p(8, -1.6), p(21, 4)], () => 5, 9);
  solidShape(g, band.map(s.at), CLOUD.base, CAP.ink, 1.8 * s.u, a);
  g.fillStyle(CLOUD.shade, 0.8 * a).fillPoints(
    limb([p(-18, 5.4), p(-7, 1.2), p(8, 1.2), p(19, 6.2)], () => 1.6, 7).map(
      s.at,
    ),
    true,
  );
}

/**
 * The dreams: when each leaves, from where, where it floats, what is in it.
 * Those that go up on the left leave from the cap's tip: from the mouth they
 * would cross the cloud's shut eye.
 */
const MOUTH = { x: -61, y: -14 };
const CAP_TIP = { x: -86, y: -52 };
const DREAMS = [
  { at: 0.5, from: CAP_TIP, to: { x: -78, y: -98 }, r: 12, thing: "moon" },
  { at: 0.66, from: MOUTH, to: { x: 68, y: -66 }, r: 14, thing: "fish" },
  { at: 0.88, from: CAP_TIP, to: { x: -82, y: -82 }, r: 7.5, thing: "star" },
  { at: 0.8, from: MOUTH, to: { x: 58, y: -100 }, r: 9, thing: "star" },
];
function thing(
  g: G,
  s: Stage,
  c: Pt,
  r: number,
  what: string,
  t: number,
  a: number,
) {
  if (what === "star") {
    const p = s.at(c);
    cutStar(g, p.x, p.y, r * 0.62 * s.u, MOON, a, 0.25 * Math.sin(t * 4));
    return;
  }
  if (what === "moon") {
    const out = arc(c, r * 0.6, r * 0.6, 0.6, TAU - 1.5, 14),
      inner = arc(
        { x: c.x + r * 0.26, y: c.y - r * 0.12 },
        r * 0.46,
        r * 0.46,
        TAU - 1.35,
        0.75,
        10,
      );
    solidShape(
      g,
      [...out, ...inner].map(s.at),
      MOON.base,
      MOON.ink,
      1.1 * s.u,
      a,
    );
    return;
  }
  const flick = 0.2 * Math.sin(t * 12),
    p = (x: number, y: number) => s.at({ x: c.x + x * r, y: c.y + y * r });
  solidShape(
    g,
    [p(0.2, 0), p(0.66, -0.34 + flick), p(0.56, 0), p(0.66, 0.34 + flick)],
    MOON.shade,
    MOON.ink,
    1.1 * s.u,
    a,
  );
  solidShape(
    g,
    arc({ x: c.x - r * 0.12, y: c.y }, r * 0.46, r * 0.3, 0, TAU, 14).map(s.at),
    MOON.base,
    MOON.ink,
    1.1 * s.u,
    a,
  );
  const e = p(-0.34, -0.06);
  disc(g.fillStyle(FACE.ink, a), e.x, e.y, r * 0.075 * s.u);
}
function dreams(g: G, s: Stage, t: number, plain: boolean) {
  for (const [i, o] of DREAMS.entries()) {
    if (plain && i > 1) break;
    const k = span(t, o.at, o.at + 1.05),
      pops = 1.44 + 0.09 * i,
      gone = span(t, pops, pops + 0.2);
    if (k <= 0 || gone >= 1) continue;
    const r = o.r * easeOut(Math.min(1, k * 2.4)),
      c = {
        x: mix(o.from.x, o.to.x, easeOut(k)) + 3 * Math.sin(t * 4 + i * 2),
        y: mix(o.from.y, o.to.y, smoothstep(0, 1, k)),
      },
      p = s.at(c);
    if (gone > 0) {
      // It pops into droplets that fly out and fade.
      for (let j = 0; j < 7; j++) {
        const q = (j / 7) * TAU + i,
          w = r * mix(0.95, 1.25, easeOut(gone)),
          d = s.at({ x: c.x + Math.cos(q) * w, y: c.y + Math.sin(q) * w });
        disc(
          g.fillStyle(j % 2 ? BUBBLE.rim : BUBBLE.tints[j % 3], 1 - gone),
          d.x,
          d.y,
          mix(1.9, 0.9, gone) * s.u,
        );
      }
      continue;
    }
    disc(g.fillStyle(BUBBLE.lit, 0.42), p.x, p.y, r * s.u);
    // Its colours swim: three crescents one after another round the inside.
    for (const [j, tint] of BUBBLE.tints.entries()) {
      const q = t * 0.9 + (j * TAU) / 3 + i;
      g.fillStyle(tint, 0.62).fillPoints(
        [
          ...arc(c, r * 0.94, r * 0.94, q, q + 1.7, 7),
          ...arc(c, r * 0.68, r * 0.68, q + 1.45, q + 0.25, 6),
        ].map(s.at),
        true,
      );
    }
    thing(g, s, c, r, o.thing, t, Math.min(1, k * 5));
    g.lineStyle(1.7 * s.u, BUBBLE.rim, 0.95).strokePoints(
      arc(c, r, r, 0, TAU, 22).map(s.at),
      true,
    );
    g.lineStyle(2 * s.u, BUBBLE.lit).strokePoints(
      arc(c, r * 0.74, r * 0.74, 3.5, 4.5, 5).map(s.at),
    );
  }
}

export const SLEEPY_CLOUD: DrawnEntrance = {
  length: LENGTH,
  still: 1.15,
  reach: { w: 168, h: 138, feet: 0.565 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      at = drift(t),
      a = Math.min(1, t / 0.16) * (1 - smoothstep(1.85, 2.3, t)),
      low = 1 - Math.min(1, -Math.min(0, at.y) / 60),
      local: Stage = {
        ...s,
        at: (p) => s.at({ x: p.x + at.x, y: p.y + at.y + LINE + 6 }),
      };
    softPool(
      under,
      s,
      { x: at.x - 4, y: LINE + 7, w: 128, flat },
      0x2a2050,
      0.5 * a * low,
      plain ? 4 : 8,
    );
    body(under, local, a, plain);
    face(under, local, t, a);
    nightcap(under, local, t, a, plain);
    dreams(under, s, t, plain);
    // Its near side, once it has settled round the feet.
    const nest = life(t, 0.4, 0.55, WAKES + 0.16, WAKES + 0.36);
    if (nest > 0) {
      const lip = outline(LIP, 14, 34);
      solidShape(front, lip.map(s.at), CLOUD.base, CLOUD.ink, 1.7 * s.u, nest);
      for (const o of LIP)
        front.fillStyle(CLOUD.shade, 0.7 * nest).fillPoints(
          [
            ...arc(o, o.r * 0.86, o.r * 0.86, 0.3, Math.PI - 0.6, 6),
            ...arc(
              { x: o.x - 1, y: o.y - 3 },
              o.r * 0.9,
              o.r * 0.9,
              Math.PI - 0.8,
              0.5,
              6,
            ),
          ].map((p) => s.at({ x: p.x, y: Math.min(13.4, p.y) })),
          true,
        );
    }
  },
};
