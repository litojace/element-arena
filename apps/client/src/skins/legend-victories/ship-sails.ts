import { easeOut, mix, pop, span } from "../fx-timing";
import { solidShape, type G, type Pt, type Stage } from "../signature/shapes";

/** The sky ship's masts, sails and pennants (sky-ship.ts). */
export const WOOD = {
  ink: 0x2c1509,
  base: 0x9c5a2e,
  lit: 0xcf8a4c,
  shade: 0x6a371a,
};
const SAIL = {
  ink: 0x3a2630,
  base: 0xf7ead0,
  shade: 0xd9bf9c,
  stripe: 0xd8384e,
};
const MASTS = [-68, 60];
/** When the wind comes. */
export const WIND = 0.92;
/** How full the sails are: they hang slack, then the wind fills them. */
export const full = (t: number) => pop(span(t, WIND, WIND + 0.24));

/** Where a point of the ship is on the screen. */
export type Place = (x: number, y: number) => Pt;

/** A mast with one square sail, `down` of the way unrolled, full of wind. */
function rig(
  g: G,
  s: Stage,
  at: Place,
  x: number,
  down: number,
  t: number,
  plain: boolean,
) {
  const top = -104,
    foot = -50,
    half = 33,
    wind = full(t),
    // Slack cloth stirs; full, it bellies forward and strains.
    puff =
      down *
      mix(2 * Math.sin(t * 9 + x), 10 + 0.7 * Math.sin(t * 11 + x), wind),
    low = mix(top + 13, foot, down);
  solidShape(
    g,
    [at(x - 1.8, -40), at(x - 1.5, top), at(x + 1.5, top), at(x + 1.8, -40)],
    WOOD.base,
    WOOD.ink,
    1.2 * s.u,
  );
  const edge = (u: number, v: number): Pt => {
      // The wind bellies its foot and draws in its sides.
      const y = mix(top + 7, low, v),
        w = half * (1 - 0.1 * Math.sin(Math.PI * v) + 0.06 * v);
      return at(
        x + u * w + puff * 0.95 * Math.sin(Math.PI * v),
        y + 0.6 * puff * (1 - u * u) * v,
      );
    },
    cloth = (u0: number, u1: number) => [
      ...[0, 0.25, 0.5, 0.75, 1].map((v) => edge(u0, v)),
      ...[0.25, 0.5, 0.75].map((k) => edge(mix(u0, u1, k), 1)),
      ...[1, 0.75, 0.5, 0.25, 0].map((v) => edge(u1, v)),
    ];
  solidShape(g, cloth(-1, 1), SAIL.base, SAIL.ink, 1.7 * s.u);
  for (const [u0, u1] of [
    [-0.68, -0.36],
    [0.02, 0.34],
    [0.7, 1],
  ])
    g.fillStyle(SAIL.stripe).fillPoints(cloth(u0, u1), true);
  if (!plain) {
    g.fillStyle(SAIL.shade, 0.55).fillPoints(cloth(0.62, 1), true);
    g.fillStyle(0xffffff, 0.5).fillPoints(cloth(-0.97, -0.86), true);
  }
  // The yard it hangs from.
  solidShape(
    g,
    [
      at(x - half - 4, top + 5),
      at(x - half - 4, top + 8),
      at(x + half + 4, top + 8),
      at(x + half + 4, top + 5),
    ],
    WOOD.lit,
    WOOD.ink,
    1.2 * s.u,
  );
}

/** A three-cornered sail on its line, running out as the wind comes. */
function staysail(
  g: G,
  s: Stage,
  at: Place,
  [head, tack, clew]: Pt[],
  t: number,
  plain: boolean,
) {
  const out = easeOut(span(t, WIND, WIND + 0.2)),
    belly = 9 * full(t) + 0.7 * Math.sin(t * 11);
  if (out <= 0) return;
  // It is hauled up its line from the tack.
  const top = { x: mix(tack.x, head.x, out), y: mix(tack.y, head.y, out) },
    back = { x: mix(tack.x, clew.x, out), y: mix(tack.y, clew.y, out) },
    // From `a` to `b`, bowed down and forward by the wind.
    edge = (a: Pt, b: Pt, bow: number) =>
      Array.from({ length: 7 }, (_, i) => {
        const k = i / 6,
          sag = Math.sin(Math.PI * k) * bow * out;
        return at(mix(a.x, b.x, k) + sag * 0.5, mix(a.y, b.y, k) + sag * 0.7);
      }),
    // A strip across it, from one share of its height to another.
    strip = (from: number, to: number) => {
      const on = (a: Pt, b: Pt, k: number) => ({
        x: mix(a.x, b.x, k),
        y: mix(a.y, b.y, k),
      });
      return [
        ...edge(on(top, back, from), on(top, tack, from), belly * from),
        ...edge(on(top, tack, to), on(top, back, to), belly * to),
      ];
    };
  g.lineStyle(1.3 * s.u, SAIL.ink).strokePoints([
    at(head.x, head.y),
    at(tack.x, tack.y),
  ]);
  solidShape(g, strip(0, 1), SAIL.base, SAIL.ink, 1.6 * s.u);
  for (const [from, to] of [
    [0.24, 0.46],
    [0.7, 0.92],
  ])
    g.fillStyle(SAIL.stripe).fillPoints(strip(from, to), true);
  if (!plain) g.fillStyle(0xffffff, 0.35).fillPoints(strip(0.48, 0.58), true);
}
/** The jib, from the foremast to the bowsprit; the spanker, over the stern. */
const JIB: Pt[] = [
  { x: 66, y: -98 },
  { x: 144, y: -77 },
  { x: 84, y: -52 },
];
const SPANKER: Pt[] = [
  { x: -80, y: -100 },
  { x: -84, y: -66 },
  { x: -146, y: -70 },
];

function pennant(g: G, s: Stage, at: Place, x: number, t: number) {
  const y = -104,
    n = 7,
    row = (h: number) =>
      Array.from({ length: n }, (_, i) => {
        const k = i / (n - 1);
        return at(
          x + 1 + 26 * k,
          y + h * (1 - k * 0.8) + 2 * Math.sin(k * 5 - t * 8) * k,
        );
      });
  solidShape(
    g,
    [...row(0), ...row(7).reverse()],
    SAIL.stripe,
    SAIL.ink,
    1 * s.u,
  );
}

/** Signal flags, run up between the mastheads as the wind comes. */
function signals(g: G, s: Stage, at: Place, t: number) {
  const up = easeOut(span(t, WIND + 0.04, WIND + 0.36));
  if (up <= 0) return;
  const line = (k: number): Pt => {
      const x = mix(MASTS[0] + 6, MASTS[1] - 2, k);
      return { x, y: -97 + 17 * Math.sin(Math.PI * k) };
    },
    n = 9,
    shown = up * n;
  g.lineStyle(1.3 * s.u, SAIL.ink).strokePoints(
    Array.from({ length: 13 }, (_, i) => {
      const p = line((up * i) / 12);
      return at(p.x, p.y);
    }),
  );
  for (let i = 0; i < n; i++) {
    const size = Math.min(1, shown - i);
    if (size <= 0) break;
    const p = line((i + 0.5) / n),
      blow = 3 * full(t) + 1.2 * Math.sin(t * 13 + i);
    solidShape(
      g,
      [
        at(p.x - 4 * size, p.y),
        at(p.x + 4 * size, p.y),
        at(p.x + blow * size, p.y + 9.5 * size),
      ],
      [SAIL.stripe, 0xffc53a, 0x2f8fd6][i % 3],
      SAIL.ink,
      1 * s.u,
    );
  }
}

/** All her sails and pennants, `down` of the way unrolled. */
export function drawSails(
  g: G,
  s: Stage,
  at: Place,
  down: number,
  t: number,
  plain: boolean,
) {
  staysail(g, s, at, SPANKER, t, plain);
  staysail(g, s, at, JIB, t, plain);
  if (!plain) signals(g, s, at, t);
  for (const mast of MASTS) rig(g, s, at, mast, down, t, plain);
}
export function drawPennants(g: G, s: Stage, at: Place, t: number) {
  for (const mast of MASTS) pennant(g, s, at, mast, t);
}
