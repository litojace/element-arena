import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import { faded } from "../signature/pens";
import {
  softPool,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import {
  cameIn,
  drawShard,
  goldSeams,
  PORCELAIN,
  shardOf,
  shardPts,
  type GoldTone,
} from "./porcelain";
import type { MythicScene } from "./scene";

/** The jar, tall enough for every champion: a round belly, a short neck and
 *  a lip. `halfAt`: its half width at height `v`. */
const TALL = 102,
  BELLY = 88;
const halfAt = (v: number) =>
  v < BELLY
    ? 45 * Math.sqrt(1 - ((v - 44) / 49) ** 2)
    : 19 + 4 * smoothstep(BELLY + 4, TALL, v);
/** Heights of the breaks. */
const LEVELS = [0, 20, 42, 65, BELLY, TALL];
const ROWS = LEVELS.length - 1,
  COLS = 4;
/** How much shade lies on each column: the light comes from the left. */
const SHADE = [0, 0.15, 0.4, 0.95];

/** A corner of the breaks, `x` -1 to 1 round it, `y` up it. */
const corner = (r: number, c: number): Pt => ({
  x: (c / COLS) * 2 - 1 + (c % COLS ? 0.3 * (hash(r * 9 + c) - 0.5) : 0),
  y: LEVELS[r] + (r % ROWS && r < 4 ? 10 * (hash(r * 4 + c + 3) - 0.5) : 0),
});
/** A break between two corners, bent round the jar's belly. */
const along = (a: Pt, b: Pt): Pt[] =>
  [0, 0.25, 0.5, 0.75, 1].map((k) => {
    const v = mix(a.y, b.y, k);
    return { x: Math.sin((mix(a.x, b.x, k) * Math.PI) / 2) * halfAt(v), y: -v };
  });
const PIECES = Array.from({ length: ROWS * COLS }, (_, n) => {
  const r = Math.floor(n / COLS),
    c = n % COLS,
    [a, b, d, e] = [
      corner(r, c),
      corner(r, c + 1),
      corner(r + 1, c + 1),
      corner(r + 1, c),
    ];
  return shardOf(
    [
      ...along(a, b),
      ...along(b, d).slice(1),
      ...along(d, e).slice(1),
      ...along(e, a).slice(1, -1),
    ],
    SHADE[c],
  );
});
const SEAMS = [
  ...[1, 2, 3, 4].map((r) =>
    [0, 1, 2, 3].flatMap((c) => along(corner(r, c), corner(r, c + 1))),
  ),
  ...[1, 2, 3].flatMap((c) =>
    [0, 1, 2, 3, 4].map((r) => along(corner(r, c), corner(r + 1, c))),
  ),
];

const LENGTH = 1.5;
/** Its last piece is in at `SHUT` and it breaks open at `OPENS`: the champion
 *  is out of sight for less than 0.4 s. */
const SHUT = 0.46,
  OPENS = 0.7;

function pieces(g: G, s: Stage, t: number, plain: boolean) {
  const apart = easeOut(span(t, OPENS, 1.25)),
    left = 1 - smoothstep(OPENS + 0.16, 1.25, t);
  if (left <= 0) return;
  for (const [i, p] of PIECES.entries()) {
    const k = cameIn(t, i, PIECES.length, 0, SHUT),
      out = 1 - k,
      way = p.mid.x >= 0 ? 1 : -1;
    if (k <= 0) continue;
    // Out to the sides, the middle ones furthest, so the face is clear at
    // once and none reaches the next fighter.
    const away = 42 - 0.7 * Math.abs(p.mid.x) + 12 * hash(i),
      off =
        t < OPENS
          ? {
              x: (way * (54 + 14 * hash(i + 2)) - p.mid.x) * out,
              y: (-6 - 8 * hash(i + 4) - p.mid.y) * out,
            }
          : {
              x: way * apart * away,
              y: apart * apart * 6 * (hash(i + 6) - 0.4),
            };
    drawShard(
      faded(g, smoothstep(0, 0.35, k) * left),
      s,
      shardPts(
        p,
        off,
        (out * 1.9 + apart * (0.5 + hash(i))) * way,
        1 - 0.3 * apart,
      ),
      p.dark,
      plain,
    );
  }
}
/** Its open mouth: a gilded lip, and the light inside. */
function mouth(g: G, s: Stage, tone: GoldTone) {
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
        return s.at({ x: u * halfAt(v) * 0.97, y: -v + 5 * (1 - u * u) });
      }),
    );
}

/**
 * Goldmend's entrance: the pieces of a moon jar rise off the floor at both
 * sides and close round the champion, gold mends them, and it breaks open again on them. It stands inside the
 * champion's own ring, and is the one moment drawn over its own fighter.
 */
export const MOON_JAR: MythicScene<GoldTone> = {
  length: LENGTH,
  still: 0.95,
  front: true,
  draw(g, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc),
      glow = Math.sin(Math.PI * span(t, 0.36, 0.86)),
      // Its gold and paint go as the pieces part.
      whole =
        smoothstep(0.36, 0.5, t) *
        (1 - smoothstep(OPENS - 0.02, OPENS + 0.05, t));
    softPool(
      g,
      s,
      { x: 0, y: 2, w: 100, flat },
      tone.light,
      0.3 * glow,
      plain ? 3 : 6,
    );
    pieces(g, s, t, plain);
    if (whole <= 0) return;
    const gold = faded(g, whole);
    mouth(gold, s, tone);
    goldSeams(gold, s, SEAMS, easeOut(span(t, 0.36, 0.62)), glow, tone);
    if (!plain) bands(gold, s, span(t, 0.45, 0.6), tone);
  },
};
