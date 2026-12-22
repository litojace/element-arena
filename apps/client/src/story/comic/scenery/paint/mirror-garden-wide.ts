/**
 * The Mirror Garden at eye level under the Glare: a tall hedge wall on the
 * left for the rainbow to lie on, low hedges behind the cast, gilt mirrors
 * on posts, the Promenade's glass roof and the Atrium's glow beyond.
 */
import { GARDEN_BOXES } from "../mirror-garden-places";
import { FRAME } from "../vale-frame";
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  mix,
  texture,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import {
  gardenMirror,
  gravelAt,
  petals,
  rowShade,
  stoneLantern,
  topiary,
} from "./mirror-garden-parts";
import { atriumFront, eveningSky, stars } from "./promenade-ends";
import { marbleBlock } from "./promenade-marble";
import { GRAYS, PROM } from "./promenade-palette";
import { cypress, flowerHeap, hedgeFill } from "./promenade-planting";
import { longRoof } from "./promenade-terrace";

const plain = (col: RGB) => col;
const HORIZON = 504;
/** The hedge wall the rainbow lies on, in the frame. */
const WALL = { x0: -20, x1: 1330, top: 262, foot: 652 } as const;
/** The mirror you turn in panel 7: its place, its size. */
const TURNED = { x: 2640, y: 742, k: 1.04 } as const;

/** The pale midnight over the Promenade's glass roof, the Atrium's dome at `x`. */
export function overTheRoofs(c: Ctx, x: number) {
  eveningSky(
    c,
    FRAME.h,
    [
      [0, tone(PROM.glareSky, -0.1)],
      [0.4, mix(PROM.glareSky, PROM.glareSkyLow, 0.4)],
      [0.62, PROM.glareSkyLow],
      [1, PROM.glareSkyLow],
    ],
    { col: PROM.white, much: 0.35, seed: 43 },
  );
  stars(c, { n: 170, to: 330, seed: 45, a: 0.6 });
  const haze = (col: RGB) => mix(col, PROM.glareHaze, 0.34);
  // The Atrium over the roofs, east: its dome, and the light it pours up.
  blob(c, x, 330, 980, 430, PROM.white, 0.9);
  atriumFront(c, x, 640, 0.66, haze);
  blob(c, x, 420, 420, 220, PROM.white, 0.5);
  c.save();
  c.translate(0, -78);
  longRoof(c, () => {});
  c.restore();
  // Air between the garden and the roof.
  const g = c.createLinearGradient(0, 330, 0, 620);
  g.addColorStop(0, css(PROM.glareHaze, 0.34));
  g.addColorStop(1, css(PROM.glareHaze, 0.62));
  c.fillStyle = g;
  c.fillRect(0, 330, FRAME.w, FRAME.h - 330);
}

export const gardenFar = (c: Ctx) => overTheRoofs(c, 2860);

/** Lawn, a gravel walk along the picture, its marble edging. */
function ground(c: Ctx) {
  texture(c, 0, 600, FRAME.w, 300, 1.5, (px, py) => {
    const s = (py - HORIZON) / 234,
      x = (px - 1980) / s,
      d = 900 / s;
    const walk = py > 700 + (fbm(px / 700, 3, 47, 2) - 0.5) * 4;
    if (walk) return [...gravelAt(x, d, s), 255];
    let col = mix(PROM.hedge, PROM.hedgeLit, 0.34);
    col = tone(col, (fbm(x / 160, d / 130, 49, 3) - 0.5) * 0.4);
    col = tone(col, (valueNoise(px / 2.4, py / 6, 51) - 0.5) * 0.34);
    return [...col, 255];
  });
  for (let x = -40, i = 0; x < FRAME.w; x += 186, i++)
    marbleBlock(c, 1, plain, {
      x: x + 93,
      y: 706,
      w: 186,
      h: 13,
      top: 7,
      seed: 400 + i,
    });
}

/** A low hedge between two clipped balls, straight on. */
function lowHedge(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  h: number,
  seed: number,
) {
  hedgeFill(c, 1, plain, {
    pts: [
      [x0, y],
      [x0, y - h],
      [x1, y - h],
      [x1, y],
    ],
    side: 1,
    seed,
    tan: true,
    leaf: 9,
  });
}

/** The tall wall: clipped square, a cornice of greener growth, a niche. */
function hedgeWall(c: Ctx) {
  const { x0, x1, top, foot } = WALL;
  castShade(c, (g) => g.fillRect(x0, foot - 6, x1 - x0 - 6, 26), 14);
  // Its end, in shade, seen past the corner.
  hedgeFill(c, 1, (col) => tone(col, 0.06), {
    pts: [
      [x1, foot],
      [x1, top],
      [x1 + 74, top + 26],
      [x1 + 74, foot - 18],
    ],
    side: 1,
    seed: 61,
    tan: true,
    leaf: 11,
  });
  hedgeFill(c, 1, plain, {
    pts: [
      [x0, foot],
      [x0, top],
      [x1, top],
      [x1, foot],
    ],
    side: 1,
    seed: 63,
    leaf: 12.5,
  });
  hedgeFill(c, 1, (col) => tone(col, 0.12), {
    pts: [
      [x0, top + 34],
      [x0, top - 14],
      [x1 + 18, top - 14],
      [x1 + 18, top + 34],
    ],
    side: 1,
    seed: 65,
    leaf: 12,
  });
}

export function gardenWide(c: Ctx) {
  // Beyond the low hedges: cypresses at the sides.
  for (const [x, h, i] of [
    [1530, 300, 0],
    [2560, 290, 1],
    [2830, 340, 2],
    [3170, 370, 3],
    [3420, 330, 4],
  ]) {
    c.save();
    c.translate(x, 632);
    cypress(c, 1, (col) => mix(col, PROM.glareHaze, 0.2), {
      h,
      side: 1,
      seed: 410 + i,
      tan: true,
    });
    c.restore();
  }
  ground(c);
  hedgeWall(c);
  lowHedge(c, 1470, 1930, 648, 74, 71);
  lowHedge(c, 2040, 2520, 648, 74, 73);
  lowHedge(c, 2760, 3620, 652, 118, 75);
  const mirrors: readonly (readonly [number, number, number, number])[] = [
    [1436, 672, 0.62, 1],
    [1986, 660, 0.5, -1],
    [3190, 700, 0.86, -1],
  ];
  const shrubs: readonly (readonly [
    number,
    number,
    number,
    "balls" | "cone",
  ])[] = [
    [190, 716, 300, "cone"],
    [1290, 716, 270, "balls"],
    [2400, 690, 210, "balls"],
    [2940, 724, 300, "cone"],
    [3440, 730, 300, "balls"],
  ];
  rowShade(c, [
    ...mirrors.map(([x, y, k]) => [x, y + 4, 96 * k] as const),
    ...shrubs.map(([x, y, h]) => [x, y + 3, h * 0.24] as const),
    [TURNED.x, TURNED.y + 6, 112],
  ]);
  // Beds at the wall's foot.
  for (let i = 0; i < 6; i++)
    flowerHeap(c, 1, plain, {
      x: 60 + i * 230,
      y: 700,
      w: 214,
      h: 62,
      n: 54,
      seed: 420 + i,
    });
  mirrors.forEach(([x, y, k, turn], i) =>
    at(c, x, y, k, () => gardenMirror(c, k, plain, { turn, seed: 430 + i })),
  );
  shrubs.forEach(([x, y, h, shape], i) =>
    at(c, x, y, 1, () =>
      // Lighter than the hedge behind, so it stands clear of it.
      topiary(c, 1, (col) => tone(col, 0.16), {
        shape,
        h,
        side: 1,
        seed: 440 + i * 7,
      }),
    ),
  );
  at(c, TURNED.x, TURNED.y, TURNED.k, () =>
    gardenMirror(c, TURNED.k, plain, { turn: -1, seed: 450 }),
  );
  petals(c, { x: 0, y: 716, w: 1500, h: 120, n: 60, seed: 455 });
  petals(c, { x: 2700, y: 726, w: 900, h: 130, n: 40, seed: 457 });
}
const at = (c: Ctx, x: number, y: number, k: number, draw: () => void) => {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  draw();
  c.restore();
};

/** Red to violet as the hedge takes them, and one that has gone gray. */
const BANDS: readonly RGB[] = [
  [255, 122, 122],
  [255, 176, 96],
  [255, 226, 110],
  GRAYS[3],
  [112, 214, 220],
  [120, 158, 250],
  [196, 132, 240],
];
/**
 * The rainbow lying across the wall: seven bands of light, the fourth gray,
 * soft at their edges and broken by the leaves they fall on.
 */
export function hedgeRainbow(c: Ctx) {
  const { x, y, w, h } = GARDEN_BOXES.rainbow;
  const cx = 1010,
    cy = 1030,
    outer = 742,
    band = 40;
  texture(c, 0, 0, w, h, 1.5, (lx, ly) => {
    const px = lx + x,
      py = ly + y;
    const r = Math.hypot((px - cx) * 0.86, py - cy);
    const b = (outer - r) / band;
    if (b < 0 || b >= BANDS.length) return [0, 0, 0, 0];
    const i = Math.floor(b),
      f = b - i;
    const next = BANDS[Math.min(BANDS.length - 1, i + 1)];
    const col = mix(BANDS[i], next, clamp01((f - 0.78) / 0.22) * 0.5);
    const rim = clamp01(Math.min(b, BANDS.length - b) * 2.2);
    // It stays on the wall, and fades out before its ends.
    const on =
      clamp01((WALL.x1 - 26 - px) / 90) *
      clamp01((px - x - 20) / 220) *
      clamp01((py - WALL.top + 6) / 18) *
      clamp01((WALL.foot - 20 - py) / 70);
    const leaf = 0.72 + (fbm(px / 13, py / 9, 77, 3) - 0.5) * 0.9;
    return [...col, 255 * 0.86 * rim * on * clamp01(leaf)] as [
      number,
      number,
      number,
      number,
    ];
  });
}
/** The beam from the turned mirror to the wall: light in dusty air. */
export function mirrorBeam(c: Ctx) {
  const box = GARDEN_BOXES.beam;
  const mx = TURNED.x - box.x,
    my = TURNED.y - 352 * TURNED.k - box.y;
  texture(c, 0, 0, box.w, box.h, 3, (x, y) => {
    const t = (mx - x) / mx;
    if (t <= 0) return [0, 0, 0, 0];
    const mid = my + t * 40,
      half = 78 + t * 62;
    const off = Math.abs(y - mid) / half;
    if (off >= 1) return [0, 0, 0, 0];
    const dust = 0.75 + (fbm(x / 170, y / 60, 79, 3) - 0.5) * 0.8;
    const a =
      (1 - off * off) ** 1.6 * dust * clamp01(t * 14) * (0.62 - t * 0.38);
    const ends = clamp01((x - 10) / 330);
    return [...PROM.white, 255 * clamp01(a * ends)] as [
      number,
      number,
      number,
      number,
    ];
  });
}

/** A stone lantern close on the left, before the cast. */
export function nearLantern(c: Ctx) {
  const { w, h } = GARDEN_BOXES.lantern;
  c.save();
  c.translate(w / 2, h + 40);
  c.scale(1.2, 1.2);
  stoneLantern(c, 1.2);
  c.restore();
}
