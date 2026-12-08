/**
 * Beach Hut, painted (docs/lobby-dens.md, "Painted layers"): the sea
 * through its window (owner, 8 Dec: paint every den's scenery like the
 * Clubhouse's). A warm late sky over a low sun, its gold track on the
 * water, a far island in the haze, the sea deepening toward you with soft
 * swells, and cotton clouds that cross. The boat, the waves' crests, the
 * palm islet, the crab, the gulls and the shore stay drawn over it.
 */
import {
  BEACH_CLOUD,
  BEACH_CRAB,
  BEACH_CROWN,
  BEACH_FOAM,
  BEACH_GULLS,
  BEACH_ISLE,
  BEACH_PALM,
  BEACH_SHORE,
  BEACH_VIEW,
} from "../dens/beach";
import type { DenPaint } from "../paint-kit";
import {
  blob,
  cumulus,
  fbm,
  gull,
  hex,
  loopNoise,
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
  // The sea: pale at the horizon, deep toward you, swells on noise.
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
      ? [235, 250, 255, v * (60 + d * 60)]
      : [10, 50, 80, -v * (50 + d * 40)];
  });
  // The sun's track on the water, broken by the swells.
  texture(c, 200, HORIZON, 124, 80, 1, (tx, ty) => {
    const spread = 14 + (ty - HORIZON) * 0.55;
    const across = Math.max(0, 1 - Math.abs(tx - 262) / spread);
    const glint = fbm(tx / 3, ty / 1.2, 62, 2);
    const a =
      across * Math.max(0, glint - 0.48) * 900 * (1 - (ty - HORIZON) / 90);
    return [255, 236, 170, Math.min(230, a)];
  });
  // A thin bright line where sea meets sky.
  c.fillStyle = "rgba(255,246,220,.6)";
  c.fillRect(x, HORIZON - 0.6, w, 1.2);
}

/** Foam on the swells, repeating every 140 so the strip loops as it slides. */
function foam(c: Ctx) {
  const { x, y, w, h } = BEACH_FOAM;
  texture(c, x, y, w, h, 0.75, (tx, ty) => {
    let a = 0;
    for (const [row, amp] of [
      [126, 0.6],
      [146, 0.8],
      [170, 1],
    ] as const) {
      const crest = row + Math.sin((tx / 140) * Math.PI * 4) * 1.6 * amp;
      const d = Math.abs(ty - crest) / (1.2 + amp * 1.4);
      const broken = loopNoise(tx, row, 140, 3, 31 + row, 3);
      if (d < 1)
        a = Math.max(a, (1 - d) * Math.max(0, broken - 0.42) * 2.4 * amp);
    }
    return [250, 253, 255, Math.min(220, a * 255)];
  });
}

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
  view: { ...BEACH_VIEW, dense: 2, paint: view },
  foam: { ...BEACH_FOAM, dense: 2, paint: foam },
  isle: { ...BEACH_ISLE, dense: 2, paint: isle },
  palm: { ...BEACH_PALM, dense: 2, paint: palm },
  crown: { ...BEACH_CROWN, dense: 2, paint: crown },
  crab: { ...BEACH_CRAB, dense: 3, paint: crab },
  gulls: {
    ...BEACH_GULLS,
    dense: 3,
    paint: (c) => {
      gull(c, -34, 40, 0.5, 0.08);
      gull(c, -10, 27, 0.4, -0.06);
    },
  },
  shore: { ...BEACH_SHORE, dense: 2, paint: shore },
  cloud: {
    ...BEACH_CLOUD,
    dense: 1.5,
    paint: (c) => cumulus(c, 50, 18, 24, 11),
  },
};
export default BEACH;
