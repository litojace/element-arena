import { easeIn, hash, mix, pop, span } from "../fx-timing";
import {
  arc,
  contactShadow,
  cutStar,
  disc,
  roundOff,
  solidShape,
  TAU,
  turned,
  type G,
  type Stage,
} from "../signature/shapes";

/**
 * The gold the sky cannon was loaded with (sky-cannon.ts): coins and gems
 * fly out of the shot and heap up where they land, and the crew's flag goes
 * up on top.
 */
const COIN = { ink: 0x6a3606, base: 0xffc53a, lit: 0xfff0a8, shade: 0xd98e1e };
const GEMS = [
  { ink: 0x5a0f24, base: 0xf0476a, lit: 0xffb3c2 },
  { ink: 0x0d3f4a, base: 0x2fc4c0, lit: 0xc2fff4 },
  { ink: 0x33185e, base: 0x9a5cf0, lit: 0xdcc2ff },
];
const FLAG = { ink: 0x14101c, base: 0x2b2638, fold: 0x453d5c, red: 0xd8384e };
const BONE = 0xfff6e2;
/** Where the heap stands and how it grows, row by row. */
export const HEAP = { x: 87, y: 3 };
const ROWS = [
  { n: 9, y: 0, half: 42 },
  { n: 8, y: -6, half: 35 },
  { n: 7, y: -12, half: 27 },
  { n: 5, y: -18, half: 18 },
  { n: 3, y: -24, half: 9 },
];
const COINS = ROWS.flatMap((row, r) =>
  Array.from({ length: row.n }, (_, i) => ({
    x: HEAP.x + mix(-row.half, row.half, i / (row.n - 1)),
    y: HEAP.y + row.y + 2 * hash(i + 9 * r),
    row: r,
    i: i + 10 * r,
  })),
);
/** A coin is this long in the air. */
const FLIGHT = 0.42;

function coin(
  g: G,
  s: Stage,
  at: { x: number; y: number },
  tilt: number,
  turn: number,
) {
  const c = s.at(at),
    w = 6.6 * Math.max(0.24, Math.abs(turn)) * s.u,
    h = 6.6 * tilt * s.u,
    rim = (k: number, dy = 0) =>
      arc({ x: c.x, y: c.y + dy }, w * k, h * k, 0, TAU, 13);
  g.fillStyle(COIN.ink).fillPoints(rim(1.2, 1.6 * s.u), true);
  g.fillStyle(COIN.shade).fillPoints(rim(1, 1.6 * s.u), true);
  g.fillStyle(COIN.base).fillPoints(rim(1), true);
  g.fillStyle(COIN.lit).fillPoints(rim(0.55, -0.1 * h), true);
}

function gem(g: G, s: Stage, x: number, y: number, size: number, i: number) {
  const p = turned(s.at({ x, y }), 0.3 * (i - 1), s.u * size),
    tone = GEMS[i % 3];
  solidShape(
    g,
    [p(-5, -4), p(-2.6, -8), p(2.6, -8), p(5, -4), p(0, 4)],
    tone.base,
    tone.ink,
    1.2 * s.u,
  );
  g.fillStyle(tone.lit).fillPoints(
    [p(-3.6, -4.2), p(-2, -7), p(0.6, -7), p(-0.8, -4.2)],
    true,
  );
}

/** The crew's flag: a skull that grins, on black. */
function flag(g: G, s: Stage, t: number, plain: boolean) {
  const up = pop(span(t, 0, 0.24));
  if (up <= 0) return;
  const foot = HEAP.y - 22,
    top = foot - 72 * up,
    x = HEAP.x - 14,
    out = pop(span(t, 0.12, 0.4)),
    edge = (k: number, v: number) =>
      s.at({
        x: x + 50 * k * out,
        y:
          top +
          3 +
          33 * v * Math.min(1, out + 0.2) +
          3.4 * Math.sin(k * 5 - t * 7) * k,
      }),
    ks = plain ? [0, 0.33, 0.66, 1] : [0, 0.17, 0.34, 0.5, 0.67, 0.84, 1];
  solidShape(
    g,
    [
      s.at({ x: x - 1.8, y: foot + 4 }),
      s.at({ x: x - 1.8, y: top }),
      s.at({ x: x + 1.2, y: top }),
      s.at({ x: x + 1.2, y: foot + 4 }),
    ],
    0xb9773e,
    0x2c1509,
    1.3 * s.u,
  );
  if (out > 0.05) {
    const cloth = [
      ...ks.map((k) => edge(k, 0)),
      // A swallow's tail.
      edge(0.82, 0.5),
      ...[...ks].reverse().map((k) => edge(k, 1)),
    ];
    solidShape(g, cloth, FLAG.base, FLAG.ink, 1.6 * s.u);
    g.fillStyle(FLAG.red).fillPoints(
      [
        ...ks.map((k) => edge(k * 0.97, 0.82)),
        ...[...ks].reverse().map((k) => edge(k * 0.98, 1)),
      ],
      true,
    );
    const c = edge(0.38, 0.4),
      p = turned(c, 0.1 * Math.sin(t * 7 - 2), 1.22 * s.u * Math.min(1, out));
    for (const way of [-1, 1])
      g.lineStyle(2.6 * s.u, BONE).strokePoints([
        p(-9 * way, -5),
        p(9 * way, 7),
      ]);
    g.fillStyle(FLAG.base).fillPoints(
      roundOff([p(-8, -8), p(8, -8), p(8, 2), p(4, 8), p(-4, 8), p(-8, 2)], 3),
      true,
    );
    g.fillStyle(BONE).fillPoints(
      roundOff(
        [
          p(-7, -5),
          p(0, -9),
          p(7, -5),
          p(6, 1.5),
          p(3, 6),
          p(-3, 6),
          p(-6, 1.5),
        ],
        3,
      ),
      true,
    );
    g.fillStyle(FLAG.ink);
    for (const way of [-1, 1]) {
      const e = p(3 * way, -1.6);
      g.fillEllipse(e.x, e.y, 4.4 * s.u, 5.2 * s.u, 10);
    }
    g.lineStyle(1.1 * s.u, FLAG.ink).strokePoints([
      p(-2.6, 3),
      p(0, 4.2),
      p(2.6, 3),
    ]);
  }
  const knob = s.at({ x: x - 0.3, y: top - 1.6 });
  disc(g.fillStyle(COIN.ink), knob.x, knob.y, 3.4 * s.u);
  disc(g.fillStyle(COIN.base), knob.x, knob.y, 2.4 * s.u);
}

/** `t` seconds after the shot, out of `muzzle`; `raised`: when the flag is. */
export function drawTreasure(
  g: G,
  s: Stage,
  muzzle: { x: number; y: number },
  t: number,
  raised: number,
  plain: boolean,
) {
  if (t <= 0) return;
  const land = (c: (typeof COINS)[number]) =>
    0.24 + 0.1 * c.row + 0.09 * hash(c.i + 2);
  contactShadow(
    g,
    s,
    { x: HEAP.x, y: HEAP.y + 3, w: 88 * span(t, 0.24, 0.5) },
    0.8,
  );
  flag(g, s, t - raised, plain);
  // The heap from the back row forward, then what is still in the air.
  for (const c of [...COINS].reverse()) {
    const down = land(c),
      k = span(t, down - FLIGHT, down);
    if (k >= 1) {
      const jump = 3 * Math.exp(-14 * (t - down)) * Math.sin((t - down) * 40);
      coin(g, s, { x: c.x, y: c.y - Math.abs(jump) }, 0.5, 1);
    }
  }
  if (t > 0.5)
    for (const [i, x, y] of [
      [0, -24, -10],
      [1, 6, -22],
      [2, 25, -8],
    ]) {
      const k = pop(span(t, 0.44 + 0.07 * i, 0.62 + 0.07 * i));
      if (k > 0) gem(g, s, HEAP.x + x, HEAP.y + y, 1.25 * k, i);
    }
  for (const c of COINS) {
    if (plain && c.i % 2) continue;
    const down = land(c),
      k = span(t, Math.max(0, down - FLIGHT), down);
    if (k <= 0 || k >= 1) continue;
    coin(
      g,
      s,
      {
        x: mix(muzzle.x + 14, c.x, k),
        y:
          mix(muzzle.y, c.y, easeIn(k)) -
          mix(6, 34, hash(c.i)) * Math.sin(Math.PI * k) * 0.7,
      },
      1,
      Math.cos(t * 26 + c.i),
    );
  }
  if (plain) return;
  // Glints on the heap, one at a time.
  for (const [i, x, y] of [
    [0, 14, -14],
    [1, -30, -4],
    [2, 34, -2],
  ]) {
    const k = span(t, raised + 0.16 + 0.26 * i, raised + 0.52 + 0.26 * i),
      shine = Math.sin(Math.PI * k),
      p = s.at({ x: HEAP.x + x, y: HEAP.y + y });
    if (shine > 0.02)
      cutStar(
        g,
        p.x,
        p.y,
        9 * shine * s.u,
        { ink: COIN.ink, lit: 0xffffff, shade: COIN.lit },
        shine,
      );
  }
}
