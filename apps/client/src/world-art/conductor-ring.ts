/**
 * The Storm Twins' Conductor Ring: riveted steel deck plates with blue
 * conductive seams inside a copper-capped barrier; beyond it a works floor of
 * steel panels with hazard stripes, cable runs, glowing conduits and tesla
 * coils crackling at the corners.
 *
 * The court is brushed steel deck plate, mid-dark and calm in the middle:
 * per-plate brushing, tarnish, rivet rows, a few dim conductive seams, worn
 * hazard paint and stencils in the corners and edges, scorch and Lichtenberg
 * burns, oil. The landmark rings (raid-ring-pieces.ts paintRingInlay) are
 * left clear. Past the copper-capped barrier: hazard band, tread-plate
 * walkway with a glowing conduit, a works floor of panels and grates, and
 * the machines (conductor-ring-parts.ts).
 */
import {
  type Ctx,
  type Part,
  type WorldPainter,
  WORLD,
  ring,
  inGrown,
  noiseLayer,
  grade,
  vignette,
  withCourtClipStages,
} from "./kit";
import {
  type RGB,
  W,
  H,
  rng,
  valueNoise,
  hex,
  mix,
  css,
  ramp,
  ellipse,
  poly,
  blob,
  glow,
  textureStages,
  shadowLayer,
} from "./brush";
import {
  type Prop,
  BLUE,
  COPPER,
  STEEL,
  hash,
  lin,
  rivets,
  insulator,
  boltSign,
  bolt,
  sparks,
  teslaCoil,
  transformer,
  capBank,
  cableTray,
  desk,
  cabinets,
  pipe,
  drumBarrel,
  crate,
  spool,
  lamp,
  signBoard,
  cone,
  bench,
  column,
  dynamo,
  gantry,
  booth,
  gasRack,
  jacobsLadder,
  pallet,
} from "./conductor-ring-parts";

const EDGE = hex("#0a1220");
const TAU = Math.PI * 2;

// ───────────────────────────── landmarks ─────────────────────────────
/** The ring bands raid-arena-art.ts inlays (raid-ring-pieces.ts paintRingInlay). */
const BANDS: [number, number][] = [
  [730, 380],
  [710, 360],
  [500, 285],
  [150, 150],
  [144, 144],
];
/** About how far a court point is from the nearest landmark band. */
function ringDist(x: number, y: number) {
  const dx = x - 800,
    dy = y - 450;
  let m = 1e9;
  for (const [rx, ry] of BANDS) {
    const e = Math.hypot(dx / rx, dy / ry);
    const r = e > 1e-3 ? Math.hypot(dx, dy) / e : ry;
    m = Math.min(m, Math.abs(e - 1) * r);
  }
  return m;
}

// ───────────────────────────── the court ─────────────────────────────
const COLS = 10,
  ROWS = 6,
  PW = W / COLS,
  PH = H / ROWS;
const PLATE_LO = hex("#4c596c"),
  PLATE_HI = hex("#5f6c80");

/** Stripes of worn paint at 45° over a region, broken where the paint has worn through. */
function wornStripes(
  c: Ctx,
  clip: () => void,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  period: number,
  width: number,
  col: RGB,
  alpha: number,
  seed: number,
  dir = 1,
) {
  c.save();
  clip();
  c.clip();
  c.lineWidth = width;
  c.lineCap = "butt";
  const seg = 9;
  for (let s = -bh; s < bw + bh; s += period) {
    // A stripe from the region's top edge, running down-left (or down-right).
    const sx = dir > 0 ? bx + s : bx + bw - s;
    for (let t = 0; t < bh * 1.42; t += seg) {
      const k = t / 1.4142;
      const x0 = sx - dir * k,
        y0 = by + k;
      const x1 = x0 - dir * (seg / 1.4142),
        y1 = y0 + seg / 1.4142;
      if (x1 < bx - 20 || x1 > bx + bw + 20) continue;
      const n =
        valueNoise(x0 / 30, y0 / 30, seed) * 0.65 +
        valueNoise(x0 / 7, y0 / 7, seed + 1) * 0.35;
      const a = alpha * Math.min(1, Math.max(0, (n - 0.3) * 2.6));
      if (a < 0.03) continue;
      c.strokeStyle = css(col, a);
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
    }
  }
  c.restore();
}

/** A scorch: soot, a faint temper ring, and a Lichtenberg burn branching out. */
function scorch(c: Ctx, r: () => number, x: number, y: number, s: number) {
  blob(c, x, y, s * 1.6, s * 1.6 * 0.75, [8, 9, 12], 0.32);
  blob(c, x, y, s * 0.7, s * 0.55, [5, 5, 8], 0.28);
  c.save();
  c.translate(x, y);
  c.scale(1, 0.75);
  const g = c.createRadialGradient(0, 0, s * 0.8, 0, 0, s * 2.4);
  g.addColorStop(0, "rgba(140,104,60,0)");
  g.addColorStop(0.35, "rgba(140,104,60,0.08)");
  g.addColorStop(0.65, "rgba(70,86,150,0.07)");
  g.addColorStop(1, "rgba(70,86,150,0)");
  c.fillStyle = g;
  c.fillRect(-s * 2.4, -s * 2.4, s * 4.8, s * 4.8);
  c.restore();
  c.strokeStyle = "rgba(10,10,14,0.3)";
  c.lineCap = "round";
  const branch = (
    px: number,
    py: number,
    a: number,
    len: number,
    w: number,
    depth: number,
  ) => {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(px, py);
    let qx = px,
      qy = py;
    const n = 4;
    for (let k = 0; k < n; k++) {
      a += (r() - 0.5) * 0.8;
      qx += (Math.cos(a) * len) / n;
      qy += (Math.sin(a) * len * 0.75) / n;
      c.lineTo(qx, qy);
    }
    c.stroke();
    if (depth > 0) {
      branch(qx, qy, a - 0.5 - r() * 0.3, len * 0.62, w * 0.65, depth - 1);
      branch(qx, qy, a + 0.4 + r() * 0.3, len * 0.55, w * 0.6, depth - 1);
    }
  };
  const arms = 4 + Math.floor(r() * 3);
  for (let k = 0; k < arms; k++)
    branch(x, y, (k / arms) * TAU + r() * 0.6, s * (0.9 + r() * 0.5), 2.2, 3);
}

/** A dark oil stain with a faint sheen at its edge. */
function oil(c: Ctx, r: () => number, x: number, y: number, s: number) {
  const pts: [number, number][] = [];
  const ph = r() * 10;
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * TAU;
    const rr =
      s *
      (0.75 + 0.35 * Math.sin(a * 3 + ph) * Math.cos(a * 2 - ph) + r() * 0.15);
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6]);
  }
  poly(c, pts);
  c.fillStyle = "rgba(8,10,16,0.26)";
  c.fill();
  c.strokeStyle = "rgba(120,110,170,0.1)";
  c.lineWidth = 2;
  c.stroke();
  ellipse(c, x - s * 0.2, y - s * 0.12, s * 0.4, s * 0.1, -0.2);
  c.fillStyle = "rgba(170,195,220,0.07)";
  c.fill();
  // Drips and a smear trailing off.
  for (let k = 0; k < 4; k++) {
    ellipse(
      c,
      x + (r() - 0.5) * s * 2.6,
      y + (r() - 0.5) * s * 1.2,
      2 + r() * 4,
      1.5 + r() * 2,
    );
    c.fillStyle = "rgba(8,10,16,0.24)";
    c.fill();
  }
}

type Picto = "bolt" | "noentry" | "hand" | "zone";
/**
 * A painted stencil pictogram (no words: the game ships in six languages),
 * centred on (x, y), about `size` px across, in one flat colour.
 */
function pictogram(
  c: Ctx,
  kind: Picto,
  x: number,
  y: number,
  size: number,
  col: string,
  rot = 0,
) {
  const s = size / 2;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = col;
  c.strokeStyle = col;
  c.lineJoin = "round";
  if (kind === "bolt") {
    // A lightning bolt in a triangle.
    c.lineWidth = s * 0.16;
    poly(c, [
      [0, -s],
      [s * 1.1, s * 0.85],
      [-s * 1.1, s * 0.85],
    ]);
    c.stroke();
    poly(c, [
      [s * 0.12, -s * 0.5],
      [-s * 0.28, s * 0.2],
      [0, s * 0.16],
      [-s * 0.14, s * 0.68],
      [s * 0.3, -s * 0.04],
      [s * 0.02, 0],
    ]);
    c.fill();
  } else if (kind === "noentry") {
    // A disc with a bar across.
    c.lineWidth = s * 0.18;
    c.beginPath();
    c.arc(0, 0, s * 0.9, 0, TAU);
    c.stroke();
    c.fillRect(-s * 0.6, -s * 0.16, s * 1.2, s * 0.32);
  } else if (kind === "hand") {
    // An open palm: stop.
    c.beginPath();
    c.roundRect(-s * 0.5, -s * 0.05, s * 1.0, s * 0.85, s * 0.25);
    c.fill();
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.roundRect(
        -s * 0.5 + k * s * 0.26,
        -s * (0.85 - Math.abs(k - 1.5) * 0.1),
        s * 0.2,
        s * 0.95,
        s * 0.1,
      );
      c.fill();
    }
    c.save();
    c.translate(s * 0.45, s * 0.25);
    c.rotate(-0.7);
    c.beginPath();
    c.roundRect(-s * 0.1, -s * 0.55, s * 0.2, s * 0.6, s * 0.1);
    c.fill();
    c.restore();
  } else {
    // A zone marker: a framed block of diagonal stripes.
    c.lineWidth = s * 0.1;
    c.strokeRect(-s, -s * 0.55, s * 2, s * 1.1);
    c.save();
    c.beginPath();
    c.rect(-s, -s * 0.55, s * 2, s * 1.1);
    c.clip();
    for (let k = -3; k <= 3; k++) {
      poly(c, [
        [k * s * 0.5 - s * 0.6, s * 0.6],
        [k * s * 0.5 - s * 0.35, s * 0.6],
        [k * s * 0.5 + s * 0.35, -s * 0.6],
        [k * s * 0.5 + s * 0.1, -s * 0.6],
      ]);
      c.fill();
    }
    c.restore();
  }
  c.restore();
}

function* court(c: Ctx) {
  yield* withCourtClipStages(c, function* () {
    const r = rng(131);
    // Plate joints.
    c.fillStyle = "#151c28";
    c.fillRect(0, 0, W, H);
    // Plates: each its own tone, a touch warmer or cooler.
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const x = i * PW,
          y = j * PH;
        const t = hash(i, j, 1);
        let col = mix(PLATE_LO, PLATE_HI, 0.25 + t * 0.55);
        const tint = hash(i, j, 9);
        if (tint < 0.2) col = mix(col, hex("#5d5c60"), 0.35);
        else if (tint > 0.85) col = mix(col, hex("#4a5e78"), 0.35);
        c.fillStyle = lin(c, x, y, x + PW, y + PH, [
          [0, css(mix(col, [235, 240, 250], 0.07))],
          [1, css(mix(col, [0, 0, 0], 0.1))],
        ]);
        c.fillRect(x + 1.6, y + 1.6, PW - 3.2, PH - 3.2);
      }
    // Brushed grain, each plate brushed along or across.
    yield* textureStages(c, 0, 0, W, H, 1.5, 3, (wx, wy) => {
      const i = Math.min(COLS - 1, (wx / PW) | 0),
        j = Math.min(ROWS - 1, (wy / PH) | 0);
      const hz = hash(i, j, 2) < 0.6;
      const a = hz ? wx : wy,
        b = hz ? wy : wx;
      const s = valueNoise(a / 170 + i * 17.3, b / 2.1 + j * 5.1, 41) - 0.5;
      const f = valueNoise(a / 45 + j * 3.3, b / 1.2 + i * 9.7, 43) - 0.5;
      const sheen = valueNoise(a / 260 + i * 3.1, b / 70 + j * 2.9, 45) - 0.5;
      const v = s * 0.55 + f * 0.3 + sheen * 0.45;
      return v > 0 ? [205, 218, 236, v * 70] : [8, 12, 20, -v * 85];
    });
    yield;
    // Tarnish and wear at a larger scale.
    noiseLayer(c, 0, 0, W, H, 6, 230, 132, (n, wx, wy) => {
      const m = valueNoise(wx / 70, wy / 70, 133);
      if (n > 0.56)
        return [92, 78, 62, Math.min(60, (n - 0.56) * 220 + m * 10)];
      if (n < 0.4) return [16, 24, 38, Math.min(70, (0.4 - n) * 240)];
      return [0, 0, 0, 0];
    });
    yield;
    // Bevels: lit top-left edges, shaded bottom-right.
    c.lineWidth = 1.4;
    c.strokeStyle = "rgba(200,214,234,0.24)";
    c.beginPath();
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const x = i * PW + 2.4,
          y = j * PH + 2.4;
        c.moveTo(x, y + PH - 5);
        c.lineTo(x, y);
        c.lineTo(x + PW - 5, y);
      }
    c.stroke();
    c.strokeStyle = "rgba(6,10,18,0.5)";
    c.lineWidth = 1.8;
    c.beginPath();
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const x = i * PW + PW - 2.4,
          y = j * PH + PH - 2.4;
        c.moveTo(x - PW + 5, y);
        c.lineTo(x, y);
        c.lineTo(x, y - PH + 5);
      }
    c.stroke();
    // Bolted patch plates over old damage (flush, a shade off the deck).
    const patches: [number, number, number, number][] = [
      [36, 210, 70, 56],
      [1500, 690, 70, 56],
      [700, 196, 60, 42],
      [1000, 380, 70, 56],
      [520, 330, 64, 50],
    ];
    for (const [px, py, pw, ph] of patches) {
      c.fillStyle = "rgba(6,10,16,0.45)";
      c.fillRect(px + 1.5, py + 2, pw, ph);
      c.fillStyle = lin(c, px, py, px + pw, py + ph, [
        [0, "#69768a"],
        [1, "#4e5a6c"],
      ]);
      c.fillRect(px, py, pw, ph);
      c.strokeStyle = "rgba(210,222,240,0.28)";
      c.lineWidth = 1;
      c.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
      rivets(
        c,
        [
          [px + 6, py + 6],
          [px + pw - 6, py + 6],
          [px + 6, py + ph - 6],
          [px + pw - 6, py + ph - 6],
        ],
        1.8,
      );
    }
    // Rivet rows along every plate edge, kept off the ring bands.
    const pts: [number, number][] = [];
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const x = i * PW,
          y = j * PH;
        const nx = 7,
          ny = 6;
        for (let k = 0; k < nx; k++) {
          const rx = x + 14 + (k * (PW - 28)) / (nx - 1);
          pts.push([rx, y + 8], [rx, y + PH - 8]);
        }
        for (let k = 1; k < ny - 1; k++) {
          const ry = y + 14 + (k * (PH - 28)) / (ny - 1);
          pts.push([x + 8, ry], [x + PW - 8, ry]);
        }
      }
    rivets(
      c,
      pts.filter(([x, y]) => ringDist(x, y) > 9),
      1.7,
    );
    // Conductive seams: recessed channels along a few joints, dim blue.
    const seams: [number, number, number, number][] = [
      [2 * PW, 0, 2 * PW, H],
      [8 * PW, 0, 8 * PW, H],
      [0, PH, W, PH],
      [0, 5 * PH, W, 5 * PH],
    ];
    const seamPath = () => {
      c.beginPath();
      for (const [x0, y0, x1, y1] of seams) {
        const len = Math.hypot(x1 - x0, y1 - y0);
        let pen = false;
        for (let t = 0; t <= len; t += 6) {
          const x = x0 + ((x1 - x0) * t) / len,
            y = y0 + ((y1 - y0) * t) / len;
          const ok = ringDist(x, y) > 14;
          if (ok && !pen) c.moveTo(x, y);
          else if (ok) c.lineTo(x, y);
          pen = ok;
        }
      }
    };
    seamPath();
    c.strokeStyle = "rgba(5,9,18,0.65)";
    c.lineWidth = 6;
    c.stroke();
    c.strokeStyle = "rgba(66,128,192,0.42)";
    c.lineWidth = 2.4;
    c.stroke();
    c.strokeStyle = "rgba(150,196,236,0.16)";
    c.lineWidth = 0.8;
    c.stroke();
    // Copper junction studs where the seams cross joints.
    for (const [x0, y0, x1] of seams) {
      const vertical = x0 === x1;
      const n = vertical ? ROWS : COLS;
      for (let k = 1; k < n; k++) {
        const x = vertical ? x0 : k * PW,
          y = vertical ? k * PH : y0;
        if (ringDist(x, y) < 16) continue;
        c.fillStyle = "rgba(4,8,14,0.55)";
        c.fillRect(x - 5, y - 4, 11, 10);
        c.fillStyle = lin(c, x - 5, y - 5, x + 5, y + 5, [
          [0, css(COPPER.lit)],
          [1, css(COPPER.dark)],
        ]);
        c.fillRect(x - 5, y - 5, 10, 10);
        c.fillStyle = "rgba(90,170,150,0.35)";
        c.fillRect(x + 1, y + 1, 4, 3);
      }
    }
    // Worn hazard paint in the corners, clear of the outer rail.
    const corner = (
      cx: number,
      cy: number,
      sx: number,
      sy: number,
      seed: number,
    ) => {
      const A = 236,
        B = 140;
      const tri = () => {
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx + sx * A, cy);
        c.lineTo(cx, cy + sy * B);
        c.closePath();
      };
      wornStripes(
        c,
        tri,
        Math.min(cx, cx + sx * A),
        Math.min(cy, cy + sy * B),
        A,
        B,
        34,
        13,
        [188, 154, 62],
        0.42,
        seed,
        sx * sy,
      );
      // Edge line along the hypotenuse.
      c.save();
      c.strokeStyle = "rgba(188,154,62,0.3)";
      c.lineWidth = 4;
      c.setLineDash([26, 6, 14, 5]);
      c.beginPath();
      c.moveTo(cx + sx * (A + 8), cy);
      c.lineTo(cx, cy + sy * (B + 5));
      c.stroke();
      c.restore();
    };
    corner(0, 0, 1, 1, 141);
    corner(W, 0, -1, 1, 142);
    corner(0, H, 1, -1, 143);
    corner(W, H, -1, -1, 144);
    // Stencils on the edges and corner warning plates.
    const faded = "rgba(200,210,224,0.16)";
    pictogram(c, "bolt", 430, 50, 34, faded);
    pictogram(c, "noentry", 1170, 50, 32, faded);
    pictogram(c, "hand", 430, 852, 30, faded);
    pictogram(c, "bolt", 1170, 852, 34, faded);
    pictogram(c, "zone", 38, 450, 30, "rgba(200,210,224,0.13)", Math.PI / 2);
    pictogram(
      c,
      "zone",
      W - 38,
      450,
      30,
      "rgba(200,210,224,0.13)",
      Math.PI / 2,
    );
    for (const [x, y, rot] of [
      [600, 38, 0],
      [1000, 38, Math.PI],
      [600, 862, 0],
      [1000, 862, Math.PI],
    ] as [number, number, number][]) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = "rgba(200,210,224,0.13)";
      for (let k = 0; k < 3; k++) {
        poly(c, [
          [k * 16 - 6, -8],
          [k * 16 + 2, 0],
          [k * 16 - 6, 8],
          [k * 16 - 1, 8],
          [k * 16 + 7, 0],
          [k * 16 - 1, -8],
        ]);
        c.fill();
      }
      c.restore();
    }
    c.save();
    c.globalAlpha = 0.4;
    for (const [x, y] of [
      [92, 64],
      [W - 92, 64],
      [92, H - 52],
      [W - 92, H - 52],
    ])
      boltSign(c, x, y, 30, 0.9);
    c.restore();
    // Drain strips by the top and bottom edges.
    for (const [x, y] of [
      [540, 28],
      [1020, 28],
      [540, 872],
      [1020, 872],
    ]) {
      c.fillStyle = "rgba(6,10,16,0.55)";
      c.fillRect(x - 1, y - 8, 66, 18);
      c.fillStyle = "#3c4656";
      c.fillRect(x, y - 9, 64, 16);
      c.fillStyle = "rgba(4,6,10,0.85)";
      for (let k = 0; k < 8; k++) c.fillRect(x + 4 + k * 7.6, y - 6, 4, 10);
      c.strokeStyle = "rgba(200,214,234,0.2)";
      c.lineWidth = 1;
      c.strokeRect(x + 0.5, y - 8.5, 63, 15);
    }
    // Scorch marks between the bands and in the corners.
    for (const [x, y, s] of [
      [470, 470, 30],
      [1150, 420, 34],
      [810, 236, 18],
      [240, 820, 26],
      [1380, 92, 24],
      [1490, 790, 18],
      [130, 150, 16],
    ] as [number, number, number][])
      scorch(c, r, x, y, s);
    // Oil and wet patches near the walls.
    for (const [x, y, s] of [
      [300, 30, 22],
      [1450, 870, 26],
      [36, 640, 18],
      [1568, 260, 20],
      [1240, 860, 14],
    ] as [number, number, number][])
      oil(c, r, x, y, s);
    // Fine grit and scuffs.
    for (let k = 0; k < 2200; k++) {
      const x = r() * W,
        y = r() * H;
      c.fillStyle = r() < 0.5 ? "rgba(200,212,230,0.18)" : "rgba(5,8,14,0.3)";
      const s = 0.7 + r() * 1.2;
      c.fillRect(x, y, s, s * 0.8);
    }
    c.strokeStyle = "rgba(190,204,224,0.08)";
    c.lineWidth = 0.8;
    c.beginPath();
    for (let k = 0; k < 160; k++) {
      const x = r() * W,
        y = r() * H,
        a = r() * Math.PI,
        l = 8 + r() * 30;
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.6);
    }
    c.stroke();
    // Light: soft overhead pools, the coils' blue spill in the corners.
    glow(c, 420, 430, 360, 260, [210, 220, 236], 0.04);
    glow(c, 1180, 470, 360, 260, [210, 220, 236], 0.04);
    for (const [x, y] of [
      [-60, -40],
      [W + 60, -40],
      [-60, H + 40],
      [W + 60, H + 40],
    ])
      glow(c, x, y, 260, 200, BLUE, 0.07);
    // The barrier's shade along the walls (strongest top and left).
    const top = c.createLinearGradient(0, 0, 0, 90);
    top.addColorStop(0, "rgba(6,10,20,0.5)");
    top.addColorStop(1, "rgba(6,10,20,0)");
    c.fillStyle = top;
    c.fillRect(0, 0, W, 90);
    const left = c.createLinearGradient(0, 0, 70, 0);
    left.addColorStop(0, "rgba(6,10,20,0.42)");
    left.addColorStop(1, "rgba(6,10,20,0)");
    c.fillStyle = left;
    c.fillRect(0, 0, 70, H);
    const right = c.createLinearGradient(W, 0, W - 40, 0);
    right.addColorStop(0, "rgba(6,10,20,0.25)");
    right.addColorStop(1, "rgba(6,10,20,0)");
    c.fillStyle = right;
    c.fillRect(W - 40, 0, 40, H);
    const bottom = c.createLinearGradient(0, H, 0, H - 40);
    bottom.addColorStop(0, "rgba(6,10,20,0.25)");
    bottom.addColorStop(1, "rgba(6,10,20,0)");
    c.fillStyle = bottom;
    c.fillRect(0, H - 40, W, 40);
    // Keep the deck as deep as the old one's (about 72 of 255): the twins'
    // pale cues (marks, pads, links, the filament) lose contrast on a
    // lighter steel, and the Spire's summit grade sits on top of this.
    c.globalCompositeOperation = "multiply";
    c.fillStyle = "#d8dce4";
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "source-over";
  });
}

// ───────────────────────────── the works floor ─────────────────────────────
const PANEL = 150;
const BAR_IN = 6,
  BAR_OUT = 50,
  BAR_Z = 28,
  HAZ = 112,
  WALK = 205,
  CONDUIT = 160;

function treadPattern(c: Ctx) {
  const t = document.createElement("canvas");
  t.width = t.height = 28;
  const g = t.getContext("2d")!;
  g.fillStyle = "#353f4e";
  g.fillRect(0, 0, 28, 28);
  const lozenge = (x: number, y: number, a: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = "rgba(6,10,16,0.6)";
    g.beginPath();
    g.ellipse(1, 1.2, 6.5, 1.9, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#596678";
    g.beginPath();
    g.ellipse(0, 0, 6.5, 1.8, 0, 0, TAU);
    g.fill();
    g.fillStyle = "rgba(210,222,240,0.5)";
    g.beginPath();
    g.ellipse(-1, -0.7, 4, 0.7, 0, 0, TAU);
    g.fill();
    g.restore();
  };
  lozenge(7, 7, Math.PI / 4);
  lozenge(21, 21, Math.PI / 4);
  lozenge(21, 7, -Math.PI / 4);
  lozenge(7, 21, -Math.PI / 4);
  return c.createPattern(t, "repeat");
}

function worksFloor(c: Ctx) {
  const { x, y, width, height } = WORLD;
  const r = rng(211);
  const stops = [
    hex("#161c27"),
    hex("#212937"),
    hex("#2c3544"),
    hex("#36404f"),
  ];
  noiseLayer(c, x, y, width, height, 10, 360, 211, (n, wx, wy) => {
    if (inGrown(wx, wy, -12)) return [40, 48, 60, 255];
    const f = valueNoise(wx / 55, wy / 55, 213) - 0.5;
    const col = ramp(stops, (n - 0.5) * 1.5 + 0.55 + f * 0.25);
    return [col[0], col[1], col[2], 255];
  });
  // Panels: each a tone of its own, some swapped for open grating.
  const i0 = Math.floor(x / PANEL),
    i1 = Math.ceil((x + width) / PANEL),
    j0 = Math.floor(y / PANEL),
    j1 = Math.ceil((y + height) / PANEL);
  const grates: [number, number][] = [];
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) {
      const px = i * PANEL,
        py = j * PANEL;
      if (inGrown(px + PANEL / 2, py + PANEL / 2, -40)) continue;
      const t = hash(i, j, 5);
      if (t < 0.06 && !inGrown(px + 75, py + 75, WALK + 120)) {
        grates.push([px, py]);
        continue;
      }
      c.fillStyle =
        t < 0.5
          ? `rgba(4,8,14,${0.05 + t * 0.2})`
          : `rgba(160,175,200,${(t - 0.5) * 0.09})`;
      c.fillRect(px + 2, py + 2, PANEL - 4, PANEL - 4);
    }
  // Grating panels: dark pit under a mesh of bars.
  for (const [px, py] of grates) {
    c.fillStyle = "#0b0f16";
    c.fillRect(px + 3, py + 3, PANEL - 6, PANEL - 6);
    c.strokeStyle = "#3a4555";
    c.lineWidth = 2.4;
    c.beginPath();
    for (let k = 10; k < PANEL - 4; k += 11) {
      c.moveTo(px + 4, py + k);
      c.lineTo(px + PANEL - 4, py + k);
    }
    c.stroke();
    c.strokeStyle = "#2a3341";
    c.lineWidth = 1.4;
    c.beginPath();
    for (let k = 20; k < PANEL - 4; k += 22) {
      c.moveTo(px + k, py + 4);
      c.lineTo(px + k, py + PANEL - 4);
    }
    c.stroke();
    c.strokeStyle = "rgba(196,160,58,0.45)";
    c.lineWidth = 3;
    c.strokeRect(px + 4, py + 4, PANEL - 8, PANEL - 8);
  }
  // Seams with a lit lip, rivets at panel corners.
  c.strokeStyle = "rgba(4,7,12,0.75)";
  c.lineWidth = 3;
  c.beginPath();
  for (let i = i0; i <= i1; i++) {
    c.moveTo(i * PANEL, y);
    c.lineTo(i * PANEL, y + height);
  }
  for (let j = j0; j <= j1; j++) {
    c.moveTo(x, j * PANEL);
    c.lineTo(x + width, j * PANEL);
  }
  c.stroke();
  c.strokeStyle = "rgba(150,166,190,0.16)";
  c.lineWidth = 1.2;
  c.beginPath();
  for (let i = i0; i <= i1; i++) {
    c.moveTo(i * PANEL + 2.5, y);
    c.lineTo(i * PANEL + 2.5, y + height);
  }
  for (let j = j0; j <= j1; j++) {
    c.moveTo(x, j * PANEL + 2.5);
    c.lineTo(x + width, j * PANEL + 2.5);
  }
  c.stroke();
  const rv: [number, number][] = [];
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) {
      const px = i * PANEL,
        py = j * PANEL;
      if (inGrown(px + 75, py + 75, HAZ)) continue;
      rv.push(
        [px + 10, py + 10],
        [px + PANEL - 10, py + 10],
        [px + 10, py + PANEL - 10],
        [px + PANEL - 10, py + PANEL - 10],
      );
    }
  rivets(c, rv, 2.2);
  // Stains, puddles and scuffs on the works floor.
  for (let k = 0; k < 40; k++) {
    const px = x + r() * width,
      py = y + r() * height;
    if (inGrown(px, py, WALK + 30)) continue;
    blob(
      c,
      px,
      py,
      30 + r() * 90,
      20 + r() * 50,
      r() < 0.7 ? [4, 6, 10] : [110, 90, 60],
      0.18,
    );
  }
  for (let k = 0; k < 900; k++) {
    const px = x + r() * width,
      py = y + r() * height;
    c.fillStyle = r() < 0.5 ? "rgba(170,186,210,0.12)" : "rgba(2,4,8,0.3)";
    c.fillRect(px, py, 2, 1.6);
  }
}

/** Small litter on the works floor: bolts, nuts, cable offcuts, a dropped sheet. */
function debris(c: Ctx, r: () => number) {
  const { x, y, width, height } = WORLD;
  const cut = ["#1a1c20", "#33507a", "#7a5532", "#5d3a3a", "#3c5a3f"];
  for (let k = 0; k < 260; k++) {
    const px = x + 120 + r() * (width - 240),
      py = y + 120 + r() * (height - 240);
    if (inGrown(px, py, WALK + 16)) continue;
    const t = r();
    if (t < 0.45) {
      c.fillStyle = "rgba(3,5,9,0.5)";
      c.fillRect(px + 1, py + 1, 4, 3);
      c.fillStyle = r() < 0.5 ? "#7d8a9c" : "#5e6878";
      c.fillRect(px, py, 4, 3);
    } else if (t < 0.85) {
      const a = r() * Math.PI,
        l = 10 + r() * 22;
      c.strokeStyle = cut[(r() * cut.length) | 0];
      c.lineWidth = 2.2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(px, py);
      c.quadraticCurveTo(
        px + Math.cos(a) * l * 0.5 + (r() - 0.5) * 12,
        py + Math.sin(a) * l * 0.3 + (r() - 0.5) * 8,
        px + Math.cos(a) * l,
        py + Math.sin(a) * l * 0.6,
      );
      c.stroke();
      c.lineCap = "butt";
    } else {
      c.save();
      c.translate(px, py);
      c.rotate((r() - 0.5) * 1.2);
      c.fillStyle = "rgba(3,5,9,0.4)";
      c.fillRect(1.5, 2, 22, 15);
      c.fillStyle = "#8a8679";
      c.fillRect(0, 0, 22, 15);
      c.fillStyle = "rgba(50,50,60,0.45)";
      for (let l = 0; l < 4; l++) c.fillRect(3, 3 + l * 3, 16 - l * 2, 1);
      c.restore();
    }
  }
}

/** Water puddles that catch the blue light. */
function puddle(c: Ctx, r: () => number, x: number, y: number, s: number) {
  const pts: [number, number][] = [];
  const ph = r() * 9;
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * TAU;
    const rr =
      s * (0.8 + 0.3 * Math.sin(a * 2 + ph) + 0.15 * Math.sin(a * 5 - ph));
    pts.push([x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr * 0.55]);
  }
  poly(c, pts);
  c.fillStyle = lin(c, x - s, y - s * 0.5, x + s, y + s * 0.5, [
    [0, "rgba(40,70,110,0.55)"],
    [0.5, "rgba(14,22,36,0.6)"],
    [1, "rgba(30,54,90,0.55)"],
  ]);
  c.fill();
  c.strokeStyle = "rgba(150,190,230,0.22)";
  c.lineWidth = 1.5;
  c.stroke();
  // Reflected streaks.
  c.fillStyle = "rgba(160,200,240,0.18)";
  for (let k = 0; k < 3; k++) {
    ellipse(
      c,
      x + (r() - 0.5) * s,
      y + (r() - 0.5) * s * 0.3,
      s * (0.2 + r() * 0.3),
      1.5,
    );
    c.fill();
  }
}

function hazardBand(c: Ctx) {
  const band = () => {
    c.beginPath();
    ring(c, HAZ, 0.4);
    ring(c, BAR_OUT + 4, 0.4);
  };
  band();
  c.fillStyle = "#1a1d23";
  c.fill("evenodd");
  // Stripes, varied in tone and chipped where boots have worn them.
  c.save();
  band();
  c.clip("evenodd");
  wornStripes(
    c,
    () => c.rect(-HAZ, -HAZ, W + 2 * HAZ, H + 2 * HAZ),
    -HAZ,
    -HAZ,
    W + 2 * HAZ,
    H + 2 * HAZ,
    44,
    20,
    [190, 152, 52],
    0.78,
    151,
  );
  // Grime and boot scuffs over it.
  const r = rng(152);
  for (let k = 0; k < 140; k++) {
    const f = r();
    const d = BAR_OUT + 8 + r() * (HAZ - BAR_OUT - 12);
    const s = 2 * (W + H + 4 * d);
    let t = f * s,
      px: number,
      py: number;
    if (t < W + 2 * d) {
      px = -d + t;
      py = -d;
    } else if ((t -= W + 2 * d) < H + 2 * d) {
      px = W + d;
      py = -d + t;
    } else if ((t -= H + 2 * d) < W + 2 * d) {
      px = W + d - t;
      py = H + d;
    } else {
      t -= W + 2 * d;
      px = -d;
      py = H + d - t;
    }
    blob(c, px, py, 10 + r() * 30, 6 + r() * 14, [12, 12, 14], 0.3);
  }
  c.restore();
  c.strokeStyle = "rgba(10,12,16,0.8)";
  c.lineWidth = 3;
  c.beginPath();
  ring(c, HAZ, 0.4);
  c.stroke();
}

function walkway(c: Ctx) {
  const path = () => {
    c.beginPath();
    ring(c, WALK, 0.4);
    ring(c, HAZ, 0.4);
  };
  path();
  const pat = treadPattern(c);
  if (pat) {
    c.fillStyle = pat;
    c.fill("evenodd");
  }
  // Wear down the middle of the walkway, edge lines.
  path();
  c.save();
  c.clip("evenodd");
  noiseLayer(
    c,
    -WALK,
    -WALK,
    W + 2 * WALK,
    H + 2 * WALK,
    10,
    120,
    161,
    (n, wx, wy) =>
      inGrown(wx, wy, WALK) && !inGrown(wx, wy, HAZ)
        ? n > 0.5
          ? [150, 164, 186, (n - 0.5) * 90]
          : [4, 6, 12, (0.5 - n) * 200]
        : [0, 0, 0, 0],
  );
  c.restore();
  c.strokeStyle = "rgba(188,154,62,0.55)";
  c.lineWidth = 5;
  c.setLineDash([60, 8, 30, 6]);
  c.beginPath();
  ring(c, WALK - 6, 0.4);
  c.stroke();
  c.setLineDash([]);
  c.strokeStyle = "rgba(6,9,14,0.8)";
  c.lineWidth = 3;
  c.beginPath();
  ring(c, WALK, 0.4);
  c.stroke();
}

function conduit(c: Ctx) {
  const p = () => {
    c.beginPath();
    ring(c, CONDUIT, 0.4);
    // Spurs out to the coils.
    for (const [x0, y0, x1, y1] of SPURS) {
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
    }
  };
  p();
  c.strokeStyle = "#090d14";
  c.lineWidth = 16;
  c.stroke();
  c.strokeStyle = "#1f2a3a";
  c.lineWidth = 10;
  c.stroke();
  c.save();
  c.globalCompositeOperation = "lighter";
  c.strokeStyle = "rgba(60,130,255,0.12)";
  c.lineWidth = 30;
  c.stroke();
  c.restore();
  c.strokeStyle = "rgba(92,170,250,0.8)";
  c.lineWidth = 3;
  c.stroke();
  c.strokeStyle = "rgba(200,232,255,0.6)";
  c.lineWidth = 1;
  c.stroke();
  // Clamps across the channel.
  const cl: [number, number][] = [];
  for (let k = 0; k < 64; k++) {
    const f = k / 64;
    const d = CONDUIT,
      s = 2 * (W + H + 4 * d);
    let t = f * s;
    if (t < W + 2 * d) cl.push([-d + t, -d]);
    else if ((t -= W + 2 * d) < H + 2 * d) cl.push([W + d, -d + t]);
    else if ((t -= H + 2 * d) < W + 2 * d) cl.push([W + d - t, H + d]);
    else cl.push([-d, H + d - (t - W - 2 * d)]);
  }
  c.fillStyle = "#3d4859";
  for (const [x, y] of cl) {
    if (Math.abs(x + CONDUIT) < 2 || Math.abs(x - W - CONDUIT) < 2)
      c.fillRect(x - 9, y - 2, 18, 4);
    else c.fillRect(x - 2, y - 9, 4, 18);
  }
}

/** The copper-capped steel barrier round the court, with insulators on its cap. */
function barrier(c: Ctx, side: "top" | "sides" | "bottom") {
  const capY = (y0: number, y1: number, x0: number, x1: number) => {
    // A copper cap seen from above: a rounded bar with a hot highlight.
    c.fillStyle = lin(c, 0, y0, 0, y1, [
      [0, css(COPPER.dark)],
      [0.25, css(COPPER.hi)],
      [0.5, css(COPPER.lit)],
      [1, css(COPPER.dark)],
    ]);
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
  };
  const capX = (x0: number, x1: number, y0: number, y1: number) => {
    c.fillStyle = lin(c, x0, 0, x1, 0, [
      [0, css(COPPER.dark)],
      [0.25, css(COPPER.hi)],
      [0.5, css(COPPER.lit)],
      [1, css(COPPER.dark)],
    ]);
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
  };
  const steelTopY = (y0: number, y1: number, x0: number, x1: number) => {
    c.fillStyle = lin(c, 0, y0, 0, y1, [
      [0, "#5a677a"],
      [0.5, "#465264"],
      [1, "#323c4b"],
    ]);
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = "rgba(220,230,245,0.25)";
    c.fillRect(x0, y0, x1 - x0, 1.4);
  };
  const steelTopX = (x0: number, x1: number, y0: number, y1: number) => {
    c.fillStyle = lin(c, x0, 0, x1, 0, [
      [0, "#5a677a"],
      [0.5, "#465264"],
      [1, "#323c4b"],
    ]);
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = "rgba(220,230,245,0.25)";
    c.fillRect(x0, y0, 1.4, y1 - y0);
  };
  const r = rng(side === "top" ? 171 : side === "sides" ? 172 : 173);
  const patina = (x0: number, y0: number, w: number, h: number, n: number) => {
    for (let k = 0; k < n; k++) {
      ellipse(c, x0 + r() * w, y0 + r() * h, 2 + r() * 7, 1 + r() * 3);
      c.fillStyle = r() < 0.6 ? "rgba(84,160,138,0.35)" : "rgba(40,22,10,0.3)";
      c.fill();
    }
  };
  const face = (x0: number, y0: number, w: number, h: number) => {
    // The steel face toward the camera: panels, ribs, rivets, a blue line.
    c.fillStyle = lin(c, 0, y0, 0, y0 + h, [
      [0, "#4a576a"],
      [1, "#262e3b"],
    ]);
    c.fillRect(x0, y0, w, h);
    c.fillStyle = "rgba(6,9,14,0.55)";
    for (let s = x0 + 60; s < x0 + w; s += 120) c.fillRect(s, y0, 2, h);
    c.fillStyle = "rgba(190,205,225,0.14)";
    for (let s = x0 + 62; s < x0 + w; s += 120) c.fillRect(s, y0, 1.2, h);
    const rv: [number, number][] = [];
    for (let s = x0 + 12; s < x0 + w; s += 20) rv.push([s, y0 + 6]);
    rivets(c, rv, 1.5);
    c.fillStyle = "rgba(70,140,220,0.45)";
    c.fillRect(x0, y0 + h - 9, w, 1.6);
    // Amber service lamps.
    for (let s = x0 + 180; s < x0 + w - 40; s += 360) {
      c.fillStyle = "#e0a948";
      c.fillRect(s, y0 + 11, 8, 5);
    }
  };
  const O = BAR_OUT,
    I = BAR_IN,
    Z = BAR_Z;
  if (side === "top") {
    // Top face (the cap) at y -O-Z..-I-Z, front face to the ground at -I.
    c.fillStyle = "#2b3442";
    c.fillRect(-O, -O - Z, W + 2 * O, O - I);
    steelTopY(-O - Z, -I - Z, -O, W + O);
    capY(-(O + I) / 2 - Z - 7, -(O + I) / 2 - Z + 7, -O, W + O);
    patina(-O, -(O + I) / 2 - Z - 6, W + 2 * O, 12, 120);
    face(-O, -I - Z, W + 2 * O, Z);
    c.fillStyle = "rgba(0,0,0,0.5)";
    c.fillRect(-O, -I - 2, W + 2 * O, 3);
    c.fillStyle = "rgba(255,226,190,0.35)";
    c.fillRect(-O, -I - Z - 0.8, W + 2 * O, 1.4);
  } else if (side === "sides") {
    for (const sx of [-O, W + I]) {
      c.fillStyle = "#2b3442";
      c.fillRect(sx, -O - Z, O - I, H + O + I + 8);
      steelTopX(sx, sx + O - I, -O - Z, H + O + I + 8 - O - Z);
      const mx = sx + (O - I) / 2;
      capX(mx - 7, mx + 7, -O - Z + 6, H + 30 - Z + O - 6);
      patina(mx - 6, -O - Z, 12, H + 2 * O, 70);
      c.fillStyle = "rgba(6,9,14,0.5)";
      c.fillRect(sx, -O - Z, 1.5, H + 2 * O);
      c.fillRect(sx + O - I - 1.5, -O - Z, 1.5, H + 2 * O);
      // Cap joints with rivet pairs.
      const rv: [number, number][] = [];
      for (let y = 0; y < H + 30; y += 120) {
        c.fillStyle = "rgba(40,20,8,0.6)";
        c.fillRect(sx + 6, y - Z, O - I - 12, 2);
        rv.push([sx + 14, y - Z + 7], [sx + O - I - 14, y - Z + 7]);
      }
      rivets(c, rv, 1.8);
    }
  } else {
    // Bottom: its cap sits on the court's lower edge, its face toward the camera.
    const y0 = H + 30;
    c.fillStyle = "#2b3442";
    c.fillRect(-O, H, W + 2 * O, O - I + 2);
    steelTopY(H, H + O - I + 2, -O, W + O);
    capY(H + (O - I) / 2 - 6, H + (O - I) / 2 + 8, -O, W + O);
    patina(-O, H + (O - I) / 2 - 5, W + 2 * O, 12, 120);
    face(-O, H + O - I, W + 2 * O, Z + 2);
    c.fillStyle = "rgba(255,226,190,0.35)";
    c.fillRect(-O, H + O - I - 0.8, W + 2 * O, 1.4);
    void y0;
  }
}

/** Insulators standing on the barrier's cap, with a copper cable strung between them. */
function capInsulators(c: Ctx, which: "back" | "front") {
  const spots: [number, number][] = [];
  const midTop = -(BAR_OUT + BAR_IN) / 2 - BAR_Z;
  const midBot = H + (BAR_OUT - BAR_IN) / 2 + 2;
  if (which === "back") {
    for (let x = 0; x <= W; x += 200) spots.push([x, midTop + 6]);
    for (let y = 120; y < H; y += 220) {
      spots.push([-(BAR_OUT + BAR_IN) / 2, y - BAR_Z]);
      spots.push([W + (BAR_OUT + BAR_IN) / 2, y - BAR_Z]);
    }
  } else for (let x = 0; x <= W; x += 200) spots.push([x, midBot + 6]);
  const tops: [number, number][] = [];
  for (const [x, y] of spots)
    tops.push([x, insulator(c, x, y, 0, 4, 8, false)]);
  // The strung line along the top row.
  c.strokeStyle = "rgba(110,60,28,0.9)";
  c.lineWidth = 1.6;
  c.beginPath();
  const row = tops.filter(([, y]) => Math.abs(y - tops[0][1]) < 1);
  row.forEach(([x, y], i) => {
    if (!i) c.moveTo(x, y);
    else {
      const [px, py] = row[i - 1];
      c.quadraticCurveTo((px + x) / 2, (py + y) / 2 + 9, x, y);
    }
  });
  c.stroke();
}

// ───────────────────────────── layout ─────────────────────────────
const COILS: [number, number][] = [
  [-250, -200],
  [W + 250, -200],
  [-250, H + 270],
  [W + 250, H + 270],
  [800, -258],
  [800, H + 470],
];
const SPURS: [number, number, number, number][] = [
  [-250, -228, -CONDUIT, -CONDUIT],
  [W + 250, -228, W + CONDUIT, -CONDUIT],
  [-250, H + 243, -CONDUIT, H + CONDUIT],
  [W + 250, H + 243, W + CONDUIT, H + CONDUIT],
  [800, -286, 800, -CONDUIT],
  [800, H + CONDUIT, 800, H + 443],
];

function props(): Prop[] {
  const P: Prop[] = [];
  COILS.forEach(([x, y], i) => P.push(teslaCoil(x, y, 300 + i)));
  // Behind the top wall.
  P.push(transformer(90, -300, 210, 401));
  P.push(transformer(1300, -300, 210, 402));
  P.push(capBank(380, -268, 7, 2));
  P.push(capBank(990, -268, 7, 2));
  P.push(
    cableTray(-120, -228, W + 240, true, 411, [800 + 120 - 70, 800 + 120 + 70]),
  );
  P.push(cabinets(640, -420, 5, 421));
  P.push(lamp(330, -380, 1));
  P.push(lamp(1270, -380, -1));
  P.push(desk(-560, -330, 150, 431));
  P.push(desk(1980, -340, 150, 432, true));
  // The back of the hall.
  P.push(dynamo(80, -520, 420));
  P.push(dynamo(1100, -520, 420));
  P.push(gantry(-260, 1860, -560, 200));
  for (const x of [-860, -460, 2060, 2460]) P.push(column(x, -560, 360));
  P.push(
    ...pipe(
      [
        [-1000, -470],
        [2600, -470],
      ],
      14,
      hex("#5a6b4e"),
      441,
    ),
  );
  // Left side.
  P.push(cableTray(-262, -120, H + 220, false, 451));
  P.push(
    ...pipe(
      [
        [-360, -420],
        [-360, 1240],
      ],
      13,
      hex("#59677a"),
      452,
    ),
  );
  P.push(
    ...pipe(
      [
        [-880, 70],
        [-420, 70],
      ],
      10,
      hex("#6e5a3c"),
      453,
    ),
  );
  P.push(transformer(-700, -60, 200, 454));
  P.push(cabinets(-720, 230, 4, 455));
  P.push(desk(-600, 400, 170, 456));
  P.push(capBank(-660, 640, 6, 3));
  P.push(drumBarrel(-460, 760, hex("#3f6a78")));
  P.push(drumBarrel(-430, 790, hex("#5b6d80")));
  P.push(drumBarrel(-470, 812, hex("#8a5b32")));
  P.push(drumBarrel(-500, 860, hex("#6b7a52"), true));
  P.push(crate(-760, 820, 80, 50, 56, true, 461));
  P.push(crate(-740, 780, 60, 36, 40, false, 462));
  P.push(spool(-600, 900, 30, "#202329"));
  P.push(lamp(-440, 180, -1, false));
  P.push(lamp(-440, 1000, -1));
  P.push(signBoard(-300, 560));
  P.push(cone(-300, 330));
  P.push(cone(-292, 352));
  P.push(cabinets(-900, 980, 3, 463));
  // Right side.
  P.push(cableTray(W + 236, -120, H + 220, false, 471));
  P.push(
    ...pipe(
      [
        [W + 330, -420],
        [W + 330, 1240],
      ],
      13,
      hex("#59677a"),
      472,
    ),
  );
  P.push(
    ...pipe(
      [
        [W + 340, 520],
        [W + 900, 520],
      ],
      10,
      hex("#6e5a3c"),
      473,
    ),
  );
  P.push(capBank(W + 420, -60, 6, 3));
  P.push(bench(W + 420, 210, 180));
  P.push(transformer(W + 450, 420, 200, 474));
  P.push(cabinets(W + 430, 700, 4, 475));
  P.push(desk(W + 420, 880, 170, 476, true));
  P.push(crate(W + 700, 240, 70, 46, 50, true, 477));
  P.push(crate(W + 720, 200, 60, 40, 40, true, 478));
  P.push(spool(W + 760, 640, 34, "#3a5070"));
  P.push(spool(W + 690, 980, 26, "#6a3a2a"));
  P.push(drumBarrel(W + 300 - 20, 1000, hex("#3f6a78")));
  P.push(drumBarrel(W + 280, 1030, hex("#8a5b32")));
  P.push(lamp(W + 400, 120, 1, false));
  P.push(lamp(W + 400, 640, 1));
  P.push(signBoard(W + 290, 320));
  P.push(cone(W + 290, 760));
  P.push(cabinets(W + 720, 1100, 3, 479));
  // In front of the bottom wall.
  P.push(desk(180, H + 240, 160, 481));
  P.push(desk(1250, H + 240, 160, 482, true));
  P.push(capBank(470, H + 250, 6, 2));
  P.push(capBank(940, H + 250, 6, 2));
  P.push(
    cableTray(-120, H + 196, W + 240, true, 483, [
      800 + 120 - 70,
      800 + 120 + 70,
    ]),
  );
  P.push(
    ...pipe(
      [
        [-1000, H + 360],
        [2600, H + 360],
      ],
      15,
      hex("#59677a"),
      484,
    ),
  );
  P.push(drumBarrel(720, H + 330, hex("#5b6d80")));
  P.push(drumBarrel(890, H + 336, hex("#3f6a78")));
  P.push(spool(120, H + 330, 28, "#202329"));
  P.push(crate(1470, H + 300, 70, 44, 48, true, 485));
  P.push(cone(400, H + 330));
  P.push(cone(1180, H + 332));
  // Foreground: heavy mains and columns near the camera.
  P.push(
    ...pipe(
      [
        [-1000, H + 560],
        [2600, H + 560],
      ],
      26,
      hex("#3c4a5a"),
      491,
    ),
  );
  P.push(
    ...pipe(
      [
        [-1000, H + 620],
        [2600, H + 620],
      ],
      20,
      hex("#4d5a3e"),
      492,
    ),
  );
  for (const x of [-700, 300, 1300, 2300]) P.push(column(x, H + 760, 420));
  // More of the hall's working clutter.
  P.push(booth(-960, 560, 200, 601));
  P.push(gasRack(-900, 330, 5));
  P.push(jacobsLadder(-820, 170, 602));
  P.push(pallet(-960, -110, 80, 50, 603));
  P.push(pallet(-900, 790, 70, 46, 604));
  P.push(gasRack(-930, -250, 4));
  P.push(booth(W + 700, 420, 190, 605));
  P.push(gasRack(W + 800, 870, 4));
  P.push(jacobsLadder(W + 820, 60, 606));
  P.push(pallet(W + 860, 230, 80, 50, 607));
  P.push(pallet(W + 520, 1180, 90, 50, 608));
  P.push(jacobsLadder(1590, H + 330, 609));
  P.push(pallet(-180 - 700, H + 300, 80, 50, 610));
  return P;
}

// ───────────────────────────── the world ─────────────────────────────
function world(c: Ctx) {
  worksFloor(c);
  const r = rng(501);
  const all = props();
  // Puddles and floor stains on the works floor.
  for (const [x, y, s] of [
    [-420, 470, 26],
    [-800, 560, 34],
    [W + 520, 330, 30],
    [W + 760, 820, 24],
    [300, -440, 26],
    [1200, H + 440, 30],
    [-560, H + 440, 22],
    [W + 520, -420, 22],
  ] as [number, number, number][])
    puddle(c, r, x, y, s);
  debris(c, rng(511));
  for (const p of all) p.floor?.(c);
  c.save();
  c.lineWidth = 5;
  c.setLineDash([22, 10]);
  for (const [x, y] of COILS) {
    c.strokeStyle = "rgba(190,152,52,0.5)";
    c.strokeRect(x - 92, y - 92, 184, 120);
    c.strokeStyle = "rgba(14,14,16,0.5)";
    c.lineDashOffset = 16;
    c.strokeRect(x - 92, y - 92, 184, 120);
    c.lineDashOffset = 0;
  }
  c.restore();
  hazardBand(c);
  walkway(c);
  conduit(c);
  // Floor pictograms on the walkway (no words: six languages).
  const ochre = "rgba(196,160,58,0.55)";
  const row = (x: number, y: number, rot: number) => {
    const dx = Math.cos(rot) * 46,
      dy = Math.sin(rot) * 46;
    pictogram(c, "bolt", x - dx, y - dy, 34, ochre, rot);
    pictogram(c, "noentry", x, y, 32, ochre, rot);
    pictogram(c, "hand", x + dx, y + dy, 30, ochre, rot);
  };
  row(400, -184, 0);
  row(1200, H + 184, 0);
  row(-184, 450, -Math.PI / 2);
  row(W + 184, 450, Math.PI / 2);
  // The court's own interior is never seen in the world bake.
  c.fillStyle = "#3a4556";
  c.fillRect(0, 0, W, H);
  // Every shadow at once.
  shadowLayer(
    c,
    (s) => {
      for (const p of all) p.shadow?.(s);
      // The barrier's own outward shadow.
      s.fillRect(W + BAR_OUT, -BAR_OUT, 14, H + 2 * BAR_OUT + 20);
      s.fillRect(-BAR_OUT + 10, H + BAR_OUT + BAR_Z - 6, W + 2 * BAR_OUT, 10);
      s.fillRect(-BAR_OUT + 8, -BAR_IN, W + 2 * BAR_OUT, 8);
    },
    0.5,
    16,
    "4,8,16",
  );
  all.sort((a, b) => a.y - b.y);
  // Props behind the top wall, the wall, then the rest front to back.
  const behind = all.filter((p) => p.y < -BAR_IN);
  const ahead = all.filter((p) => p.y >= -BAR_IN);
  for (const p of behind) p.draw(c);
  barrier(c, "top");
  capInsulators(c, "back");
  barrier(c, "sides");
  barrier(c, "bottom");
  capInsulators(c, "front");
  for (const p of ahead) p.draw(c);
  // Broken cable sparking, and the light the machines give.
  sparks(c, r, W + 266, 690, 18);
  sparks(c, r, -246, 160, 12);
  for (const p of all) p.glow?.(c);
  // A few stray arcs jumping between the coils' spurs and the conduit.
  for (const [x0, y0, x1, y1] of SPURS)
    if (r() < 0.5) {
      const t = 0.3 + r() * 0.4;
      const px = x0 + (x1 - x0) * t,
        py = y0 + (y1 - y0) * t;
      bolt(c, r, px, py, px + (r() - 0.5) * 60, py - 20 - r() * 40, 8, 0.9, 1);
    }
  grade(c, hex("#c8e0ff"), hex("#050a14"), 0.28);
  vignette(c, EDGE, 1000, 2100, 0.75);
  void STEEL;
}

function* paint(c: Ctx, part: Part) {
  if (part === "court") {
    yield* court(c);
    return;
  }
  world(c);
}

export const conductorRing: WorldPainter = { paint, edge: css(EDGE) };
