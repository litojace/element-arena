/**
 * On top of the tallest of the Old Columns (chapter 1: Plan B). The land as
 * it is seen from up there (`heights-far`: the morning sky, the Vale spread
 * out below, the Coliseum's bowl right there, small roads and roofs), and
 * `column-top`, the capital they stand on, a thing a panel places, and tips.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hazed,
  ink,
  mix,
  pen,
  rng,
  tone,
  valueNoise,
  type Ctx,
} from "./brush";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { masonryAt, roundLight } from "./stonework";
import { farPlain, farRange, mesa } from "./vale-land";
import { cottage, pineTree } from "./vale-props";
import { horizonBank, skyDome, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** How big a thing on the ground is at height `y` of the frame. */
const near = (y: number) => 0.3 + ((y - HY) / (H - HY)) * 0.9;

/** The Vale from above: fields in patches, walls between them. */
function land(c: Ctx) {
  c.beginPath();
  c.rect(0, HY, W, H - HY);
  grain(c, { x: 0, y: HY, w: W, h: H - HY }, 1.5, (x, y) => {
    // The ground plane, seen low far off and steeper near.
    const depth = 150 / (y - HY + 26);
    const gx = ((x - W / 2) * depth) / 60,
      gz = depth * 9;
    const warp = fbm(gx * 0.5, gz * 0.5, 4, 3) * 1.6;
    const fx = gx * 0.42 + warp,
      fz = gz * 0.9 + warp * 0.7;
    const field = hash01(Math.floor(fx), Math.floor(fz) + 50);
    let col = mix(
      field > 0.62 ? VALE.grassGreen : field > 0.3 ? VALE.grass : VALE.hillFar,
      VALE.grassLit,
      0.3 + field * 0.2,
    );
    // Ploughed or combed by the wind, each its own way.
    col = tone(
      col,
      Math.sin((field > 0.5 ? gx * 40 : gz * 26) + warp * 9) * 0.05,
    );
    const edge = Math.min(
      ((fx % 1) + 1) % 1,
      1 - (((fx % 1) + 1) % 1),
      ((fz % 1) + 1) % 1,
      1 - (((fz % 1) + 1) % 1),
    );
    if (edge < 0.035) col = tone(col, -0.3);
    col = tone(col, (fbm(x / 26, y / 8, 5, 3) - 0.5) * 0.3);
    col = tone(col, (valueNoise(x / 2, y / 2, 6) - 0.5) * 0.12);
    return [...hazed(col, clamp01(0.62 - (y - HY) / 300), VALE.haze), 255];
  });
}

/** The road to the Coliseum's gate, winding away below. */
function road(c: Ctx) {
  const at = (t: number): [number, number, number] => {
    const y = H + 20 - (H + 20 - (HY + 232)) * t;
    const x = W * (0.36 + 0.22 * t) + Math.sin(t * 5.4) * 130 * (1 - t * 0.6);
    return [x, y, 62 * near(y) * (1 - t * 0.35)];
  };
  c.beginPath();
  for (let t = 0; t <= 1.001; t += 0.02) {
    const [x, y, half] = at(t);
    c.lineTo(x - half, y);
  }
  for (let t = 1; t >= 0; t -= 0.02) {
    const [x, y, half] = at(t);
    c.lineTo(x + half, y);
  }
  c.closePath();
  grain(c, { x: 0, y: HY, w: W, h: H - HY }, 1.5, (x, y) => [
    ...hazed(
      tone(VALE.roadLit, (fbm(x / 30, y / 9, 8, 3) - 0.5) * 0.3),
      clamp01(0.5 - (y - HY) / 380),
      VALE.haze,
    ),
    255,
  ]);
}

/** The Coliseum from above: its bowl of seats round the sand, its gate. */
const BOWL = {
  x: W * 0.585,
  y: HY + 118,
  rx: 460,
  ry: 108,
  wall: 112,
} as const;

function bowl(c: Ctx) {
  const { x, y, rx, ry, wall } = BOWL;
  const air = 0.12;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(
        x + 150,
        y + wall * 0.95,
        rx * 1.02,
        ry * 0.86,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    },
    14,
  );
  // Its outer wall, below the rim's near half.
  const outer = () => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI);
    c.lineTo(x - rx, y + wall * 0.62);
    c.ellipse(x, y + wall, rx * 0.985, ry * 0.9, 0, Math.PI, 0, true);
    c.closePath();
  };
  outer();
  grain(c, { x: x - rx, y, w: rx * 2, h: ry + wall + 4 }, 1.5, (tx, ty) => {
    const u = (tx - x) / rx;
    const rim = y + ry * Math.sqrt(Math.max(0, 1 - u * u));
    const v = (ty - rim) / wall;
    // Along the curve, so blocks and arches narrow toward the sides.
    const s = Math.asin(Math.max(-1, Math.min(1, u))) * rx;
    let col = masonryAt(s, ty - rim, {
      course: 14,
      block: 30,
      seed: 41,
      base: VALE.stone,
    });
    col = tone(col, roundLight(u) * 0.7 + 0.06);
    for (const [row, tall] of [
      [0.2, 0.26],
      [0.6, 0.3],
    ] as const) {
      const cell = ((((s / 62) % 1) + 1) % 1) - 0.5,
        h = (v - row) / tall;
      const wide = h < 0.35 ? Math.sqrt(Math.max(0, h / 0.35)) : 1;
      if (h > 0 && h < 1 && Math.abs(cell) < 0.24 * wide)
        col = mix(VALE.stoneDeep, [44, 30, 26], 0.5);
    }
    return [...hazed(col, air, VALE.haze), 255];
  });
  outer();
  ink(c, 2.2, 0.7);
  // The bowl: rows of seats stepping down to the sand.
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  grain(c, { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 }, 1.5, (tx, ty) => {
    const u = (tx - x) / rx,
      v = (ty - y) / ry;
    const d = Math.hypot(u, v);
    const row = (((d * 11) % 1) + 1) % 1;
    let col =
      d < 0.47
        ? tone(VALE.roadLit, (fbm(tx / 26, ty / 8, 43, 3) - 0.5) * 0.24)
        : tone(
            VALE.stone,
            (row < 0.4 ? 0.2 : -0.2) +
              (fbm(tx / 12, ty / 6, 44, 2) - 0.5) * 0.2,
          );
    // The sun is low: the west inside is in shade, the east lit.
    col = tone(col, u * 0.22 - 0.06 - (d > 0.47 && d < 0.52 ? 0.4 : 0));
    if (d > 0.95) col = tone(VALE.stone, 0.3);
    return [...hazed(col, air, VALE.haze), 255];
  });
  for (const k of [1, 0.95, 0.47]) {
    c.beginPath();
    c.ellipse(x, y, rx * k, ry * k, 0, 0, Math.PI * 2);
    ink(c, k === 1 ? 2.2 : 1.5, 0.6);
  }
  // Its great gate, at the front, shut.
  const gw = 44,
    gy = y + ry + wall * 0.88,
    gx = x - 30;
  c.beginPath();
  c.moveTo(gx - gw, gy);
  c.lineTo(gx - gw, gy - 38);
  c.arc(gx, gy - 38, gw, Math.PI, 0);
  c.lineTo(gx + gw, gy);
  c.closePath();
  c.fillStyle = css(hazed(VALE.wood, air, VALE.haze));
  c.fill();
  ink(c, 2, 0.8);
  c.beginPath();
  c.moveTo(gx, gy - 80);
  c.lineTo(gx, gy);
  ink(c, 1.6, 0.7);
  // Pennants round the rim.
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.06 + (i / 6) * 0.88);
    const px = x + Math.cos(a) * rx,
      py = y + Math.sin(a) * ry;
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px, py - 46);
    ink(c, 1.7, 0.75);
    c.beginPath();
    c.moveTo(px, py - 46);
    c.quadraticCurveTo(px + 18, py - 44, px + 33, py - 36);
    c.quadraticCurveTo(px + 18, py - 33, px, py - 27);
    c.closePath();
    c.fillStyle = css(i % 2 ? [255, 214, 91] : [78, 95, 136]);
    c.fill();
    ink(c, 1.3, 0.6);
  }
}

function far(c: Ctx) {
  skyDome(c);
  wisps(c);
  horizonBank(c);
  farRange(c);
  mesa(c, -60, W * 0.24, HY - 150, 13, 0.36);
  mesa(c, W * 0.76, W + 70, HY - 165, 18, 0.34);
  farPlain(c);
  land(c);
  road(c);
  const r = rng(27);
  // Pillarfoot's roofs behind it, and pines in stands, small from here.
  for (const [k, y, seed] of [
    [0.4, 62, 1],
    [0.424, 54, 2],
    [0.449, 66, 3],
    [0.378, 74, 4],
    [0.468, 58, 5],
    [0.415, 82, 6],
  ] as const)
    cottage(c, W * k, HY + y, 30 + y * 0.14, seed, 0.3);
  bowl(c);
  const stand = (x: number, y: number, n: number, seed: number) => {
    for (let i = 0; i < n; i++)
      pineTree(
        c,
        x + (i - n / 2) * 34 * near(y) + r() * 12,
        y + r() * 16,
        (54 + r() * 30) * near(y) * 1.5,
        seed + i,
        clamp01(0.4 - (y - HY) / 700),
      );
  };
  stand(W * 0.2, HY + 96, 7, 10);
  stand(W * 0.29, HY + 178, 5, 30);
  stand(W * 0.8, HY + 130, 8, 50);
  stand(W * 0.74, HY + 236, 5, 70);
  stand(W * 0.17, HY + 280, 6, 90);
  bloom(c, 0, HY, W * 0.3, H * 0.3, VALE.sunGlow, 0.3);
}

const TOP = { w: 1900, h: 640 } as const;

/** The capital: a great round slab seen a little from above, its shaft. */
function columnTop(c: Ctx) {
  const x = TOP.w / 2,
    rx = 860,
    ry = 92,
    y = 118,
    thick = 118;
  // The fluted shaft below, going down out of the frame.
  const shaft = 560;
  c.beginPath();
  c.moveTo(x - shaft, y + thick);
  c.lineTo(x + shaft, y + thick);
  c.lineTo(x + shaft * 1.02, TOP.h);
  c.lineTo(x - shaft * 1.02, TOP.h);
  c.closePath();
  grain(c, { x: x - 600, y: y + thick, w: 1200, h: TOP.h }, 1.5, (tx, ty) => {
    const u = (tx - x) / (shaft * 1.02);
    const turn = Math.asin(Math.max(-1, Math.min(1, u)));
    const flute = Math.cos(turn * 17);
    let col = tone(VALE.stone, roundLight(u) * 0.95 + flute * 0.2);
    col = tone(col, (fbm(tx / 28, ty / 40, 52, 3) - 0.5) * 0.36);
    // The slab's shade across its top.
    col = tone(col, -0.42 * clamp01(1 - (ty - y - thick - ry * 0.7) / 90));
    col = mix(
      col,
      VALE.moss,
      clamp01((fbm(tx / 60, ty / 80, 53, 3) - 0.6) * 5) * 0.45,
    );
    return [...col, 255];
  });
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + d * shaft, y + thick + 40);
    c.lineTo(x + d * shaft * 1.02, TOP.h);
    ink(c, 3, 0.85);
  }
  // The slab's side: carved with one band, chipped, mossed on the shady end.
  const side = () => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI);
    c.lineTo(x - rx * 0.97, y + thick * 0.8);
    c.ellipse(x, y + thick * 0.8, rx * 0.97, ry, 0, Math.PI, 0, true);
    c.closePath();
  };
  side();
  grain(c, { x: x - rx, y, w: rx * 2, h: thick + ry }, 1.5, (tx, ty) => {
    const u = (tx - x) / rx;
    const v = (ty - y - ry * Math.sqrt(Math.max(0, 1 - u * u))) / (thick * 0.8);
    let col = tone(VALE.stone, roundLight(u) * 0.8 + 0.04);
    if (v > 0.34 && v < 0.42) col = tone(col, -0.4);
    else if (v >= 0.42 && v < 0.47) col = tone(col, 0.24);
    if (v < 0.07) col = tone(col, 0.2);
    col = tone(col, (fbm(tx / 34, ty / 22, 54, 4) - 0.5) * 0.42);
    const damp = clamp01((fbm(tx / 70, ty / 40, 55, 3) - 0.56) * 6);
    return [...mix(col, VALE.moss, damp * 0.6), 255];
  });
  side();
  ink(c, 3, 0.85);
  // Its top, worn, grass in the cracks.
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  grain(c, { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 }, 1.5, (tx, ty) => {
    let col = tone(VALE.stone, 0.24 - ((tx - x) / rx) * 0.12);
    col = tone(col, (fbm(tx / 90, ty / 16, 56, 4) - 0.5) * 0.36);
    col = tone(col, (valueNoise(tx / 2, ty / 2, 57) - 0.5) * 0.14);
    const crack = 1 - Math.abs(2 * fbm(tx / 150, ty / 34, 58, 3) - 1);
    if (crack > 0.975) col = mix(col, tone(VALE.stoneDeep, -0.1), 0.6);
    return [...col, 255];
  });
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ink(c, 2.8, 0.8);
  const r = rng(59);
  for (let i = 0; i < 60; i++) {
    // Tufts at its rim, away from their feet.
    const a = (i % 2 ? 0 : Math.PI) + (r() - 0.5) * 1.3;
    const gx = x + Math.cos(a) * rx * 0.96,
      gy = y + Math.sin(a) * ry * 0.96,
      len = 16 + r() * 24;
    c.beginPath();
    c.moveTo(gx, gy);
    c.quadraticCurveTo(
      gx + 2,
      gy - len * 0.6,
      gx + (r() - 0.35) * 20,
      gy - len,
    );
    c.lineWidth = pen(5);
    c.strokeStyle = css(tone(r() < 0.5 ? VALE.grassGreen : VALE.grass, -0.1));
    c.lineCap = "round";
    c.stroke();
  }
}

export const HEIGHTS_SET = {
  id: "heights",
  pictures: {
    "heights-far": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: far },
    "column-top": { ...TOP, scale: DEN_SCALE, paint: columnTop },
  },
} satisfies ScenerySet;
