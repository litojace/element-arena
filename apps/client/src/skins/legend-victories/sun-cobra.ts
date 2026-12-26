import { easeOut, leave, mix, pop, span } from "../fx-timing";
import {
  contactShadow,
  curveAt,
  disc,
  limb,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/**
 * A cobra of the winged sun (winged-sun.ts): it pours down from the disc,
 * behind the winner, and rears up beside them with its hood open.
 */
const GOLD = { ink: 0x5e3208, base: 0xf2b632, lit: 0xffe998 };
const LAPIS = 0x2456b8;
const RED = 0xd2452e;

/** The right one's body, from the disc to its neck. */
const BODY: Pt[] = [
  { x: 16, y: -78 },
  { x: 36, y: -44 },
  { x: 50, y: -12 },
  { x: 71, y: -4 },
  { x: 95, y: -6 },
  { x: 97, y: -15 },
  { x: 84, y: -18 },
  { x: 78, y: -25 },
];
/** How big its hood and head are. */
const SIZE = 1.16;

/** The hood: half its width up its height, from the neck to the brow. */
const HOOD = [
  [3.4, 4],
  [8.6, -4],
  [10.8, -12],
  [8.4, -20],
  [4.6, -25],
];

/** From `from` seconds: it runs down head first for 0.24 s, then rears and
 *  opens its hood. From `to` it shuts it and pours back up into the sun. */
export function drawSunCobra(
  g: G,
  s: Stage,
  way: number,
  t: number,
  [from, to]: [number, number],
  plain: boolean,
) {
  const run =
      easeOut(span(t, from, from + 0.24)) * leave(t, to + 0.06, to + 0.28),
    rear = pop(span(t, from + 0.16, from + 0.42)) * leave(t, to, to + 0.14);
  if (run <= 0.02) return;
  contactShadow(g, s, { x: way * 74, y: -1, w: 52 }, 0.6 * run * run);
  const body = Array.from({ length: 15 }, (_, i) => {
    const p = curveAt(BODY, (run * i) / 14);
    return s.at({ x: way * p.x, y: p.y });
  });
  solidShape(
    g,
    limb(body, (k) => mix(1.8, 5, k ** 0.7) * s.u, plain ? 14 : 24),
    GOLD.base,
    GOLD.ink,
    1.4 * s.u,
  );
  if (!plain)
    for (let i = 2; i < 14; i++) {
      // Inlaid bands across its back.
      const [a, b] = [body[i], body[i + 1]],
        l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        w = mix(1.8, 5, (i / 14) ** 0.7) * s.u - 0.9 * s.u;
      g.lineStyle(1.9 * s.u, i % 2 ? LAPIS : RED).strokePoints([
        { x: a.x - ((b.y - a.y) / l) * w, y: a.y + ((b.x - a.x) / l) * w },
        { x: a.x + ((b.y - a.y) / l) * w, y: a.y - ((b.x - a.x) / l) * w },
      ]);
    }
  const sway = 0.07 * Math.sin(t * 6 + way),
    p = turned(
      body[14],
      // It leads with its head, then lifts it.
      way * (1.9 * (1 - rear) * (1 - rear) + 0.05) + sway * rear,
      s.u * SIZE * mix(0.62, 1, Math.min(1, rear)),
    ),
    wide = mix(0.42, 1, rear),
    hood = (grow: number) => [
      ...HOOD.map(([w, y]) => p(w * wide * grow, y)),
      ...[...HOOD].reverse().map(([w, y]) => p(-w * wide * grow, y)),
    ];
  solidShape(g, hood(1), GOLD.base, GOLD.ink, 1.5 * s.u);
  // Inlaid like the wings: lapis either side of a ribbed belly.
  for (const side of [-1, 1])
    g.fillStyle(LAPIS).fillPoints(
      [
        p(side * 4 * wide, -4),
        p(side * 7.4 * wide, -6),
        p(side * 8.8 * wide, -12),
        p(side * 6.8 * wide, -18),
        p(side * 4 * wide, -20),
      ],
      true,
    );
  if (!plain)
    for (const y of [-2, -6, -10, -14, -18])
      g.lineStyle(1.3 * s.u, GOLD.ink, 0.7).strokePoints([
        p(-2.8 * wide, y),
        p(2.8 * wide, y),
      ]);
  // Its head over the hood, and a small sun on it.
  solidShape(
    g,
    [
      p(-5.2, -24),
      p(-4.6, -29.4),
      p(0, -31.4),
      p(4.6, -29.4),
      p(5.2, -24),
      p(2.6, -20),
      p(-2.6, -20),
    ],
    GOLD.lit,
    GOLD.ink,
    1.4 * s.u,
  );
  const dot = (x: number, y: number, r: number, tone: number) => {
    const c = p(x, y);
    disc(g.fillStyle(tone), c.x, c.y, r * SIZE * s.u);
  };
  for (const x of [-2.5, 2.5]) dot(x, -25.6, 1.4, 0x2a0d06);
  dot(0, -34.6, 5, GOLD.ink);
  dot(0, -34.6, 3.8, RED);
  dot(-1, -35.6, 1.4, 0xffc85a);
}
