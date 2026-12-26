import { lerpColor, mix, span } from "../fx-timing";
import {
  glint,
  laid,
  layerAt,
  line,
  nearness,
  passing,
  shape,
  SHADE,
  spot,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  cutAt,
  type AuraStage,
  type Pt,
} from "./aura-kit";

/**
 * Rune (Epic): eight carved stone tiles bound in gold float just off the
 * floor in a broken ring round the fighter. Each tile's rune fills with light
 * as it comes round to the front.
 */
const STONE = {
  ink: 0x25223b,
  side: 0x4d4a6b,
  base: 0x8584a6,
  lit: 0xb3b2cf,
  carved: 0x3a365a,
  lavender: 0xb79cf0,
};
const GOLD = { shade: 0xb67a1a, base: 0xffd061 };
const RUNE = 0xfffbe0;
/** How much light a rune keeps on the far side. */
const FAINT = 0.12;
const TILES = 8;
/** A tile: from how far in to how far out, how much of the way round it
 *  takes, its thickness. */
const TILE = { from: 34, to: 57, wide: 0.3, thick: 5 };

/** Eight runes: strokes on a tile, across it (-1 to 1) and outward (-1 to 1,
 *  1 the inner edge, so they stand upright for who looks from the front). */
type Stroke = readonly [number, number, number, number];
const RUNES: Stroke[][] = [
  [
    [0, -0.7, 0, 0.7],
    [0, -0.7, 0.5, -0.2],
    [0, -0.05, 0.5, 0.4],
  ],
  [
    [-0.4, -0.7, -0.4, 0.7],
    [0.4, -0.7, 0.4, 0.7],
    [-0.4, -0.35, 0.4, 0.35],
  ],
  [
    [0, -0.7, 0, 0.7],
    [-0.5, -0.1, 0, -0.7],
    [0.5, -0.1, 0, -0.7],
  ],
  [
    [-0.45, -0.6, 0.45, 0.6],
    [0.45, -0.6, -0.45, 0.6],
  ],
  [
    [-0.35, -0.7, -0.35, 0.7],
    [-0.35, -0.7, 0.4, -0.3],
    [0.4, -0.3, -0.35, 0.1],
  ],
  [
    [0, -0.7, 0.45, 0],
    [0.45, 0, 0, 0.7],
    [0, 0.7, -0.45, 0],
    [-0.45, 0, 0, -0.7],
  ],
  [
    [0.35, -0.7, -0.35, -0.1],
    [-0.35, -0.1, 0.35, 0.15],
    [0.35, 0.15, -0.35, 0.7],
  ],
  [
    [-0.05, -0.7, -0.05, 0.7],
    [-0.5, 0.1, 0.4, -0.3],
  ],
];
/** A stroke as a bar on the flat tile, its middle on the y axis. */
const bar = ([u0, v0, u1, v1]: Stroke, half: number): Pt[] => {
  const mid = (TILE.from + TILE.to) / 2 - 0.5,
    at = (u: number, v: number) => ({ x: -u * 9, y: mid + v * 8.6 }),
    [p, q] = [at(u0, v0), at(u1, v1)],
    long = Math.hypot(q.x - p.x, q.y - p.y),
    [ux, uy] = [((q.x - p.x) / long) * half, ((q.y - p.y) / long) * half];
  return [
    { x: p.x - ux - uy, y: p.y - uy + ux },
    { x: p.x - ux + uy, y: p.y - uy - ux },
    { x: q.x + ux + uy, y: q.y + uy - ux },
    { x: q.x + ux - uy, y: q.y + uy + ux },
  ];
};
const CARVED = RUNES.map((r) => r.map((stroke) => bar(stroke, 2.1)));
const FILLED = RUNES.map((r) => r.map((stroke) => bar(stroke, 1.4)));
/** An arc of the flat tile, round the y axis: two straight cuts, as hewn. */
const arc = (r: number, by = 0) =>
  line(
    (a) => cutAt(Math.PI / 2 + a, r),
    -TILE.wide - by / r,
    TILE.wide + by / r,
    2,
  );
const EDGE = {
  ink: [arc(TILE.from - 1.4, 1.4), arc(TILE.to + 1.4, 1.4)],
  inner: arc(TILE.from),
  outer: arc(TILE.to),
  gold: [arc(TILE.to - 3.4), arc(TILE.to - 0.4)],
};

/** What of an arc's wall is turned to the camera, from its line on the
 *  screen: piece by piece, so it comes round the tile's side from nothing. */
const turned = (top: Pt[], out: boolean) => {
  const seen = (p?: Pt, q?: Pt) => !!p && !!q && p.x > q.x === out;
  return (_: Pt, i: number) =>
    seen(top[i - 1], top[i]) || seen(top[i], top[i + 1]);
};

function tile(s: AuraStage, i: number, a: number, light: number, up: number) {
  const glow = mix(FAINT, 1, light);
  // The tile lies on the y axis: turn that to where it stands.
  const g = s.back,
    turn = a - Math.PI / 2,
    top = laid(s, turn, up + TILE.thick),
    foot = laid(s, turn, up),
    floor = laid(s, turn, -2.5);
  const [inner, outer] = EDGE.ink;
  /** The wall under an arc, as much of it as shows. */
  const wall = (rim: Pt[], out: boolean, tone: number) => {
    const edge = rim.map(top),
      shown = turned(edge, out);
    strip(g, edge.filter(shown), rim.map(foot).filter(shown), tone);
  };
  // Of its shadow, less and less of the half the tile stands over.
  const toward = nearness(a),
    hidden = 0.5 * span(Math.abs(toward), 0.1, 0.6),
    /** Along the tile, `k` of the way from its inner edge to its outer. */
    along = (k: number) =>
      inner.map((p, j) =>
        floor({ x: mix(p.x, outer[j].x, k), y: mix(p.y, outer[j].y, k) }),
      );
  strip(
    g,
    along(toward > 0 ? hidden : 0),
    along(toward > 0 ? 1 : 1 - hidden),
    SHADE,
    0.3,
  );
  wall(inner, false, STONE.ink);
  wall(outer, true, STONE.ink);
  for (const [end, way] of [
    [0, -1],
    [inner.length - 1, 1],
  ]) {
    const side = [inner[end], outer[end]],
      rim = side.map(top);
    // The top hides the end that is turned away.
    if ((rim[1].x - rim[0].x) * way > 0)
      strip(g, rim, side.map(foot), STONE.ink);
  }
  strip(g, inner.map(top), outer.map(top), STONE.ink);
  wall(EDGE.inner, false, STONE.side);
  wall(EDGE.outer, true, STONE.side);
  // Lighter on the light's side of the ring.
  const lit = 0.5 + 0.5 * Math.cos(a - 1.25 * Math.PI);
  strip(
    g,
    EDGE.inner.map(top),
    EDGE.outer.map(top),
    // Its own light spills over the stone.
    lerpColor(lerpColor(STONE.base, STONE.lit, lit), STONE.lavender, glow),
  );
  strip(
    g,
    EDGE.gold[0].map(top),
    EDGE.gold[1].map(top),
    lerpColor(GOLD.shade, GOLD.base, Math.max(glow, 0.35 + 0.65 * lit)),
  );
  const carved = lerpColor(STONE.carved, RUNE, FAINT * (1 - light));
  for (const stroke of CARVED[i]) shape(g, stroke.map(top), carved);
  if (light > 0)
    for (const stroke of FILLED[i]) shape(g, stroke.map(top), RUNE, light);
}

export function drawRune(s: AuraStage) {
  const turn = turnAt(s);
  for (const { i, a } of spread(TILES, turn)) {
    // Brightest right in front, gone a third of the way round.
    const light = passing((a - Math.PI / 2) / TAU, 0.34),
      up = 4 + 2 * swing(s, 3600, (i * 3) / TILES) + 2.5 * light;
    tile(s, i, a, light, up);
    if (!s.lavish || s.reduced || light < 0.05) continue;
    // Sparks lift off it while it shines.
    for (const [n, x] of [-0.16, 0.05, 0.2].entries()) {
      const k = (s.t / 1700 + n * 0.37 + i * 0.21) % 1;
      glint(
        layerAt(s, a),
        spot(s, a + x, 42 + n * 5, up + TILE.thick + 11 * k),
        3.6,
        light * 4 * k * (1 - k),
        RUNE,
      );
    }
  }
}
