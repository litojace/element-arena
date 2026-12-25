import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import { faded } from "../signature/pens";
import { stageAt, type G, type Pt, type Stage } from "../signature/shapes";
import { cloud } from "./cloud-bank";
import { crane } from "./crane";
import { closing, jarSeen, OPENS, PIECES } from "./jar";
import {
  drawShard,
  goldSeams,
  PORCELAIN,
  shardPts,
  type GoldTone,
} from "./porcelain";
import type { MythicScene } from "./scene";

const LENGTH = 2.6;
/** The moon: its size, and its own old gold, deeper than a Goldmend's cream,
 *  so ears and face stand out in front of it. */
const R = 56;
const MOON = { face: 0xcf8f2e, lit: 0xe5ae4a, seas: 0xad701f };
/** The night it brings along, behind it. */
const NIGHT = 0x1c2750;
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
/** Cranes: where each ends, and its size. */
const CRANES = [
  { x: -134, y: -76, k: 0.94 },
  { x: -112, y: -86, k: 0.72 },
  { x: -84, y: -68, k: 1.02 },
  { x: 86, y: -70, k: 1.02 },
  { x: 118, y: -86, k: 0.74 },
  { x: 134, y: -72, k: 0.94 },
];

function moon(
  g: G,
  s: Stage,
  up: number,
  t: number,
  tone: GoldTone,
  plain: boolean,
) {
  const c = { x: 0, y: mix(-24, -57, up) },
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
          48,
        );
  // Its bit of night, out to the sides where there is room for it.
  for (const k of plain ? [1.4] : [1.84, 1.68, 1.52, 1.36, 1.2])
    g.fillStyle(NIGHT, (plain ? 0.34 : 0.12) * up).fillEllipse(
      o.x,
      o.y,
      2 * r * k * s.u,
      2 * r * Math.min(1, k * 0.7) * s.u,
      40,
    );
  oval(1, PORCELAIN.giltDark);
  oval(0.965, PORCELAIN.gilt);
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
 * it. The jar is the one thing drawn over its own fighter.
 *
 * Seconds: shut by 0.56, mended by 0.78, it breaks at 0.92; the moon is up by
 * 1.45, and all of it fades from 2.15.
 */
export const MOON_JAR: MythicScene<GoldTone> = {
  length: LENGTH,
  still: 1.65,
  picture: 0.8,
  reach: { w: 342, h: 144, feet: 0.665 },
  seen: jarSeen,
  draw(under, front, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc);
    closing(under, front, s, t, flat, tone, plain);
    const left = 1 - smoothstep(2.15, LENGTH, t),
      g = faded(under, left);
    if (t < OPENS - 0.02) return;
    const up = easeOut(span(t, OPENS - 0.02, 1.45));
    moon(
      faded(g, smoothstep(OPENS - 0.02, OPENS + 0.12, t)),
      s,
      up,
      t,
      tone,
      plain,
    );
    for (const [i, c] of [
      { x: 112, y: -36, w: 104, h: 48, far: 1 },
      { x: 92, y: -20, w: 108, h: 51, far: 0.45 },
      { x: 58, y: -6, w: 84, h: 39, far: 0 },
    ].entries())
      for (const way of [-1, 1]) {
        const k = easeOut(
          span(t, OPENS + 0.12 + 0.1 * (2 - i), 1.5 + 0.1 * (2 - i)),
        );
        cloud(
          faded(g, smoothstep(0, 0.4, k)),
          s,
          { ...c, x: way * (c.x - 34 * (1 - k)) + 2 * Math.sin(t * 2 + i) },
          k,
          tone,
          plain,
        );
      }
    // The pieces: two or three fold into each crane.
    for (const [i, p] of PIECES.entries()) {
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
            y: Math.max(-86, c.y - 3 * on + 2 * Math.sin(t * 4 + i)),
          },
          c.k * mix(0.7, 0.92, birds),
          way,
          Math.sin(t * 7.5 + i * 1.4) * 0.45 + 0.55,
          tone,
        );
      }
  },
};
