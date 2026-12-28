import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import { faded } from "../signature/pens";
import { stageAt, TAU, type G, type Pt, type Stage } from "../signature/shapes";
import { cloud } from "./cloud-bank";
import { crane } from "./crane";
import { closing, jarSeen, OPENS, jarPieces } from "./jar";
import {
  drawShard,
  goldSeams,
  PORCELAIN,
  shardPts,
  type GoldTone,
} from "./porcelain";
import type { MythicScene } from "./scene";

const LENGTH = 2.6;
/** The moon: its size, where it rises to, and its own old gold, deeper than a
 *  Goldmend's cream, so ears and face stand out in front of it. */
const R = 64,
  RISEN = -86;
/** Its halo of moonlight, widest and faintest first: shares of its size. */
const HALO = [
  { k: 1.27, a: 0.2 },
  { k: 1.17, a: 0.34 },
];
/** Low's one ring of light round the moon (radius 1), and nothing behind it:
 *  out along its far edge and back along its near one. */
const PLAIN_HALO = [1.2, 0.97].flatMap((k, i) => {
  const edge = Array.from({ length: 29 }, (_, j) => {
    const a = (j / 28) * TAU;
    return { x: Math.cos(a) * k, y: Math.sin(a) * k };
  });
  return i ? edge.reverse() : edge;
});
/** Deeper than the gold its wearer has on, which stands out before it. */
const MOON = { face: 0xc1872a, lit: 0xd89e33, seas: 0xa06321 };
const MOON_SEAMS: Pt[][] = [
  [
    { x: -0.98, y: -0.18 },
    { x: -0.6, y: -0.34 },
    { x: -0.32, y: -0.2 },
    { x: 0.02, y: -0.42 },
    { x: 0.2, y: -0.98 },
  ],
  [
    { x: 0.02, y: -0.42 },
    { x: 0.42, y: -0.26 },
    { x: 0.66, y: -0.4 },
    { x: 0.94, y: -0.34 },
  ],
  [
    { x: -0.32, y: -0.2 },
    { x: -0.5, y: 0.2 },
    { x: -0.74, y: 0.36 },
    { x: -0.82, y: 0.57 },
  ],
  [
    { x: 0.42, y: -0.26 },
    { x: 0.6, y: 0.1 },
    { x: 0.98, y: 0.2 },
  ],
];
/** Banks of cloud to each side, from the nearest to the farthest. None is taller
 *  than 0.54 of its width: past that its tallest head has no round sides. */
const BANKS = [
  { x: 58, y: -6, w: 84, h: 39, far: 0 },
  { x: 92, y: -20, w: 108, h: 56, far: 0.45 },
  { x: 104, y: -30, w: 130, h: 67, far: 1 },
  { x: 84, y: -48, w: 140, h: 70, far: 1.3 },
];
/** How long a bank takes to come up out of nothing (s): it is wide at once. */
const CLOUD_IN = 0.24;
/** Cranes: where each ends, and its size. Those at the sides stay under the
 *  names of whoever stands there; two fly high over the moon. */
const CRANES = [
  { x: -44, y: -156, k: 0.9 },
  { x: 50, y: -164, k: 0.76 },
  { x: -135, y: -56, k: 0.94 },
  { x: -118, y: -86, k: 0.74 },
  { x: -82, y: -72, k: 1.02 },
  { x: 82, y: -72, k: 1.02 },
  { x: 124, y: -63, k: 0.72 },
  { x: 134, y: -34, k: 0.94 },
];

function moon(
  g: G,
  s: Stage,
  up: number,
  t: number,
  tone: GoldTone,
  plain: boolean,
) {
  const c = { x: 0, y: mix(-24, RISEN, up) },
    r = R * mix(0.55, 1, up),
    o = s.at(c),
    oval = (k: number, color: number, a = 1, dx = 0, dy = 0) =>
      g
        .fillStyle(color, a)
        .fillEllipse(
          o.x + dx * s.u,
          o.y + dy * s.u,
          2 * r * k * s.u,
          2 * r * k * s.u,
          plain ? 30 : 48,
        );
  if (plain)
    g.fillStyle(tone.light, 0.36 * up).fillPoints(
      PLAIN_HALO.map((p) => s.at({ x: c.x + p.x * r, y: c.y + p.y * r })),
      true,
    );
  else for (const { k, a } of HALO) oval(k, tone.light, a * up);
  oval(1, PORCELAIN.giltDark);
  if (!plain) oval(0.965, PORCELAIN.gilt);
  oval(0.9, MOON.face);
  oval(0.76, MOON.lit, 0.55, -5, -6);
  // Its seas.
  if (!plain)
    for (const [mx, my, w, h] of [
      [-0.5, 0.08, 0.26, 0.17],
      [0.42, 0.2, 0.34, 0.19],
      [0.32, -0.62, 0.28, 0.13],
      [-0.4, -0.62, 0.22, 0.12],
    ])
      g.fillStyle(MOON.seas, 0.55).fillEllipse(
        o.x + mx * r * s.u,
        o.y + my * r * s.u,
        2 * w * r * s.u,
        2 * h * r * s.u,
        20,
      );
  const own: Stage = {
    ...s,
    at: (p) => s.at({ x: c.x + p.x * r * 0.93, y: c.y + p.y * r * 0.93 }),
  };
  goldSeams(
    g,
    own,
    MOON_SEAMS,
    easeOut(span(t, OPENS + 0.1, 1.5)),
    1 - smoothstep(1.2, 1.7, t),
    tone,
    plain,
    0.75,
  );
}

/** Where a piece is, `k` of the way to its crane. */
const toward = (a: Pt, b: Pt, k: number): Pt => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
});

/**
 * Goldmend's entrance: the pieces of a moon jar come in from both sides and
 * close round the champion, and gold mends them. The jar breaks and lets out
 * the moon it is named for: a mended moon rises behind the champion over banks
 * of gold cloud, and the pieces fold into porcelain cranes that fly out past
 * it, two of them high over its halo. The jar is the one thing drawn over its
 * own fighter. The moon stands past the wearer's own name (`plate`).
 *
 * Seconds: shut by 0.56, mended by 0.78, it breaks at 0.92; the moon is up by
 * 1.45, and all of it fades from 2.15.
 */
export const MOON_JAR: MythicScene<GoldTone> = {
  length: LENGTH,
  still: 1.65,
  picture: 0.8,
  reach: { w: 348, h: 221, feet: 0.78 },
  seen: jarSeen,
  plate: (t) => 1 - smoothstep(0.82, 1, t) + smoothstep(2.36, 2.6, t),
  draw(under, front, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc);
    closing(under, front, s, t, flat, tone, plain);
    const left = 1 - smoothstep(2.15, LENGTH, t),
      g = faded(under, left);
    if (t < OPENS - 0.02) return;
    const up = easeOut(span(t, OPENS - 0.02, 1.45));
    const bank = (i: number) => {
      const c = BANKS[i],
        from = OPENS + 0.1 + 0.1 * i,
        k = easeOut(span(t, from, 1.5 + 0.1 * i));
      for (const way of [-1, 1])
        cloud(
          faded(g, smoothstep(from, from + CLOUD_IN, t)),
          s,
          { ...c, x: way * (c.x - 34 * (1 - k)) + 2 * Math.sin(t * 2 + i) },
          k,
          tone,
          plain,
        );
    };
    // The farthest stands behind the moon, the rest before it.
    bank(3);
    moon(
      faded(g, smoothstep(OPENS - 0.02, OPENS + 0.12, t)),
      s,
      up,
      t,
      tone,
      plain,
    );
    for (const i of [2, 1, 0]) bank(i);
    // The pieces: two or three fold into each crane.
    for (const [i, p] of jarPieces(plain).entries()) {
      const c = CRANES[i % CRANES.length],
        k = easeOut(span(t, OPENS, 1.34)),
        at = toward(p.mid, c, k),
        gone = 1 - smoothstep(1.16, 1.32, t);
      if (gone <= 0) break;
      drawShard(
        faded(k < 0.16 ? front : under, gone),
        s,
        shardPts(
          p,
          { x: at.x - p.mid.x, y: at.y - p.mid.y },
          k * 4 * (hash(i) - 0.5),
          mix(1, 0.3, k),
        ),
        p.dark,
        plain,
      );
    }
    const birds = smoothstep(1.14, 1.32, t);
    if (birds > 0)
      for (const [i, c] of CRANES.entries()) {
        const way = Math.sign(c.x),
          on = t - 1.3;
        crane(
          faded(g, birds),
          s,
          {
            x: c.x + way * 5 * on,
            y: Math.max(
              Math.min(-86, c.y),
              c.y - 3 * on + 2 * Math.sin(t * 4 + i),
            ),
          },
          c.k * mix(0.7, 0.92, birds),
          way,
          Math.sin(t * 7.5 + i * 1.4) * 0.45 + 0.55,
          tone,
          plain,
        );
      }
  },
};
