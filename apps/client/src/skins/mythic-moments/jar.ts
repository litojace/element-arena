import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import { faded, heldOn } from "../signature/pens";
import {
  contactShadow,
  softPool,
  solidShape,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import {
  cameIn,
  drawShard,
  everyOther,
  goldSeams,
  PORCELAIN,
  shardOf,
  shardPts,
  type GoldTone,
} from "./porcelain";

/** The jar, tall enough for every champion: a round belly, a short neck and
 *  a lip. `halfAt`: its half width at height `v`. */
const TALL = 102,
  BELLY = 88,
  WIDE = 52;
const halfAt = (v: number) =>
  v < BELLY
    ? WIDE * Math.sqrt(1 - ((v - 45) / 49) ** 2)
    : 19 + 4 * smoothstep(BELLY + 4, TALL, v);

/** Where it is broken: each row's height at its foot, and its upright breaks
 *  round the jar, -1 to 1. No break runs on into the next row. */
const ROWS = [
  { v: 0, cuts: [-0.2, 0.45] },
  { v: 21, cuts: [-0.55, 0.12, 0.7] },
  { v: 45, cuts: [-0.25, 0.4] },
  { v: 68, cuts: [-0.5, 0.05, 0.62] },
  { v: BELLY, cuts: [0.2] },
  { v: TALL, cuts: [] },
];
/** How far row `r`'s lower break strays at `u` round the jar. */
const stray = (r: number, u: number) =>
  r > 0 && r < 4
    ? 6 * Math.sin(u * 4.1 + r * 2.3) + 3 * Math.sin(u * 9 + r)
    : 0;
const seat = (u: number, v: number): Pt => ({
  x: Math.sin((u * Math.PI) / 2) * halfAt(v),
  y: -v,
});
/** The break below row `r`, from `a` to `b` round the jar. */
const level = (r: number, a: number, b: number): Pt[] =>
  Array.from({ length: 7 }, (_, i) => {
    const u = mix(a, b, i / 6);
    return seat(u, ROWS[r].v + stray(r, u));
  });
/** An upright break of row `r` at `u`, leaning a little. */
const upright = (r: number, u: number): Pt[] => {
  const lean = Math.abs(u) < 1 ? 0.14 * (hash(r * 5 + u) - 0.5) : 0,
    foot = ROWS[r].v + stray(r, u),
    head = ROWS[r + 1].v + stray(r + 1, u);
  return [0, 0.25, 0.5, 0.75, 1].map((k) =>
    seat(u + lean * Math.sin(Math.PI * k), mix(foot, head, k)),
  );
};
const PIECES = ROWS.slice(0, -1).flatMap(({ cuts }, r) => {
  const ends = [-1, ...cuts, 1];
  return cuts.concat(1).map((b, c) => {
    const a = ends[c];
    return shardOf(
      [
        ...level(r, a, b),
        ...upright(r, b).slice(1, -1),
        ...level(r + 1, b, a),
        ...upright(r, a).slice(1, -1).reverse(),
      ],
      // The light comes from the left.
      0.95 * smoothstep(-0.7, 0.9, (a + b) / 2),
    );
  });
});
/** Its pieces as Low draws them: the same corners, half the points. */
const PLAIN_PIECES = PIECES.map((p) => ({ ...p, pts: everyOther(p.pts) }));
export const jarPieces = (plain: boolean) => (plain ? PLAIN_PIECES : PIECES);
const SEAMS = [
  ...[1, 2, 3, 4].map((r) => [...level(r, -1, 0), ...level(r, 0, 1).slice(1)]),
  ...ROWS.slice(0, -1).flatMap(({ cuts }, r) => cuts.map((u) => upright(r, u))),
];

/** Its gilt foot: round the bottom of the belly, both edges bowed toward us
 *  as the jar is seen from a little above. */
const FOOT_TALL = 2.9;
const FOOT = [
  [FOOT_TALL, 1.8],
  [0, 2.4],
].flatMap(([v, bow], i) => {
  const edge = Array.from({ length: 11 }, (_, j) => {
    const u = j / 5 - 1;
    return { x: u * halfAt(v), y: -v + bow * (1 - u * u) };
  });
  return i ? edge.reverse() : edge;
});
/** Its two sides as its pieces draw them, from the floor up. */
const SIDES = [-1, 1].map((way) =>
  ROWS.slice(0, -1).flatMap((_, r) => upright(r, way)),
);
/** How far out the side `way` (0 left, 1 right) is at height `v`. */
function sideAt(way: 0 | 1, v: number): number {
  const line = SIDES[way],
    i = line.findIndex((p) => -p.y >= v);
  if (i < 1) return line.at(i)!.x;
  const a = line[i - 1],
    b = line[i];
  return mix(a.x, b.x, (v + a.y) / (a.y - b.y || 1));
}
/** A point on the screen, kept on the jar: between its two sides. */
const onJar =
  (s: Stage) =>
  (p: Pt): Pt => {
    const v = Math.min(TALL, Math.max(0, (s.floor - p.y) / s.u)),
      x = (p.x - s.x) / s.u;
    return s.at({
      x: Math.max(sideAt(0, v), Math.min(sideAt(1, v), x)),
      y: -v,
    });
  };

/** Its gilt foot, and its open mouth: a gilded lip with the light inside. */
function lipAndFoot(g: G, s: Stage, tone: GoldTone) {
  solidShape(g, FOOT.map(s.at), PORCELAIN.gilt, PORCELAIN.giltDark, 1.1 * s.u);
  const c = s.at({ x: 0, y: -TALL }),
    oval = (color: number, w: number, h: number, dy = 0, a = 1) =>
      g
        .fillStyle(color, a)
        .fillEllipse(c.x, c.y + dy * s.u, w * s.u, h * s.u, 28);
  oval(PORCELAIN.giltDark, 51, 12);
  oval(PORCELAIN.gilt, 48, 9);
  oval(PORCELAIN.ink, 40, 5.6, 0.6);
  oval(tone.light, 30, 3.2, 1.6, 0.6);
}
/** Two painted bands round its shoulder. */
function bands(g: G, s: Stage, a: number, tone: GoldTone) {
  for (const [v, wide] of [
    [78, 2.8],
    [73.5, 1.2],
  ])
    g.lineStyle(wide * s.u, tone.light, a).strokePoints(
      Array.from({ length: 11 }, (_, i) => {
        const u = i / 5 - 1;
        return s.at({ x: u * halfAt(v), y: -v + 5 * (1 - u * u) });
      }),
    );
}

/** Its last piece is in at `SHUT` and it breaks open at `OPENS` (seconds). */
const SHUT = 0.56;
export const OPENS = 0.92;
/** How much of the champion shows: it fades out behind the last pieces, as the
 *  belly closes, and is back as it breaks, before there is a gap to see
 *  through: no ear, gill or feeler ever stands out beside a shut jar. */
export const jarSeen = (t: number) =>
  1 - smoothstep(0.36, 0.44, t) + smoothstep(OPENS - 0.01, OPENS + 0.06, t);

/** The jar's pieces come in along the floor from far out on both sides and
 *  close round the champion; gold mends them. Over the champion only once
 *  they are past the next one. */
export function closing(
  under: G,
  front: G,
  s: Stage,
  t: number,
  flat: number,
  tone: GoldTone,
  plain: boolean,
) {
  const glow = Math.sin(Math.PI * span(t, 0.5, OPENS + 0.3)),
    whole =
      smoothstep(0.46, 0.62, t) *
      (1 - smoothstep(OPENS - 0.02, OPENS + 0.05, t));
  softPool(
    under,
    s,
    { x: 0, y: 2, w: 118, flat },
    tone.light,
    0.32 * glow,
    plain ? 2 : 6,
  );
  contactShadow(
    under,
    s,
    { x: 0, y: 1, w: 52 },
    0.9 * span(t, 0.35, SHUT) * (1 - smoothstep(OPENS, OPENS + 0.2, t)),
  );
  if (t < OPENS)
    for (const [i, p] of jarPieces(plain).entries()) {
      const k = cameIn(t, i, PIECES.length, 0, SHUT),
        out = 1 - k,
        way = p.mid.x >= 0 ? 1 : -1;
      if (k <= 0) continue;
      const off = {
          x: (way * (118 + 28 * hash(i + 2)) - p.mid.x) * out,
          y:
            (-34 - 40 * hash(i + 4) - p.mid.y) * out -
            // A little hop, the neck's pieces least: none over the bar.
            26 * Math.sin(Math.PI * k) * hash(i + 1) * (1 + p.mid.y / 84),
        },
        pen = Math.abs(p.mid.x + off.x) < 72 ? front : under;
      drawShard(
        faded(pen, smoothstep(0, 0.3, k)),
        s,
        shardPts(p, off, out * 3.4 * way),
        p.dark,
        plain,
      );
    }
  if (whole <= 0) return;
  const gold = faded(front, whole),
    glaze = heldOn(gold, onJar(s));
  if (!plain) bands(glaze, s, span(t, 0.58, 0.76), tone);
  goldSeams(
    glaze,
    s,
    SEAMS,
    easeOut(span(t, 0.48, 0.78)),
    glow,
    tone,
    plain,
    0.72,
  );
  lipAndFoot(gold, s, tone);
}
