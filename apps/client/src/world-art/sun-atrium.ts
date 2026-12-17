/**
 * Prismell's Sun Atrium: cream marble slabs with gold seams under a low,
 * carved white marble kerb; beyond it the atrium hall, a warm opus-sectile
 * floor between rows of fluted Ionic columns under a glass roof, with potted
 * palms, crystal statues, fountains, hanging baskets, a reflecting rill, a
 * back wall of sunburst stained glass, sunbeams slanting in and prism glints
 * scattered about.
 *
 * The court stays calm and a little muted in the middle (Prismell's own
 * effects are bright prism colours and the warnings are white and cyan):
 * fine veining, a faint sun-ray fan under the skylight, the glass roof's
 * light, and the bolder mosaic, petals and cracks kept near the walls. The
 * mirrors, the inlaid rings and the tracks are drawn over it by
 * raid-prismatail-atrium.ts, so nothing here sits under them that could
 * read as solid.
 */
import {
  type Ctx,
  type Part,
  type RGB,
  type WorldPainter,
  W,
  H,
  WORLD,
  rng,
  hex,
  mix,
  css,
  ramp,
  clamp01,
  fbm,
  valueNoise,
  courtEdgeShadow,
  vignette,
  inGrown,
  withCourtClipStages,
} from "./kit";
import {
  SUN,
  ellipse,
  poly,
  shadowLayer,
  glow,
  blob,
  texture,
  textureStages,
  leaf,
  grade,
} from "./brush";

import {
  TAU,
  CREAM,
  VEIN,
  HALL,
  HVEIN,
  GOLD,
  MARBLE,
  PRISM,
  PETAL,
  SLAB,
  KERB,
  BAND0,
  hash,
  pick,
  lin,
  shade,
  box,
  boxShade,
  roundShade,
  rock,
  COL_H,
  column,
  columnShade,
  pottedPalm,
  pottedFern,
  crystalStatue,
  bench,
  benchShade,
  lamp,
  basket,
  planter,
  fountain,
  gardenPalm,
  bedGround,
  bedPlants,
  medallion,
  runner,
  lemonTree,
  VEIN_BLUE,
  VEIN_GOLD,
  KZ,
  BAND1,
  COL_R,
} from "./sun-atrium-parts";

const EDGE = hex("#4a3420");
// ───────────────────────────── the court ─────────────────────────────

/** The court's marble at world (x, y): one texel of its texture. */
function courtMarble(x: number, y: number): RGB {
  const i = Math.floor(x / SLAB),
    j = Math.floor(y / SLAB);
  const h = hash(i, j, 7),
    g = hash(i, j, 13);
  const dw = Math.min(x, W - x, y, H - y);
  // calm: 0.45 in the middle, 1 by the walls.
  const calm = 0.45 + 0.55 * clamp01(1 - dw / 240);
  const cloud = fbm(x / 240 + h * 31, y / 170 + g * 17, 41, 3);
  const fine = hash(Math.round(x * 0.6), Math.round(y * 0.6), 5);
  let col = ramp(
    CREAM,
    0.52 +
      (cloud - 0.5) * (0.3 + 0.35 * calm) +
      (h - 0.5) * 0.14 +
      (fine - 0.5) * 0.035,
  );
  // Veins: each slab cut at its own angle, so they break at the seams.
  const a = h * Math.PI;
  const ca = Math.cos(a),
    sa = Math.sin(a);
  const u = x * ca + y * sa,
    v = y * ca - x * sa;
  const warp = valueNoise(x / 90 + g * 7, y / 90, 43) * 0.6 + cloud * 0.4;
  let vein = 0;
  const s1 = Math.abs(Math.sin(u / 64 + warp * 2.6 + g * 9));
  if (s1 < 0.1)
    vein =
      (1 - s1 / 0.1) ** 2 * (0.25 + 0.75 * valueNoise(x / 110, y / 110, 44));
  const s2 = Math.abs(Math.sin((u * 0.35 + v) / 37 + warp * 1.8 + h * 5));
  if (s2 < 0.035)
    vein += (1 - s2 / 0.035) * 0.4 * valueNoise(x / 70, y / 70, 45 + i);
  if (vein > 0)
    col = mix(
      col,
      g < 0.3 ? VEIN_BLUE : VEIN,
      Math.min(0.55, vein * (0.2 + 0.32 * calm)),
    );
  // A gold thread in a few slabs, strongest near the walls.
  if (g > 0.8) {
    const s3 = Math.abs(Math.sin(u / 83 + warp * 3 + 2));
    if (s3 < 0.03) col = mix(col, VEIN_GOLD, (1 - s3 / 0.03) * 0.4 * calm);
  }
  // The sun-ray fan where the skylight lands: soft wedges, barely warmer.
  const dx = x - 350,
    dy = y - 450,
    rr = Math.hypot(dx, dy);
  if (rr < 330 && rr > 30) {
    const ray = 0.5 + 0.5 * Math.cos(Math.atan2(dy, dx) * 16);
    const f = clamp01((rr - 30) / 60) * clamp01((330 - rr) / 200);
    col = mix(col, [232, 208, 156], ray * f * 0.16);
  }
  // The glass roof's light: brighter panes with soft mullion shade, in drifts.
  const pu = (x + y * 0.35) / 240,
    pv = y / 170;
  const fu = pu - Math.floor(pu),
    fv = pv - Math.floor(pv);
  const dm = Math.min(Math.min(fu, 1 - fu) * 240, Math.min(fv, 1 - fv) * 170);
  const patch = clamp01((fbm(x / 520, y / 380, 47, 2) - 0.42) * 3);
  if (patch > 0) {
    const mull = clamp01(1 - dm / 7);
    col = shade(col, patch * (0.07 - mull * 0.13));
  }
  // The kerb's soft occlusion along every wall.
  if (dw < 90) col = shade(col, -0.08 * (1 - dw / 90) ** 2);
  return col;
}

/** Pale rainbows thrown by the glass: low, soft, mostly near the walls. */
function refractions(c: Ctx) {
  const r = rng(301);
  const spots: [number, number][] = [
    [180, 140],
    [1380, 120],
    [520, 820],
    [1480, 760],
    [90, 640],
    [1210, 860],
    [700, 70],
  ];
  c.save();
  for (const [x, y] of spots) {
    const L = 240 + r() * 200,
      wd = 34 + r() * 26;
    const a = 0.35 + (r() - 0.5) * 0.35;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const n = PRISM.length;
    for (let k = 0; k < n; k++)
      blob(
        c,
        0,
        -wd / 2 + ((k + 0.5) * wd) / n,
        L / 2,
        wd / 3,
        PRISM[k],
        0.055,
      );
    c.restore();
  }
  c.restore();
}

/** Gold seams between the slabs, with a cream roundel at each crossing. */
function seams(c: Ctx) {
  c.save();
  c.beginPath();
  for (let x = SLAB; x < W; x += SLAB) {
    c.moveTo(x, 0);
    c.lineTo(x, H);
  }
  for (let y = SLAB; y < H; y += SLAB) {
    c.moveTo(0, y);
    c.lineTo(W, y);
  }
  c.lineWidth = 3.4;
  c.strokeStyle = "rgba(96,68,32,0.26)";
  c.stroke();
  c.lineWidth = 1.4;
  c.strokeStyle = "rgba(196,156,82,0.62)";
  c.stroke();
  c.translate(-0.7, -0.7);
  c.lineWidth = 0.6;
  c.strokeStyle = "rgba(255,240,205,0.4)";
  c.stroke();
  c.restore();
  for (let x = SLAB; x < W; x += SLAB)
    for (let y = SLAB; y < H; y += SLAB) {
      ellipse(c, x + 0.6, y + 0.8, 4.2, 4.2);
      c.fillStyle = "rgba(80,55,25,0.3)";
      c.fill();
      ellipse(c, x, y, 4, 4);
      c.fillStyle = "#e7d8b8";
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = "rgba(186,146,74,0.8)";
      c.stroke();
    }
}

/**
 * The inner mosaic band just inside the kerb: hand-set tesserae in sun rays
 * (gold triangles pointing in), cream ground, a soft blue fleck between.
 */
function innerBand(c: Ctx) {
  const T = 9,
    rows = 4,
    b0 = 24,
    b1 = b0 + T * rows;
  const r = rng(211);
  c.beginPath();
  c.rect(b0, b0, W - 2 * b0, H - 2 * b0);
  c.rect(b1, b1, W - 2 * b1, H - 2 * b1);
  c.fillStyle = "rgba(140,108,66,0.6)";
  c.fill("evenodd");
  const GOLDS = ["#c9a35d", "#d2ad69", "#bd9451", "#c59c58"];
  const CREAMS = ["#e6d9be", "#e0d1b3", "#eadfc8", "#dccbaa"];
  const BLUES = ["#95a9b4", "#8a9fad", "#a0b2ba"];
  const colour = (k: number, row: number) => {
    const p = ((k % 10) + 10) % 10;
    if (Math.abs(p - 5) <= 3 - row) return pick(r, GOLDS);
    if (p === 0 && (row === 1 || row === 2)) return pick(r, BLUES);
    if (p === 0 && row === 0) return "#c0907a";
    return pick(r, CREAMS);
  };
  const tess = (x: number, y: number, w: number, h: number, col: string) => {
    const jx = (r() - 0.5) * 1.2,
      jy = (r() - 0.5) * 1.2;
    c.fillStyle = col;
    c.fillRect(x + 1 + jx, y + 1 + jy, w - 2, h - 2);
  };
  // Top and bottom runs (row 0 at the wall).
  const lenH = W - 2 * b1,
    nH = Math.round(lenH / T),
    sH = lenH / nH;
  for (let k = 0; k < nH; k++)
    for (let row = 0; row < rows; row++) {
      tess(b1 + k * sH, b0 + row * T, sH, T, colour(k, row));
      tess(b1 + k * sH, H - b0 - (row + 1) * T, sH, T, colour(k, row));
    }
  const lenV = H - 2 * b1,
    nV = Math.round(lenV / T),
    sV = lenV / nV;
  for (let k = 0; k < nV; k++)
    for (let row = 0; row < rows; row++) {
      tess(b0 + row * T, b1 + k * sV, T, sV, colour(k, row));
      tess(W - b0 - (row + 1) * T, b1 + k * sV, T, sV, colour(k, row));
    }
  // Corner suns.
  for (const [x, y] of [
    [b0, b0],
    [W - b1, b0],
    [b0, H - b1],
    [W - b1, H - b1],
  ] as const)
    sunRosette(c, x + (b1 - b0) / 2, y + (b1 - b0) / 2, (b1 - b0) / 2 - 2);
  // Gold fillets either side.
  c.lineWidth = 1.4;
  c.strokeStyle = "rgba(190,150,78,0.7)";
  c.strokeRect(b0, b0, W - 2 * b0, H - 2 * b0);
  c.strokeRect(b1, b1, W - 2 * b1, H - 2 * b1);
}

/** A little mosaic sun: rays round a gold disc. */
function sunRosette(c: Ctx, x: number, y: number, R: number) {
  ellipse(c, x, y, R, R);
  c.fillStyle = "#e3d4b4";
  c.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    poly(c, [
      [x + Math.cos(a - 0.17) * R * 0.48, y + Math.sin(a - 0.17) * R * 0.48],
      [x + Math.cos(a) * R * 0.95, y + Math.sin(a) * R * 0.95],
      [x + Math.cos(a + 0.17) * R * 0.48, y + Math.sin(a + 0.17) * R * 0.48],
    ]);
    c.fillStyle = i % 2 ? "#c79e57" : "#d6b673";
    c.fill();
  }
  ellipse(c, x, y, R * 0.45, R * 0.45);
  c.fillStyle = lin(c, x - R * 0.4, y - R * 0.4, x + R * 0.4, y + R * 0.4, [
    [0, "#ecd08a"],
    [1, "#b48a42"],
  ]);
  c.fill();
  ellipse(c, x, y, R, R);
  c.lineWidth = 1.2;
  c.strokeStyle = "rgba(150,112,52,0.75)";
  c.stroke();
}

/** Fallen petals, gold dust and hairline cracks, kept near the walls. */
function courtScatter(c: Ctx) {
  const r = rng(321);
  const near = (x: number, y: number) =>
    clamp01(1 - (Math.min(x, W - x, y, H - y) - 60) / 140);
  // Hairline cracks in a few slabs by the walls.
  c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const side = i % 4;
    let x =
      side === 0
        ? 70 + r() * 60
        : side === 1
          ? W - 70 - r() * 60
          : 120 + r() * (W - 240);
    let y =
      side === 2
        ? 70 + r() * 50
        : side === 3
          ? H - 70 - r() * 50
          : 120 + r() * (H - 240);
    if (side < 2 && r() < 0.5) [x, y] = [x, 90 + r() * (H - 180)];
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (r() - 0.5) * 34;
      y += (r() - 0.5) * 34;
      c.lineTo(x, y);
    }
    c.strokeStyle = "rgba(255,246,226,0.35)";
    c.lineWidth = 1.6;
    c.stroke();
    c.strokeStyle = "rgba(105,80,50,0.32)";
    c.lineWidth = 0.8;
    c.stroke();
  }
  // Petals blown in from the bougainvillea and a few dry palm leaflets.
  for (let i = 0; i < 520; i++) {
    const x = 30 + r() * (W - 60),
      y = 30 + r() * (H - 60);
    if (r() > near(x, y) * 0.9) continue;
    const a = r() * TAU;
    if (r() < 0.82) {
      const s = 2.6 + r() * 2.2;
      ellipse(c, x + 0.8, y + 1, s, s * 0.62, a);
      c.fillStyle = "rgba(90,60,40,0.16)";
      c.fill();
      ellipse(c, x, y, s, s * 0.62, a);
      c.fillStyle = pick(r, PETAL);
      c.fill();
      ellipse(c, x - s * 0.25, y - s * 0.2, s * 0.45, s * 0.25, a);
      c.fillStyle = "rgba(255,240,240,0.35)";
      c.fill();
    } else {
      leaf(
        c,
        x,
        y,
        a,
        12 + r() * 8,
        2.4,
        "#bfa66e",
        "rgba(120,96,50,0.4)",
        0.1,
      );
    }
  }
  // Gold dust catching the light.
  for (let i = 0; i < 700; i++) {
    const x = r() * W,
      y = r() * H;
    if (r() > 0.25 + near(x, y) * 0.6) continue;
    c.fillStyle = r() < 0.6 ? "rgba(240,214,150,0.55)" : "rgba(120,90,50,0.22)";
    c.fillRect(x, y, 1.3, 1.3);
  }
}

function* court(c: Ctx) {
  yield* withCourtClipStages(c, function* () {
    yield* textureStages(c, 0, 0, W, H, 3, 2, courtMarble);
    yield;
    refractions(c);
    seams(c);
    innerBand(c);
    courtScatter(c);
    courtEdgeShadow(c, 0.7, [92, 62, 28]);
  });
}

// ───────────────────────────── the hall floor ─────────────────────────────

function hallMarble(x: number, y: number): RGB {
  const cloud = fbm(x / 380, y / 300, 61, 3);
  const warp = valueNoise(x / 200, y / 200, 62);
  const s = Math.abs(Math.sin((x * 0.6 + y) / 140 + warp * 6 + cloud * 3));
  let col = ramp(HALL, 0.5 + (cloud - 0.5) * 0.9);
  if (s < 0.12) col = mix(col, HVEIN, (1 - s / 0.12) ** 2 * 0.35);
  return col;
}

/**
 * The hall's opus sectile: honey and cream squares, each with an inset
 * diamond and a roundel, real edges (not per-texel), over veined marble.
 */
function hallFloor(c: Ctx) {
  const { x, y, width, height } = WORLD;
  c.save();
  c.beginPath();
  c.rect(x, y, width, height);
  c.roundRect(-BAND1, -BAND1, W + 2 * BAND1, H + 2 * BAND1, 20);
  c.clip("evenodd");
  texture(c, x, y, width, height, 10, hallMarble);
  const S = 150;
  for (let i = Math.floor(x / S); i * S < x + width; i++)
    for (let j = Math.floor(y / S); j * S < y + height; j++) {
      const cx = i * S,
        cy = j * S;
      if (
        cx > -BAND1 &&
        cx + S < W + BAND1 &&
        cy > -BAND1 &&
        cy + S < H + BAND1
      )
        continue;
      const odd = (i + j) & 1;
      const h = hash(i, j, 71);
      c.fillStyle = odd
        ? `rgba(168,112,76,${0.1 + h * 0.08})`
        : `rgba(246,232,204,${0.12 + h * 0.08})`;
      c.fillRect(cx, cy, S, S);
      const m = S / 2,
        q = S * 0.37;
      poly(c, [
        [cx + m, cy + m - q],
        [cx + m + q, cy + m],
        [cx + m, cy + m + q],
        [cx + m - q, cy + m],
      ]);
      c.fillStyle = odd
        ? `rgba(242,228,198,${0.22 + h * 0.08})`
        : `rgba(164,108,80,${0.16 + h * 0.08})`;
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = "rgba(204,160,82,0.4)";
      c.stroke();
      ellipse(c, cx + m, cy + m, 9, 9);
      c.fillStyle = odd ? "rgba(112,134,146,0.35)" : "rgba(196,150,72,0.4)";
      c.fill();
      ellipse(c, cx + m - 1, cy + m - 1, 4, 4);
      c.fillStyle = "rgba(244,232,206,0.5)";
      c.fill();
    }
  // Grout, lit on its lower lip.
  c.beginPath();
  for (let gx = Math.floor(x / S) * S; gx < x + width; gx += S) {
    c.moveTo(gx, y);
    c.lineTo(gx, y + height);
  }
  for (let gy = Math.floor(y / S) * S; gy < y + height; gy += S) {
    c.moveTo(x, gy);
    c.lineTo(x + width, gy);
  }
  c.lineWidth = 3.4;
  c.strokeStyle = "rgba(92,58,28,0.36)";
  c.stroke();
  c.save();
  c.translate(1.6, 1.6);
  c.lineWidth = 1.1;
  c.strokeStyle = "rgba(255,236,196,0.32)";
  c.stroke();
  c.restore();
  for (let gx = Math.floor(x / S) * S; gx < x + width; gx += S)
    for (let gy = Math.floor(y / S) * S; gy < y + height; gy += S) {
      poly(c, [
        [gx, gy - 7],
        [gx + 7, gy],
        [gx, gy + 7],
        [gx - 7, gy],
      ]);
      c.fillStyle = "rgba(199,157,85,0.75)";
      c.fill();
    }
  // Wear: paler where people walk the aisles, darker in the corners.
  const r = rng(77);
  for (let i = 0; i < 70; i++) {
    const wx = x + r() * width,
      wy = y + r() * height;
    blob(
      c,
      wx,
      wy,
      60 + r() * 120,
      40 + r() * 80,
      r() < 0.5 ? [70, 44, 20] : [255, 240, 210],
      0.07,
    );
  }
  c.restore();
}

/** The outer mosaic band beyond the kerb: a gold wave on soft blue, cream edges. */
function outerBand(c: Ctx) {
  const T = 10,
    rows = 6;
  const r = rng(231);
  c.beginPath();
  c.roundRect(-BAND1, -BAND1, W + 2 * BAND1, H + 2 * BAND1, 20);
  c.roundRect(-BAND0, -BAND0, W + 2 * BAND0, H + 2 * BAND0, 14);
  c.fillStyle = "#8c6a42";
  c.fill("evenodd");
  const GOLDS = ["#d6aa52", "#e0b862", "#c99a45", "#dcb25c"];
  const BLUES = ["#7d96a8", "#7690a3", "#86a0b0", "#6f889b"];
  const CREAMS = ["#efe2c8", "#e8d8ba", "#f3e8d2"];
  const colour = (k: number, row: number) => {
    if (row === 0 || row === rows - 1) return pick(r, CREAMS);
    const c0 = 2.5 + 1.5 * Math.sin((k / 14) * TAU);
    const d = Math.abs(row - c0);
    if (d < 0.62) return pick(r, GOLDS);
    if (d < 1.2 && Math.sin((k / 14) * TAU) * (row - c0) > 0 && k % 7 === 3)
      return "#c98d72";
    return pick(r, BLUES);
  };
  const tess = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(
      x + 1 + (r() - 0.5) * 1.4,
      y + 1 + (r() - 0.5) * 1.4,
      w - 2,
      h - 2,
    );
  };
  const lenH = W + 2 * BAND0,
    nH = Math.round(lenH / T),
    sH = lenH / nH;
  for (let k = 0; k < nH; k++)
    for (let row = 0; row < rows; row++) {
      // row 0 at the kerb.
      tess(-BAND0 + k * sH, -BAND0 - (row + 1) * T, sH, T, colour(k, row));
      tess(-BAND0 + k * sH, H + BAND0 + row * T, sH, T, colour(k, row));
    }
  const lenV = H + 2 * BAND0,
    nV = Math.round(lenV / T),
    sV = lenV / nV;
  for (let k = 0; k < nV; k++)
    for (let row = 0; row < rows; row++) {
      tess(-BAND0 - (row + 1) * T, -BAND0 + k * sV, T, sV, colour(k, row));
      tess(W + BAND0 + row * T, -BAND0 + k * sV, T, sV, colour(k, row));
    }
  for (const [cx, cy] of [
    [-BAND0 - 30, -BAND0 - 30],
    [W + BAND0 + 30, -BAND0 - 30],
    [-BAND0 - 30, H + BAND0 + 30],
    [W + BAND0 + 30, H + BAND0 + 30],
  ] as const)
    sunRosette(c, cx, cy, 27);
  c.lineWidth = 2;
  c.strokeStyle = "rgba(200,156,76,0.85)";
  c.beginPath();
  c.roundRect(-BAND1, -BAND1, W + 2 * BAND1, H + 2 * BAND1, 20);
  c.stroke();
}

/** The low carved kerb round the court: lit top, bead and groove, front face. */
function kerb(c: Ctx) {
  const outer = () => c.roundRect(-KERB, -KERB, W + 2 * KERB, H + 2 * KERB, 14);
  // Its face (seen at the bottom, and along the top inside).
  c.beginPath();
  outer();
  c.fillStyle = lin(c, 0, H + KERB - KZ, 0, H + KERB, [
    [0, "#d8c9ac"],
    [1, "#a8916d"],
  ]);
  c.fill();
  c.fillStyle = lin(c, 0, -KZ, 0, 0, [
    [0, "#d6c6a8"],
    [1, "#b6a07a"],
  ]);
  c.fillRect(0, -KZ, W, KZ);
  // Dentils on the faces.
  c.fillStyle = "rgba(110,84,50,0.35)";
  for (let x = -KERB + 16; x < W + KERB - 16; x += 14)
    c.fillRect(x, H + KERB - KZ + 3, 7, KZ - 5);
  for (let x = 8; x < W - 8; x += 14) c.fillRect(x, -KZ + 3, 7, KZ - 5);
  // The top, raised by KZ.
  c.save();
  c.translate(0, -KZ);
  c.beginPath();
  outer();
  c.rect(0, 0, W, H);
  c.fillStyle = lin(c, -KERB, -KERB, W + KERB, H + KERB, [
    [0, MARBLE.lit],
    [0.5, MARBLE.base],
    [1, MARBLE.mid],
  ]);
  c.fill("evenodd");
  c.clip("evenodd");
  // Veins, joints, a groove and a bead along the inner edge.
  const r = rng(251);
  c.lineWidth = 0.8;
  for (let i = 0; i < 70; i++) {
    const t = r();
    const side = (r() * 4) | 0;
    let x = side < 2 ? -KERB + t * (W + 2 * KERB) : side === 2 ? -KERB : W;
    let y = side < 2 ? (side === 0 ? -KERB : H) : -KERB + t * (H + 2 * KERB);
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += 6 + r() * 12;
      y += 4 + r() * 10;
      c.lineTo(x, y);
    }
    c.strokeStyle =
      r() < 0.5 ? "rgba(150,135,120,0.3)" : "rgba(196,160,96,0.3)";
    c.stroke();
  }
  c.strokeStyle = "rgba(120,96,64,0.45)";
  c.lineWidth = 1.2;
  c.beginPath();
  for (let x = 120; x < W; x += 160) {
    c.moveTo(x, -KERB);
    c.lineTo(x, 0);
    c.moveTo(x, H);
    c.lineTo(x, H + KERB);
  }
  for (let y = 150; y < H; y += 150) {
    c.moveTo(-KERB, y);
    c.lineTo(0, y);
    c.moveTo(W, y);
    c.lineTo(W + KERB, y);
  }
  c.stroke();
  const groove = (d: number, col: string, wd: number) => {
    c.beginPath();
    c.roundRect(-d, -d, W + 2 * d, H + 2 * d, Math.max(2, d * 0.35));
    c.strokeStyle = col;
    c.lineWidth = wd;
    c.stroke();
  };
  groove(17, "rgba(120,94,60,0.5)", 2);
  groove(15.6, "rgba(255,250,236,0.7)", 1);
  groove(KERB - 3, "rgba(255,252,242,0.75)", 1.6);
  // Bead: small round beads on the inner edge.
  for (const [x0, y0, dx, dy, n] of [
    [0, -7, 1, 0, W],
    [0, H + 7, 1, 0, W],
    [-7, 0, 0, 1, H],
    [W + 7, 0, 0, 1, H],
  ] as const)
    for (let t = 5; t < n; t += 8) {
      const bx = x0 + dx * t,
        by = y0 + dy * t;
      ellipse(c, bx + 0.6, by + 0.7, 2.6, 2.6);
      c.fillStyle = "rgba(110,86,54,0.4)";
      c.fill();
      ellipse(c, bx, by, 2.4, 2.4);
      c.fillStyle = "#f6efe0";
      c.fill();
    }
  c.restore();
  // Outer edge line.
  c.beginPath();
  outer();
  c.strokeStyle = "rgba(100,74,40,0.6)";
  c.lineWidth = 1.5;
  c.stroke();
  // A thin gold fillet where kerb meets court (under the court's own rim).
  c.strokeStyle = "#cfa24b";
  c.lineWidth = 2;
  c.strokeRect(-1, -1 - KZ, W + 2, H + 2);
}

// ───────────────────────────── the hall's architecture ─────────────────────────────

const WALL_Y = -540;
const XS = Array.from({ length: 8 }, (_, i) => -230 + (i * (W + 460)) / 7);
const SIDE_YS = [-230, 127.5, 485, 842.5, H + 300];
const TOP_Y = -230,
  BOT_Y = H + 300;

/** The back wall: ashlar, pilasters and tall sunburst stained-glass windows. */
function backWall(c: Ctx) {
  const x0 = WORLD.x,
    x1 = WORLD.x + WORLD.width,
    top = WORLD.y;
  c.fillStyle = lin(c, 0, top, 0, WALL_Y, [
    [0, "#cdb994"],
    [1, "#e6d8bd"],
  ]);
  c.fillRect(x0, top, x1 - x0, WALL_Y - top);
  // Ashlar courses.
  const r = rng(401);
  for (let y = WALL_Y - 30, row = 0; y > top; y -= 34, row++) {
    const off = row % 2 ? 60 : 0;
    for (let x = x0 - off; x < x1; x += 120) {
      c.fillStyle = `rgba(${r() < 0.5 ? "255,248,230" : "120,90,50"},${0.05 + r() * 0.06})`;
      c.fillRect(x + 2, y - 32, 116, 30);
    }
    c.fillStyle = "rgba(120,92,58,0.3)";
    c.fillRect(x0, y - 2, x1 - x0, 2);
    c.fillStyle = "rgba(255,248,232,0.3)";
    c.fillRect(x0, y, x1 - x0, 1);
  }
  // Windows between the columns.
  for (let i = -2; i < XS.length + 1; i++) {
    const cx = -230 + ((i + 0.5) * (W + 460)) / 7;
    if (cx < x0 + 60 || cx > x1 - 60) continue;
    stainedWindow(c, r, cx, WALL_Y - 54, 54, 200);
  }
  // Pilasters on the columns' lines.
  for (let i = -2; i < XS.length + 2; i++) {
    const px = -230 + (i * (W + 460)) / 7;
    if (px < x0 || px > x1) continue;
    c.fillStyle = lin(c, px - 18, 0, px + 18, 0, [
      [0, "#f6eedd"],
      [0.4, "#ece0c8"],
      [1, "#bda886"],
    ]);
    c.fillRect(px - 18, top, 36, WALL_Y - top);
    c.fillStyle = "rgba(120,94,60,0.25)";
    for (let k = -2; k <= 2; k++)
      c.fillRect(px + k * 6, top, 1.2, WALL_Y - top - 26);
  }
  // Base moulding and the floor line.
  box(c, (x0 + x1) / 2, WALL_Y - 6, x1 - x0, 12, 0, 26, "#f2e8d5", [
    "#e2d3b6",
    "#b19c78",
  ]);
  c.fillStyle = GOLD[1];
  c.fillRect(x0, WALL_Y - 22, x1 - x0, 2);
  c.fillStyle = lin(c, 0, WALL_Y, 0, WALL_Y + 26, [
    [0, "rgba(70,44,20,0.35)"],
    [1, "rgba(70,44,20,0)"],
  ]);
  c.fillRect(x0, WALL_Y, x1 - x0, 26);
}

function stainedWindow(
  c: Ctx,
  r: () => number,
  cx: number,
  sill: number,
  hw: number,
  h: number,
) {
  const spring = sill - h + hw;
  const shape = (inset: number) => {
    c.beginPath();
    c.moveTo(cx - hw + inset, sill);
    c.lineTo(cx - hw + inset, spring);
    c.arc(cx, spring, hw - inset, Math.PI, 0);
    c.lineTo(cx + hw - inset, sill);
    c.closePath();
  };
  // Deep reveal, then the frame.
  shape(-8);
  c.fillStyle = "#f3ead8";
  c.fill();
  shape(0);
  c.fillStyle = "#8d7254";
  c.fill();
  shape(5);
  c.save();
  c.clip();
  // Panes: a sunburst in the arch, a grid below.
  const rays = 9;
  for (let k = 0; k < rays; k++) {
    const a0 = Math.PI + (k / rays) * Math.PI,
      a1 = Math.PI + ((k + 1) / rays) * Math.PI;
    c.beginPath();
    c.moveTo(cx, spring);
    c.arc(cx, spring, hw, a0, a1);
    c.closePath();
    c.fillStyle = css(mix(PRISM[k % PRISM.length], [255, 250, 236], 0.25));
    c.fill();
  }
  ellipse(c, cx, spring, hw * 0.3, hw * 0.3);
  c.fillStyle = "#ffe7a6";
  c.fill();
  const rowsN = 5,
    cols = 3;
  const ph = (sill - spring) / rowsN,
    pw = (2 * hw) / cols;
  for (let j = 0; j < rowsN; j++)
    for (let i = 0; i < cols; i++) {
      const t = PRISM[(i + j * 2 + ((r() * 2) | 0)) % PRISM.length];
      c.fillStyle = css(mix(t, [255, 248, 230], 0.35 + r() * 0.2));
      c.fillRect(cx - hw + i * pw, spring + j * ph, pw, ph);
    }
  // Sunlight through it: brighter at the top left.
  c.fillStyle = lin(c, cx - hw, spring - hw, cx + hw, sill, [
    [0, "rgba(255,255,240,0.45)"],
    [1, "rgba(255,255,240,0)"],
  ]);
  c.fillRect(cx - hw, spring - hw, 2 * hw, sill - spring + hw);
  // Lead cames.
  c.strokeStyle = "rgba(70,56,44,0.85)";
  c.lineWidth = 1.6;
  c.beginPath();
  for (let k = 1; k < rays; k++) {
    const a = Math.PI + (k / rays) * Math.PI;
    c.moveTo(cx, spring);
    c.lineTo(cx + Math.cos(a) * hw, spring + Math.sin(a) * hw);
  }
  for (let j = 0; j <= rowsN; j++) {
    c.moveTo(cx - hw, spring + j * ph);
    c.lineTo(cx + hw, spring + j * ph);
  }
  for (let i = 1; i < cols; i++) {
    c.moveTo(cx - hw + i * pw, spring);
    c.lineTo(cx - hw + i * pw, sill);
  }
  c.stroke();
  ellipse(c, cx, spring, hw * 0.3, hw * 0.3);
  c.stroke();
  c.restore();
  shape(5);
  c.strokeStyle = "rgba(255,246,226,0.7)";
  c.lineWidth = 1.2;
  c.stroke();
  // Sill.
  box(c, cx, sill + 3, 2 * hw + 20, 10, 0, 6, "#f7efe0", [
    "#e2d4b8",
    "#b09a76",
  ]);
  glow(c, cx, spring, hw * 1.7, hw * 1.4, [255, 236, 190], 0.12);
}

/** Coloured light thrown on the floor by the stained glass (down and right). */
function windowPools(c: Ctx) {
  const r = rng(411);
  c.save();
  for (let i = -2; i < XS.length + 1; i++) {
    const cx = -230 + ((i + 0.5) * (W + 460)) / 7 + 70;
    const y0 = WALL_Y + 20;
    for (let j = 0; j < 4; j++) {
      const t = PRISM[(i + j + 6) % PRISM.length];
      c.fillStyle = css(t, 0.1 + r() * 0.05);
      const px = cx - 40 + j * 22 + 20,
        py = y0 + 30 + j * 4;
      poly(c, [
        [px, py],
        [px + 22, py],
        [px + 70, py + 120],
        [px + 48, py + 120],
      ]);
      c.fill();
    }
  }
  c.restore();
}

/** The glass roof's lattice: soft mullion shadows and brighter panes. */
function roofLight(c: Ctx) {
  const { x, y, width, height } = WORLD;
  const clipOut = () => {
    c.beginPath();
    c.rect(x, y, width, height);
    c.roundRect(-KERB, -KERB, W + 2 * KERB, H + 2 * KERB, 14);
  };
  // Brighter panes, in drifts (matching the court's own).
  c.save();
  clipOut();
  c.clip("evenodd");
  for (let j = Math.floor(y / 170); j * 170 < y + height; j++)
    for (
      let i = Math.floor((x - 0.35 * (j + 1) * 170) / 240) - 1;
      i * 240 < x + width;
      i++
    ) {
      const v0 = j * 170,
        v1 = v0 + 170;
      const m = fbm((i * 240) / 520, v0 / 380, 47, 2);
      if (m < 0.48) continue;
      const a = clamp01((m - 0.48) * 3) * 0.07;
      c.fillStyle = `rgba(255,240,206,${a})`;
      poly(c, [
        [i * 240 - 0.35 * v0 + 5, v0 + 5],
        [(i + 1) * 240 - 0.35 * v0 - 5, v0 + 5],
        [(i + 1) * 240 - 0.35 * v1 - 5, v1 - 5],
        [i * 240 - 0.35 * v1 + 5, v1 - 5],
      ]);
      c.fill();
    }
  c.restore();
  shadowLayer(
    c,
    (s) => {
      s.save();
      s.beginPath();
      s.rect(x, y, width, height);
      s.roundRect(-KERB, -KERB, W + 2 * KERB, H + 2 * KERB, 14);
      s.rect(x, y, width, WALL_Y - y);
      s.clip("evenodd");
      s.lineWidth = 7;
      s.beginPath();
      for (let v = Math.floor(y / 170) * 170; v < y + height; v += 170) {
        s.moveTo(x, v);
        s.lineTo(x + width, v);
      }
      for (
        let u = Math.floor((x - 0.35 * (y + height)) / 240) * 240;
        u < x + width + 1000;
        u += 240
      ) {
        s.moveTo(u - 0.35 * y, y);
        s.lineTo(u - 0.35 * (y + height), y + height);
      }
      s.stroke();
      s.restore();
    },
    0.13,
    8,
    "70,44,18",
  );
}

/** The reflecting rill below the court: a long marble-edged channel of water. */
function rill(c: Ctx, r: () => number) {
  const x0 = -640,
    x1 = W + 640,
    y0 = H + 440,
    y1 = H + 510;
  const rad = (y1 - y0) / 2;
  const shape = (i: number) => {
    c.beginPath();
    c.roundRect(x0 - i, y0 - i, x1 - x0 + 2 * i, y1 - y0 + 2 * i, rad + i);
  };
  shape(12);
  c.fillStyle = MARBLE.base;
  c.fill();
  shape(12);
  c.strokeStyle = "rgba(110,86,54,0.5)";
  c.lineWidth = 1.4;
  c.stroke();
  shape(9);
  c.strokeStyle = "rgba(255,252,240,0.8)";
  c.lineWidth = 1;
  c.stroke();
  shape(0);
  c.fillStyle = lin(c, 0, y0, 0, y1, [
    [0, "#5f8f97"],
    [0.4, "#82b4b6"],
    [1, "#a2cfcb"],
  ]);
  c.fill();
  c.save();
  shape(0);
  c.clip();
  // The far coping's face dropping into the water, and its reflection.
  c.fillStyle = "rgba(60,80,80,0.4)";
  c.fillRect(x0, y0, x1 - x0, 8);
  // Reflections of the columns in front of it.
  for (const cx of XS) {
    c.fillStyle = "rgba(240,236,220,0.22)";
    c.fillRect(cx - COL_R + 4, y0 + 8, 2 * COL_R - 8, y1 - y0);
  }
  c.strokeStyle = "rgba(236,255,250,0.35)";
  c.lineWidth = 1;
  for (let i = 0; i < 120; i++) {
    const px = x0 + r() * (x1 - x0),
      py = y0 + 12 + r() * (y1 - y0 - 16);
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + 8 + r() * 18, py);
    c.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const px = x0 + 40 + r() * (x1 - x0 - 80),
      py = y0 + 18 + r() * (y1 - y0 - 30);
    c.beginPath();
    c.ellipse(px, py, 10, 6, 0, 0.35, TAU - 0.1);
    c.lineTo(px, py);
    c.closePath();
    c.fillStyle = r() < 0.5 ? "#5c9050" : "#6aa05a";
    c.fill();
    if (r() < 0.35) {
      ellipse(c, px + 2, py - 2, 3.6, 2.8);
      c.fillStyle = "#f3cbd5";
      c.fill();
    }
  }
  c.restore();
}

// ───────────────────────────── layout ─────────────────────────────

type Stand = { gy: number; draw: () => void };

function surround(c: Ctx) {
  const r = rng(501);
  const stands: Stand[] = [];
  const shadows: ((s: Ctx) => void)[] = [];
  const add = (gy: number, draw: () => void, sh?: (s: Ctx) => void) => {
    stands.push({ gy, draw });
    if (sh) shadows.push(sh);
  };

  // Columns: the inner colonnade on all four sides.
  const cols: [number, number][] = [];
  for (const x of XS) cols.push([x, TOP_Y], [x, BOT_Y]);
  for (const y of SIDE_YS.slice(1, -1)) cols.push([XS[0], y], [XS[7], y]);
  for (const [x, y] of cols)
    add(
      y,
      () => column(c, x, y),
      (s) => columnShade(s, x, y),
    );

  // Between the columns.
  const mids = XS.slice(0, -1).map((x, i) => (x + XS[i + 1]) / 2);
  const topKinds = [
    "palm",
    "crystal",
    "basket",
    "crystal",
    "basket",
    "crystal",
    "palm",
  ];
  const botKinds = [
    "palm",
    "bench",
    "fern",
    "crystal",
    "fern",
    "bench",
    "palm",
  ];
  const prop = (kind: string, x: number, y: number) => {
    const pr = rng(Math.round(x * 7 + y * 13) + 900);
    if (kind === "palm")
      add(
        y,
        () => pottedPalm(c, pr, x, y, 1.15),
        (s) => {
          roundShade(s, x, y, 18, 44);
          blob(s, x + SUN.x * 80, y + SUN.y * 80 - 6, 58, 34, [0, 0, 0], 0.9);
        },
      );
    else if (kind === "fern")
      add(
        y,
        () => pottedFern(c, pr, x, y, 1.1),
        (s) => {
          roundShade(s, x, y, 14, 34);
          blob(s, x + 22, y + 4, 42, 24, [0, 0, 0], 0.8);
        },
      );
    else if (kind === "crystal")
      add(
        y,
        () => crystalStatue(c, pr, x, y),
        (s) => {
          boxShade(s, x, y, 50, 50, 54);
          roundShade(s, x + SUN.x * 54, y + SUN.y * 54, 12, 60, 3);
        },
      );
    else if (kind === "bench")
      add(
        y,
        () => bench(c, x, y, 110, false),
        (s) => benchShade(s, x, y, 110, false),
      );
    else if (kind === "basket") {
      add(
        y - 40,
        () => planter(c, pr, x, y - 10, 90, 30),
        (s) => boxShade(s, x, y - 10, 90, 30, 26),
      );
      add(
        y + 1,
        () => basket(c, pr, x, y, 120),
        (s) => {
          blob(s, x + SUN.x * 120, y + SUN.y * 120, 22, 14, [0, 0, 0], 0.9);
        },
      );
    }
  };
  mids.forEach((x, i) => {
    prop(topKinds[i], x, TOP_Y + 12);
    prop(botKinds[i], x, BOT_Y + 8);
  });
  const sideMids = SIDE_YS.slice(0, -1).map((y, i) => (y + SIDE_YS[i + 1]) / 2);
  const sideKinds = ["palm", "crystal", "fern", "palm"];
  sideMids.forEach((y, i) => {
    prop(sideKinds[i], XS[0] - 95, y);
    prop(sideKinds[3 - i], XS[7] + 95, y);
  });

  // The side aisles: fountains, benches facing them, lamps.
  for (const [fx, seed] of [
    [-480, 1],
    [W + 480, 2],
  ] as const) {
    const fr = rng(600 + seed);
    stands.push({
      gy: -1e9,
      draw: () => {
        runner(c, fr, fx, -230, 300, 96);
        runner(c, fr, fx, 600, 1130, 96);
        medallion(c, fx, 450, 128, 176);
      },
    });
    add(
      450,
      () => fountain(c, fr, fx, 450, 120),
      (s) => {
        roundShade(s, fx, 450, 120, 22);
        roundShade(s, fx + SUN.x * 22, 450 + SUN.y * 22, 38, 50, 38);
      },
    );
    for (const by of [130, 770])
      add(
        by,
        () => bench(c, fx, by, 120, false),
        (s) => benchShade(s, fx, by, 120, false),
      );
    for (const [lx, ly] of [
      [fx - 150, 260],
      [fx + 150, 640],
      [fx, -60],
      [fx, 980],
    ] as const)
      add(
        ly,
        () => lamp(c, lx, ly),
        (s) => {
          roundShade(s, lx, ly, 6, 110, 3);
          blob(s, lx + SUN.x * 126, ly + SUN.y * 126, 14, 9, [0, 0, 0], 0.8);
        },
      );
  }
  // The top aisle: planters at the wall's foot, benches, lamps.
  for (let i = -2; i < 9; i++) {
    const px = -230 + ((i + 0.5) * (W + 460)) / 7;
    const pr = rng(700 + i);
    add(
      WALL_Y + 22,
      () => planter(c, pr, px, WALL_Y + 22, 150, 34),
      (s) => boxShade(s, px, WALL_Y + 22, 150, 34, 26),
    );
  }
  for (const x of [mids[1], mids[5]])
    add(
      -400,
      () => bench(c, x, -400, 120, false),
      (s) => benchShade(s, x, -400, 120, false),
    );
  for (const x of [XS[0] - 150, XS[7] + 150, mids[3]])
    add(
      -420,
      () => lamp(c, x, -420),
      (s) => {
        roundShade(s, x, -420, 6, 110, 3);
        blob(s, x + SUN.x * 126, -420 + SUN.y * 126, 14, 9, [0, 0, 0], 0.8);
      },
    );
  // Corner urns by the outer band.
  for (const [x, y] of [
    [-160, -150],
    [W + 160, -150],
    [-160, H + 160],
    [W + 160, H + 160],
  ] as const) {
    const pr = rng(800 + x + y);
    add(
      y,
      () => pottedFern(c, pr, x, y, 1.2),
      (s) => {
        roundShade(s, x, y, 15, 34);
        blob(s, x + 22, y + 4, 44, 24, [0, 0, 0], 0.8);
      },
    );
  }

  for (const [x, y] of [
    [-560, -330],
    [W + 560, -330],
    [-560, H + 330],
    [W + 560, H + 330],
    [mids[0] - 20, -420],
    [mids[6] + 20, -420],
  ] as const) {
    const pr = rng(850 + x * 3 + y);
    add(
      y,
      () => lemonTree(c, pr, x, y),
      (s) => {
        boxShade(s, x, y, 58, 58, 36);
        blob(
          s,
          x + SUN.x * 110 + 6,
          y + SUN.y * 110 + 8,
          54,
          32,
          [0, 0, 0],
          0.95,
        );
      },
    );
  }
  // Garden beds: left and right outer edges, and below the rill.
  const beds: {
    pts: [number, number][];
    box: [number, number, number, number];
    palms: [number, number][];
  }[] = [];
  const wobbly = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    seed: number,
  ) => {
    const br = rng(seed);
    const pts: [number, number][] = [];
    const n = 28;
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0) / 2,
      ry = (y1 - y0) / 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const sq = Math.pow(Math.abs(Math.cos(a)), 0.4) * Math.sign(Math.cos(a)),
        sy = Math.pow(Math.abs(Math.sin(a)), 0.4) * Math.sign(Math.sin(a));
      const j = 1 + (br() - 0.5) * 0.06;
      pts.push([cx + sq * rx * j, cy + sy * ry * j]);
    }
    return pts;
  };
  beds.push({
    pts: wobbly(-1000, -420, -720, 1320, 811),
    box: [-1000, -420, 280, 1740],
    palms: [
      [-800, -240],
      [-830, 160],
      [-790, 560],
      [-840, 940],
      [-800, 1250],
    ],
  });
  beds.push({
    pts: wobbly(W + 720, -420, W + 1000, 1320, 812),
    box: [W + 720, -420, 280, 1740],
    palms: [
      [W + 810, -200],
      [W + 840, 220],
      [W + 790, 620],
      [W + 830, 1000],
      [W + 800, 1260],
    ],
  });
  beds.push({
    pts: wobbly(-560, H + 600, W + 560, H + 760, 813),
    box: [-560, H + 600, W + 1120, 160],
    palms: [
      [-380, H + 690],
      [180, H + 680],
      [800, H + 700],
      [1420, H + 690],
      [W + 380, H + 700],
    ],
  });
  for (const b of beds) {
    const br = rng(Math.round(b.box[0] + b.box[1]) + 3000);
    // Stones round the edge, every ~26 px.
    for (let i = 0; i < b.pts.length; i++) {
      const [ax, ay] = b.pts[i],
        [bx, by] = b.pts[(i + 1) % b.pts.length];
      const L = Math.hypot(bx - ax, by - ay);
      for (let t = 0; t < L; t += 24 + br() * 8) {
        const px = ax + ((bx - ax) * t) / L,
          py = ay + ((by - ay) * t) / L;
        const sz = 9 + br() * 6,
          tone: RGB = mix(hex("#d9cbb0"), hex("#b8a284"), br());
        const rs = rng(Math.round(px * 3 + py * 5));
        add(
          py + 2,
          () => rock(c, rs, px, py, sz, tone),
          (s) => {
            ellipse(s, px + 5, py + 3, sz, sz * 0.6);
            s.fill();
          },
        );
      }
    }
    const [bx0, by0, bw, bh] = b.box;
    for (let k = 0; k < Math.ceil(bh / 120); k++) {
      const yy = by0 + k * 120;
      const pr = rng(4000 + k + bx0);
      const hh = Math.min(110, by0 + bh - yy - 40);
      if (hh > 10)
        add(yy + 20, () =>
          bedPlants(
            c,
            pr,
            bx0 + 30,
            yy + 10,
            bw - 60,
            hh,
            Math.round((bw * hh) / 1300),
          ),
        );
    }
    for (const [px, py] of b.palms) {
      const pr = rng(Math.round(px + py * 3) + 5000);
      const z = 210 + pr() * 60,
        lean = (pr() - 0.5) * 50;
      add(
        py,
        () => gardenPalm(c, pr, px, py, z, lean),
        (s) => {
          s.lineWidth = 9;
          s.lineCap = "round";
          s.beginPath();
          s.moveTo(px, py);
          s.lineTo(px + lean + SUN.x * z, py + SUN.y * z);
          s.stroke();
          blob(
            s,
            px + lean + SUN.x * z,
            py + SUN.y * z + 6,
            80,
            46,
            [0, 0, 0],
            0.9,
          );
        },
      );
    }
    // Beds' soil goes down first, under every stand.
    stands.push({ gy: -1e9, draw: () => bedGround(c, br, b.pts) });
  }

  // ── Paint: floor features, shadows, stands, beams, light ──
  stands.filter((s) => s.gy === -1e9).forEach((s) => s.draw());
  rill(c, rng(521));
  shadowLayer(c, (s) => shadows.forEach((f) => f(s)), 0.36, 14, "64,40,16");
  // Beams' shadows (high up: a softer, fainter layer).
  shadowLayer(
    c,
    (s) => {
      const dx = SUN.x * COL_H,
        dy = SUN.y * COL_H;
      s.fillRect(XS[0] + dx, TOP_Y + dy - 12, XS[7] - XS[0], 22);
    },
    0.2,
    18,
    "64,40,16",
  );
  kerb(c);
  hallScatter(c, r);
  stands
    .filter((s) => s.gy !== -1e9)
    .sort((a, b) => a.gy - b.gy)
    .forEach((s) => s.draw());
  beams(c);
}

/** The entablature on the colonnade's capitals: top run and both sides. */
function beams(c: Ctx) {
  const z = COL_H,
    hw = 16;
  for (const x of [] as number[]) {
    const y0 = TOP_Y - z,
      y1 = BOT_Y - z;
    c.fillStyle = lin(c, x - hw, 0, x + hw, 0, [
      [0, MARBLE.lit],
      [0.6, MARBLE.base],
      [1, MARBLE.mid],
    ]);
    c.fillRect(x - hw, y0, 2 * hw, y1 - y0);
    c.fillStyle = GOLD[1];
    c.fillRect(x - hw + 5, y0, 1.6, y1 - y0);
    c.fillRect(x + hw - 6.6, y0, 1.6, y1 - y0);
    c.fillStyle = "rgba(120,94,60,0.4)";
    c.fillRect(x + hw - 1.4, y0, 1.4, y1 - y0);
    // Dentil blocks along it.
    c.fillStyle = "rgba(150,124,88,0.28)";
    for (let y = y0 + 6; y < y1; y += 14) c.fillRect(x - 3, y, 6, 6);
    // Its front end over the corner column, seen face on.
    box(c, x, BOT_Y, 2 * hw, 26, z - 4, z + 18, MARBLE.lit, [
      MARBLE.base,
      MARBLE.shade,
    ]);
  }
  const x0 = XS[0] - 26,
    x1 = XS[7] + 26;
  box(c, (x0 + x1) / 2, TOP_Y, x1 - x0, 34, z, z + 26, MARBLE.lit, [
    MARBLE.base,
    MARBLE.shade,
  ]);
  // Frieze: a gold sun-key along its face.
  const fy = TOP_Y + 11 - z - 20;
  c.fillStyle = GOLD[1];
  c.fillRect(x0, fy - 4, x1 - x0, 1.6);
  c.fillRect(x0, fy + 9, x1 - x0, 1.6);
  for (let x = x0 + 10; x < x1 - 10; x += 22) {
    ellipse(c, x, fy + 2.5, 3, 3);
    c.fillStyle = "#d9b061";
    c.fill();
  }
}

/** Petals, fallen fronds and prism glints across the hall floor. */
function hallScatter(c: Ctx, r: () => number) {
  const { x, y, width, height } = WORLD;
  for (let i = 0; i < 1500; i++) {
    const px = x + r() * width,
      py = y + r() * height;
    if (inGrown(px, py, BAND1 + 4)) continue;
    const near = clamp01(
      1 - (Math.max(-px, px - W, -py, py - H, 0) - 120) / 600,
    );
    if (r() > near) continue;
    if (r() < 0.8) {
      const a = r() * TAU;
      ellipse(c, px, py, 3.4, 2.2, a);
      c.fillStyle = pick(r, PETAL);
      c.fill();
    } else {
      leaf(
        c,
        px,
        py,
        r() * TAU,
        16 + r() * 10,
        3,
        "#b49a62",
        "rgba(110,86,44,0.4)",
        0.1,
      );
    }
  }
}

/** Sunbeams slanting in from the upper left, and prism glints. */
function light(c: Ctx) {
  const r = rng(551);
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 12; i++) {
    const bx = WORLD.x - 600 + i * 380 + r() * 160;
    const bw = 60 + r() * 160;
    const g = c.createLinearGradient(
      bx,
      WORLD.y,
      bx + 1300,
      WORLD.y + WORLD.height,
    );
    const a = 0.05 + r() * 0.05;
    g.addColorStop(0, "rgba(255,238,196,0)");
    g.addColorStop(0.45, `rgba(255,238,196,${a})`);
    g.addColorStop(1, "rgba(255,238,196,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(bx, WORLD.y);
    c.lineTo(bx + bw, WORLD.y);
    c.lineTo(bx + bw + 1300, WORLD.y + WORLD.height);
    c.lineTo(bx + 1300, WORLD.y + WORLD.height);
    c.closePath();
    c.fill();
  }
  c.restore();
  // Prism glints: a cross of light and a tiny rainbow beside it.
  for (let i = 0; i < 140; i++) {
    const px = WORLD.x + r() * WORLD.width,
      py = WORLD.y + r() * WORLD.height;
    if (inGrown(px, py, 60)) continue;
    const s = 3 + r() * 6;
    c.save();
    c.globalCompositeOperation = "lighter";
    blob(c, px, py, s * 3, s * 3, [255, 240, 210], 0.18);
    c.fillStyle = "rgba(255,250,235,0.75)";
    c.beginPath();
    c.moveTo(px - s, py);
    c.lineTo(px, py - s * 0.18);
    c.lineTo(px + s, py);
    c.lineTo(px, py + s * 0.18);
    c.closePath();
    c.moveTo(px, py - s);
    c.lineTo(px + s * 0.18, py);
    c.lineTo(px, py + s);
    c.lineTo(px - s * 0.18, py);
    c.closePath();
    c.fill();
    if (r() < 0.5) {
      const a = r() * Math.PI;
      for (let k = 0; k < 5; k++) {
        const o = (k - 2) * 2.6;
        ellipse(
          c,
          px + 10 + Math.cos(a) * o,
          py + 6 + Math.sin(a) * o,
          7,
          1.5,
          a + Math.PI / 2,
        );
        c.fillStyle = css(PRISM[k], 0.22);
        c.fill();
      }
    }
    c.restore();
  }
}

function* paint(c: Ctx, part: Part) {
  if (part === "court") {
    yield* court(c);
    return;
  }
  // The court's interior is never seen in the world painting: a flat fill.
  c.fillStyle = css(CREAM[1]);
  c.fillRect(0, 0, W, H);
  hallFloor(c);
  outerBand(c);
  backWall(c);
  windowPools(c);
  roofLight(c);
  surround(c);
  light(c);
  grade(
    c,
    WORLD.x,
    WORLD.y,
    WORLD.width,
    WORLD.height,
    hex("#fff3d6"),
    hex("#6a4a28"),
    0.26,
  );
  vignette(c, EDGE, 1000, 2100, 0.55);
}

export const sunAtrium: WorldPainter = { paint, edge: css(EDGE) };
