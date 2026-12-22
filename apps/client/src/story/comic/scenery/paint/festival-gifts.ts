/**
 * What people hand each other in chapter 6, seen from close by: Auntie
 * Ladle's first bowl of soup, a roasted chestnut, and the
 * oldest lantern on the Wish Wall. The bowl and the stood lantern bring the
 * shade where they touch what they stand on.
 */
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hex,
  ink,
  mix,
  pen,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import {
  DAWN,
  DUSK,
  NIGHT,
  PEAKS,
  ROOFS,
  aired,
  peaksShade,
  type PeaksLight,
} from "./peaks-light";
import { flameWithin } from "./lantern-flame";
import { paperLantern, standingLantern } from "./peaks-props";
import type { ScenerySet } from "./scene-picture";

/** The light on a round thing, `u` across it (-1 west, 1 east). */
const roundLight = (u: number) => {
  const turn = Math.asin(Math.max(-1, Math.min(1, u)));
  return Math.cos(turn + 0.75) * 0.8 - 0.34;
};
/** A glint on something glazed or oiled: a soft stroke along (x, y) to b. */
function glint(
  c: Ctx,
  a: readonly [number, number],
  by: readonly [number, number],
  b: readonly [number, number],
  w: number,
  k = 0.7,
) {
  c.beginPath();
  c.moveTo(...a);
  c.quadraticCurveTo(...by, ...b);
  c.lineCap = "round";
  c.lineWidth = pen(w);
  c.strokeStyle = css(PEAKS.waxLit, k);
  c.stroke();
}

// ── the bowl ──

const BOWL = { w: 300, h: 200 } as const;
const BROTH = hex("#c8742c");
const BROTH_LIT = hex("#efb055");
const HERB = hex("#6f8a3a");
const CARROT = hex("#e88a35");

/** Things afloat in the soup: half under, a dark line where they go in. */
function afloat(c: Ctx, x: number, y: number, light: PeaksLight) {
  const slice = (dx: number, dy: number, r: number, col: RGB) => {
    c.beginPath();
    c.ellipse(x + dx, y + dy + 2.4, r, r * 0.42, 0, 0, Math.PI * 2);
    c.fillStyle = css(aired(light, col, -0.4));
    c.fill();
    c.beginPath();
    c.ellipse(x + dx, y + dy, r, r * 0.4, 0, 0, Math.PI * 2);
    c.fillStyle = css(aired(light, col, 0.26));
    c.fill();
    ink(c, 1.5, 0.6);
    glint(
      c,
      [x + dx - r * 0.55, y + dy - r * 0.08],
      [x + dx - r * 0.3, y + dy - r * 0.26],
      [x + dx + r * 0.1, y + dy - r * 0.24],
      1.6,
      0.75,
    );
  };
  slice(-46, -2, 15, CARROT);
  slice(20, 7, 14, CARROT);
  slice(50, -4, 11, CARROT);
  slice(-12, -7, 12, PEAKS.wax);
  slice(-20, 9, 10, PEAKS.wax);
  for (let i = 0; i < 9; i++) {
    const a = hash01(i, 71) * Math.PI * 2,
      d = 0.3 + hash01(i, 72) * 0.6;
    c.beginPath();
    c.ellipse(
      x + Math.cos(a) * d * 84,
      y + Math.sin(a) * d * 16,
      5,
      2,
      hash01(i, 73) * 3,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(aired(light, HERB, 0.1 + hash01(i, 74) * 0.2));
    c.fill();
    ink(c, 0.9, 0.4);
  }
}

/** Thrown clay, its glaze run down and stopped short of the foot. */
function bowl(c: Ctx, light: PeaksLight) {
  const x = BOWL.w / 2,
    rim = 56,
    foot = 166,
    rx = 124,
    ry = 27;
  const half = (y: number) => {
    const t = clamp01((y - rim) / (foot - 12 - rim));
    return rx * Math.sqrt(1 - (t * 0.9) ** 2.3);
  };
  const body = () => {
    const pts: [number, number][] = [];
    for (let y = rim; y <= foot - 12; y += 3) pts.push([x - half(y), y]);
    const low = half(foot - 12);
    for (let a = 0; a <= 12; a++) {
      const t = Math.PI - (a / 12) * Math.PI;
      pts.push([x + Math.cos(t) * low, foot - 12 + Math.sin(t) * 7]);
    }
    for (let y = foot - 12; y >= rim; y -= 3) pts.push([x + half(y), y]);
    trace(c, pts);
  };
  // Its shade on what it stands on, close in.
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + 7, foot + 11, 62, 11, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.75,
    4,
  );
  // The ring it stands on.
  c.beginPath();
  c.moveTo(x - 50, foot - 14);
  c.lineTo(x - 46, foot + 4);
  c.quadraticCurveTo(x, foot + 15, x + 46, foot + 4);
  c.lineTo(x + 50, foot - 14);
  c.closePath();
  const raw: RGB = hex("#9c6a4c");
  grain(c, { x: x - 52, y: foot - 16, w: 104, h: 32 }, 0.8, (px, py) => [
    ...aired(
      light,
      raw,
      roundLight((px - x) / 50) -
        0.22 +
        (fbm(px / 9, py / 3, 61, 3) - 0.5) * 0.3,
    ),
    255,
  ]);
  ink(c, 2.6, 0.88);
  body();
  grain(
    c,
    { x: x - rx, y: rim, w: rx * 2, h: foot - rim + 4 },
    0.8,
    (px, py) => {
      const u = (px - x) / half(Math.min(py, foot - 13));
      const t = (py - rim) / (foot - rim);
      // Round both ways: its belly turns under, away from the light.
      const k = roundLight(u) + 0.12 - t * 0.5;
      // Runs side by side round it, each stopped at its own height.
      const round = (Math.asin(Math.max(-1, Math.min(1, u))) + 4) * 3.4;
      const run =
        0.56 +
        (fbm(round * 0.5, 3, 63, 2) - 0.5) * 0.5 +
        Math.abs(Math.cos(round * Math.PI)) ** 0.7 * 0.12;
      const glazed = clamp01((run - t) * 26);
      const wheel = Math.sin(py * 0.8) * 0.03;
      const speck = fbm(px / 3, py / 3, 64, 2) > 0.7 ? -0.12 : 0;
      const clay = aired(light, raw, k - 0.05 + wheel + speck);
      // Thicker where it stopped: a dark, then a bright lip.
      const lip = clamp01(1 - Math.abs(run - t - 0.045) * 20) * 0.22;
      const glaze = aired(light, ROOFS.brick, k + 0.1 + lip + wheel);
      return [...mix(clay, glaze, glazed), 255];
    },
  );
  body();
  ink(c, 3, 0.9);
  glint(c, [x - 96, rim + 22], [x - 90, rim + 52], [x - 66, rim + 72], 7, 0.5);
  glint(c, [x - 78, rim + 24], [x - 74, rim + 38], [x - 66, rim + 48], 3, 0.55);
  // The rim: a rolled lip, the wall inside, then the soup.
  const ring = (k: number, dy = 0) => {
    c.beginPath();
    c.ellipse(x, rim + dy, rx * k, ry * k, 0, 0, Math.PI * 2);
  };
  const lipColour = ROOFS.brick;
  ring(1);
  const g = c.createLinearGradient(x - rx, 0, x + rx, 0);
  g.addColorStop(0, css(aired(light, lipColour, 0.5)));
  g.addColorStop(0.5, css(aired(light, lipColour, 0.2)));
  g.addColorStop(1, css(aired(light, lipColour, -0.12)));
  c.fillStyle = g;
  c.fill();
  ink(c, 2.8, 0.9);
  ring(0.91);
  // Inside, the west wall is in shade and the east one is lit.
  const inner = c.createLinearGradient(x - rx, 0, x + rx, 0);
  inner.addColorStop(0, css(aired(light, lipColour, -0.6)));
  inner.addColorStop(1, css(aired(light, lipColour, 0.18)));
  c.fillStyle = inner;
  c.fill();
  ink(c, 1.8, 0.7);
  c.save();
  ring(0.91);
  c.clip();
  c.beginPath();
  c.ellipse(x, rim + 7, rx * 0.86, ry * 0.8, 0, 0, Math.PI * 2);
  grain(c, { x: x - rx, y: rim - 20, w: rx * 2, h: 54 }, 0.8, (px, py) => {
    const u = (px - x) / rx;
    const oil = fbm(px / 13, py / 5, 65, 3);
    const k = clamp01(0.42 + u * 0.3 + (oil - 0.5) * 1.1);
    return [...aired(light, mix(BROTH, BROTH_LIT, k), 0.06), 255];
  });
  c.beginPath();
  c.ellipse(x, rim + 7, rx * 0.86, ry * 0.8, 0, 0, Math.PI * 2);
  ink(c, 1.5, 0.55);
  afloat(c, x, rim + 8, light);
  c.restore();
  glint(
    c,
    [x - 108, rim - 5],
    [x - 84, rim - 20],
    [x - 40, rim - 24],
    3.4,
    0.8,
  );
}

// ── the chestnut ──

const NUT = { w: 200, h: 200 } as const;
const SHELL = hex("#7a3b22");
/** The shell's inner face. */
const SKIN = hex("#c38d5c");
const MEAT = hex("#f0c476");
const MEAT_LIT = hex("#ffe6a8");

type Nut = { x: number; y: number; r: number };
/** A chestnut's outline: a drop with its tip up. */
function nutShape(c: Ctx, { x, y, r }: Nut) {
  const side = (e: 1 | -1, back = false) => {
    const pts: [number, number][] = [
      [x + e * r * 0.36, y - r * 0.96],
      [x + e * r * 1.12, y - r * 0.56],
      [x + e * r * 1.02, y + r * 0.2],
      [x + e * r * 0.95, y + r * 0.6],
      [x + e * r * 0.5, y + r * 0.7],
      [x, y + r * 0.7],
    ];
    if (!back) {
      c.bezierCurveTo(...pts[0], ...pts[1], ...pts[2]);
      c.bezierCurveTo(...pts[3], ...pts[4], ...pts[5]);
    } else {
      c.bezierCurveTo(...pts[4], ...pts[3], ...pts[2]);
      c.bezierCurveTo(...pts[1], ...pts[0], x + 2, y - r * 1.14);
    }
  };
  c.beginPath();
  c.moveTo(x + 2, y - r * 1.14);
  side(1);
  side(-1, true);
  c.closePath();
}
/** A ball lit from the upper west: how light it is at (u, v) across it. */
const ball = (u: number, v: number) =>
  Math.sqrt(Math.max(0, 1 - (u * u * 0.86 + v * v * 0.8))) * 0.62 -
  u * 0.36 -
  v * 0.42 -
  0.34;

/** The meat: gold, folded from the tip down, browned where it stands out. */
function meatAt(px: number, py: number, n: Nut, light: PeaksLight): RGB {
  const u = (px - n.x) / n.r,
    v = (py - n.y) / n.r;
  const wide = 0.4 + Math.sqrt(Math.max(0, 1 - v * v)) * 0.6;
  const fold = Math.abs(fbm((u / wide) * 3.1 + 7, v * 0.9, 84, 3) - 0.5);
  const crease = clamp01(1 - fold * 11);
  const k = ball(u, v) * 1.5 + 0.2 - crease * 0.34;
  const toast = clamp01((fbm(px / 17, py / 13, 85, 3) - 0.55) * 5) * 0.4;
  const col = mix(mix(MEAT, MEAT_LIT, clamp01(k + 0.3)), hex("#b8672c"), toast);
  return aired(light, col, k * 0.8);
}
function shellAt(px: number, py: number, n: Nut, light: PeaksLight): RGB {
  const u = (px - n.x) / n.r,
    v = (py - n.y) / n.r;
  const bulge = Math.sqrt(Math.max(0, 1 - (u * u * 0.86 + v * v * 0.8)));
  const k = ball(u, v);
  // Fine streaks from its tip to its foot; charred where it lay on the coals.
  const streak =
    (fbm((u / (0.42 + bulge * 0.6)) * 9, v * 1.2, 81, 3) - 0.5) * 0.34;
  const char = clamp01((fbm(px / 20, py / 20, 82, 3) - 0.6) * 7) * 0.5;
  // Its pale foot, where it sat in the burr.
  const seat = clamp01((v - 0.4 - (1 - u * u) * 0.06) * 16);
  return mix(
    aired(light, SHELL, k + streak - char),
    aired(light, PEAKS.waxShade, k + 0.1),
    seat,
  );
}

const NUT_AT: Nut = { x: 100, y: 112, r: 76 };
const NUT_BOX = { x: 0, y: 0, w: NUT.w, h: NUT.h } as const;
const shellOf =
  (light: PeaksLight) =>
  (px: number, py: number): [number, number, number, number] => [
    ...shellAt(px, py, NUT_AT, light),
    255,
  ];

/** One as it fell: whole, its shell shining. */
function wholeNut(c: Ctx, light: PeaksLight) {
  const { x, y, r } = NUT_AT;
  nutShape(c, NUT_AT);
  grain(c, NUT_BOX, 0.7, shellOf(light));
  nutShape(c, NUT_AT);
  ink(c, 3.2, 0.9);
  glint(
    c,
    [x - r * 0.76, y - r * 0.02],
    [x - r * 0.76, y - r * 0.44],
    [x - r * 0.42, y - r * 0.72],
    5.6,
    0.5,
  );
  // Its tip: a tuft.
  for (const dx of [-5, 0, 6]) {
    c.beginPath();
    c.moveTo(x + 2, y - r * 1.1);
    c.lineTo(x + 2 + dx, y - r * 1.23);
    ink(c, 2.4, 0.85);
  }
}

/** Roasted, and half out of its shell. */
function roasted(c: Ctx, light: PeaksLight) {
  const { x, y, r } = NUT_AT;
  const inner: Nut = { x, y: y - 3, r: r * 0.93 };
  nutShape(c, inner);
  grain(c, NUT_BOX, 0.7, (px, py) => [...meatAt(px, py, inner, light), 255]);
  nutShape(c, inner);
  ink(c, 2.8, 0.88);
  // The shell is left on it as a cup, its torn edge standing off the meat.
  const tear = (px: number) =>
    y - r * 0.06 + ((px - x) / r) * 9 + (fbm(px / 13, 4, 86, 3) - 0.5) * 34;
  const edge: [number, number][] = [];
  for (let px = x - r * 1.08; px <= x + r * 1.08; px += 3)
    edge.push([px, tear(px)]);
  const cup = () =>
    trace(c, [...edge, [x + r * 1.2, NUT.h], [x - r * 1.2, NUT.h]]);
  c.save();
  nutShape(c, NUT_AT);
  c.clip();
  // Its shade up on the meat, then the pale thickness of the shell.
  c.save();
  c.translate(3, -8);
  cup();
  c.fillStyle = css(SHELL, 0.42);
  c.fill();
  c.restore();
  c.save();
  c.translate(0, -4);
  cup();
  c.fillStyle = css(aired(light, SKIN, 0.24));
  c.fill();
  ink(c, 1.6, 0.75);
  c.restore();
  cup();
  grain(c, NUT_BOX, 0.7, shellOf(light));
  c.restore();
  c.save();
  c.beginPath();
  c.rect(0, 0, NUT.w, NUT.h);
  trace(c, [
    ...edge.map(([a, b]): [number, number] => [a, b - 4]),
    [NUT.w, NUT.h],
    [0, NUT.h],
  ]);
  c.clip();
  nutShape(c, NUT_AT);
  ink(c, 3.2, 0.9);
  c.restore();
  glint(
    c,
    [x - r * 0.62, y - r * 0.16],
    [x - r * 0.56, y - r * 0.5],
    [x - r * 0.3, y - r * 0.72],
    5,
    0.62,
  );
  glint(
    c,
    [x - r * 0.84, y + r * 0.12],
    [x - r * 0.84, y + r * 0.26],
    [x - r * 0.74, y + r * 0.38],
    4.4,
    0.5,
  );
}

// ── the oldest lantern ──

const OLD = { w: 220, h: 300 } as const;
/**
 * The oldest on the wall, made by small paws: the others' shape, smaller, its
 * paper gone brown, and patched. Hung from (x, y), as paperLantern is.
 */
const oldPaper: typeof paperLantern = (c, x, y, s, seed, light) => {
  paperLantern(c, x, y, s, seed, { ...light, sun: PEAKS.paperShade });
  // Years of weather: brown from the top and the foot in.
  c.save();
  c.globalCompositeOperation = "source-atop";
  for (const [cy, a] of [
    [y + s * 0.2, 0.34],
    [y + s * 0.86, 0.4],
  ])
    bloom(c, x, cy, s * 0.42, s * 0.16, hex("#6f4326"), a);
  for (let i = 0; i < 9; i++)
    bloom(
      c,
      x + (hash01(i, 91) - 0.5) * s * 0.5,
      y + s * (0.26 + hash01(i, 92) * 0.5),
      s * (0.02 + hash01(i, 93) * 0.04),
      s * (0.016 + hash01(i, 94) * 0.03),
      hex("#7b4a2a"),
      0.34,
    );
  c.restore();
  // A patch, pasted on crooked and stitched for good measure.
  const patch: [number, number][] = [
    [x + s * 0.045, y + s * 0.36],
    [x + s * 0.21, y + s * 0.335],
    [x + s * 0.225, y + s * 0.5],
    [x + s * 0.06, y + s * 0.52],
  ];
  trace(
    c,
    patch.map(([px, py]) => [px + 2.4, py + 3]),
  );
  c.fillStyle = css(PEAKS.basaltDeep, 0.32);
  c.fill();
  trace(c, patch);
  const cloth = mix(PEAKS.paper, PEAKS.cord, 0.38);
  grain(
    c,
    { x: x, y: y + s * 0.3, w: s * 0.26, h: s * 0.26 },
    0.9,
    (px, py) => [
      ...aired(
        light,
        cloth,
        0.16 - ((px - x) / s) * 0.9 + (fbm(px / 4, py / 4, 95, 2) - 0.5) * 0.26,
      ),
      255,
    ],
  );
  trace(c, patch);
  ink(c, 1.7, 0.75);
  patch.forEach((p, i) => {
    const q = patch[(i + 1) % 4];
    for (const t of [0.25, 0.55, 0.85]) {
      const px = p[0] + (q[0] - p[0]) * t,
        py = p[1] + (q[1] - p[1]) * t;
      const nx = -(q[1] - p[1]),
        ny = q[0] - p[0];
      const k = 5 / Math.hypot(nx, ny);
      c.beginPath();
      c.moveTo(px - nx * k, py - ny * k);
      c.lineTo(px + nx * k, py + ny * k);
      ink(c, 2, 0.8);
    }
  });
};
const OLD_SEED = 901;

/** Its cord broke once: a knot, its two ends sticking out. */
function mendedCord(c: Ctx, x: number, ky: number, light: PeaksLight) {
  for (const e of [-1, 1]) {
    c.beginPath();
    c.moveTo(x, ky);
    c.quadraticCurveTo(x + e * 9, ky - 5, x + e * 13, ky + 4);
    c.lineCap = "round";
    ink(c, 4.4, 0.85);
    c.lineWidth = pen(2.6);
    c.strokeStyle = css(aired(light, PEAKS.cord, 0.24));
    c.stroke();
  }
  c.beginPath();
  c.ellipse(x, ky, 6, 5, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.cord, 0.2));
  c.fill();
  ink(c, 1.8, 0.85);
}

/** Up in the night: lit, and a little crooked. */
function oldLanternLit(c: Ctx, light: PeaksLight) {
  const x = OLD.w / 2,
    y = 26,
    s = 222;
  bloom(c, x, 160, 106, 134, PEAKS.lava, 0.45);
  c.save();
  c.translate(x, y);
  c.rotate(-0.045);
  c.translate(-x, -y);
  oldPaper(c, x, y, s, OLD_SEED, light);
  mendedCord(c, x, y + s * 0.07, light);
  flameWithin(c, x);
  c.restore();
}

/** Near the size it is shown: shrunk far, its thin outline would break up. */
const OLD_STOOD = { w: 160, h: 204 } as const;
/** Taken down: stood on the ground, its shade under it and to the east. */
function oldLanternStood(c: Ctx, light: PeaksLight) {
  const x = OLD_STOOD.w / 2,
    foot = 170,
    s = 150;
  standingLantern(c, x, foot, s, OLD_SEED, light, oldPaper);
  c.save();
  c.globalCompositeOperation = "destination-over";
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + 9, foot - 1, 45, 7, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.7,
    3,
  );
  c.restore();
}

export const FESTIVAL_GIFTS_SET = {
  id: "festival-gifts",
  pictures: {
    "festival-bowl": { ...BOWL, paint: (c) => bowl(c, DUSK) },
    "festival-chestnut": { ...NUT, paint: (c) => wholeNut(c, DUSK) },
    "festival-chestnut-roasted": { ...NUT, paint: (c) => roasted(c, DUSK) },
    "festival-lantern-old-stood": {
      ...OLD_STOOD,
      paint: (c) => oldLanternStood(c, DAWN),
    },
    "festival-lantern-old-lit": {
      ...OLD,
      paint: (c) => oldLanternLit(c, NIGHT),
    },
  },
} satisfies ScenerySet;
