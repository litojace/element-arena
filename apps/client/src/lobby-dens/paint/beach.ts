/**
 * Beach Hut, painted (docs/lobby-dens.md, "Painted layers"): the sea
 * through its window (owner, 8 Dec: paint every den's scenery like the
 * Clubhouse's). A warm late sky over a low sun, its gold track on the
 * water, a far island in the haze, the sea deepening toward you, and cotton clouds that cross. The boat, the sea's swell, the
 * palm islet, the crab, the gulls and the shore stay drawn over it.
 */
import {
  BEACH_BOAT,
  BEACH_CLOUD,
  BEACH_CRAB,
  BEACH_CROWN,
  BEACH_GULLS,
  BEACH_ISLE,
  BEACH_PALM,
  BEACH_SHORE,
  BEACH_SWELL,
  BEACH_VIEW,
  SEA_MOMENTS,
} from "../dens/beach";
import { ceilingRect } from "../ceilings/geometry";
import { beachCeiling } from "../ceilings/beach";
import { smoothstep } from "../../animation/fade-curves";
import { faceLight, hump } from "../../water/waves";
import type { DenPaint } from "../paint-kit";
import {
  blob,
  cumulus,
  fbm,
  hex,
  sky,
  sun,
  texture,
  type Ctx,
} from "../scenery";

const HORIZON = 110;

function view(c: Ctx) {
  const { x, y, w, h } = BEACH_VIEW;
  sky(c, x, y, w, HORIZON + 2, [
    [0, "#3f8fd0"],
    [0.55, "#86c4ea"],
    [0.85, "#f4e3c0"],
    [1, "#ffd9a8"],
  ]);
  sun(c, 262, 70, 20, "#ffe9b0", "#fff8de");
  cumulus(c, 92, 64, 10, 3, { belly: hex("#e6c6b4") });
  // The far island, low and hazy under the sun: soft hills, a few palms.
  c.beginPath();
  c.moveTo(196, HORIZON + 0.5);
  c.bezierCurveTo(206, 104, 216, 101, 228, 102);
  c.bezierCurveTo(238, 96, 252, 95, 262, 100);
  c.bezierCurveTo(274, 98, 290, 101, 304, HORIZON + 0.5);
  c.closePath();
  c.fillStyle = "#93b5c0";
  c.fill();
  c.beginPath();
  c.moveTo(204, HORIZON + 0.5);
  c.bezierCurveTo(222, 105, 270, 104, 300, HORIZON + 0.5);
  c.closePath();
  c.fillStyle = "rgba(244,227,192,.55)";
  c.fill();
  for (const [px, ph, lean] of [
    [226, 9, -0.2],
    [233, 7, 0.15],
    [276, 8, 0.1],
  ] as const) {
    c.strokeStyle = "#7f9fab";
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(px, 103);
    c.quadraticCurveTo(px + lean * 4, 103 - ph / 2, px + lean * 6, 103 - ph);
    c.stroke();
    c.fillStyle = "#7f9fab";
    for (let k = 0; k < 5; k++) {
      c.save();
      c.translate(px + lean * 6, 103 - ph);
      c.rotate(-2.6 + k * 0.9);
      c.beginPath();
      c.ellipse(3, 0, 3.4, 0.9, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }
  sky(c, 186, 92, 130, 20, [
    [0, "rgba(255,226,180,0)"],
    [1, "rgba(255,226,180,.35)"],
  ]);
  // The sea: pale at the horizon, deep toward you, a faint grain.
  const sea = c.createLinearGradient(0, HORIZON, 0, h);
  sea.addColorStop(0, "#7fc8dc");
  sea.addColorStop(0.4, "#2f9ec4");
  sea.addColorStop(1, "#1a6f9e");
  c.fillStyle = sea;
  c.fillRect(x, HORIZON, w, h - HORIZON);
  texture(c, x, HORIZON, w, h - HORIZON, 1, (tx, ty) => {
    const d = (ty - HORIZON) / (h - HORIZON);
    const v = fbm(tx / (14 + d * 30), ty / (2 + d * 5), 61, 3) - 0.5;
    return v > 0
      ? [235, 250, 255, v * (30 + d * 16)]
      : [10, 50, 80, -v * (26 + d * 12)];
  });
  // The sun's track on the water, broken by the swells.
  texture(c, 200, HORIZON, 124, 80, 1, (tx, ty) => {
    const spread = 14 + (ty - HORIZON) * 0.55;
    const across = Math.max(0, 1 - Math.abs(tx - 262) / spread);
    const glint = fbm(tx / 3, ty / 1.2, 62, 2);
    const a =
      across * Math.max(0, glint - 0.48) * 900 * (1 - (ty - HORIZON) / 90);
    return [255, 236, 170, Math.min(150, a * 0.6)];
  });
  // A thin bright line where sea meets sky.
  c.fillStyle = "rgba(255,246,220,.6)";
  c.fillRect(x, HORIZON - 0.6, w, 1.2);
}

/** How high your eye stands over the sea: more, and the swell's rows lie
 * further apart. */
const EYE = 0.16;
/**
 * The sea's swell at one moment of its loop, 0..1: the game's water
 * (water/waves.ts) seen toward the horizon, fine far out and broad by the
 * shore, with the low sun's gold where its faces catch it. It thins out at
 * the horizon and before the shore.
 */
const swell = (moment: number) => (c: Ctx) => {
  const { x, y, w, h } = BEACH_SWELL;
  texture(c, x, y, w, h, 0.5, (tx, ty) => {
    const d = (ty - HORIZON) / h,
      near = 1 / (d + EYE),
      u = 0.5 + ((tx - 178) / 210) * near * 0.42,
      v = 1.35 * Math.log(d + EYE),
      light = faceLight(u, v, moment),
      there = smoothstep(0.02, 0.2, d) * (1 - smoothstep(0.86, 1, d));
    // The sun's path, wider toward you.
    const path = hump(tx - 262, 13 + d * 46) * (1 - d * 0.55);
    if (light > 0)
      return [
        232 + 23 * path,
        250 - 12 * path,
        255 - 85 * path,
        Math.min(235, light * there * (215 + 330 * path)),
      ];
    return [10, 62, 104, -light * there * 190];
  });
};

/** The palm islet's sand: lit dunes, a wet rim, a lace of foam. */
function isle(c: Ctx) {
  c.beginPath();
  c.moveTo(16, 118);
  c.bezierCurveTo(30, 92, 128, 90, 158, 118);
  c.closePath();
  const sand = c.createLinearGradient(40, 94, 120, 120);
  sand.addColorStop(0, "#fbe7b4");
  sand.addColorStop(1, "#d9b878");
  c.fillStyle = sand;
  c.fill();
  c.save();
  c.clip();
  texture(c, 16, 92, 142, 28, 0.75, (tx, ty) => {
    const v = fbm(tx / 3, ty / 3, 21, 2) - 0.5;
    return v > 0 ? [255, 250, 230, v * 80] : [150, 110, 60, -v * 70];
  });
  c.restore();
  blob(c, 87, 118, 74, 4, hex("#c8a868"), 0.6);
  c.strokeStyle = "rgba(255,255,255,.85)";
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(12, 119);
  c.quadraticCurveTo(87, 127, 162, 119);
  c.stroke();
  c.strokeStyle = "rgba(255,255,255,.4)";
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(20, 122);
  c.quadraticCurveTo(87, 129, 156, 122);
  c.stroke();
}

/** A coconut palm's ringed, curving trunk; it stands still. */
function palm(c: Ctx) {
  const trunk = (t: number): [number, number] => [
    18 * t * t * (3 - 2 * t),
    -68 * t,
  ];
  for (let i = 0; i < 14; i++) {
    const t0 = i / 14,
      t1 = (i + 1) / 14;
    const [x0, y0] = trunk(t0),
      [x1, y1] = trunk(t1);
    const wd = 4.2 - t0 * 1.6;
    c.beginPath();
    c.moveTo(x0 - wd, y0);
    c.lineTo(x1 - wd * 0.9, y1);
    c.lineTo(x1 + wd * 0.9, y1);
    c.lineTo(x0 + wd, y0);
    c.closePath();
    const g = c.createLinearGradient(x0 - wd, 0, x0 + wd, 0);
    g.addColorStop(0, "#b48a5a");
    g.addColorStop(1, "#6f4f30");
    c.fillStyle = g;
    c.fill();
    c.fillStyle = "rgba(60,40,22,.35)";
    c.fillRect(x1 - wd * 0.9, y1, wd * 1.8, 0.9);
  }
}

/** The palm's crown: fronds of fine leaflets and coconuts, which rustle. */
function crown(c: Ctx) {
  const top: [number, number] = [18, -68];
  const frond = (ang: number, len: number, droop: number, dark: boolean) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      // Fronds bow down on either side: left ones turn the other way.
      const a = ang + (Math.cos(ang) < 0 ? -droop : droop) * t * t;
      pts.push([
        top[0] + Math.cos(a) * len * t,
        top[1] + Math.sin(a) * len * t + droop * 14 * t * t,
      ]);
    }
    c.strokeStyle = dark ? "#2f6a2c" : "#4f9a3c";
    c.lineWidth = 1.1;
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i],
        [qx, qy] = pts[i - 1];
      const nx = -(py - qy),
        ny = px - qx;
      const nl = Math.hypot(nx, ny) || 1;
      const l = 9 * Math.sin((i / pts.length) * Math.PI) + 2;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(px, py);
        c.quadraticCurveTo(
          px + (nx / nl) * l * side * 0.6 + (px - qx) * 0.4,
          py + (ny / nl) * l * side * 0.6 + 2,
          px + (nx / nl) * l * side + (px - qx) * 0.8,
          py + (ny / nl) * l * side + 4,
        );
        c.stroke();
      }
    }
    c.strokeStyle = dark ? "#3f5a2a" : "#6b8a3a";
    c.lineWidth = 1.4;
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.stroke();
  };
  for (const [a, l, d] of [
    [-2.6, 46, 0.9],
    [-0.5, 48, 0.9],
    [-1.6, 30, 0.3],
  ] as const)
    frond(a, l, d, true);
  for (const [a, l, d] of [
    [-3.0, 40, 1.1],
    [-0.1, 42, 1.1],
    [-2.1, 38, 0.6],
    [-1.0, 40, 0.6],
  ] as const)
    frond(a, l, d, false);
  for (const [cx, cy] of [
    [13, -63],
    [22, -62],
    [17.5, -59],
  ] as const) {
    c.beginPath();
    c.arc(cx, cy, 3.6, 0, Math.PI * 2);
    c.fillStyle = "#6a4322";
    c.fill();
    blob(c, cx - 1.2, cy - 1.2, 1.6, 1.4, [200, 150, 100], 0.7);
  }
}

/**
 * A gull standing on the sand, its feet at (x, y), facing left (f = 1) or
 * right (f = -1): white head and breast, grey back, dark wing tips, a yellow
 * bill with its red spot, pink-orange legs.
 */
function perchedGull(c: Ctx, x: number, y: number, f: number) {
  c.save();
  c.translate(x, y);
  c.scale(f, 1);
  blob(c, 0.5, 0.4, 5, 1.1, hex("#8a6a3a"), 0.35);
  c.strokeStyle = "#e08a5a";
  c.lineWidth = 0.9;
  c.lineCap = "round";
  for (const lx of [-1, 1.8]) {
    c.beginPath();
    c.moveTo(lx, -3.4);
    c.lineTo(lx, 0);
    c.lineTo(lx - 1.2, 0.2);
    c.stroke();
  }
  // Body: a white breast, the tail up behind.
  c.beginPath();
  c.moveTo(-5.5, -6.5);
  c.bezierCurveTo(-6, -2.5, -1, -2.2, 3, -3);
  c.lineTo(8, -5.6);
  c.lineTo(7.6, -6.6);
  c.bezierCurveTo(3, -8.8, -3, -9.2, -5.5, -6.5);
  c.closePath();
  const b = c.createLinearGradient(0, -9, 0, -2.5);
  b.addColorStop(0, "#ffffff");
  b.addColorStop(1, "#d9dee8");
  c.fillStyle = b;
  c.fill();
  // The folded wing: grey, black tips with a white dot.
  c.beginPath();
  c.moveTo(-3.6, -7.4);
  c.bezierCurveTo(0, -8.6, 4, -7.6, 8.4, -6);
  c.bezierCurveTo(5, -4.4, 0, -4.4, -3, -5.6);
  c.closePath();
  const w = c.createLinearGradient(-3, -8, 6, -5);
  w.addColorStop(0, "#a9b4c6");
  w.addColorStop(1, "#7f8ba0");
  c.fillStyle = w;
  c.fill();
  c.beginPath();
  c.moveTo(5.4, -6.9);
  c.lineTo(9, -5.9);
  c.lineTo(5.6, -5.2);
  c.closePath();
  c.fillStyle = "#2a2f3a";
  c.fill();
  blob(c, 7.2, -6, 0.6, 0.5, [255, 255, 255], 0.9);
  // Head and neck.
  c.beginPath();
  c.arc(-5, -10.2, 2.9, 0, Math.PI * 2);
  c.fillStyle = "#ffffff";
  c.fill();
  c.beginPath();
  c.moveTo(-7.4, -9.6);
  c.lineTo(-7.2, -6.4);
  c.lineTo(-3.4, -6.8);
  c.lineTo(-3, -9.4);
  c.closePath();
  c.fill();
  blob(c, -4.4, -9, 2, 1.4, hex("#c9d0dc"), 0.35);
  // Bill and eye.
  c.beginPath();
  c.moveTo(-7.6, -10.6);
  c.lineTo(-11.2, -10.1);
  c.lineTo(-10.6, -9.4);
  c.lineTo(-7.6, -9.4);
  c.closePath();
  c.fillStyle = "#f2c12e";
  c.fill();
  blob(c, -10, -9.7, 0.45, 0.4, hex("#d83a2a"), 0.9);
  c.beginPath();
  c.arc(-5.9, -10.8, 0.55, 0, Math.PI * 2);
  c.fillStyle = "#1a1a1f";
  c.fill();
  c.restore();
}

/**
 * A small wooden sailboat far out: a curved planked hull, a mast with a red
 * pennant, a cream mainsail and jib lit from the sun's side (right) with
 * soft folds and a gold band, its reflection and a little wake behind.
 */
function boat(c: Ctx) {
  // Reflection and wake first, on the water.
  c.save();
  c.globalAlpha = 0.28;
  c.fillStyle = "#6b4a2c";
  for (let i = 0; i < 4; i++) {
    const yy = 114 + i * 1.8;
    c.fillRect(-82 + i * 1.5 + (i % 2) * 1.2, yy, 36 - i * 4, 1);
  }
  c.fillStyle = "#fff8e8";
  for (let i = 0; i < 3; i++)
    c.fillRect(-60 + (i % 2) * 1.5, 116 + i * 2.2, 12 - i * 3, 0.9);
  c.restore();
  c.strokeStyle = "rgba(255,255,255,.75)";
  c.lineWidth = 0.9;
  c.lineCap = "round";
  for (const [x0, y0, len] of [
    [-88, 111.6, 14],
    [-92, 113.2, 18],
    [-86, 114.6, 10],
  ] as const) {
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(x0 - len / 2, y0 + 0.8, x0 - len, y0 + 0.2);
    c.stroke();
  }
  // Hull: a curved, planked wooden hull.
  c.beginPath();
  c.moveTo(-87, 103);
  c.lineTo(-39, 103);
  c.bezierCurveTo(-41, 109, -46, 112.5, -52, 113);
  c.lineTo(-76, 113);
  c.bezierCurveTo(-82, 112, -86, 108, -87, 103);
  c.closePath();
  const h = c.createLinearGradient(0, 103, 0, 113);
  h.addColorStop(0, "#c0824a");
  h.addColorStop(0.5, "#9a5f32");
  h.addColorStop(1, "#6a3f22");
  c.fillStyle = h;
  c.fill();
  c.save();
  c.clip();
  c.strokeStyle = "rgba(60,32,14,.55)";
  c.lineWidth = 0.6;
  for (const py of [106, 108.6, 111]) {
    c.beginPath();
    c.moveTo(-88, py);
    c.quadraticCurveTo(-63, py + 1.2, -38, py - 0.6);
    c.stroke();
  }
  blob(c, -48, 106, 8, 3, hex("#f6c890"), 0.35);
  c.restore();
  c.fillStyle = "#e9d2a8";
  c.fillRect(-88, 102, 50, 1.6);
  c.fillStyle = "rgba(60,32,14,.6)";
  c.fillRect(-88, 103.4, 50, 0.5);
  // Mast and pennant.
  c.fillStyle = "#5a3a20";
  c.fillRect(-64.8, 66, 1.6, 37);
  c.beginPath();
  c.moveTo(-63.4, 66.2);
  c.quadraticCurveTo(-58, 67.2, -54.5, 68.4);
  c.quadraticCurveTo(-58, 69, -63.4, 70.4);
  c.closePath();
  c.fillStyle = "#e0453a";
  c.fill();
  // Mainsail (right of the mast) and jib (left), lit from the right.
  const sail = (
    pts: [number, number][],
    lit: [number, number],
    dark: [number, number],
  ) => {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    for (const [px, py] of pts.slice(3)) c.lineTo(px, py);
    c.closePath();
    const g = c.createLinearGradient(dark[0], dark[1], lit[0], lit[1]);
    g.addColorStop(0, "#e6dcc6");
    g.addColorStop(1, "#fffaf0");
    c.fillStyle = g;
    c.fill();
    return g;
  };
  sail(
    [
      [-62.6, 70],
      [-50, 84],
      [-38.5, 100.6],
      [-62.6, 100.6],
    ],
    [-40, 98],
    [-62, 80],
  );
  c.save();
  c.clip();
  c.fillStyle = "#f2c12e";
  c.fillRect(-63, 91, 26, 3.2);
  c.strokeStyle = "rgba(150,130,100,.35)";
  c.lineWidth = 0.7;
  for (const k of [0.35, 0.65]) {
    c.beginPath();
    c.moveTo(-62.6, 72 + k * 26);
    c.quadraticCurveTo(-52, 84 + k * 10, -42, 99);
    c.stroke();
  }
  c.restore();
  sail(
    [
      [-66, 73],
      [-74, 88],
      [-82, 100.6],
      [-66, 100.6],
    ],
    [-66, 90],
    [-80, 98],
  );
  c.strokeStyle = "rgba(60,40,20,.5)";
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(-64, 66.5);
  c.lineTo(-86, 103);
  c.stroke();
}

/** A little crab: a round shell lit on top, two claws, stalked eyes. */
function crab(c: Ctx) {
  c.strokeStyle = "#b8452a";
  c.lineWidth = 1.2;
  c.lineCap = "round";
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.moveTo(s * 6, 1 + k * 1.5);
      c.quadraticCurveTo(s * 11, -1 + k * 2, s * 13, 4 + k * 2);
      c.stroke();
    }
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(s * 6, -2);
    c.quadraticCurveTo(s * 10, -7, s * 11, -9);
    c.stroke();
    c.beginPath();
    c.ellipse(s * 12, -10, 3.2, 2.4, s * 0.5, 0, Math.PI * 2);
    c.fillStyle = "#e0573a";
    c.fill();
  }
  const g = c.createRadialGradient(-2, -3, 1, 0, 0, 9);
  g.addColorStop(0, "#ff8a5c");
  g.addColorStop(1, "#c7442a");
  c.beginPath();
  c.ellipse(0, 0, 8, 5.5, 0, 0, Math.PI * 2);
  c.fillStyle = g;
  c.fill();
  for (const s of [-1, 1]) {
    c.strokeStyle = "#c7442a";
    c.beginPath();
    c.moveTo(s * 2.5, -4);
    c.lineTo(s * 3, -7.5);
    c.stroke();
    c.beginPath();
    c.arc(s * 3, -8.4, 1.3, 0, Math.PI * 2);
    c.fillStyle = "#1a1a1f";
    c.fill();
  }
  blob(c, 0, 5.5, 9, 1.6, hex("#7a5a30"), 0.35);
}

/** The shore up close: warm sand, a wet edge, foam, a few shells. */
function shore(c: Ctx) {
  const { x, y, w, h } = BEACH_SHORE;
  c.beginPath();
  c.moveTo(0, 186);
  c.bezierCurveTo(40, 177, 92, 183, 140, 181);
  c.bezierCurveTo(200, 179, 280, 176, 356, 181);
  c.lineTo(356, y + h);
  c.lineTo(0, y + h);
  c.closePath();
  const g = c.createLinearGradient(0, 178, 0, y + h);
  g.addColorStop(0, "#d8bb82");
  g.addColorStop(0.25, "#f2dca6");
  g.addColorStop(1, "#e8cc8c");
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  texture(c, x, y, w, h, 0.75, (tx, ty) => {
    const v =
      fbm(tx / 2.5, ty / 2.5, 41, 2) -
      0.5 +
      (fbm(tx / 30, ty / 8, 42, 2) - 0.5) * 0.6;
    return v > 0 ? [255, 248, 225, v * 90] : [140, 100, 50, -v * 80];
  });
  c.restore();
  c.strokeStyle = "rgba(255,255,255,.9)";
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(0, 184);
  c.bezierCurveTo(40, 175, 92, 181, 140, 179);
  c.bezierCurveTo(200, 177, 280, 174, 356, 179);
  c.stroke();
  for (const [sx, sy] of [
    [64, 195],
    [214, 196],
    [302, 199],
  ] as const) {
    blob(c, sx, sy, 3, 2, hex("#f8e8e0"), 0.95);
    blob(c, sx + 0.8, sy + 0.8, 3, 1.4, hex("#b89060"), 0.35);
  }
}

const BEACH: DenPaint = {
  ceiling: { ...ceilingRect("beach"), dense: 1.25, paint: beachCeiling },
  view: { ...BEACH_VIEW, dense: 2, paint: view },
  ...Object.fromEntries(
    Array.from({ length: SEA_MOMENTS }, (_, i) => [
      `swell-${i}`,
      { ...BEACH_SWELL, dense: 2, paint: swell(i / SEA_MOMENTS) },
    ]),
  ),
  isle: { ...BEACH_ISLE, dense: 2, paint: isle },
  palm: { ...BEACH_PALM, dense: 2, paint: palm },
  crown: { ...BEACH_CROWN, dense: 2, paint: crown },
  crab: { ...BEACH_CRAB, dense: 3, paint: crab },
  gulls: {
    ...BEACH_GULLS,
    dense: 4,
    paint: (c) => {
      perchedGull(c, 116, 100.8, 1);
      perchedGull(c, 134, 105.4, -1);
    },
  },
  boat: { ...BEACH_BOAT, dense: 3, paint: boat },
  shore: { ...BEACH_SHORE, dense: 2, paint: shore },
  cloud: {
    ...BEACH_CLOUD,
    dense: 1.5,
    paint: (c) => cumulus(c, 50, 18, 24, 11),
  },
};
export default BEACH;
