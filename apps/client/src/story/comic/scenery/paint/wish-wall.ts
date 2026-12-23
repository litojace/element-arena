/**
 * The Wish Wall (chapter 6, panels 7 and 7a): a cliff of basalt columns on
 * the peaks' east side, hung with a year of paper lanterns nobody has sent
 * up. Painted twice, by night and at first light; the lanterns are unlit in
 * both. Granny Maple's rocking chair is a picture of its own (a prop), its
 * near arm apart so she sits in it.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  pen,
  rng,
  trace,
  valueNoise,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { fadeAcross } from "./peaks-houses";
import {
  DAWN,
  NIGHT,
  PEAKS,
  ROOFS,
  aired,
  peaksShade,
  type PeaksLight,
} from "./peaks-light";
import { cord, cordAt, paperLantern } from "./peaks-props";
import { along, bench, boulder, obsidian, type Bench } from "./peaks-rock";
import { farCone, lavaField, peaksDome, smokeBanks } from "./peaks-sky";
import { candleGroup } from "./peaks-wax";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Where the wall stands on the path. */
const FOOT = 694;

const WALL: Bench = {
  edge: [
    [330, 470],
    [520, 330],
    [900, 214],
    [1500, 176],
    [2100, 190],
    [2700, 226],
    [3080, 344],
    [3290, 480],
  ],
  top: 24,
  wall: 540,
  col: 44,
  seed: 811,
};
/** A lower shelf before each end, so the wall steps down to the path. */
const SHELVES: readonly Bench[] = [
  {
    edge: [
      [-20, 560],
      [260, 548],
      [470, 566],
      [560, 604],
    ],
    top: 26,
    wall: 150,
    col: 34,
    seed: 812,
  },
  {
    edge: [
      [3050, 610],
      [3180, 572],
      [3400, 556],
      [3620, 566],
    ],
    top: 26,
    wall: 150,
    col: 34,
    seed: 813,
  },
];

function far(c: Ctx, light: PeaksLight) {
  peaksDome(c, light);
  smokeBanks(
    c,
    [
      [620, 150, 900, 24],
      [1700, 96, 1100, 22],
      [2900, 220, 900, 24],
    ],
    light,
    31,
  );
  farCone(
    c,
    { x: 150, foot: HY + 12, w: 900, h: 190, seed: 15, far: 0.6 },
    light,
  );
  farCone(
    c,
    { x: 3430, foot: HY + 12, w: 820, h: 170, seed: 18, far: 0.62 },
    light,
  );
  lavaField(c, H, [], light);
}

/** The path at the wall's foot: packed ash, paler where feet go. */
function path(c: Ctx, top: number, light: PeaksLight) {
  const rim: [number, number][] = [];
  for (let x = 0; x <= W; x += 8)
    rim.push([x, top + (fbm(x / 140, 4, 821, 3) - 0.5) * 22]);
  trace(c, [...rim, [W, H], [0, H]]);
  grain(c, { x: 0, y: top - 16, w: W, h: H - top + 16 }, 2, (x, y) => {
    const d = clamp01((y - top) / (H - top));
    const z = 0.4 + d;
    const n = fbm(x / (90 * z), y / (13 * z), 822, 4);
    const trodden = Math.exp(-(((d - 0.5) / 0.26) ** 2)) * 0.26;
    const grit = (valueNoise(x / 2.4, y / 1.8, 823) - 0.5) * 0.14;
    return [
      ...aired(
        light,
        PEAKS.ash,
        (n - 0.5) * 0.8 + trodden + grit - 0.12 - (1 - clamp01(d * 6)) * 0.3,
      ),
      255,
    ];
  });
}

// ── the lanterns ──

/** One cord pegged across the wall, and how many wishes it holds. */
interface Line {
  a: readonly [number, number];
  b: readonly [number, number];
  sag: number;
  n: number;
  /** The lanterns' height, top to foot. */
  s: number;
  seed: number;
}

/** Cords from peg to peg, row under row, the brick way, clear of the edges. */
const LINES: readonly Line[] = (() => {
  const lines: Line[] = [];
  for (let row = 0; row < 6; row++) {
    const y = 236 + row * 64;
    const span = 262;
    for (let i = 0; i < 12; i++) {
      const x0 = 330 + i * span + (row % 2) * (span / 2);
      const at = (x: number, k: number): readonly [number, number] => [
        x,
        y + (hash01(k + row * 40, 831) - 0.5) * 20,
      ];
      const a = at(x0, i),
        b = at(x0 + span, i + 1);
      // Only where rock is behind both pegs.
      if ([a, b].some(([x, py]) => py < along(WALL.edge, x) + 34)) continue;
      if (a[0] < WALL.edge[0][0] + 60 || b[0] > 3230) continue;
      lines.push({
        a,
        b,
        sag: 13 + hash01(i, row + 832) * 9,
        n: 5,
        s: 50 + row * 3,
        seed: 840 + row * 40 + i,
      });
    }
  }
  return lines;
})();

/** Granny Maple's: one tie longer than the rest, a lantern gone brown. */
const OLDEST = { x: 1524, from: 562, y: 604, s: 76 };

function peg(c: Ctx, x: number, y: number, light: PeaksLight) {
  c.beginPath();
  c.ellipse(x, y, 5, 5, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.ironLit, 0.14));
  c.fill();
  ink(c, 1.6, 0.85);
}

/** The wall's cords, their bare pegs waiting once the lanterns are down. */
function bareCords(c: Ctx, light: PeaksLight) {
  for (const l of LINES) cord(c, l.a, l.b, l.sag, light, { w: 2, hooks: l.n });
  for (const l of LINES) [l.a, l.b].forEach(([x, y]) => peg(c, x, y, light));
  peg(c, OLDEST.x, OLDEST.from, light);
}

function lanterns(c: Ctx, light: PeaksLight) {
  const spots = LINES.flatMap((l) =>
    Array.from({ length: l.n }, (_, i) => {
      const t = (i + 0.5 + (hash01(i, l.seed) - 0.5) * 0.3) / l.n;
      const [x, y] = cordAt(l.a, l.b, l.sag, t);
      return { x, y, s: l.s * (0.86 + hash01(i, l.seed + 1) * 0.3), i, l };
    }),
  );
  // Their shade on the rock, all in one soft layer: down and to the right.
  peaksShade(
    c,
    (g) => {
      for (const { x, y, s } of spots) {
        g.beginPath();
        g.ellipse(x + 9, y + s * 0.6, s * 0.32, s * 0.4, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
    0.5,
    7,
  );
  for (const l of LINES) cord(c, l.a, l.b, l.sag, light, { w: 2 });
  // The lanterns hang out from the rock, in front of the row below's pegs.
  for (const l of LINES) [l.a, l.b].forEach(([x, y]) => peg(c, x, y, light));
  for (const { x, y, s, i, l } of spots)
    paperLantern(c, x, y, s, l.seed * 7 + i, light);
}

function oldest(c: Ctx, light: PeaksLight) {
  const { x, from, y, s } = OLDEST;
  cord(c, [x, from], [x, y], 0, light, { w: 2 });
  peg(c, x, from, light);
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + 12, y + s * 0.6, s * 0.34, s * 0.42, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.5,
    7,
  );
  const old = { ...light, sun: PEAKS.paperShade };
  paperLantern(c, x, y, s, 901, old);
}

function wall(c: Ctx, light: PeaksLight, hung = true) {
  bench(c, WALL, light);
  SHELVES.forEach((b) => bench(c, b, light));
  path(c, FOOT, light);
  // The wall's own shade on the path, falling to the right and toward us.
  peaksShade(c, (g) => g.fillRect(500, FOOT - 6, 2700, 34), 0.5, 14);
  if (hung) {
    lanterns(c, light);
    oldest(c, light);
  } else bareCords(c, light);
  // What broke off the columns lies at their foot.
  const r = rng(850);
  for (let i = 0; i < 34; i++) {
    const x = 380 + r() * 2860;
    boulder(c, x, FOOT + 6 + r() * 22, 7 + r() * r() * 22, 851 + i, light);
  }
  candleGroup(c, 700, 746, 210, 861, light);
  candleGroup(c, 2960, 752, 236, 862, light);
  candleGroup(c, 2470, 716, 96, 863, light);
  obsidian(c, 3260, 770, 120, 864, light);
  obsidian(c, 430, 780, 96, 865, light);
  for (let i = 0; i < 16; i++)
    boulder(c, r() * W, 760 + r() * 120, 4 + r() * r() * 10, 890 + i, light);
  veil(c, 0, W, 820, H, light.shade, 0, 0.36);
}

// ── props ──

export const CHAIR = { w: 446, h: 460 } as const;
/** A turned bar from a to b. */
function bar(
  c: Ctx,
  a: readonly [number, number],
  b: readonly [number, number],
  w: number,
  light: PeaksLight,
  k = 0,
) {
  const line = () => {
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.lineCap = "round";
  };
  line();
  c.lineWidth = pen(w + 5);
  c.strokeStyle = css(PEAKS.basaltDeep, 0.9);
  c.stroke();
  line();
  c.lineWidth = pen(w);
  c.strokeStyle = css(aired(light, PEAKS.woodLit, k));
  c.stroke();
}
/** A rocker: a long bow on the ground, turned up at both ends. */
function rocker(c: Ctx, dy: number, light: PeaksLight, k: number) {
  const bow = () => {
    c.beginPath();
    c.moveTo(34, 398 + dy);
    c.quadraticCurveTo(210, 476 + dy, 392, 392 + dy);
    c.lineCap = "round";
  };
  bow();
  c.lineWidth = pen(22);
  c.strokeStyle = css(PEAKS.basaltDeep, 0.9);
  c.stroke();
  bow();
  c.lineWidth = pen(17);
  c.strokeStyle = css(aired(light, PEAKS.woodLit, k));
  c.stroke();
}
/** How low the arms lie, where they start and where they meet the back: under
 *  the face of somebody small. */
const ARM = { front: 232, back: 240 } as const;
/** One side of the frame: rocker, legs, arm; `dx`, `dy` for the far one. */
export function chairSide(
  c: Ctx,
  dx: number,
  dy: number,
  light: PeaksLight,
  k: number,
) {
  c.save();
  c.translate(dx, 0);
  rocker(c, dy, light, k);
  // The front leg runs on up to hold the arm.
  bar(c, [116, ARM.front + dy], [106, 424 + dy], 17, light, k);
  bar(c, [298, 290 + dy], [322, 414 + dy], 17, light, k);
  bar(c, [96, ARM.front + dy], [338, ARM.back + dy], 21, light, k + 0.1);
  c.restore();
}

/** A stuffed cushion, its middle pressed flat: lit on top, its seam round it. */
function cushion(
  c: Ctx,
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  col: RGB,
  light: PeaksLight,
) {
  const shape = () => {
    c.beginPath();
    c.moveTo(x + 6, y + 3);
    c.quadraticCurveTo(x + w / 2, y + h * 0.16, x + w - 6, y + 3);
    c.quadraticCurveTo(x + w + 6, y + h / 2, x + w - 5, y + h - 2);
    c.quadraticCurveTo(x + w / 2, y + h * 1.04, x + 5, y + h - 2);
    c.quadraticCurveTo(x - 6, y + h / 2, x + 6, y + 3);
    c.closePath();
  };
  shape();
  c.fillStyle = fadeAcross(c, x, x + w, col, light);
  c.fill();
  c.save();
  c.clip();
  // Its underside, in its own shade; and the light along its top.
  veil(c, x - 6, w + 12, y + h * 0.5, y + h, light.shade, 0, 0.5);
  c.beginPath();
  c.moveTo(x + 14, y + 8);
  c.quadraticCurveTo(x + w / 2, y + h * 0.36, x + w - 34, y + 8);
  c.lineCap = "round";
  c.lineWidth = pen(5);
  c.strokeStyle = css(aired(light, col, 0.42), 0.6);
  c.stroke();
  c.restore();
  c.beginPath();
  c.moveTo(x + 1, y + h * 0.54);
  c.quadraticCurveTo(x + w / 2, y + h * 0.68, x + w - 1, y + h * 0.54);
  ink(c, 1.4, 0.5);
  shape();
  ink(c, 2.6, 0.85);
}

/** The chair's shade: [x, y, half its width, half its height, how dark, blur]. */
const CHAIR_SHADE = [
  // The seat's and the back's, wide and soft, on the ground between the rockers.
  [0, 430, 150, 24, 0.34, 10],
  // Where the far rocker touches, and the near one.
  [22, 416, 82, 7, 0.55, 4],
  [0, 444, 92, 8, 0.62, 4],
] as const;
/** How far the light, high at the left, throws that shade to the right. */
const CHAIR_SHADE_LEAN = 24;

/**
 * The shade under the chair, as it lies on the page: `leans` 1 to the
 * picture's right, -1 to its left, for the picture that is turned about.
 */
function chairShade(c: Ctx, leans: 1 | -1) {
  for (const [dx, y, wide, tall, dark, blur] of CHAIR_SHADE)
    peaksShade(
      c,
      (g) => {
        g.beginPath();
        const x = 214 + dx + leans * CHAIR_SHADE_LEAN;
        g.ellipse(x, y, wide, tall, 0, 0, Math.PI * 2);
        g.fill();
      },
      dark,
      blur,
    );
}

/** The chair, seen from its side, its back to the right; no near side. */
export function chair(c: Ctx, light: PeaksLight, leans: 1 | -1) {
  chairShade(c, leans);
  chairSide(c, 22, -26, light, -0.24);
  // The back: slats between a head rail and the seat.
  bar(c, [334, 278], [388, 26], 19, light, -0.18);
  for (const t of [0.24, 0.48, 0.72])
    bar(
      c,
      [334 + 54 * t - 20, 278 - 252 * t + 18],
      [334 + 54 * t, 278 - 252 * t],
      13,
      light,
      -0.06,
    );
  bar(c, [310, 300], [364, 46], 19, light, 0.06);
  bar(c, [360, 44], [392, 22], 22, light, 0.14);
  // The seat, and two cushions to bring somebody small up over the arms.
  trace(c, [
    [92, 300],
    [122, 272],
    [348, 272],
    [320, 304],
  ]);
  c.fillStyle = css(aired(light, PEAKS.wood, 0.1));
  c.fill();
  ink(c, 3, 0.85);
  cushion(c, { x: 104, y: 262, w: 226, h: 30 }, PEAKS.cord, light);
  cushion(c, { x: 116, y: 236, w: 204, h: 30 }, ROOFS.plum, light);
  bar(c, [94, 304], [320, 306], 16, light, 0.1);
}

/** The other way about: what faces left faces right. */
const facingRight = (paint: (c: Ctx) => void) => (c: Ctx) => {
  c.save();
  c.translate(CHAIR.w, 0);
  c.scale(-1, 1);
  paint(c);
  c.restore();
};

const chairNear = (c: Ctx) => chairSide(c, 0, 0, DAWN, 0.06);
const chairFar = (leans: 1 | -1) => (c: Ctx) => chair(c, DAWN, leans);

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const WISH_WALL_SET = {
  id: "wish-wall",
  pictures: {
    "wish-wall-night-far": big((c) => far(c, NIGHT), true),
    "wish-wall-night": big((c) => wall(c, NIGHT)),
    "wish-wall-dawn-far": big((c) => far(c, DAWN), true),
    "wish-wall-dawn": big((c) => wall(c, DAWN)),
    "wish-wall-bare": big((c) => wall(c, DAWN, false)),
    "wish-wall-chair": { ...CHAIR, paint: chairFar(1) },
    "wish-wall-chair-near": { ...CHAIR, paint: chairNear },
    "wish-wall-chair-right": { ...CHAIR, paint: facingRight(chairFar(-1)) },
    "wish-wall-chair-right-near": { ...CHAIR, paint: facingRight(chairNear) },
  },
} satisfies ScenerySet;
