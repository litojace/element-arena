/**
 * The brook in the open hills, toward evening: no trees, a low sun in the gap,
 * and a small plank bridge the road goes over. Painted with the comic's own
 * brushes. Its colors are the evening's; the light laid over it is mild.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  ink,
  mix,
  rng,
  tone,
  trace,
  type RGB,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import { reeds } from "../../../apps/client/src/story/comic/scenery/paint/shallows-reeds";
import {
  hillRow,
  plain,
  road,
  tufts,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-ground";
import {
  bush,
  rock,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { put } from "../engine/paint";
import {
  BRIDGE_AT,
  NEAR_POSTS_FOOT,
  nearPosts,
  paintFootbridge,
} from "../props/footbridge";
import { trimAtWater } from "../props/in-water";
import { upsideDown } from "../props/still-water";
import { withClaws } from "../props/road-prints";
import {
  AHEAD_X,
  DECK,
  DROP,
  dropAt,
  edgesOf,
  middleAt,
  SHALLOW,
  SUN,
} from "./brook-ground";
import {
  paintSun,
  paintSunGlow,
  paintSunnyAir,
  sinkingSun,
  topAfter,
  type EveningSky,
} from "./brook-dusk";
import { wakeBrook, type ByTheWater } from "./brook-water";
import { LOWEST, painting, type Land } from "./land";
import { valeCloud } from "./vale-clouds";
import { EYE_LINE, LAND, LAND_MIDDLE } from "./woods-ground";

const DENSE = { far: 2.7, land: 4, bridge: 7 } as const;
/** How much of the camera's way the far picture goes along (woods.ts). */
const FAR_SLIDES = 0.75;
/** What is seen at `x` with the camera at the brook, in the far picture. */
const inFar = (x: number) => x - (AHEAD_X - LAND_MIDDLE) * FAR_SLIDES;
const FAR_SUN = { ...SUN, x: inFar(SUN.x) } as const;

/** The evening sky from its top to the eye line. */
const SKY: readonly (readonly [at: number, color: RGB])[] = [
  [0, hex("#7f8fc4")],
  [0.3, hex("#a99cc6")],
  [0.56, hex("#e3b3b4")],
  [0.78, hex("#ffce94")],
  [1, hex("#ffe3a0")],
];
function skyAt(k: number): RGB {
  const next = SKY.findIndex(([at]) => at >= k);
  if (next <= 0) return SKY[next < 0 ? SKY.length - 1 : 0][1];
  const [a, from] = SKY[next - 1],
    [b, to] = SKY[next];
  return mix(from, to, (k - a) / (b - a));
}

/** Broad hills with the sun low between two of them, dusky against it. */
const HILLS = {
  back: [
    { x: inFar(1190), w: 210, h: 96 },
    { x: inFar(1395), w: 260, h: 140 },
    { x: inFar(1720), w: 130, h: 40 },
    { x: inFar(1880), w: 250, h: 112 },
    { x: inFar(2110), w: 260, h: 90 },
  ],
  front: [
    { x: inFar(1300), w: 250, h: 58 },
    { x: inFar(1560), w: 170, h: 22 },
    { x: inFar(1800), w: 230, h: 46 },
    { x: inFar(2040), w: 250, h: 66 },
  ],
} as const;
/** Against the light they are shades of one evening. */
function dusky(
  c: CanvasRenderingContext2D,
  top: (x: number) => number,
  color: RGB,
  strong: number,
) {
  const from = LAND.from,
    to = from + LAND.wide;
  c.beginPath();
  c.moveTo(from, EYE_LINE + 90);
  for (let x = from; x <= to; x += 4) c.lineTo(x, top(x));
  c.lineTo(to, EYE_LINE + 90);
  c.closePath();
  const g = c.createLinearGradient(0, EYE_LINE - 130, 0, EYE_LINE + 30);
  g.addColorStop(0, css(color, strong));
  g.addColorStop(1, css(color, strong * 0.45));
  c.fillStyle = g;
  c.fill();
}
const FAR_AT = {
  ...{ x: LAND.from, y: 0 },
  ...{ w: LAND.wide, h: EYE_LINE + 90 },
} as const;
const farLayer = (paint: (c: CanvasRenderingContext2D) => void) =>
  painting(FAR_AT, DENSE.far, paint);
function paintEvening(): EveningSky {
  const tops: ((x: number) => number)[] = [];
  return {
    sun: FAR_SUN,
    ridge: (x) => Math.min(...tops.map((top) => top(x))),
    sky: farLayer((c) => {
      const g = c.createLinearGradient(0, 0, 0, EYE_LINE);
      for (const [at, color] of SKY) g.addColorStop(at, css(color));
      c.fillStyle = g;
      c.fillRect(LAND.from, 0, LAND.wide, EYE_LINE + 90);
    }),
    clouds: farLayer((c) => {
      valeCloud(c, "long", { x: inFar(1345), y: 262, size: 250 });
      valeCloud(c, "small", { x: inFar(1770), y: 330, size: 170 });
      valeCloud(c, "long", { x: inFar(1690), y: 118, size: 210 });
    }),
    hills: farLayer((c) => {
      const foot = EYE_LINE + 90;
      const back = hillRow(c, EYE_LINE + 4, HILLS.back, foot, 7, 0.3, 6);
      dusky(c, back, hex("#8f6f93"), 0.72);
      const front = hillRow(c, EYE_LINE + 12, HILLS.front, foot, 9, 0.12, 8);
      dusky(c, front, hex("#7d7a55"), 0.6);
      tops.push(back, front);
    }),
  };
}
/** All of it at once, as it is until the sun goes down. */
const paintFar = (evening: EveningSky) =>
  farLayer((c) => {
    put(c, evening.sky);
    paintSunGlow(c, evening.sun);
    put(c, evening.clouds);
    paintSun(c, evening.sun);
    put(c, evening.hills);
    paintSunnyAir(c, evening.sun);
  });

const xy = (points: readonly (readonly [number, number])[]) => points;
/** The water: the sky in it, the sun's path, and dark under the bridge. */
function waterAt(x: number, y: number): RGB {
  const tall = (y - EYE_LINE) / (1 + DROP),
    near = clamp01((tall - DECK.near) / 130),
    front = tall > DECK.near;
  // Long low ripples, lying across: they crowd together with distance.
  const across = (x - AHEAD_X) / tall,
    rows = 34 * Math.log(tall);
  const swell = fbm(across * 1.3, rows * 0.3, 61, 3) - 0.5,
    rippleAt = (down: number) => fbm(across * 3.4, rows + down, 63, 3) - 0.5,
    ripple = rippleAt(0);
  // Far off it is the sky high over the hills; by the bridge, deep and cool.
  const seen = front ? 0.66 - near * 0.4 : 0.34;
  let color = mix(
    hex(front ? "#2f6a80" : "#5f8fb0"),
    skyAt(clamp01(seen + ripple * 0.5 + swell * 0.3)),
    front ? 0.3 + near * 0.16 : 0.62,
  );
  // Farthest off, the foot of the hills is in it.
  if (!front)
    color = mix(
      color,
      hex("#84707f"),
      0.6 * clamp01((34 - tall) / 22 + ripple),
    );
  // The sun's own path, broken up nearer to us.
  const path = Math.abs(x - SUN.x) / (3 + tall * 0.2);
  if (!front)
    color = mix(
      color,
      hex("#fff6cf"),
      clamp01(1.25 - path) * clamp01(0.62 + ripple * 3),
    );
  // What of it comes past the bridge: glints on the ripples' faces.
  // And the evening's pink, and a warm streak under the sun.
  else {
    color = mix(color, hex("#e0a0a8"), clamp01(0.3 + swell * 1.6) * 0.5);
    const streak = clamp01(1.15 - Math.abs(x - SUN.x + ripple * 90) / 78);
    color = mix(
      color,
      hex("#ffc884"),
      streak * clamp01(0.42 + ripple * 3.2) * 0.85,
    );
  }
  // Under the deck it is dark, down to where the open sky is in it again.
  // (The bridge itself, upside down: brook-water.ts.)
  const shown =
    y - (EYE_LINE + (1 + DROP) * DECK.near) + ripple * 26 + swell * 12;
  const under =
    clamp01((y - (EYE_LINE + DECK.near)) / 16) *
    (1 - clamp01((shown - 84) / 40));
  color = mix(color, hex("#16303c"), under * 0.86);
  const lip = ripple - rippleAt(0.4);
  return tone(color, lip * (0.4 + near * 0.5));
}
/** Stones set in the earth on both sides hold it up where the bridge lands; or
 *  so far under the waterline, in the water. */
function layStones(c: CanvasRenderingContext2D, inWater = false) {
  for (const side of [-1, 1])
    for (let i = 0; i < 26; i++) {
      const tall = 226 + hash01(i, 3) * 150,
        up = hash01(i, 7) ** 1.4 * 0.3,
        x = AHEAD_X + side * (DECK.half + 0.015) * tall,
        y = EYE_LINE + (1 + DROP + (up + 0.02) * (inWater ? 1 : -1)) * tall,
        r = tall * (0.03 + hash01(i, 11) * 0.028);
      c.beginPath();
      // (Seen from the side: the bank runs away from us.)
      c.ellipse(x, y, r * 0.62, r, side * 0.24, 0, 7);
      const g = c.createLinearGradient(x, y - r, x, y + r);
      const stone = mix(VALE.pebble, VALE.pebbleShade, hash01(i, 13));
      g.addColorStop(0, css(tone(stone, 0.16)));
      g.addColorStop(1, css(tone(stone, -0.5)));
      c.fillStyle = g;
      c.fill();
      ink(c, 1.5, 0.6);
    }
}
/** Reeds up there where a champion would be `tall`, on the left bank or the
 *  right, `high` as a share of that. */
interface Reeds {
  side: 1 | -1;
  tall: number;
  high: number;
}
const BY_THE_BROOK: readonly Reeds[] = [
  { side: -1, tall: 96, high: 0.5 },
  { side: 1, tall: 124, high: 0.56 },
  { side: -1, tall: 136, high: 0.5 },
];
const reedsAt = ({ side, tall }: Reeds) => ({
  x: middleAt(tall) + side * (DECK.half + 0.06) * tall,
  y: EYE_LINE + (1 + dropAt(tall) * 0.6) * tall,
});
function grow(c: CanvasRenderingContext2D, it: Reeds) {
  const { x, y } = reedsAt(it),
    { tall, high } = it;
  reeds(c, x, y, tall * 0.5, tall * high, tall);
}
/** Up in the meadow: its low banks with their grass, and the reeds on them. */
function mirrorMeadow(
  c: CanvasRenderingContext2D,
  water: ReturnType<typeof edgesOf>,
) {
  c.save();
  trace(c, water);
  c.clip();
  c.globalAlpha = 0.55;
  c.fillStyle = css(mix(VALE.soilDeep, VALE.grassGreen, 0.35));
  for (const [i, [x, y]] of water.entries()) {
    const [nx, ny] = water[i + 1] ?? [x, y],
      tall = (y - EYE_LINE) / (1 + SHALLOW);
    if (tall > DECK.far || Math.abs(ny - y) > tall) continue;
    const high = (dropAt(tall) + 0.05) * tall;
    trace(c, [
      [x, y],
      [nx, ny],
      [nx, ny + high],
      [x, y + high],
    ]);
    c.fill();
  }
  c.globalAlpha = 0.42;
  for (const it of BY_THE_BROOK)
    upsideDown(c, reedsAt(it).y, () => grow(c, it));
  c.restore();
}
function paintBrook(c: CanvasRenderingContext2D) {
  const banks = edgesOf("turf"),
    water = edgesOf("water");
  // The earth of its banks, under the turf's edge.
  trace(c, banks);
  c.fillStyle = css(VALE.soilDeep);
  c.fill();
  trace(c, banks);
  c.save();
  c.clip();
  const box = { x: 1180, y: EYE_LINE, w: 720, h: LOWEST - EYE_LINE };
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  grain(c, box, 1.2, (x, y) => {
    const lumps = fbm(x / 9, y / 13, 17, 3) - 0.5;
    return tone(mix(VALE.soil, VALE.soilDeep, 0.45), lumps * 0.7);
  });
  layStones(c);
  // Under the deck they lie in its shade.
  const shade = c.createLinearGradient(0, EYE_LINE + DECK.near, 0, 950);
  shade.addColorStop(0, "rgba(24,20,26,.72)");
  shade.addColorStop(1, "rgba(24,20,26,0)");
  c.fillStyle = shade;
  c.fillRect(box.x, EYE_LINE + DECK.near, box.w, 950 - EYE_LINE - DECK.near);
  // Wet where it meets the water.
  trace(c, water);
  c.lineWidth = 9;
  c.strokeStyle = css(hex("#3b2c22"), 0.55);
  c.stroke();
  trace(c, water);
  grain(c, box, 0.6, waterAt);
  mirrorMeadow(c, water);
  trace(c, water);
  c.lineWidth = 1.5;
  c.strokeStyle = css(hex("#fff1cf"), 0.5);
  c.stroke();
  c.restore();
  trace(c, xy(banks));
  ink(c, 1.4, 0.35);
}
/** Turf that hangs over the edges, and what grows along the water. */
function growBanks(c: CanvasRenderingContext2D) {
  const luck = rng(33);
  const edge = edgesOf("turf");
  for (const [x, y] of edge) {
    const tall = y - EYE_LINE;
    if (tall < 26 || (tall > DECK.far * 0.92 && tall < DECK.near * 1.03))
      continue;
    for (let i = 0; i < 2; i++) {
      const long = tall * (0.05 + luck() * 0.07),
        at = x + (luck() - 0.5) * tall * 0.05,
        lean = (x < middleAt(tall) ? 1 : -1) * (0.3 + luck() * 0.5);
      c.beginPath();
      c.moveTo(at - long * 0.12, y);
      c.quadraticCurveTo(at, y - long * 0.8, at + lean * long, y - long * 0.7);
      c.quadraticCurveTo(at + long * 0.1, y - long * 0.4, at + long * 0.12, y);
      c.closePath();
      c.fillStyle = css(
        mix(luck() < 0.5 ? VALE.grassGreen : VALE.grass, VALE.grassLit, luck()),
      );
      c.fill();
    }
  }
  for (const it of BY_THE_BROOK) grow(c, it);
}
/** A stone that lies in the water: no shade on the water, no foot in sight. */
function wetStone(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seed: number,
) {
  c.save();
  trimAtWater(c, { x, y, wide: size * 1.8 }, y - size * 3);
  rock(c, x, y + 2, size, seed);
  c.restore();
}
/** Before the bridge, in both corners: reeds and a wet stone. */
const CORNERS: readonly ByTheWater[] = [
  { y: 946, paint: (c) => wetStone(c, 1262, 946, 26, 5) },
  { y: 952, paint: (c) => wetStone(c, 1806, 952, 21, 8) },
  { y: 966, paint: (c) => reeds(c, 1246, 966, 70, 170, 14) },
  { y: 960, paint: (c) => reeds(c, 1850, 960, 80, 190, 31) },
];
const MEADOW = [
  { x: 1240, w: 230, h: 36 },
  { x: 1500, w: 190, h: 24 },
  { x: 1690, w: 170, h: 20 },
  { x: 1890, w: 210, h: 38 },
] as const;
const paintLand = () =>
  painting({ x: 1180, y: 0, w: 720, h: LOWEST }, DENSE.land, (c) => {
    plain(c, EYE_LINE);
    // The meadow rolls up to the hills.
    hillRow(c, EYE_LINE + 26, MEADOW, EYE_LINE + 96, 27, 0.06, 7);
    withClaws(c, road);
    bush(c, 1300, 588, 16, 3, 0.1);
    bush(c, 1812, 596, 18, 9, 0.1);
    tufts(c, EYE_LINE + 40, 660, 420, 3, 17);
    paintBrook(c);
    growBanks(c);
  });
/** What stands in the water and over it. */
const paintFront = () =>
  painting(BRIDGE_AT, DENSE.bridge, (c) => {
    paintFootbridge(c);
    for (const { paint } of CORNERS) paint(c);
  });
export function paintBrookside(): Land {
  const evening = paintEvening();
  return {
    far: paintFar(evening),
    dusk: { far: sinkingSun(evening, DENSE.far), above: topAfter },
    land: paintLand(),
    nearer: {
      y: NEAR_POSTS_FOOT,
      picture: painting(BRIDGE_AT, DENSE.bridge, nearPosts),
    },
    alive: wakeBrook(paintFront(), (c) => layStones(c, true), CORNERS),
  };
}
