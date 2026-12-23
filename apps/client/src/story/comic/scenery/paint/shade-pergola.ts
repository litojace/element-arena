/**
 * Under the Shade's vine pergola (shade.ts): old posts and beams, wisteria,
 * two hammocks with somebody asleep in each, a bench with the dark under
 * it. The Glare only gets in as spots on the flagstones.
 */
import { FRAME } from "../vale-frame";
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { marbleAt } from "./promenade-marble";
import { atriumFront, eveningSky } from "./promenade-ends";
import { PROM } from "./promenade-palette";
import { cypress, hedgeFill } from "./promenade-planting";
import { TAU } from "./promenade-props";
import { boards } from "./promenade-stall";
import { inkAt } from "./promenade-view";

type Spot = readonly [number, number];
const FLOOR = 664;
/** The pergola's posts, clear of where the cast stands. */
const POSTS = [330, 1010, 2590, 3270] as const;
const BEAM = { y: 96, h: 44 } as const;

/** What lights the garden outside the Shade. */
interface Outside {
  sky: Parameters<typeof eveningSky>[2];
  cloud: Parameters<typeof eveningSky>[3];
  /** What the air makes of a colour out there. */
  haze(col: RGB): RGB;
  /** The Atrium's middle, and what blazes behind and before it. */
  atrium: number;
  blaze?: { behind(c: Ctx): void; before(c: Ctx): void };
  /** Leaves scorched by the light. */
  tan: boolean;
}

/** Outside: a hedge, a lawn, the Atrium to the east. */
export function gardenOutside(
  c: Ctx,
  { sky, cloud, haze, atrium, blaze, tan }: Outside,
) {
  eveningSky(c, FRAME.h, sky, cloud);
  blaze?.behind(c);
  atriumFront(c, atrium, 600, 0.72, haze);
  blaze?.before(c);
  [150, 640, 1290, 1640, 2990, 3420].forEach((x, i) => {
    c.save();
    c.translate(x, 600);
    cypress(c, 1, haze, {
      h: 270 + (i % 3) * 40,
      side: 1,
      seed: 500 + i,
      tan,
    });
    c.restore();
  });
  hedgeFill(c, 1, haze, {
    pts: [
      [-20, 640],
      [-20, 520],
      [FRAME.w + 20, 520],
      [FRAME.w + 20, 640],
    ],
    side: 1,
    seed: 101,
    leaf: 9,
    tan,
  });
  const g = c.createLinearGradient(0, 630, 0, FRAME.h);
  g.addColorStop(0, css(haze(PROM.hedgeLit)));
  g.addColorStop(1, css(PROM.hedge));
  c.fillStyle = g;
  c.fillRect(0, 630, FRAME.w, FRAME.h - 630);
}

/** In the Glare: the hedge pale, the Atrium blazing. */
export const shadeFar = (c: Ctx) =>
  gardenOutside(c, {
    sky: [
      [0, PROM.glareSky],
      [0.4, mix(PROM.glareSky, PROM.glareSkyLow, 0.6)],
      [0.65, PROM.glareSkyLow],
      [1, PROM.glareSkyLow],
    ],
    cloud: { col: PROM.white, much: 0.4, seed: 53 },
    haze: (col) => mix(col, PROM.glareHaze, 0.42),
    atrium: 2480,
    blaze: {
      behind: (g) => blob(g, 2560, 380, 1100, 520, PROM.white, 0.95),
      before: (g) => blob(g, 2480, 500, 360, 260, PROM.white, 0.75),
    },
    tan: true,
  });

/** Old flagstones, mossed at the joints. */
function flagstones(c: Ctx) {
  texture(c, 0, FLOOR, FRAME.w, FRAME.h - FLOOR, 1.5, (px, py) => {
    const s = (py - 504) / 234,
      x = (px - 1800) / s,
      d = 900 / s;
    const row = Math.floor(d / 120),
      along = x / 190 + hash01(row, 3) * 5;
    const i = Math.floor(along);
    const ex = Math.min(along - i, 1 - (along - i)) * 190,
      ed = Math.min(d / 120 - row, 1 - (d / 120 - row)) * 120;
    let col = marbleAt(x, d, 103, hash01(i, row), PROM.marbleMid);
    col = tone(col, -0.12 + (hash01(i * 2, row) - 0.5) * 0.18);
    const gap = Math.min(ex, ed * 1.1);
    // Joints soften with distance instead of breaking into dashes.
    const joint = clamp01((5.5 - gap) * s * 0.7 + 0.2) * clamp01(s * 1.1 - 0.2);
    col = mix(col, mix(PROM.hedgeDeep, PROM.marbleDeep, 0.4), joint);
    const moss =
      (fbm(x / 60, d / 50, 105, 3) - 0.5) * 12 * clamp01((15 - gap) / 7);
    col = mix(col, PROM.hedge, clamp01(moss) * 0.7);
    return [...col, 255];
  });
}

/** A hammock: the posts it hangs between, how high, and its cloth. */
export interface Hammock {
  x0: number;
  x1: number;
  y: number;
  seed: number;
}
/** The two over the cast's heads at either side. */
export const HAMMOCKS: readonly [Hammock, Hammock] = [
  { x0: POSTS[0], x1: POSTS[1], y: 392, seed: 1 },
  { x0: POSTS[2], x1: POSTS[3], y: 380, seed: 4 },
];
/** How a hammock hangs: the cloth, and its two edges from end to end. */
function hang({ x0, x1, y, seed }: Hammock) {
  const w = x1 - x0,
    sag = 148;
  const inner = w * 0.17;
  const cloth = PROM.curtains[seed % PROM.curtains.length];
  const top = (t: number): Spot => [
    x0 + inner + (w - inner * 2) * t,
    y + 26 + sag * 0.62 * Math.sin(Math.PI * t),
  ];
  const low = (t: number): Spot => [
    x0 + inner + (w - inner * 2) * t,
    y + 26 + (sag + 40) * Math.sin(Math.PI * t) ** 0.86,
  ];
  return { cloth, top, low };
}
/** Woven cloth hung between two posts, somebody small asleep in it. */
function hammock(c: Ctx, h: Hammock) {
  hammockBack(c, h);
  blanket(c, (h.x0 + h.x1) / 2 + (h.seed % 2 ? 24 : -24), h.y + 74, h.seed);
  hammockFront(c, h);
}
/** The inside of the cloth's far edge: whoever lies in it is before this. */
export function hammockBack(c: Ctx, h: Hammock) {
  const { cloth, top, low } = hang(h);
  c.beginPath();
  for (let i = 0; i <= 30; i++) {
    const [x, yy] = top(i / 30);
    if (i) c.lineTo(x, yy - 16 * Math.sin((Math.PI * i) / 30));
    else c.moveTo(x, yy);
  }
  for (let i = 30; i >= 0; i--) c.lineTo(...low(i / 30));
  c.closePath();
  c.fillStyle = css(tone(cloth, -0.32));
  c.fill();
  inkAt(c, 1, 2.2);
}
/** The near side of the cloth, its fringe, and the cords to the posts. */
export function hammockFront(c: Ctx, h: Hammock) {
  const { x0, x1, y, seed } = h;
  const { cloth, top, low } = hang(h);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    trace(c, [
      top(a),
      top((a + b) / 2),
      top(b),
      low(b),
      low((a + b) / 2),
      low(a),
    ]);
    const col = i % 3 === 1 ? PROM.marbleLit : cloth;
    const [, y0] = top(a),
      [, y1] = low(a + 0.03);
    const g = c.createLinearGradient(0, y0, 0, y1 + 4);
    g.addColorStop(0, css(tone(col, 0.1)));
    g.addColorStop(1, css(tone(col, -0.26)));
    c.fillStyle = g;
    c.fill();
    inkAt(c, 1, 1.2, 0.35);
  }
  c.beginPath();
  for (let i = 0; i <= 30; i++) {
    const [x, yy] = top(i / 30);
    if (i) c.lineTo(x, yy);
    else c.moveTo(x, yy);
  }
  for (let i = 30; i >= 0; i--) c.lineTo(...low(i / 30));
  c.closePath();
  inkAt(c, 1, 2.3);
  // Fringe along the low edge, and the cords to the posts.
  for (let i = 2; i < 38; i++) {
    const [x, yy] = low(i / 40);
    c.beginPath();
    c.moveTo(x, yy);
    c.quadraticCurveTo(x + 2, yy + 9, x - 1 + hash01(i, seed) * 5, yy + 17);
    inkAt(c, 1, 1.7, 0.6);
  }
  for (const [px, end] of [
    [x0, 0],
    [x1, 1],
  ] as const)
    for (let i = 0; i < 6; i++) {
      const [ex, ey] = end ? top(1) : top(0);
      c.beginPath();
      c.moveTo(px, y - 10);
      c.lineTo(ex + (end ? -1 : 1) * i * 3, ey - 6 + i * 4);
      inkAt(c, 1, 1.9, 0.72);
    }
}
/** A sleeper's round back under a blanket, a pillow at one end. */
function blanket(c: Ctx, x: number, y: number, seed: number) {
  const col = PROM.curtains[(seed + 3) % PROM.curtains.length];
  c.beginPath();
  c.ellipse(x - 92, y + 6, 52, 30, -0.2, 0, TAU);
  c.fillStyle = css(PROM.marbleLit);
  c.fill();
  inkAt(c, 1, 2);
  c.beginPath();
  c.moveTo(x - 80, y + 70);
  c.bezierCurveTo(x - 92, y - 58, x + 74, y - 66, x + 128, y + 50);
  c.lineTo(x + 120, y + 80);
  c.closePath();
  const g = c.createLinearGradient(0, y - 60, 0, y + 60);
  g.addColorStop(0, css(tone(col, 0.2)));
  g.addColorStop(1, css(tone(col, -0.24)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 2.2);
  for (const k of [-46, 4, 54]) {
    c.beginPath();
    c.moveTo(x + k, y - 34 + Math.abs(k) * 0.16);
    c.quadraticCurveTo(x + k + 15, y, x + k + 6, y + 40);
    inkAt(c, 1, 1.5, 0.4);
  }
}

/**
 * An old slatted bench in the middle: the floor runs on under it, in a
 * soft shade that is deepest at the back, where something could hide.
 */
function bench(c: Ctx) {
  const x = 1800,
    w = 560,
    seat = 676,
    foot = 768,
    back = 716;
  const shade = c.createLinearGradient(0, seat, 0, foot);
  shade.addColorStop(0, "rgba(16,14,24,0.82)");
  shade.addColorStop(0.42, "rgba(18,16,26,0.62)");
  shade.addColorStop(1, "rgba(22,20,30,0.3)");
  c.save();
  c.filter = "blur(9px)";
  c.fillStyle = shade;
  trace(c, [
    [x - w / 2 + 26, seat - 8],
    [x + w / 2 - 26, seat - 8],
    [x + w / 2 - 4, foot + 2],
    [x - w / 2 + 4, foot + 2],
  ]);
  c.fill();
  c.restore();
  // The back legs stand farther in, plain posts, a rail between them.
  const iron = tone(PROM.bronzeDeep, -0.18);
  for (const px of [x - w / 2 + 64, x, x + w / 2 - 64]) {
    c.fillStyle = css(iron);
    c.fillRect(px - 7, seat, 14, back - seat);
  }
  const plank = (
    y: number,
    h: number,
    inset: number,
    k: number,
    seed: number,
  ) =>
    boards(c, 1, {
      pts: [
        [x - w / 2 + inset, y + h],
        [x + w / 2 - inset, y + h],
        [x + w / 2 - inset, y],
        [x - w / 2 + inset, y],
      ],
      wide: h * 1.4,
      col: tone(mix(PROM.wood, PROM.marbleShade, 0.35), k),
      seed,
    });
  for (const px of [x - w / 2 + 40, x + w / 2 - 40])
    boards(c, 1, {
      pts: [
        [px - 13, seat],
        [px + 13, seat],
        [px + 13, seat - 148],
        [px - 13, seat - 148],
      ],
      wide: 26,
      upright: true,
      seed: 111,
    });
  plank(seat - 140, 34, 8, 0.06, 112);
  plank(seat - 92, 34, 8, 0, 113);
  plank(seat - 34, 15, 4, 0.2, 114);
  plank(seat - 18, 24, -10, 0.1, 115);
  for (const side of [-1, 1]) {
    // Curled iron legs, one a little rusty, one the other's mirror.
    c.save();
    c.translate(x + side * (w / 2 - 34), 0);
    c.scale(-side, 1);
    c.beginPath();
    c.moveTo(-11, seat + 6);
    c.bezierCurveTo(-4, seat + 44, 26, foot - 22, -26, foot);
    c.lineTo(-6, foot + 3);
    c.bezierCurveTo(44, foot - 16, 14, seat + 44, 11, seat + 6);
    c.closePath();
    c.fillStyle = css(side < 0 ? PROM.bronzeDeep : tone(PROM.bronzeDeep, 0.12));
    c.fill();
    inkAt(c, 1, 2);
    c.restore();
  }
}

/** Leaves and wisteria over the beams, hanging past them. */
function vines(c: Ctx) {
  const r = rng(121);
  const leaf = (
    x: number,
    y: number,
    size: number,
    k: number,
    warm: number,
  ) => {
    const a = r() * TAU;
    c.beginPath();
    c.ellipse(x, y, size, size * 0.52, a, 0, TAU);
    let col = mix(PROM.hedgeDeep, PROM.hedge, k);
    col = mix(col, PROM.hedgeLit, clamp01(k * 1.7 - 0.95));
    c.fillStyle = css(mix(col, PROM.goldLit, warm));
    c.fill();
  };
  c.fillStyle = css(PROM.hedgeDeep);
  c.fillRect(0, 0, FRAME.w, 74);
  const depth = (x: number) =>
    92 +
    fbm(x / 230, 2, 123, 3) * 110 -
    40 * clamp01(1 - Math.abs(x - 1800) / 900);
  for (let i = 0; i < 6400; i++) {
    const x = r() * FRAME.w,
      t = Math.sqrt(r()) * 1.02;
    const y = depth(x) * t;
    const k = clamp01(
      0.16 + (i / 6400) * 0.62 + (r() - 0.5) * 0.4 - (1 - t) * 0.2,
    );
    // Rims nearest the Glare catch it.
    leaf(x, y, 9 + r() * 9, k, t > 0.86 ? clamp01((x - 700) / 5200) * r() : 0);
    if (i % 3 === 0) inkAt(c, 1, 0.9, 0.36);
  }
  const strands = 40;
  for (let i = 0; i < strands; i++) {
    const x = ((i + r() * 0.8) / strands) * FRAME.w;
    const long = 40 + r() * 120 * (Math.abs(x - 1800) > 760 ? 1 : 0.35);
    const from = depth(x) - 16;
    if (i % 3) {
      // A trailing shoot with a leaf either side.
      c.beginPath();
      c.moveTo(x, from);
      c.quadraticCurveTo(x + 9, from + long * 0.5, x - 4, from + long);
      inkAt(c, 1, 1.6, 0.6);
      for (let k = 1; k < long / 15; k++)
        leaf(x + (k % 2 ? 9 : -7), from + k * 15, 9.5, 0.45 + r() * 0.5, 0.08);
      continue;
    }
    // Wisteria: a cone of small bells, paler toward its tip.
    for (let k = 0; k < 44; k++) {
      const t = k / 44,
        half = (1 - t) * 23 + 3;
      const bx = x + (r() - 0.5) * 2 * half,
        by = from + 10 + t * (long + 26);
      c.beginPath();
      c.ellipse(bx, by, 7, 5.6, r() * 3, 0, TAU);
      c.fillStyle = css(tone(PROM.petals[3], (r() - 0.5) * 0.36 + t * 0.2));
      c.fill();
      inkAt(c, 1, 0.9, 0.45);
    }
  }
}

/** Under the Glare: the old pergola, and the shade it gives. */
export function shadeUnder(c: Ctx) {
  pergola(
    c,
    HAMMOCKS.map((h) => (g: Ctx) => hammock(g, h)),
  );
  dim(c);
}
/** The pergola by plain daylight, with what hangs in it. */
export function pergola(c: Ctx, hung: readonly ((c: Ctx) => void)[]) {
  flagstones(c);
  // A lattice behind the hammocks, open in the middle.
  for (const [x0, x1] of [
    [-20, POSTS[1]],
    [POSTS[2], FRAME.w + 20],
  ]) {
    lattice(c, x0, x1);
  }
  castShade(
    c,
    (g) => {
      for (const x of POSTS) g.fillRect(x - 60, FLOOR + 34, 96, 12);
      for (const [a, b] of [
        [POSTS[0], POSTS[1]],
        [POSTS[2], POSTS[3]],
      ]) {
        g.beginPath();
        g.ellipse((a + b) / 2, 748, 220, 17, 0, 0, TAU);
        g.fill();
      }
      g.beginPath();
      g.ellipse(1800, 776, 330, 20, 0, 0, TAU);
      g.fill();
    },
    16,
  );
  for (const x of POSTS)
    boards(c, 1, {
      pts: [
        [x - 23, FLOOR + 44],
        [x + 23, FLOOR + 44],
        [x + 20, BEAM.y],
        [x - 20, BEAM.y],
      ],
      wide: 40,
      upright: true,
      col: mix(PROM.wood, PROM.marbleShade, 0.3),
      seed: 130 + x,
    });
  boards(c, 1, {
    pts: [
      [-20, BEAM.y + BEAM.h],
      [FRAME.w + 20, BEAM.y + BEAM.h],
      [FRAME.w + 20, BEAM.y],
      [-20, BEAM.y],
    ],
    wide: 32,
    col: mix(PROM.wood, PROM.marbleShade, 0.25),
    seed: 131,
  });
  bench(c);
  for (const draw of hung) draw(c);
  vines(c);
}
/** Crossed laths, their diamonds letting the bright garden through. */
function lattice(c: Ctx, x0: number, x1: number) {
  c.save();
  c.beginPath();
  c.rect(x0, 210, x1 - x0, FLOOR - 200);
  c.clip();
  for (const way of [-1, 1])
    for (let x = x0 - 600; x < x1 + 600; x += 62) {
      const lean = way * 460;
      trace(c, [
        [x - 5, FLOOR + 10],
        [x + 5, FLOOR + 10],
        [x + 5 + lean, 210],
        [x - 5 + lean, 210],
      ]);
      c.fillStyle = css(tone(PROM.wood, way > 0 ? 0.1 : -0.14));
      c.fill();
      inkAt(c, 1, 1.3, 0.55);
    }
  c.restore();
  const r = rng(Math.round(x0) + 140);
  for (let i = 0; i < 520; i++) {
    const x = x0 + r() * (x1 - x0),
      up = r() ** 1.7;
    const thick = fbm(x / 90, 4, 141, 3);
    if (up > thick * 1.25) continue;
    c.beginPath();
    c.ellipse(x, FLOOR - up * 420, 12, 6.4, r() * TAU, 0, TAU);
    c.fillStyle = css(mix(PROM.hedgeDeep, PROM.hedgeLit, r() * 0.8));
    c.fill();
    inkAt(c, 1, 0.9, 0.4);
  }
}

/** The shade itself: everything a step darker and cooler, then the spots. */
function dim(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  const g = c.createLinearGradient(0, 0, FRAME.w, 0);
  g.addColorStop(0, "rgba(24,34,60,0.6)");
  g.addColorStop(0.55, "rgba(26,38,58,0.52)");
  g.addColorStop(1, "rgba(36,44,54,0.36)");
  c.fillStyle = g;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  const r = rng(151);
  for (let i = 0; i < 74; i++) {
    const x = r() * FRAME.w,
      y = FLOOR + 24 + r() * 210,
      size = 10 + r() * 30;
    // None under the bench: nothing shines there.
    if (Math.abs(x - 1800) < 340 && y < 800) continue;
    c.save();
    c.translate(x, y);
    c.rotate(-0.16);
    c.scale(1, 0.32);
    blob(
      c,
      0,
      0,
      size * 1.5,
      size * 1.5,
      PROM.goldLit,
      0.3 + (x / FRAME.w) * 0.26,
    );
    blob(c, 0, 0, size, size, PROM.white, 0.34);
    c.restore();
  }
  c.restore();
}
