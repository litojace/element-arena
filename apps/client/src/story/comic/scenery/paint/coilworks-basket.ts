/**
 * The laundry basket at the street's near left (chapter 7's opening): a real
 * weave, over and under its stakes, and wet washing heaped in it, a towel, a
 * sleeve and a sock hanging over the rim.
 */
import {
  clamp01,
  css,
  fbm,
  ink,
  mix,
  texture,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { form, slab, stormShade } from "./coilworks-form";
import { COIL } from "./coilworks-palette";
import { sock } from "./coilworks-sock";

type Pt = readonly [number, number];
type Texel = [number, number, number, number];

/** The basket: its middle, its foot, half its width at the rim, its height. */
const B = { x: 210, y: 300, half: 165, h: 150, taper: 0.84 } as const;
const RIM = B.y - B.h;

/** A closed soft outline drawn toward each of `pts` in turn. */
function soft(c: Ctx, pts: readonly Pt[]) {
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.beginPath();
  c.moveTo(...mid(pts[pts.length - 1], pts[0]));
  pts.forEach((p, i) =>
    c.quadraticCurveTo(...p, ...mid(p, pts[(i + 1) % pts.length])),
  );
  c.closePath();
}

const boxOf = (pts: readonly Pt[]) => {
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};

/** How a cloth falls: every fold runs out from where it is caught. */
interface Fall {
  from: Pt;
  /** Folds in a half turn round it. */
  folds: number;
  seed: number;
  /** How deep they are, 0 to 1. */
  deep: number;
}

/** Which fold (x, y) is on, in turns of the cloth's wave: 0.25 a ridge. */
function foldAt(x: number, y: number, { from, folds, seed }: Fall) {
  const angle = Math.atan2(x - from[0], Math.max(1, y - from[1]));
  return (angle / Math.PI) * folds + (fbm(x / 46, y / 70, seed, 2) - 0.5) * 1.1;
}

/** A wet cloth: its body, folds lit on one side and dark in their valleys. */
function cloth(
  c: Ctx,
  pts: readonly Pt[],
  col: RGB,
  fall: Fall,
  over?: (c: Ctx) => void,
) {
  const box = boxOf(pts);
  form(c, (p) => soft(p, pts), box, mix(col, COIL.night, 0.12), {
    line: 2.4,
    grain: 0.16,
    foot: 0.34,
    round: 0.5,
    pattern: (p) => {
      over?.(p);
      texture(p, box.x, box.y, box.w, box.h, 1.25, (x, y): Texel => {
        const wave = Math.sin(foldAt(x, y, fall) * Math.PI * 2);
        const away = clamp01(
          Math.hypot(x - fall.from[0], y - fall.from[1]) / 42,
        );
        // Broad lit ridges, narrow dark valleys.
        const v = wave > 0 ? wave * 0.42 : -((-wave) ** 2.2) * 0.72;
        const to = v > 0 ? COIL.cream : COIL.night;
        return [...to, 255 * Math.abs(v) * away * fall.deep] as Texel;
      });
    },
  });
}

/** Old willow: warm brown under the storm's blue. */
const STRAW = {
  deep: mix(COIL.wood, COIL.night, 0.55),
  mid: mix(COIL.woodLit, COIL.east, 0.16),
  lit: mix(COIL.woodLit, COIL.cream, 0.45),
};

/** Over and under: a cane passes in front of every other stake. */
function weave(x: number, y: number): RGB {
  const down = clamp01((y - RIM) / B.h);
  const half = B.half * (1 - (1 - B.taper) * down);
  const along = ((x - B.x) / half) * 7.5;
  const rows = (y - RIM) / 7.5;
  const row = Math.floor(rows),
    v = (rows - row) * 2 - 1;
  // From the middle of the stake this cane covers: -1 to 1 to the next.
  const odd = ((row % 2) + 2) % 2;
  const t = along - odd - Math.round((along - odd) / 2) * 2;
  const straw = fbm(x / 22, y / 2.6, 61 + row, 2) - 0.5;
  if (Math.abs(t) > 0.8) {
    // A stake between two canes: round, in their shade.
    const round = Math.cos(((1 - Math.abs(t)) / 0.2) * Math.PI * 0.5);
    return mix(STRAW.deep, STRAW.mid, clamp01(round * 0.62 + straw * 0.2));
  }
  // Its ends draw in as they dive, so the dark shows round each one.
  const end = clamp01((Math.abs(t) / 0.8 - 0.55) / 0.45);
  if (Math.abs(v) > 0.97 - 0.3 * end ** 3) return STRAW.deep;
  // Lit from above: round from its upper side to its under side, and turned
  // down into the shade only where it dives behind the next stake.
  const dive = clamp01((1 - Math.abs(t) / 0.8) * 3.2) ** 0.7;
  const round = Math.sqrt(Math.max(0, 1 - (v * 0.94) ** 4)) - v * 0.2;
  const light = (0.35 + 0.65 * dive) * round + straw * 0.45;
  return light > 0.8
    ? mix(STRAW.mid, STRAW.lit, clamp01((light - 0.8) * 2.2))
    : mix(STRAW.deep, STRAW.mid, clamp01(light / 0.8));
}

function wicker(c: Ctx) {
  const box = { x: B.x - B.half, y: RIM, w: B.half * 2, h: B.h };
  const foot = B.half * B.taper;
  form(
    c,
    (p) =>
      trace(p, [
        [B.x - B.half, RIM],
        [B.x + B.half, RIM],
        [B.x + foot, B.y],
        [B.x - foot, B.y],
      ]),
    box,
    COIL.woodLit,
    {
      line: 2.6,
      grain: 0,
      foot: 0.42,
      round: 0.8,
      pattern: (p) =>
        texture(p, box.x, box.y, box.w, box.h, 1.25, (x, y): Texel => [
          ...weave(x, y),
          255,
        ]),
    },
  );
}

/** The rim: two fat strands twisted round each other. */
function rim(c: Ctx) {
  const box = { x: B.x - B.half - 10, y: RIM - 12, w: B.half * 2 + 20, h: 24 };
  slab(c, box.x, box.y, box.w, box.h, COIL.woodLit, {
    line: 2.6,
    r: 12,
    grain: 0,
    foot: 0.3,
    pattern: (p) =>
      texture(p, box.x, box.y, box.w, box.h, 1.25, (x, y): Texel => {
        const v = (y - RIM) / 12;
        const twist = (x + v * 9) / 25;
        const u = (twist - Math.floor(twist)) * 2 - 1;
        const light =
          (1 - Math.abs(u) ** 2.4) * 0.95 -
          v * 0.34 +
          (fbm(x / 5, y / 14, 71, 2) - 0.5) * 0.4;
        return [
          ...(light > 0.7
            ? mix(STRAW.mid, STRAW.lit, clamp01((light - 0.7) * 1.6))
            : mix(STRAW.deep, STRAW.mid, clamp01(light / 0.7))),
          255,
        ];
      }),
  });
}

const SHEET: readonly Pt[] = [
  [52, 170],
  [48, 126],
  [78, 100],
  [118, 104],
  [148, 66],
  [186, 58],
  [214, 84],
  [262, 60],
  [306, 76],
  [330, 108],
  [366, 118],
  [374, 170],
];
/** The shirt: one shoulder up, its front slumped into the heap. */
const SHIRT: readonly Pt[] = [
  [40, 176],
  [38, 140],
  [58, 128],
  [70, 98],
  [84, 80],
  [106, 86],
  [116, 104],
  [140, 98],
  [164, 112],
  [172, 132],
  [186, 176],
];
const SWEATER: readonly Pt[] = [
  [176, 152],
  [182, 118],
  [206, 104],
  [222, 72],
  [252, 62],
  [282, 78],
  [306, 88],
  [330, 112],
  [340, 140],
  [326, 152],
  [262, 146],
  [214, 154],
];
/** The sweater's arm: out of the heap, over the rim and down. */
const SLEEVE: readonly Pt[] = [
  [268, 112],
  [300, 92],
  [330, 112],
  [340, 150],
  [336, 190],
  [338, 216],
  [306, 218],
  [304, 188],
  [300, 156],
  [284, 136],
];
const CUFF: readonly Pt[] = [
  [303, 210],
  [322, 208],
  [340, 209],
  [342, 222],
  [338, 232],
  [322, 234],
  [306, 233],
  [302, 222],
];
/** The towel: caught in the heap, folded over the rim, its end hanging. */
const TOWEL: readonly Pt[] = [
  [112, 150],
  [122, 118],
  [148, 108],
  [178, 112],
  [204, 122],
  [214, 150],
  [212, 196],
  [216, 236],
  [214, 240],
  [180, 236],
  [150, 242],
  [116, 238],
  [113, 236],
  [116, 190],
];

/** What hangs over the rim darkens the weave under it, a little east. */
const hangShade = (c: Ctx, pts: readonly Pt[]) =>
  stormShade(
    c,
    (s) => {
      soft(
        s,
        pts.map(([x, y]): Pt => [x + 6, Math.max(RIM - 6, y + 8)]),
      );
      s.fill();
    },
    6,
  );

/** The towel's two woven bands, bent with its end. */
function bands(c: Ctx) {
  c.fillStyle = css(COIL.tram);
  for (const [y, wide] of [
    [200, 9],
    [218, 4],
  ]) {
    c.beginPath();
    c.moveTo(100, y);
    c.quadraticCurveTo(164, y - 5, 230, y + 1);
    c.lineTo(230, y + 1 + wide);
    c.quadraticCurveTo(164, y - 5 + wide, 100, y + wide);
    c.fill();
  }
}

/** Ribs of a knitted cuff. */
function ribs(c: Ctx) {
  for (let x = 306; x < 340; x += 5) {
    c.beginPath();
    c.moveTo(x, 206);
    c.lineTo(x + 0.5, 236);
    ink(c, 1.6, 0.4);
  }
}

export function laundryBasket(c: Ctx) {
  // What stays in the basket shows over its rim only.
  c.save();
  c.beginPath();
  c.rect(0, 0, 430, RIM);
  c.clip();
  cloth(c, SHEET, COIL.cream, {
    from: [196, 40],
    folds: 9,
    seed: 5,
    deep: 0.8,
  });
  cloth(c, SHIRT, COIL.west, {
    from: [82, 66],
    folds: 10,
    seed: 14,
    deep: 0.9,
  });
  c.restore();
  wicker(c);
  rim(c);
  hangShade(c, TOWEL);
  hangShade(c, SLEEVE);
  sock(c, 252, 134, 78, COIL.west);
  cloth(c, SWEATER, COIL.tram, {
    from: [250, 42],
    folds: 8,
    seed: 23,
    deep: 0.95,
  });
  cloth(c, SLEEVE, COIL.tram, {
    from: [292, 60],
    folds: 13,
    seed: 31,
    deep: 0.9,
  });
  cloth(
    c,
    CUFF,
    mix(COIL.tram, COIL.night, 0.18),
    { from: [322, 100], folds: 4, seed: 37, deep: 0.3 },
    ribs,
  );
  cloth(
    c,
    TOWEL,
    COIL.east,
    { from: [164, 40], folds: 15, seed: 43, deep: 0.85 },
    bands,
  );
}
