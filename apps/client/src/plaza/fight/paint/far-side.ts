/**
 * The far side of the pond: sky, hazy hills, the woods round the Plaza, the
 * meadow with its trees, bushes, fence and boulders, and the bank's
 * cobbles and cattails at the water. One plan per direction shown to the
 * owner (docs/review/fishing-scene).
 */
import { cumulus, ridge, ridgeAt } from "../../../lobby-dens/scenery";
import { bush, canopy, pine, rock, trunk } from "../../paint/greenery";
import { HY, LAMPS, LAMP_H, VIEW } from "../scene-frame";
import {
  at,
  blob,
  castShade,
  clamp01,
  css,
  far,
  fbm,
  grain,
  hex,
  ink,
  inkCss,
  mix,
  rng,
  texture,
  tone,
  type Ctx,
  type RGB,
  type RGBA,
} from "./brush";
import { POND } from "./palette";
import { cattails, cobble, daisy, fence, tuft } from "./shore-things";

const W = VIEW.w;

/** The sky by day: blue overhead paling to the haze, combed high wisps. */
export function daySky(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY);
  g.addColorStop(0, POND.zenith);
  g.addColorStop(0.5, POND.skyMid);
  g.addColorStop(1, POND.skyLow);
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY);
  const r = rng(41);
  for (let i = 0; i < 12; i++) {
    const x = r() * W,
      y = r() * HY * 0.5,
      len = 160 + r() * 260;
    for (let k = 0; k < 12; k++)
      blob(
        c,
        x + (k / 11) * len,
        y - k * 1.4,
        34 + r() * 40,
        3 + r() * 4,
        [255, 252, 244],
        0.16,
      );
  }
  texture(c, 0, 0, W, HY, 8, (x, y) => [
    255,
    250,
    240,
    Math.max(0, fbm(x / 300, y / 90, 3, 3) - 0.5) * 60,
  ]);
}

/** The sky by night: navy to a paler blue over the hills, stars in drifts. */
export function nightSky(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY);
  g.addColorStop(0, "#0b1740");
  g.addColorStop(0.55, "#1c3168");
  g.addColorStop(1, "#3f5f98");
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY);
  // The Milky Way's faint drift.
  texture(c, 0, 0, W, HY, 6, (x, y) => {
    const band = Math.exp(-(((y - 60 - (x - W / 2) * 0.05) / 70) ** 2));
    return [
      170,
      190,
      255,
      Math.max(0, fbm(x / 260, y / 70, 8, 4) - 0.3) * band * 90,
    ];
  });
  const r = rng(17);
  for (let i = 0; i < 420; i++) {
    const y = r() ** 1.4 * HY * 0.72,
      s = r() < 0.08 ? 1.9 : 0.6 + r() * 0.7,
      a = (0.35 + r() * 0.6) * (1 - y / HY);
    c.fillStyle = css(r() < 0.25 ? [255, 236, 206] : [226, 236, 255], a);
    c.beginPath();
    c.arc(r() * W, y, s, 0, 7);
    c.fill();
  }
}

/** The cotton clouds, a picture of their own that drifts over the sky. */
export function clouds(c: Ctx, w: number, h: number) {
  const list: [number, number, number][] = [
    [0.09, 0.56, 34],
    [0.29, 0.36, 24],
    [0.46, 0.62, 40],
    [0.67, 0.4, 28],
    [0.87, 0.6, 36],
  ];
  list.forEach(([fx, fy, s], i) =>
    cumulus(c, fx * w, fy * h, s, 700 + i * 31, {
      lit: hex("#fffdf6"),
      shade: hex("#d9e0ee"),
      belly: hex("#c4bcd2"),
    }),
  );
}

/** One wooded hill range: its slopes lit from the left, its foot in haze. */
function hills(
  c: Ctx,
  base: number,
  amp: number,
  freq: number,
  seed: number,
  col: RGB,
  haze: number,
  trees: number,
) {
  ridge(c, 0, W, HY, base, amp, freq, seed, css(col));
  // The outline again as the clip for its woods.
  c.beginPath();
  c.moveTo(0, HY);
  for (let x = 0; x <= W; x += 3)
    c.lineTo(x, ridgeAt(x, base, amp, freq, seed));
  c.lineTo(W, HY);
  c.closePath();
  grain(c, { x: 0, y: base - amp, w: W, h: HY - base + amp }, 1.6, (x, y) => {
    const top = ridgeAt(x, base, amp, freq, seed),
      depth = clamp01((y - top) / (HY - base + amp * 0.4)),
      slope =
        ridgeAt(x - 14, base, amp, freq, seed) -
        ridgeAt(x + 14, base, amp, freq, seed),
      // Woods as clumps: lit on the crown, dark between.
      wood =
        fbm(x / trees, y / (trees * 0.7), seed + 4, 3) -
        fbm(
          (x + trees * 0.2) / trees,
          (y + trees * 0.24) / (trees * 0.7),
          seed + 4,
          3,
        ),
      fold = fbm(x / 130, y / 60 + x / 300, seed + 6, 3) - 0.5;
    const lit = tone(col, -slope * 0.012 + wood * 1.1 + fold * 0.5);
    return [...mix(lit, POND.haze, clamp01(haze + depth * 0.45)), 255] as RGBA;
  });
}

/** Where the meadow's top runs (its foot is the water). */
const meadowTop = (x: number) =>
  HY - 46 - (fbm(x / 420, 0.5, 12, 3) - 0.4) * 34;

/** The meadow sloping to the water: the Plaza's turf, foreshortened. */
function meadow(c: Ctx) {
  c.beginPath();
  c.moveTo(0, HY + 6);
  for (let x = 0; x <= W; x += 4) c.lineTo(x, meadowTop(x));
  c.lineTo(W, HY + 6);
  c.closePath();
  grain(c, { x: 0, y: HY - 90, w: W, h: 98 }, 1, (x, y) => {
    const d = clamp01((y - meadowTop(x)) / 50);
    const roll = fbm(x / 150, y / 20, 21, 3) - 0.5,
      clump = fbm(x / 9, y / 4, 23, 3) - 0.5;
    const light = 0.56 + roll * 1.1 + clump * 0.8 - d * 0.12;
    const col =
      light > 0.5
        ? mix(POND.grass, POND.grassLit, clamp01((light - 0.5) * 1.5))
        : mix(POND.grassDeep, POND.grass, clamp01(light * 2));
    return [...mix(col, POND.haze, 0.2 * (1 - d)), 255] as RGBA;
  });
}

type Tree = readonly [x: number, kind: string, size: number, up: number];
/** A direction's plan: its trees back to front, and how its bank runs. */
export interface FarPlan {
  hills: readonly (readonly [
    number,
    number,
    number,
    number,
    RGB,
    number,
    number,
  ])[];
  haze: number;
  trees: readonly Tree[];
  bushes: readonly (readonly [number, string, number, number])[];
  rocks: readonly (readonly [number, number, number])[];
  fence?: readonly [number, number];
  /** Cattails at the waterline: x and height. */
  reeds: readonly (readonly [number, number])[];
}

/** The far side as the Plaza's own pond, its trees and stones near. */
export const PLAZA_POND: FarPlan = {
  hills: [
    [150, 120, 420, 5, POND.hillFar, 0.42, 26],
    [196, 90, 300, 9, POND.hillNear, 0.26, 18],
  ],
  haze: 0.26,
  // x as painted (the picture is saved mirrored). In groves, not a row:
  // tall ones behind, small ones before them, open meadow between.
  trees: [
    // Behind, up the meadow.
    [60, "pine", 104, 30],
    [132, "pine", 82, 33],
    [446, "deep", 112, 31],
    [530, "pine", 96, 33],
    [774, "pine", 112, 32],
    [846, "pine", 84, 35],
    [1006, "deep", 104, 33],
    [1296, "pine", 92, 34],
    [1356, "pine", 114, 31],
    [1560, "deep", 118, 31],
    [1780, "pine", 100, 33],
    [1846, "pine", 78, 35],
    [2052, "deep", 110, 32],
    [2250, "pine", 108, 32],
    [2318, "pine", 84, 34],
    [2496, "pine", 100, 32],
    // Before them, nearer the water.
    [10, "green", 158, 13],
    [214, "lime", 116, 19],
    [352, "green", 150, 15],
    [622, "autumn", 158, 13],
    [716, "lime", 104, 21],
    [938, "green", 136, 17],
    [1236, "mint", 126, 18],
    [1444, "cherry", 156, 13],
    [1540, "green", 106, 21],
    [1716, "green", 146, 15],
    [1918, "autumn", 124, 18],
    [2136, "green", 160, 13],
    [2226, "mint", 108, 20],
    [2412, "lime", 138, 16],
    [2560, "green", 152, 14],
  ],
  bushes: [
    [430, "rose", 62, 5],
    [540, "green", 54, 8],
    [800, "flower", 66, 5],
    [1130, "mint", 60, 6],
    [1070, "green", 50, 9],
    [1340, "flower", 64, 5],
    [1626, "rose", 60, 6],
    [1806, "mint", 66, 5],
    [2030, "flower", 58, 6],
    [2330, "green", 64, 5],
    [120, "flower", 60, 5],
  ],
  rocks: [
    [1090, 46, 3],
    [1490, 34, 4],
    [2000, 42, 4],
    [290, 34, 5],
  ],
  fence: [900, 2110],
  reeds: [
    [90, 62],
    [560, 74],
    [604, 58],
    [1150, 64],
    [1620, 80],
    [1668, 62],
    [1712, 52],
    [2330, 70],
    [2370, 56],
  ],
};
/** The wild lake at the woods' edge: pines and birches in the morning mist. */
export const WOODS_LAKE: FarPlan = {
  hills: [
    [92, 170, 520, 31, hex("#8db0c4"), 0.46, 30],
    [150, 130, 360, 33, hex("#7aa39a"), 0.38, 22],
    [205, 80, 240, 35, hex("#5f8f6c"), 0.26, 16],
  ],
  haze: 0.4,
  trees: Array.from({ length: 46 }, (_, i): Tree => {
    const r = rng(i * 13 + 5);
    const x = (i / 45) * W + (r() - 0.5) * 40,
      open = Math.abs(x - 1180) < 260 ? 0.62 : 1,
      kind =
        r() < 0.66
          ? "pine"
          : r() < 0.6
            ? "deep"
            : r() < 0.6
              ? "autumn"
              : "lime";
    return [
      x,
      kind,
      (kind === "pine" ? 92 + r() * 48 : 96 + r() * 36) * open,
      8 + r() * 18,
    ];
  }),
  bushes: [
    [300, "green", 60, 5],
    [760, "deep", 58, 5],
    [1500, "green", 62, 5],
    [2080, "deep", 60, 5],
  ],
  rocks: [
    [520, 60, 2],
    [1010, 44, 3],
    [1300, 52, 2],
    [1880, 62, 2],
    [2300, 46, 3],
  ],
  reeds: Array.from(
    { length: 26 },
    (_, i) => [i * 100 + ((i * 37) % 60), 46 + ((i * 29) % 40)] as const,
  ),
};

/** A tree `w` wide with its foot at y 0. */
function tree(c: Ctx, kind: string, w: number, seed: number) {
  if (kind === "pine") return pine(c, w, seed);
  const h = w * 0.36;
  trunk(c, h + 10, kind === "lime" ? 1 : 0);
  at(c, 0, -h, 1, () => canopy(c, kind, w, seed));
}

/** Everything over the sky, down to the bank's stones in the water. */
export function land(c: Ctx, plan: FarPlan) {
  for (const h of plan.hills) hills(c, ...h);
  // The woods round the Plaza, a dense far row in the haze.
  far(c, 0.42 + plan.haze * 0.4, POND.haze, (s) => {
    const r = rng(77);
    for (let x = -20, i = 0; x < W + 20; x += 30 + r() * 26, i++)
      at(s, x, meadowTop(x) + 10, 0.42 + r() * 0.2, () =>
        tree(
          s,
          r() < 0.4 ? "pine" : r() < 0.6 ? "deep" : "green",
          110 + r() * 30,
          i % 9,
        ),
      );
  });
  meadow(c);
  if (plan.fence) fence(c, ...plan.fence, (x) => meadowTop(x) + 9, 17);
  const stand = plan.trees.map(([x, kind, w, up], i) => ({
    x,
    kind,
    w,
    y: HY - up,
    i,
  }));
  castShade(
    c,
    (s) => {
      for (const t of stand) {
        s.beginPath();
        s.ellipse(t.x, t.y + 1, t.w * 0.5, t.w * 0.07, 0, 0, 7);
        s.fill();
      }
      for (const [x, , w, up] of plan.bushes) {
        s.beginPath();
        s.ellipse(x, HY - up + 1, w * 0.55, w * 0.09, 0, 0, 7);
        s.fill();
      }
    },
    3,
    0.42,
  );
  // Back to front; the further up the bank, the more air before it.
  stand.sort((a, b) => a.y - b.y);
  for (const t of stand)
    far(c, clamp01((HY - t.y - 6) / 70) * (plan.haze * 2.2), POND.haze, (s) =>
      at(s, t.x, t.y, 1, () => tree(s, t.kind, t.w, 11 + t.i)),
    );
  for (const [x, w, up] of plan.rocks)
    at(c, x, HY - up, 1, () => rock(c, Math.round(x), w));
  for (const [x, kind, w, up] of plan.bushes)
    at(c, x, HY - up, 1, () => bush(c, kind, Math.round(x) % 23, w));
  for (const { x, y } of LAMPS) lampPost(c, W - x, y + LAMP_H * 0.8, LAMP_H);
  bank(c, plan);
}

/** One of the Plaza's lamps, its panes unlit: slate iron, a glass head. */
function lampPost(c: Ctx, x: number, base: number, h: number) {
  const iron = hex("#4a5068"),
    w = h * 0.045;
  const bar = (half: number, y0: number, y1: number, top = half) => {
    c.beginPath();
    c.moveTo(x - half, y0);
    c.lineTo(x - top, y1);
    c.lineTo(x + top, y1);
    c.lineTo(x + half, y0);
    c.closePath();
    const g = c.createLinearGradient(x - half, 0, x + half, 0);
    g.addColorStop(0, css(tone(iron, 0.3)));
    g.addColorStop(1, css(tone(iron, -0.45)));
    c.fillStyle = g;
    c.fill();
    ink(c, 1, 0.6);
  };
  bar(h * 0.085, base, base - h * 0.17, w);
  bar(w, base - h * 0.15, base - h * 0.7);
  // The glass, then its cap and finial.
  c.beginPath();
  c.moveTo(x - h * 0.06, base - h * 0.71);
  c.lineTo(x - h * 0.085, base - h * 0.89);
  c.lineTo(x + h * 0.085, base - h * 0.89);
  c.lineTo(x + h * 0.06, base - h * 0.71);
  c.closePath();
  c.fillStyle = "#ffe9b8";
  c.fill();
  ink(c, 1, 0.65);
  bar(h * 0.115, base - h * 0.88, base - h * 0.96, h * 0.035);
  bar(h * 0.018, base - h * 0.95, base - h);
}

/** The bank's edge: flowers, tufts, the pond's cobbles, cattails. */
function bank(c: Ctx, plan: FarPlan) {
  const r = rng(29);
  const petals = [
    hex("#fff8ee"),
    hex("#ffb3d1"),
    hex("#ffd65b"),
    hex("#cdb0ff"),
  ];
  for (let i = 0; i < 90; i++) {
    const x = r() * W;
    daisy(
      c,
      x,
      HY - 14 - r() * 22,
      2 + r() * 1.3,
      petals[Math.floor(x / 90) % 4],
    );
  }
  for (let i = 0; i < 150; i++)
    tuft(c, r() * W, HY - 4 - r() * 20, 8 + r() * 7, i, 7);
  // Two rows of cobbles: the back one between the front one's stones.
  for (const [row, lift] of [
    [0, 7],
    [1, 0],
  ] as const)
    for (let x = -10 - row * 9, i = row * 500; x < W + 20; i++) {
      const w = 17 + r() * 13;
      cobble(
        c,
        x + w / 2,
        HY + 5 - lift + r() * 3,
        w * 1.08,
        13 + r() * 9,
        i,
        1.1,
      );
      x += w * 0.94;
    }
  // Their wet feet: a dark line where the water laps.
  const wet = c.createLinearGradient(0, HY - 1, 0, HY + 9);
  wet.addColorStop(0, "rgba(24,44,44,0)");
  wet.addColorStop(1, "rgba(24,44,44,.62)");
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = wet;
  c.fillRect(0, HY - 1, W, 24);
  c.restore();
  for (let i = 0; i < 70; i++)
    tuft(c, r() * W, HY + 2 - r() * 5, 9 + r() * 8, 900 + i, 7);
  for (const [x, h] of plan.reeds)
    cattails(c, x, HY + 9, h * 0.85, h, Math.round(x), 15);
}

/**
 * The Plaza's blue rowboat, afloat by the far bank: its waterline at `y`,
 * its bow line running to a stake among the stones.
 */
export function rowboat(c: Ctx, x: number, y: number, k: number) {
  at(c, x, y, k, () => {
    // The stake and the slack line to it.
    c.beginPath();
    c.moveTo(-84, -4);
    c.lineTo(-82, -30);
    c.lineWidth = 6;
    c.lineCap = "round";
    c.strokeStyle = inkCss(0.8);
    c.stroke();
    c.lineWidth = 4;
    c.strokeStyle = css(POND.wood);
    c.stroke();
    c.beginPath();
    c.moveTo(-82, -24);
    c.quadraticCurveTo(-66, -8, -50, -17);
    c.lineWidth = 1.3;
    c.strokeStyle = "#e2cfa4";
    c.stroke();
    // Inside: the far wall, the two thwarts.
    c.beginPath();
    c.moveTo(-52, -20);
    c.quadraticCurveTo(0, -30, 56, -22);
    c.quadraticCurveTo(0, -5, -52, -20);
    c.closePath();
    c.fillStyle = css(POND.woodDeep);
    c.fill();
    ink(c, 1.4, 0.7);
    c.fillStyle = css(POND.woodLit);
    c.fillRect(-20, -21, 8, 9);
    c.fillRect(16, -21, 8, 9);
    // The hull, down to the water.
    c.beginPath();
    c.moveTo(-52, -20);
    c.quadraticCurveTo(0, -5, 56, -22);
    c.quadraticCurveTo(50, -4, 40, 0);
    c.lineTo(-38, 0);
    c.quadraticCurveTo(-48, -6, -52, -20);
    c.closePath();
    const g = c.createLinearGradient(-50, 0, 54, 0);
    g.addColorStop(0, "#7ba6ea");
    g.addColorStop(0.45, "#3f6fc0");
    g.addColorStop(1, "#24427c");
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    for (const d of [5, 10]) {
      c.beginPath();
      c.moveTo(-54, -20 + d);
      c.quadraticCurveTo(0, -5 + d, 56, -22 + d);
      c.lineWidth = 0.9;
      c.strokeStyle = "rgba(16,30,66,.55)";
      c.stroke();
    }
    c.fillStyle = "rgba(14,30,50,.45)";
    c.fillRect(-60, -3, 120, 4);
    c.restore();
    c.beginPath();
    c.moveTo(-52, -20);
    c.quadraticCurveTo(0, -5, 56, -22);
    c.lineWidth = 3.6;
    c.strokeStyle = inkCss(0.8);
    c.stroke();
    c.lineWidth = 2.4;
    c.strokeStyle = css(tone(POND.woodLit, 0.15));
    c.stroke();
  });
}
