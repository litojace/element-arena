import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, lerpColor, mix, pop, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  contactShadow,
  cutStar,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import {
  brokenRound,
  cameIn,
  drawShard,
  goldSeams,
  PORCELAIN,
  shardPts,
  type GoldTone,
} from "./porcelain";
import type { MythicScene } from "./scene";

const LENGTH = 2.6;
/** The gold is all round it (seconds). */
const MENDED = 0.95;
const PLATE = brokenRound(8, 3);
const RADIUS = 50,
  MID = { x: 0, y: -53 };
/** How far the flower reaches from its middle, by the angle from straight up
 *  (degrees): high over the champion, clear of the next one's name, wide. */
const REACH: [number, number][] = [
  [0, 131],
  [18, 124],
  [34, 112],
  [48, 103],
  [62, 122],
  [76, 150],
  [90, 163],
  [101, 158],
];
const reachAt = (deg: number) => {
  const d = Math.abs(deg),
    i = Math.max(
      1,
      REACH.findIndex(([a]) => a >= d),
    );
  return mix(
    REACH[i - 1][1],
    REACH[i][1],
    span(d, REACH[i - 1][0], REACH[i][0]),
  );
};
/** The petals: the outer row first. */
const ROWS = [
  { n: 13, spread: 97, share: 1, wide: 13.5, from: 1.12 },
  { n: 12, spread: 90, share: 0.74, wide: 11.5, from: 0.96 },
];

function petal(
  g: G,
  s: Stage,
  deg: number,
  long: number,
  wide: number,
  open: number,
  tone: GoldTone,
  seed: number,
  plain: boolean,
) {
  if (open <= 0) return;
  // It unfolds from upright behind the plate out to its own place.
  const a = (deg * Math.min(1, open) * Math.PI) / 180,
    len = mix(RADIUS * 0.7, long, Math.min(1.04, open)),
    p = (u: number, v: number): Pt =>
      s.at({
        x: MID.x + Math.sin(a) * v + Math.cos(a) * u,
        y: MID.y - Math.cos(a) * v + Math.sin(a) * u,
      }),
    r0 = 30,
    at = (k: number) => mix(r0, len, k),
    shape = [
      p(-wide * 0.4, r0),
      p(-wide * 0.92, at(0.45)),
      p(-wide * 0.94, at(0.7)),
      p(-wide * 0.5, at(0.9)),
      p(0, len),
      p(wide * 0.5, at(0.9)),
      p(wide * 0.94, at(0.7)),
      p(wide * 0.92, at(0.45)),
      p(wide * 0.4, r0),
    ],
    shade = 0.75 * smoothstep(-70, 100, deg);
  // The end of its root is behind the plate: Low draws no line there.
  g.lineStyle(5 * s.u, PORCELAIN.giltDark).strokePoints(shape, !plain, !plain);
  g.fillStyle(lerpColor(PORCELAIN.white, PORCELAIN.shade, shade)).fillPoints(
    shape,
    true,
  );
  // The side away from the light, and the painted tip.
  g.fillStyle(PORCELAIN.shade, 0.8).fillPoints(
    [
      p(0, r0),
      p(wide * 0.3, at(0.6)),
      p(0, len),
      p(wide * 0.5, at(0.9)),
      p(wide * 0.94, at(0.7)),
      p(wide * 0.92, at(0.45)),
      p(wide * 0.4, r0),
    ],
    true,
  );
  g.fillStyle(tone.light, 0.75).fillPoints(
    [
      p(-wide * 0.62, at(0.82)),
      p(-wide * 0.5, at(0.9)),
      p(0, len),
      p(wide * 0.5, at(0.9)),
      p(wide * 0.62, at(0.82)),
      p(0, at(0.72)),
    ],
    true,
  );
  g.lineStyle(2.4 * s.u, PORCELAIN.gilt).strokePoints(shape, !plain, !plain);
  if (plain) return;
  const v = 0.42 + 0.2 * hash(seed);
  for (const [w, color] of [
    [3, PORCELAIN.giltDark],
    [1.7, PORCELAIN.gilt],
  ]) {
    g.lineStyle(w * s.u, color).strokePoints([
      p(-wide * 0.9, at(v)),
      p(-wide * 0.2, at(v + 0.08)),
      p(wide * 0.2, at(v - 0.03)),
      p(wide * 0.92, at(v + 0.1)),
    ]);
    g.lineStyle(w * s.u, color).strokePoints([
      p(-wide * 0.2, at(v + 0.08)),
      p(0, at(0.72)),
    ]);
  }
}

/**
 * Goldmend's victory: the plate in bloom. The pieces of a great plate come
 * together behind the winner and gold mends them; then it opens like a flower,
 * two rows of gold-mended porcelain petals unfolding round it, out to both
 * sides and past the wearer's own name (`plate`).
 *
 * Seconds: whole by 0.55, mended by 0.95, in bloom by 1.66; it fades from 2.15.
 */
export const MENDED_PLATE: MythicScene<GoldTone> = {
  length: LENGTH,
  still: 1.75,
  reach: { w: 340, h: 221, feet: 0.775 },
  plate: (t) => 1 - smoothstep(0.75, 0.95, t) + smoothstep(2.32, 2.58, t),
  draw(under, _front, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(2.15, LENGTH, t),
      g = aboveFloor(faded(under, a), s.at({ x: 0, y: -1 }).y),
      plate: Stage = {
        ...s,
        at: (p) => s.at({ x: MID.x + p.x * RADIUS, y: MID.y + p.y * RADIUS }),
      },
      glow = Math.sin(Math.PI * span(t, 0.46, 1.5));
    softPool(
      under,
      s,
      { x: 0, y: 0, w: 140, flat },
      tone.light,
      0.35 * glow * a,
      plain ? 2 : 8,
    );
    contactShadow(under, s, { x: 0, y: 0, w: 46 }, span(t, 0.35, 0.55) * a);
    for (const row of ROWS) {
      // From the lowest, at the sides, up to the one on top of them all.
      const order = Array.from({ length: row.n }, (_, i) => i).sort(
        (p, q) => Math.abs(q - (row.n - 1) / 2) - Math.abs(p - (row.n - 1) / 2),
      );
      for (const i of order) {
        const deg = mix(-row.spread, row.spread, i / (row.n - 1)),
          late = 0.16 * (1 - Math.abs(deg) / row.spread),
          open = pop(span(t, row.from + late, row.from + late + 0.38));
        petal(
          faded(g, smoothstep(0, 0.2, open)),
          s,
          deg,
          reachAt(deg) * row.share,
          row.wide,
          open,
          tone,
          i + row.n,
          plain,
        );
      }
    }
    // Mended, its gold lies on every edge of ink: Low draws the gold alone.
    const ink = plain && t > MENDED ? 0 : 1.5;
    for (const [i, p] of PLATE.pieces.entries()) {
      const k = cameIn(t, i, PLATE.pieces.length, 0, 0.55),
        out = 1 - k,
        way = p.mid.x >= 0 ? 1 : -1;
      if (k <= 0) continue;
      drawShard(
        faded(g, smoothstep(0, 0.35, k)),
        plate,
        shardPts(
          p,
          {
            x: way * out * 1.45 + p.mid.x * out,
            y: out * (1 - p.mid.y * 0.5),
          },
          out * 3 * way,
        ),
        p.dark,
        plain,
        ink,
      );
    }
    goldSeams(
      g,
      plate,
      PLATE.seams,
      easeOut(span(t, 0.46, 0.86)),
      glow,
      tone,
      plain,
      0.7,
    );
    const paint = smoothstep(0.66, 0.95, t),
      turns = plain ? 28 : 40,
      ring = (r: number): Pt[] =>
        Array.from({ length: turns + 1 }, (_, i) => ({
          x: Math.sin((i / turns) * TAU) * r,
          y: -Math.cos((i / turns) * TAU) * r,
        }));
    if (paint > 0) {
      g.lineStyle(2 * s.u, tone.light, 0.7 * paint).strokePoints(
        ring(0.8).map(plate.at),
        true,
        true,
      );
      goldSeams(
        g,
        plate,
        [ring(1)],
        easeOut(span(t, 0.62, MENDED)),
        glow,
        tone,
        plain,
        0.85,
      );
    }
    // A glint on the top petal, then one out at each side.
    for (const [i, deg] of [0, -84, 84].entries()) {
      const k = Math.sin(
          Math.PI * span(t, 1.55 + (i ? 0.14 : 0), 2.0 + (i ? 0.14 : 0)),
        ),
        r = reachAt(deg) - 12,
        p = s.at({
          x: Math.sin((deg * Math.PI) / 180) * r,
          y: MID.y - Math.cos((deg * Math.PI) / 180) * r,
        });
      cutStar(
        g,
        p.x,
        p.y,
        (i ? 13 : 17) * k * s.u,
        { ink: PORCELAIN.giltDark, lit: 0xffffff, shade: PORCELAIN.gilt },
        k,
      );
    }
  },
};
