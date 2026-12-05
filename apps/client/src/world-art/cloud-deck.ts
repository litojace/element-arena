/**
 * Snoozaku's Cloud Deck: a lavender marble deck with gold seams, ringed by a
 * gilded balustrade, floating in a sea of soft dusk clouds with stars showing
 * through the gaps.
 *
 * The court: clouded lavender marble in large slabs set with gold seams and
 * little star inlays, a polished medallion under the boss framed by a plum
 * band for the constellation inlay, a plum frieze of moon phases and stars
 * round the walls, two plush rugs by the side walls, fine veins, stardust,
 * moonlight and lantern pools, all flat and calm in the middle.
 *
 * Past it: the deck's marble ledge and its carved plum face, a faceted cloud
 * stone underside hung with lanterns, the balustrade of posts, balusters,
 * finials, lanterns and star garlands, Snoozaku's nest of cushions and
 * pillows under a gilded crescent on a balcony to the north, floating
 * stepping stones, a moored airship, and beyond, the crescent moon, islets,
 * sleeping sheep clouds and banks of cumulus over a starry night.
 */
import {
  type Part,
  type WorldPainter,
  WORLD,
  vignette as worldVignette,
} from "./kit";
import {
  type Ctx,
  type RGB,
  W,
  H,
  SUN,
  rng,
  valueNoise,
  fbm,
  hex,
  mix,
  css,
  ramp,
  clamp01,
  ellipse,
  poly,
  shadowLayer,
  blob,
  glow,
  texture,
  layer,
} from "./brush";
import {
  TAU,
  hash,
  starPath,
  sparkPath,
  crescent,
  cumulus,
  CLOUD_FAR,
  CLOUD_MID,
  CLOUD_NEAR,
  toneMix,
  moon,
  stars,
  sparkle,
  islet,
  airship,
  sleepingSheep,
  lantern,
  type IsletKind,
} from "./cloud-deck-parts";

const EDGE = hex("#1d1640");

// ── palette ──
const MARBLE: RGB[] = [
  hex("#a897d2"),
  hex("#bcaee0"),
  hex("#cbbfe8"),
  hex("#d8cfef"),
];
const VEIN: RGB = hex("#8e7cc0");
const PLUM: RGB = hex("#6c58a6");
const PLUM_DEEP: RGB = hex("#4a3a80");
const GOLD = "rgba(226,190,120,0.9)";
const GOLD_LIT = "rgba(255,240,196,0.85)";
const GOLD_DARK = "rgba(80,52,40,0.45)";
const SHADE = "40,25,90";

// ── gameplay places to keep calm (drawn on top by the raid) ──
const RING = { x: 800, y: 450, r: 275 };
const PADS: [number, number][] = [
  [500, 270],
  [1100, 270],
  [1100, 630],
  [500, 630],
];
const FRIEZE = 66;
const MEDALLION = 258;
const BAND_OUT = 294;
const ringD = (x: number, y: number) => Math.hypot(x - RING.x, y - RING.y);
const nearPad = (x: number, y: number, d: number) =>
  PADS.some(([px, py]) => Math.hypot(x - px, y - py) < d);
/** 0 in the court's middle, rising to 1 within 260 px of a wall. */
const edgeness = (x: number, y: number) =>
  clamp01(1 - Math.min(x, W - x, y, H - y) / 260);

// ── the deck ──
const DECK = { x: -76, y: -76, w: W + 152, h: H + 172, r: 40 };
const FACE = 62;
const BAL_N = -36,
  BAL_S = H + 64,
  BAL_W = -38,
  BAL_E = W + 38;
/** Rugs by the side walls (flat). */
const RUGS = [
  { x: 92, y: 318, w: 250, h: 264, motif: "moon" as const },
  { x: W - 342, y: 318, w: 250, h: 264, motif: "star" as const },
];

// ───────────────────────────── court ─────────────────────────────

function marbleBase(c: Ctx) {
  texture(c, 0, 0, W, H, 5, (wx, wy) => {
    const n = fbm(wx / 430, wy / 430, 901, 3);
    const m = valueNoise(wx / 70, wy / 70, 903);
    const e = edgeness(wx, wy);
    const t = 0.56 + (n - 0.5) * (0.42 + e * 0.25) + (m - 0.5) * 0.07;
    let col = ramp(MARBLE, t);
    // Broad soft veins, livelier toward the walls.
    const v = Math.abs(Math.sin((wx * 0.8 + wy * 0.5) / 150 + n * 7.5));
    const vein = Math.pow(1 - v, 7) * (0.22 + e * 0.4);
    col = mix(col, VEIN, vein);
    // A cool clouding in the polished medallion.
    const d = ringD(wx, wy);
    if (d < MEDALLION)
      col = mix(col, hex("#d6d0f3"), 0.18 * (1 - d / MEDALLION));
    return col;
  });
}

/** The medallion under the boss and the plum band that frames the inlay ring. */
function medallion(c: Ctx) {
  const { x, y } = RING;
  // The band behind the constellation ring: darker plum, so the gold reads.
  c.beginPath();
  c.arc(x, y, BAND_OUT, 0, TAU);
  c.moveTo(x + MEDALLION, y);
  c.arc(x, y, MEDALLION, 0, TAU);
  const bg = c.createRadialGradient(x, y, MEDALLION, x, y, BAND_OUT);
  bg.addColorStop(0, css(PLUM, 0.34));
  bg.addColorStop(0.5, css(PLUM, 0.24));
  bg.addColorStop(1, css(PLUM, 0.34));
  c.fillStyle = bg;
  c.fill("evenodd");
  for (const [rr, col, w] of [
    [BAND_OUT + 1.5, GOLD_DARK, 3],
    [BAND_OUT, "rgba(226,190,120,0.55)", 1.6],
    [MEDALLION - 1, "rgba(226,190,120,0.5)", 1.4],
    [MEDALLION - 2.5, "rgba(60,40,100,0.25)", 1],
  ] as [number, string, number][]) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.arc(x, y, rr, 0, TAU);
    c.stroke();
  }
  // Polish: a soft sheen from the upper left.
  blob(c, x - 70, y - 80, 230, 170, [244, 238, 255], 0.16);
  // Radial seams of the medallion's paving, faint.
  c.strokeStyle = "rgba(150,118,80,0.22)";
  c.lineWidth = 1.4;
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16 + TAU / 32;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * 112, y + Math.sin(a) * 112);
    c.lineTo(
      x + Math.cos(a) * (MEDALLION - 26),
      y + Math.sin(a) * (MEDALLION - 26),
    );
    c.stroke();
  }
  for (const rr of [112, MEDALLION - 26]) {
    c.strokeStyle = "rgba(170,135,85,0.26)";
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(x, y, rr, 0, TAU);
    c.stroke();
    c.strokeStyle = "rgba(255,248,230,0.18)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(x - 0.8, y - 0.8, rr, 0, TAU);
    c.stroke();
  }
  // Tiny star studs on the outer paving ring.
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    const sx = x + Math.cos(a) * (MEDALLION - 13),
      sy = y + Math.sin(a) * (MEDALLION - 13);
    starPath(c, sx, sy, 4.2, 0.42);
    c.fillStyle = "rgba(214,178,112,0.42)";
    c.fill();
  }
  // The compass rose, inlaid flat and quiet.
  starPath(c, x, y, 96, 0.36, 8, -Math.PI / 2);
  c.fillStyle = "rgba(236,230,255,0.14)";
  c.fill();
  c.strokeStyle = "rgba(190,150,95,0.3)";
  c.lineWidth = 1.4;
  c.stroke();
  starPath(c, x, y, 64, 0.3, 4, -Math.PI / 2);
  c.fillStyle = "rgba(120,98,180,0.1)";
  c.fill();
  c.strokeStyle = "rgba(190,150,95,0.26)";
  c.lineWidth = 1.2;
  c.stroke();
  c.beginPath();
  c.arc(x, y, 18, 0, TAU);
  c.strokeStyle = "rgba(190,150,95,0.3)";
  c.stroke();
}

/** The field of large slabs outside the medallion, with gold seams. */
function slabs(c: Ctx) {
  const S = 160,
    R = 150;
  const xs: number[] = [FRIEZE];
  for (let x = RING.x - S * 4; x < W - FRIEZE; x += S)
    if (x > FRIEZE + 20) xs.push(x);
  xs.push(W - FRIEZE);
  const ys: number[] = [FRIEZE];
  for (let y = RING.y - R * 2; y < H - FRIEZE; y += R)
    if (y > FRIEZE + 20) ys.push(y);
  ys.push(H - FRIEZE);
  c.save();
  // Everything outside the band.
  c.beginPath();
  c.rect(FRIEZE, FRIEZE, W - 2 * FRIEZE, H - 2 * FRIEZE);
  c.moveTo(RING.x + BAND_OUT + 2, RING.y);
  c.arc(RING.x, RING.y, BAND_OUT + 2, 0, TAU, true);
  c.clip("evenodd");
  // Slab tones and bevels.
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < ys.length - 1; j++) {
      const x0 = xs[i],
        x1 = xs[i + 1],
        y0 = ys[j],
        y1 = ys[j + 1];
      const h = hash(i, j, 41);
      c.fillStyle =
        h < 0.5
          ? `rgba(246,240,255,${0.05 + h * 0.1})`
          : `rgba(96,76,160,${0.03 + (h - 0.5) * 0.12})`;
      c.fillRect(x0, y0, x1 - x0, y1 - y0);
      const e = 0.5 + edgeness((x0 + x1) / 2, (y0 + y1) / 2) * 0.5;
      // Each slab cut from its own block: a vein or two that stop at the seams.
      c.save();
      c.beginPath();
      c.rect(x0, y0, x1 - x0, y1 - y0);
      c.clip();
      const vr = rng(7000 + i * 31 + j);
      for (let k = 0; k < 2; k++) {
        const a = vr() * Math.PI,
          mx = x0 + vr() * (x1 - x0),
          my = y0 + vr() * (y1 - y0),
          L = 200;
        const ca = Math.cos(a) * L,
          sa = Math.sin(a) * L;
        c.beginPath();
        c.moveTo(mx - ca, my - sa);
        c.bezierCurveTo(
          mx - ca * 0.3 + (vr() - 0.5) * 80,
          my - sa * 0.3 + (vr() - 0.5) * 80,
          mx + ca * 0.3 + (vr() - 0.5) * 80,
          my + sa * 0.3 + (vr() - 0.5) * 80,
          mx + ca,
          my + sa,
        );
        c.strokeStyle = k
          ? `rgba(250,246,255,${0.16 * e})`
          : `rgba(120,98,180,${0.2 * e})`;
        c.lineWidth = k ? 1.2 : 2.2 + vr() * 2;
        c.stroke();
      }
      c.restore();
      c.fillStyle = `rgba(255,252,255,${0.22 * e})`;
      c.fillRect(x0 + 2, y0 + 2, x1 - x0 - 4, 1.6);
      c.fillRect(x0 + 2, y0 + 2, 1.6, y1 - y0 - 4);
      c.fillStyle = `rgba(60,40,110,${0.16 * e})`;
      c.fillRect(x0 + 2, y1 - 3.6, x1 - x0 - 4, 1.6);
      c.fillRect(x1 - 3.6, y0 + 2, 1.6, y1 - y0 - 4);
    }
  // Gold seams.
  const seams = (w: number, col: string, ox = 0, oy = 0) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    for (const x of xs.slice(1, -1)) {
      c.moveTo(x + ox, FRIEZE);
      c.lineTo(x + ox, H - FRIEZE);
    }
    for (const y of ys.slice(1, -1)) {
      c.moveTo(FRIEZE, y + oy);
      c.lineTo(W - FRIEZE, y + oy);
    }
    c.stroke();
  };
  seams(4.2, GOLD_DARK, 0.6, 0.8);
  seams(2.4, "rgba(214,178,108,0.78)");
  seams(0.8, "rgba(255,240,200,0.55)", -0.6, -0.6);
  c.restore();
  // Star inlays where seams cross, clear of the pads and the ring.
  for (const x of xs.slice(1, -1))
    for (const y of ys.slice(1, -1)) {
      if (nearPad(x, y, 132) || ringD(x, y) < BAND_OUT + 36) continue;
      c.beginPath();
      c.arc(x, y, 8.5, 0, TAU);
      c.fillStyle = "rgba(92,72,150,0.5)";
      c.fill();
      c.strokeStyle = "rgba(214,178,108,0.8)";
      c.lineWidth = 1.4;
      c.stroke();
      sparkPath(c, x, y, 7.2, 0.3);
      c.fillStyle = "rgba(240,212,150,0.85)";
      c.fill();
      c.beginPath();
      c.arc(x - 0.5, y - 0.5, 1.6, 0, TAU);
      c.fillStyle = "rgba(255,250,235,0.8)";
      c.fill();
    }
}

/** The plum frieze round the walls: moon phases along the long sides, stars down the short. */
function frieze(c: Ctx) {
  const F = FRIEZE;
  c.beginPath();
  c.rect(0, 0, W, H);
  c.rect(F, F, W - 2 * F, H - 2 * F);
  c.fillStyle = css(PLUM, 0.5);
  c.fill("evenodd");
  // Marble shows through as soft clouding.
  noiseBand(c);
  for (const [d, col, w] of [
    [F + 1, GOLD_DARK, 3.4],
    [F, "rgba(226,190,120,0.85)", 2.2],
    [F - 0.7, "rgba(255,240,200,0.5)", 0.7],
    [F - 7, "rgba(226,190,120,0.45)", 1],
    [27, "rgba(226,190,120,0.4)", 1],
  ] as [number, string, number][]) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.strokeRect(d, d, W - 2 * d, H - 2 * d);
  }
  const mid = (27 + F - 7) / 2;
  // Moon phases along the top and bottom.
  const nx = 14;
  for (let i = 0; i < nx; i++) {
    const x = 140 + (i * (W - 280)) / (nx - 1);
    const phase = Math.cos((i / (nx - 1)) * TAU); // full .. new .. full
    for (const y of [mid, H - mid]) {
      c.beginPath();
      c.arc(x, y, 9.5, 0, TAU);
      c.fillStyle = "rgba(48,36,96,0.42)";
      c.fill();
      const off = (4 + (1 - Math.abs(phase)) * 8) * (i < nx / 2 ? 1 : -1);
      if (Math.abs(phase) > 0.9) {
        c.beginPath();
        c.arc(x, y, 8, 0, TAU);
        c.fillStyle = "rgba(244,222,160,0.85)";
        c.fill();
      } else
        crescent(c, x, y, 8, off, -off * 0.15, 8.2, "rgba(244,222,160,0.85)");
      // Dots between.
      if (i < nx - 1) {
        const dx = (W - 280) / (nx - 1) / 2;
        c.beginPath();
        c.arc(x + dx, y, 2, 0, TAU);
        c.fillStyle = "rgba(226,190,120,0.65)";
        c.fill();
      }
    }
  }
  // Stars down the sides.
  const ny = 7;
  for (let i = 0; i < ny; i++) {
    const y = 140 + (i * (H - 280)) / (ny - 1);
    for (const x of [mid, W - mid]) {
      starPath(c, x, y, 9, 0.45);
      c.fillStyle = "rgba(244,222,160,0.85)";
      c.fill();
      if (i < ny - 1) {
        sparkPath(c, x, y + (H - 280) / (ny - 1) / 2, 4.5, 0.25);
        c.fillStyle = "rgba(226,190,120,0.6)";
        c.fill();
      }
    }
  }
  // Corner rosettes.
  for (const [x, y] of [
    [F / 2 + 4, F / 2 + 4],
    [W - F / 2 - 4, F / 2 + 4],
    [W - F / 2 - 4, H - F / 2 - 4],
    [F / 2 + 4, H - F / 2 - 4],
  ]) {
    c.beginPath();
    c.arc(x, y, 21, 0, TAU);
    c.fillStyle = css(PLUM_DEEP, 0.55);
    c.fill();
    c.strokeStyle = "rgba(226,190,120,0.85)";
    c.lineWidth = 1.6;
    c.stroke();
    starPath(c, x, y, 17, 0.4, 8);
    c.fillStyle = "rgba(240,212,150,0.9)";
    c.fill();
    starPath(c, x, y, 7, 0.4, 4, -Math.PI / 4);
    c.fillStyle = "rgba(200,180,250,0.9)";
    c.fill();
  }
}
function noiseBand(c: Ctx) {
  const r = rng(915);
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.rect(FRIEZE, FRIEZE, W - 2 * FRIEZE, H - 2 * FRIEZE);
  c.clip("evenodd");
  for (let i = 0; i < 60; i++) {
    const t = r();
    const side = (r() * 4) | 0;
    const x = side < 2 ? t * W : side === 2 ? r() * FRIEZE : W - r() * FRIEZE;
    const y = side >= 2 ? t * H : side === 0 ? r() * FRIEZE : H - r() * FRIEZE;
    blob(
      c,
      x,
      y,
      40 + r() * 60,
      20 + r() * 20,
      r() < 0.5 ? [200, 185, 240] : [60, 44, 110],
      0.18,
    );
  }
  c.restore();
}

/** A plush rug, flat on the marble: border, field of stars, a motif, fringe. */
function rug(c: Ctx, g: (typeof RUGS)[number], seed: number) {
  const { x, y, w, h } = g;
  const r = rng(seed);
  // Fringe at the short ends.
  c.strokeStyle = "rgba(236,226,200,0.85)";
  c.lineWidth = 1.6;
  c.lineCap = "round";
  for (let i = 0; i <= 26; i++) {
    const fx = x + 12 + (i * (w - 24)) / 26;
    for (const [fy, d] of [
      [y, -1],
      [y + h, 1],
    ]) {
      c.beginPath();
      c.moveTo(fx, fy);
      c.lineTo(fx + (r() - 0.5) * 3, fy + d * (8 + r() * 4));
      c.stroke();
    }
  }
  // Thickness: a thin shade on the lower right.
  c.beginPath();
  c.roundRect(x + 2.5, y + 3, w, h, 12);
  c.fillStyle = `rgba(${SHADE},0.28)`;
  c.fill();
  c.beginPath();
  c.roundRect(x, y, w, h, 12);
  c.fillStyle = "#5d58a6";
  c.fill();
  const b = 18;
  c.beginPath();
  c.roundRect(x + b, y + b, w - 2 * b, h - 2 * b, 6);
  const fg = c.createLinearGradient(x, y, x + w, y + h);
  fg.addColorStop(0, "#a29ddc");
  fg.addColorStop(1, "#8a84c9");
  c.fillStyle = fg;
  c.fill();
  // Border pattern: little diamonds.
  c.fillStyle = "rgba(226,196,130,0.7)";
  for (let i = 0; i < 12; i++) {
    for (const [px, py] of [
      [x + 22 + (i * (w - 44)) / 11, y + b / 2],
      [x + 22 + (i * (w - 44)) / 11, y + h - b / 2],
    ]) {
      poly(c, [
        [px, py - 3.5],
        [px + 3.5, py],
        [px, py + 3.5],
        [px - 3.5, py],
      ]);
      c.fill();
    }
  }
  for (let i = 1; i < 12; i++)
    for (const px of [x + b / 2, x + w - b / 2]) {
      const py = y + (i * h) / 12;
      poly(c, [
        [px, py - 3.5],
        [px + 3.5, py],
        [px, py + 3.5],
        [px - 3.5, py],
      ]);
      c.fill();
    }
  c.strokeStyle = "rgba(226,196,130,0.85)";
  c.lineWidth = 1.5;
  c.beginPath();
  c.roundRect(x + b - 3, y + b - 3, w - 2 * b + 6, h - 2 * b + 6, 7);
  c.stroke();
  // Field: a scatter of small stars.
  for (let i = 0; i < 22; i++) {
    const sx = x + b + 12 + r() * (w - 2 * b - 24),
      sy = y + b + 12 + r() * (h - 2 * b - 24);
    if (Math.hypot(sx - (x + w / 2), sy - (y + h / 2)) < 70) continue;
    sparkPath(c, sx, sy, 3 + r() * 3, 0.3);
    c.fillStyle = "rgba(246,232,190,0.55)";
    c.fill();
  }
  // Centre motif.
  const cx = x + w / 2,
    cy = y + h / 2;
  c.beginPath();
  c.arc(cx, cy, 52, 0, TAU);
  c.fillStyle = "rgba(80,74,150,0.5)";
  c.fill();
  c.strokeStyle = "rgba(226,196,130,0.8)";
  c.lineWidth = 1.4;
  c.stroke();
  if (g.motif === "moon") {
    crescent(c, cx - 4, cy, 34, 15, -10, 30, "rgba(246,228,176,0.88)");
    starPath(c, cx + 20, cy - 16, 6, 0.45);
    c.fillStyle = "rgba(246,228,176,0.85)";
    c.fill();
    starPath(c, cx + 26, cy + 10, 4, 0.45);
    c.fill();
  } else {
    starPath(c, cx, cy, 34, 0.46, 5);
    c.fillStyle = "rgba(246,228,176,0.88)";
    c.fill();
    starPath(c, cx, cy, 15, 0.46, 5);
    c.fillStyle = "rgba(150,140,220,0.7)";
    c.fill();
  }
  // Pile: fine speckle of light and dark tufts.
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 12);
  c.clip();
  for (let i = 0; i < 1400; i++) {
    c.fillStyle = r() < 0.5 ? "rgba(255,250,255,0.07)" : "rgba(30,20,70,0.08)";
    c.fillRect(x + r() * w, y + r() * h, 1.6, 1.6);
  }
  // A soft fold of light on the upper left.
  blob(c, x + w * 0.3, y + h * 0.25, w * 0.6, h * 0.35, [255, 250, 255], 0.1);
  c.restore();
}

/** Fine hairline veins, calmer in the middle. */
function fineVeins(c: Ctx) {
  layer(
    c,
    (l) => {
      const r = rng(931);
      l.lineCap = "round";
      l.lineJoin = "round";
      for (let i = 0; i < 90; i++) {
        let x = r() * W,
          y = r() * H;
        const e = edgeness(x, y);
        if (r() > 0.35 + e * 0.65) continue;
        if (ringD(x, y) < BAND_OUT + 40) continue;
        let a = -0.5 + r() * 0.9;
        l.strokeStyle =
          r() < 0.75 ? "rgba(118,96,178,1)" : "rgba(250,246,255,1)";
        l.lineWidth = 0.5 + r() * 0.9;
        l.beginPath();
        l.moveTo(x, y);
        const steps = 6 + ((r() * 10) | 0);
        for (let k = 0; k < steps; k++) {
          a += (r() - 0.5) * 0.55;
          x += Math.cos(a) * (10 + r() * 18);
          y += Math.sin(a) * (10 + r() * 18);
          l.lineTo(x, y);
          if (r() < 0.12) {
            l.moveTo(x, y);
            l.lineTo(x + Math.cos(a + 1) * 16, y + Math.sin(a + 1) * 16);
            l.moveTo(x, y);
          }
        }
        l.stroke();
      }
    },
    0.38,
  );
}

/** Stardust and fallen lilac petals, gathered toward the walls. */
function stardust(c: Ctx) {
  const r = rng(941);
  for (let i = 0; i < 900; i++) {
    const x = r() * W,
      y = r() * H;
    const e = edgeness(x, y);
    if (r() > e * e * 0.9 + 0.04) continue;
    if (nearPad(x, y, 90)) continue;
    if (r() < 0.7) {
      c.fillStyle =
        r() < 0.6 ? "rgba(240,210,140,0.7)" : "rgba(250,246,255,0.6)";
      const s = 1 + r() * 1.6;
      c.fillRect(x, y, s, s);
    } else {
      // A petal: a small leaf-shaped dab with a lighter side.
      const a = r() * TAU,
        s = 3 + r() * 3;
      ellipse(c, x, y, s, s * 0.5, a);
      c.fillStyle =
        r() < 0.5 ? "rgba(214,190,246,0.75)" : "rgba(190,170,236,0.75)";
      c.fill();
      ellipse(c, x - 0.6, y - 0.6, s * 0.55, s * 0.22, a);
      c.fillStyle = "rgba(250,244,255,0.6)";
      c.fill();
    }
  }
}

/** Moonlight pools and the lanterns' honey light along the long walls. */
function lightPools(c: Ctx) {
  for (const [x, y, rx, ry, a] of [
    [330, 180, 260, 140, 0.1],
    [1240, 760, 280, 150, 0.07],
    [1320, 150, 200, 110, 0.06],
    [240, 760, 200, 110, 0.06],
  ])
    glow(c, x, y, rx, ry, [226, 214, 255], a);
  for (const x of LANTERN_POSTS) {
    glow(c, x, 6, 120, 60, [255, 222, 168], 0.12);
  }
  for (const x of [-10, W + 10])
    for (const y of [0, H]) glow(c, x, y, 160, 110, [255, 222, 168], 0.1);
}

/** Ambient shade where the deck meets the balustrade: most at the top and left. */
function edgeShade(c: Ctx) {
  for (const [x0, y0, x1, y1, a, rx, ry, rw, rh] of [
    [0, 0, 0, 74, 0.34, 0, 0, W, 74],
    [0, 0, 58, 0, 0.26, 0, 0, 58, H],
    [W, 0, W - 40, 0, 0.16, W - 40, 0, 40, H],
    [0, H, 0, H - 40, 0.16, 0, H - 40, W, 40],
  ]) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, `rgba(${SHADE},${a})`);
    g.addColorStop(1, `rgba(${SHADE},0)`);
    c.fillStyle = g;
    c.fillRect(rx, ry, rw, rh);
  }
  // The balustrade posts' short shadows just inside the top wall.
  for (let i = 0; i <= 12; i++) {
    const x = (i * W) / 12;
    blob(c, x + 22, 4, 26, 12, [40, 25, 90], 0.18);
  }
}

function court(c: Ctx) {
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  marbleBase(c);
  medallion(c);
  slabs(c);
  frieze(c);
  fineVeins(c);
  RUGS.forEach((g, i) => rug(c, g, 951 + i));
  stardust(c);
  lightPools(c);
  edgeShade(c);
  // A soft grade from the upper left (moonlit) to the lower right (dusk).
  c.globalCompositeOperation = "soft-light";
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "rgba(250,240,255,0.22)");
  g.addColorStop(1, "rgba(40,26,90,0.22)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ───────────────────────────── sky & clouds ─────────────────────────────

const MOON = { x: -560, y: -330, r: 130 };
function sky(c: Ctx) {
  const { x, y, width, height } = WORLD;
  const g = c.createLinearGradient(0, y, 0, y + height);
  g.addColorStop(0, "#161033");
  g.addColorStop(0.45, "#2a1f5c");
  g.addColorStop(0.8, "#3d2d70");
  g.addColorStop(1, "#4b3576");
  c.fillStyle = g;
  c.fillRect(x, y, width, height);
  // Nebula drift: faint rose and blue veils.
  texture(c, x, y, width, height, 12, (wx, wy) => {
    const n = fbm(wx / 800, wy / 800, 961, 4);
    const m = fbm(wx / 500 + 9, wy / 500, 963, 3);
    const a = clamp01((n - 0.5) * 2.2) * 120;
    const col = mix(hex("#7b5fb8"), hex("#c48ac8"), clamp01(m * 1.4 - 0.3));
    return [col[0], col[1], col[2], a];
  });
  stars(c, x, y, width, height, 1700, 971);
}

/** Banks of cumulus: positions on a jittered grid, kept where slow noise is high. */
function cloudLayer(
  c: Ctx,
  seed: number,
  step: number,
  thresh: number,
  toneOf: (y: number) => import("./cloud-deck-parts").Tone,
  keep: (x: number, y: number, w: number) => boolean,
  size = 1,
) {
  const r = rng(seed);
  const { x, y, width, height } = WORLD;
  const list: [number, number, number, number][] = [];
  for (let gy = y - step * 0.5; gy < y + height + step; gy += step * 0.62)
    for (let gx = x - step; gx < x + width + step; gx += step) {
      const px = gx + (r() - 0.5) * step,
        py = gy + (r() - 0.5) * step * 0.5;
      const n = fbm(px / 1100, py / 900, seed + 5, 3);
      const w = step * (1.1 + r() * 0.9) * size,
        h = w * (0.34 + r() * 0.14);
      if (n < thresh) continue;
      if (Math.hypot(px - MOON.x, (py - MOON.y) * 1.3) < MOON.r * 2.4 + w * 0.4)
        continue;
      if (!keep(px, py, w)) continue;
      list.push([px, py, w, h]);
    }
  list.sort((a, b) => a[1] - b[1]);
  for (const [px, py, w, h] of list) cumulus(c, r, px, py, w, h, toneOf(py));
}

// ───────────────────────────── the deck ─────────────────────────────

function deckPath(c: Ctx, dy = 0) {
  c.beginPath();
  c.roundRect(DECK.x, DECK.y + dy, DECK.w, DECK.h, DECK.r);
}

/** The faceted cloud stone under the deck, hung with lanterns and charms. */
function underside(c: Ctx) {
  const r = rng(981);
  const x0 = DECK.x + 20,
    x1 = DECK.x + DECK.w - 20,
    top = DECK.y + DECK.h + FACE - 8;
  const N = 26;
  const topP: [number, number][] = [],
    midP: [number, number][] = [],
    botP: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = x0 + (x1 - x0) * t;
    const body = Math.pow(Math.sin(Math.PI * (0.02 + t * 0.96)), 0.9);
    const depth =
      40 + 400 * body * (i % 2 ? 0.72 + r() * 0.15 : 0.95 + r() * 0.2);
    topP.push([x, top]);
    midP.push([
      800 + (x - 800) * 0.93 + (r() - 0.5) * 24,
      top + depth * (0.36 + r() * 0.16),
    ]);
    botP.push([800 + (x - 800) * 0.8 + (r() - 0.5) * 18, top + depth]);
  }
  // A dusky haze under the deck, over the clouds below.
  blob(c, 800, top + 160, 1100, 340, [20, 12, 50], 0.45);
  const tone = (t: number, lower: boolean, k: number) => {
    const base = 0.62 - (t - 0.5) * 0.5 - (lower ? 0.2 : 0) + k;
    return ramp(
      [hex("#231a48"), hex("#3d2f6e"), hex("#5d4c94"), hex("#8a78bd")],
      base,
    );
  };
  for (let i = 0; i < N; i++) {
    const t = i / N;
    const k = (r() - 0.5) * 0.14;
    // Upper band: two triangles per column, lit and shaded.
    poly(c, [topP[i], topP[i + 1], midP[i]]);
    c.fillStyle = css(tone(t, false, k + 0.06));
    c.fill();
    poly(c, [topP[i + 1], midP[i + 1], midP[i]]);
    c.fillStyle = css(tone(t, false, k - 0.06));
    c.fill();
    // Lower band to the jagged points.
    const tipL = i % 2 === 0;
    poly(c, [midP[i], midP[i + 1], tipL ? botP[i] : botP[i + 1]]);
    c.fillStyle = css(tone(t, true, k + 0.05));
    c.fill();
    poly(c, [midP[tipL ? i + 1 : i], botP[i + 1], botP[i]]);
    c.fillStyle = css(tone(t, true, k - 0.08));
    c.fill();
  }
  // Facet edges catch a little light.
  c.strokeStyle = "rgba(190,170,240,0.22)";
  c.lineWidth = 1.4;
  c.beginPath();
  for (let i = 0; i <= N; i++) {
    c.moveTo(topP[i][0], topP[i][1]);
    c.lineTo(midP[i][0], midP[i][1]);
    c.lineTo(botP[i][0], botP[i][1]);
  }
  c.stroke();
  // Fade the lowest points into the cloud sea.
  const fg = c.createLinearGradient(0, top + 200, 0, top + 480);
  fg.addColorStop(0, "rgba(60,46,110,0)");
  fg.addColorStop(1, "rgba(60,46,110,0.65)");
  c.fillStyle = fg;
  c.beginPath();
  c.moveTo(topP[0][0], topP[0][1]);
  for (const p of botP) c.lineTo(p[0], p[1]);
  c.lineTo(topP[N][0], topP[N][1]);
  c.closePath();
  c.fill();
  // Amethyst clusters poking out of the stone.
  for (let i = 0; i < 9; i++) {
    const j = 2 + ((r() * (N - 4)) | 0);
    const [mx, my] = midP[j];
    for (let k = 0; k < 4; k++) {
      const bx = mx + (k - 1.5) * 7,
        hh = 14 + r() * 22;
      const lean = (k - 1.5) * 0.2;
      poly(c, [
        [bx - 4, my],
        [bx + 4, my],
        [bx + lean * hh, my + hh],
      ]);
      c.fillStyle = k % 2 ? "#b49af0" : "#7e62c8";
      c.fill();
      poly(c, [
        [bx - 4, my],
        [bx, my],
        [bx + lean * hh, my + hh],
      ]);
      c.fillStyle = "rgba(240,230,255,0.5)";
      c.fill();
    }
    glow(c, mx, my + 16, 50, 40, [180, 150, 255], 0.3);
  }
  // Lanterns hanging on chains from the deck's belly.
  for (const [lx, len] of [
    [70, 70],
    [330, 150],
    [620, 110],
    [980, 180],
    [1260, 120],
    [1530, 80],
  ]) {
    c.strokeStyle = "rgba(200,160,90,0.7)";
    c.lineWidth = 1.6;
    c.setLineDash([3, 2]);
    c.beginPath();
    c.moveTo(lx, top);
    c.lineTo(lx, top + len);
    c.stroke();
    c.setLineDash([]);
    lantern(c, lx, top + len + 30, 30);
  }
  // Star charms on threads.
  for (let i = 0; i < 10; i++) {
    const lx = 40 + r() * 1520,
      len = 30 + r() * 90;
    c.strokeStyle = "rgba(220,200,255,0.4)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(lx, top);
    c.lineTo(lx, top + len);
    c.stroke();
    starPath(c, lx, top + len + 6, 6, 0.45);
    c.fillStyle = "#f2d590";
    c.fill();
    glow(c, lx, top + len + 6, 18, 18, [255, 220, 150], 0.3);
  }
}

/** The deck's carved plum face along the front and its marble top round the court. */
function deck(c: Ctx) {
  // Face: the deck's thickness below its front edge.
  c.beginPath();
  c.roundRect(DECK.x, DECK.y, DECK.w, DECK.h + FACE, DECK.r);
  const fg = c.createLinearGradient(
    0,
    DECK.y + DECK.h - 20,
    0,
    DECK.y + DECK.h + FACE,
  );
  fg.addColorStop(0, "#6a55a4");
  fg.addColorStop(1, "#3c2e6e");
  c.fillStyle = fg;
  c.fill();
  const fy = DECK.y + DECK.h;
  // Gold bands and medallions on the face.
  c.save();
  c.beginPath();
  c.roundRect(DECK.x, DECK.y, DECK.w, DECK.h + FACE, DECK.r);
  c.clip();
  for (const [y, col, w] of [
    [fy + 8, GOLD, 2.4],
    [fy + FACE - 10, GOLD, 2],
    [fy + FACE - 6, "rgba(120,90,50,0.8)", 1.2],
  ] as [number, string, number][]) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(DECK.x, y);
    c.lineTo(DECK.x + DECK.w, y);
    c.stroke();
  }
  for (let i = 0; i < 17; i++) {
    const x = DECK.x + 60 + (i * (DECK.w - 120)) / 16,
      y = fy + FACE / 2 + 1;
    if (i % 2 === 0) {
      c.beginPath();
      c.arc(x, y, 13, 0, TAU);
      c.fillStyle = "#4a3a80";
      c.fill();
      c.strokeStyle = GOLD;
      c.lineWidth = 1.6;
      c.stroke();
      crescent(c, x - 2, y, 9, 5, -4, 8, "#f2d590");
    } else {
      starPath(c, x, y, 7, 0.45);
      c.fillStyle = "#e2be78";
      c.fill();
      for (const dx of [-36, 36]) {
        c.beginPath();
        c.arc(x + dx, y, 2, 0, TAU);
        c.fillStyle = "rgba(226,190,120,0.75)";
        c.fill();
      }
    }
  }
  c.restore();
  // Gold scallops hanging from the face's lower edge.
  c.fillStyle = "#c99d56";
  for (let x = DECK.x + 40; x < DECK.x + DECK.w - 40; x += 24) {
    c.beginPath();
    c.arc(x, fy + FACE - 2, 8, 0, Math.PI);
    c.fill();
  }
  c.fillStyle = "rgba(255,240,200,0.6)";
  for (let x = DECK.x + 40; x < DECK.x + DECK.w - 40; x += 24) {
    c.beginPath();
    c.arc(x - 2, fy + FACE, 2.4, 0, TAU);
    c.fill();
  }
  // The top: pale marble with clouding and veins.
  deckPath(c);
  const tg = c.createLinearGradient(
    DECK.x,
    DECK.y,
    DECK.x + DECK.w,
    DECK.y + DECK.h,
  );
  tg.addColorStop(0, "#e2d8f6");
  tg.addColorStop(1, "#b2a2d8");
  c.fillStyle = tg;
  c.fill();
  c.save();
  deckPath(c);
  c.clip();
  texture(c, DECK.x, DECK.y, DECK.w, DECK.h, 8, (wx, wy) => {
    const n = fbm(wx / 300, wy / 300, 991, 3);
    const v = Math.abs(Math.sin((wx * 0.7 + wy * 0.6) / 110 + n * 8));
    const vein = Math.pow(1 - v, 6);
    return n > 0.5
      ? [250, 246, 255, (n - 0.5) * 160]
      : [110, 90, 170, (0.5 - n) * 120 + vein * 90];
  });
  // Coping: gold lip at the deck's edge, and an inner gold line by the court.
  c.restore();
  deckPath(c);
  c.strokeStyle = "rgba(120,90,50,0.8)";
  c.lineWidth = 3;
  c.stroke();
  c.beginPath();
  c.roundRect(DECK.x + 2, DECK.y + 2, DECK.w - 4, DECK.h - 4, DECK.r - 2);
  c.strokeStyle = GOLD;
  c.lineWidth = 2.6;
  c.stroke();
  c.beginPath();
  c.roundRect(DECK.x + 1, DECK.y + 1, DECK.w - 2, DECK.h - 2, DECK.r - 1);
  c.strokeStyle = GOLD_LIT;
  c.lineWidth = 0.8;
  c.stroke();
  c.beginPath();
  c.roundRect(-6, -6, W + 12, H + 12, 6);
  c.strokeStyle = GOLD;
  c.lineWidth = 3;
  c.stroke();
}

// ───────────────────────────── balustrade ─────────────────────────────

const POST_Z = 58,
  RAIL_Z = 44,
  POST_W = 26;
const xsPosts = Array.from({ length: 13 }, (_, i) => (i * W) / 12);
const ysPosts = Array.from({ length: 7 }, (_, i) => (i * H) / 6);
/** North posts that carry lanterns (the rest carry gold balls). */
const LANTERN_POSTS = xsPosts.filter((_, i) => i % 3 === 0);

const MARB_LIT = "#f1eaff",
  MARB = "#cfc2ec",
  MARB_SHADE = "#9a89c6",
  MARB_DARK = "#6e5ea0";

/** A baluster at foot (x, y), seen from the front: a vase on a small foot. */
function baluster(c: Ctx, x: number, y: number, z: number, w: number) {
  const top = y - z;
  c.beginPath();
  c.moveTo(x - w * 0.5, y);
  c.lineTo(x - w * 0.5, y - z * 0.08);
  c.bezierCurveTo(
    x - w * 0.95,
    y - z * 0.3,
    x - w * 0.7,
    y - z * 0.55,
    x - w * 0.28,
    y - z * 0.72,
  );
  c.lineTo(x - w * 0.3, top + z * 0.12);
  c.lineTo(x - w * 0.55, top + z * 0.06);
  c.lineTo(x - w * 0.55, top);
  c.lineTo(x + w * 0.55, top);
  c.lineTo(x + w * 0.55, top + z * 0.06);
  c.lineTo(x + w * 0.3, top + z * 0.12);
  c.lineTo(x + w * 0.28, y - z * 0.72);
  c.bezierCurveTo(
    x + w * 0.7,
    y - z * 0.55,
    x + w * 0.95,
    y - z * 0.3,
    x + w * 0.5,
    y - z * 0.08,
  );
  c.lineTo(x + w * 0.5, y);
  c.closePath();
  c.fillStyle = MARB;
  c.fill();
  // The shaded right half.
  c.save();
  c.clip();
  c.fillStyle = MARB_SHADE;
  c.fillRect(x + w * 0.08, top, w, z);
  c.fillStyle = "rgba(255,255,255,0.5)";
  c.fillRect(x - w * 0.42, y - z * 0.5, w * 0.16, z * 0.3);
  c.restore();
}

/** A post: plinth box with a gold-inlaid panel, a cap, and a finial. */
function post(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  z: number,
  finial: "ball" | "lantern" | "moon" | "cap",
) {
  const d = w * 0.45; // depth of the top face, seen squashed
  // Front face.
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, MARB_LIT);
  g.addColorStop(0.45, MARB);
  g.addColorStop(1, MARB_SHADE);
  c.fillStyle = g;
  c.fillRect(x - w / 2, y - z, w, z);
  // Base moulding.
  c.fillStyle = MARB_DARK;
  c.fillRect(x - w / 2 - 2, y - 5, w + 4, 5);
  c.fillStyle = MARB_LIT;
  c.fillRect(x - w / 2 - 2, y - 7, w + 4, 2);
  // Panel with a gold star.
  c.strokeStyle = "rgba(200,160,90,0.9)";
  c.lineWidth = 1.2;
  c.strokeRect(x - w / 2 + 4, y - z + 10, w - 8, z - 20);
  starPath(c, x, y - z / 2, Math.min(5.5, w * 0.2), 0.45);
  c.fillStyle = "#e9c57c";
  c.fill();
  // Cap: a wider slab, front and top.
  const cw = w + 6;
  c.fillStyle = MARB_SHADE;
  c.fillRect(x - cw / 2, y - z - 6, cw, 6);
  c.fillStyle = MARB_LIT;
  c.fillRect(x - cw / 2, y - z - 6 - d, cw, d);
  c.fillStyle = GOLD;
  c.fillRect(x - cw / 2, y - z - 6, cw, 1.6);
  const top = y - z - 6 - d / 2;
  if (finial === "ball") {
    c.beginPath();
    c.arc(x, top - 8, 7, 0, TAU);
    const bg = c.createRadialGradient(x - 2.5, top - 11, 1, x, top - 8, 7);
    bg.addColorStop(0, "#fff6d8");
    bg.addColorStop(0.5, "#e2bb72");
    bg.addColorStop(1, "#8a6332");
    c.fillStyle = bg;
    c.fill();
    c.fillStyle = "#b58a48";
    c.fillRect(x - 3, top - 2, 6, 3);
  } else if (finial === "lantern") {
    lantern(c, x, top + 1, 26);
  } else if (finial === "moon") {
    c.fillStyle = "#b58a48";
    c.fillRect(x - 4, top - 6, 8, 6);
    const mg = c.createLinearGradient(x - 14, top - 40, x + 14, top - 6);
    mg.addColorStop(0, "#fff2c8");
    mg.addColorStop(0.5, "#e2bb72");
    mg.addColorStop(1, "#8a6332");
    crescent(c, x, top - 22, 15, 7, -6, 13, mg);
    glow(c, x, top - 22, 40, 40, [255, 220, 160], 0.25);
  }
}

/** A run of balusters with plinth and handrail from (xa, y) to (xb, y). */
function railX(c: Ctx, xa: number, xb: number, y: number) {
  // Plinth.
  c.fillStyle = MARB_SHADE;
  c.fillRect(xa, y - 6, xb - xa, 6);
  c.fillStyle = MARB_LIT;
  c.fillRect(xa, y - 9, xb - xa, 3);
  const n = Math.max(1, Math.round((xb - xa) / 17));
  for (let i = 0; i < n; i++)
    baluster(c, xa + ((i + 0.5) * (xb - xa)) / n, y - 8, RAIL_Z - 14, 9);
  // Handrail: front and top.
  c.fillStyle = MARB_SHADE;
  c.fillRect(xa, y - RAIL_Z, xb - xa, 6);
  c.fillStyle = MARB_LIT;
  c.fillRect(xa, y - RAIL_Z - 6, xb - xa, 6);
  c.fillStyle = GOLD;
  c.fillRect(xa, y - RAIL_Z, xb - xa, 1.4);
}
/** A run down a side wall from (x, ya) to (x, yb): seen end-on, the balusters stack. */
function railY(c: Ctx, x: number, ya: number, yb: number) {
  // Plinth along the foot (end-on: a strip).
  c.fillStyle = MARB_SHADE;
  c.fillRect(x - 7, ya, 14, yb - ya);
  c.fillStyle = MARB_LIT;
  c.fillRect(x - 7, ya, 4, yb - ya);
  // The balusters, end-on, stack into a beaded column under the rail.
  const n = Math.max(1, Math.round((yb - ya) / 15));
  for (let i = 0; i < n; i++) {
    const y = ya + ((i + 0.5) * (yb - ya)) / n;
    baluster(c, x, y, RAIL_Z - 8, 15);
    c.fillStyle = "rgba(60,44,110,0.35)";
    c.fillRect(x - 7, y - 2, 14, 2);
  }
  // Handrail on top: a strip raised by the rail height.
  c.fillStyle = MARB;
  c.fillRect(x - 8, ya - RAIL_Z, 16, yb - ya);
  c.fillStyle = MARB_LIT;
  c.fillRect(x - 8, ya - RAIL_Z, 6, yb - ya);
  c.fillStyle = MARB_SHADE;
  c.fillRect(x + 5, ya - RAIL_Z, 3, yb - ya);
  c.fillStyle = GOLD;
  c.fillRect(x - 0.8, ya - RAIL_Z, 1.6, yb - ya);
}

function balustradeShadows(s: Ctx) {
  const dx = SUN.x,
    dy = SUN.y;
  const band = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    z: number,
    t: number,
  ) => {
    poly(s, [
      [ax - t, ay],
      [bx + t, by],
      [bx + t + dx * z, by + dy * z + t],
      [ax - t + dx * z, ay + dy * z + t],
    ]);
    s.fill();
  };
  band(BAL_W, BAL_N, BAL_E, BAL_N, RAIL_Z, 4);
  band(BAL_W, BAL_S, BAL_E, BAL_S, RAIL_Z, 4);
  // Side runs: the shadow falls to the right of the rail.
  poly(s, [
    [BAL_W - 6, BAL_N],
    [BAL_W + 6 + dx * RAIL_Z, BAL_N],
    [BAL_W + 6 + dx * RAIL_Z, BAL_S],
    [BAL_W - 6, BAL_S],
  ]);
  s.fill();
  poly(s, [
    [BAL_E - 6, BAL_N],
    [BAL_E + 6 + dx * RAIL_Z, BAL_N],
    [BAL_E + 6 + dx * RAIL_Z, BAL_S],
    [BAL_E - 6, BAL_S],
  ]);
  s.fill();
  for (const [x, y, w, z] of postSpots()) {
    poly(s, [
      [x - w / 2, y - 4],
      [x + w / 2, y - 4],
      [x + w / 2 + dx * z, y + dy * z],
      [x + w / 2 + dx * z, y + dy * z + 8],
      [x - w / 2 + dx * z, y + dy * z + 8],
      [x - w / 2, y + 6],
    ]);
    s.fill();
  }
}
/** Every post: [x, foot y, width, height]. */
function postSpots(): [number, number, number, number][] {
  const P: [number, number, number, number][] = [];
  for (const x of xsPosts.slice(1, -1))
    P.push([x, BAL_N, POST_W, POST_Z], [x, BAL_S, POST_W, 52]);
  for (const y of ysPosts.slice(1, -1))
    P.push([BAL_W, y, POST_W, POST_Z], [BAL_E, y, POST_W, POST_Z]);
  for (const x of [BAL_W, BAL_E])
    P.push([x, BAL_N, 36, 70], [x, BAL_S, 36, 56]);
  return P;
}

/** Garlands of little gold stars drooping between the north lantern posts. */
function garlands(c: Ctx) {
  for (let i = 0; i < LANTERN_POSTS.length - 1; i++) {
    const xa = LANTERN_POSTS[i],
      xb = LANTERN_POSTS[i + 1];
    const ya = BAL_N - POST_Z - 2;
    const sag = 26;
    c.strokeStyle = "rgba(230,200,140,0.75)";
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(xa, ya);
    c.quadraticCurveTo((xa + xb) / 2, ya + sag * 2, xb, ya);
    c.stroke();
    for (let k = 1; k < 8; k++) {
      const t = k / 8;
      const x = xa + (xb - xa) * t,
        y = ya + sag * 4 * t * (1 - t);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y + 6);
      c.stroke();
      starPath(c, x, y + 10, k % 2 ? 4.5 : 3.5, 0.45);
      c.fillStyle = k % 2 ? "#f6d98e" : "#d9c6ff";
      c.fill();
    }
  }
}

function balustrade(c: Ctx) {
  const P = postSpots();
  // North run (behind), then the side runs, then the front run.
  railX(c, BAL_W, BAL_E, BAL_N);
  for (let i = 1; i < xsPosts.length - 1; i++)
    post(
      c,
      xsPosts[i],
      BAL_N,
      POST_W,
      POST_Z,
      i % 3 === 0 ? "lantern" : "ball",
    );
  garlands(c);
  for (const x of [BAL_W, BAL_E]) {
    post(c, x, BAL_N, 36, 70, "moon");
    for (let i = 0; i < ysPosts.length - 1; i++) {
      const ya = i === 0 ? BAL_N + 4 : ysPosts[i] + 4,
        yb = ysPosts[i + 1] - 4;
      railY(c, x, ya, Math.min(yb, BAL_S - 4));
      if (i + 1 < ysPosts.length - 1)
        post(c, x, ysPosts[i + 1], POST_W, POST_Z, i % 2 ? "lantern" : "ball");
    }
    railY(c, x, ysPosts[ysPosts.length - 2] + 4, BAL_S - 4);
  }
  railX(c, BAL_W, BAL_E, BAL_S);
  for (let i = 1; i < xsPosts.length - 1; i++)
    post(c, xsPosts[i], BAL_S, POST_W, 52, "cap");
  for (const x of [BAL_W, BAL_E]) post(c, x, BAL_S, 36, 56, "cap");
  void P;
}

// ───────────────────────────── Snoozaku's nest ─────────────────────────────

const NEST = { x: 800, y: -190 };
function balcony(c: Ctx) {
  const { x } = NEST;
  // The platform bulging north from the deck.
  ellipse(c, x, -96, 360, 190);
  c.fillStyle = "#b2a2d8";
  c.fill();
  c.save();
  ellipse(c, x, -96, 360, 190);
  c.clip();
  const g = c.createLinearGradient(x - 360, -280, x + 360, 0);
  g.addColorStop(0, "#e6ddf8");
  g.addColorStop(1, "#a493cf");
  c.fillStyle = g;
  c.fillRect(x - 360, -290, 720, 300);
  // Inlaid rays of gold from the nest.
  c.strokeStyle = "rgba(214,178,108,0.45)";
  c.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i + 0.5) * (Math.PI / 9);
    c.beginPath();
    c.moveTo(x, -150);
    c.lineTo(x + Math.cos(a) * 420, -150 + Math.sin(a) * 260);
    c.stroke();
  }
  c.restore();
  ellipse(c, x, -96, 360, 190);
  c.strokeStyle = GOLD;
  c.lineWidth = 3;
  c.stroke();
  ellipse(c, x, -96, 346, 178);
  c.strokeStyle = "rgba(226,190,120,0.45)";
  c.lineWidth = 1.2;
  c.stroke();
}

function nestShadows(s: Ctx) {
  const { x, y } = NEST;
  ellipse(s, x + 24, y + 22, 190, 70);
  s.fill();
  ellipse(s, x + 40, y - 30, 120, 30);
  s.fill();
  for (const lx of [x - 230, x + 230]) {
    ellipse(s, lx + 18, y + 64, 22, 8);
    s.fill();
  }
  ellipse(s, x + 300, y + 60, 34, 12);
  s.fill();
}

/** A pillow: a soft square with puffed corners, a seam, a tassel or button. */
function pillow(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  col: [string, string, string],
) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  const p = () => {
    c.beginPath();
    c.moveTo(-w / 2, -h / 2);
    c.quadraticCurveTo(0, -h / 2 + h * 0.12, w / 2, -h / 2);
    c.quadraticCurveTo(w / 2 - w * 0.1, 0, w / 2, h / 2);
    c.quadraticCurveTo(0, h / 2 - h * 0.12, -w / 2, h / 2);
    c.quadraticCurveTo(-w / 2 + w * 0.1, 0, -w / 2, -h / 2);
    c.closePath();
  };
  c.translate(3, 4);
  p();
  c.fillStyle = `rgba(${SHADE},0.35)`;
  c.fill();
  c.translate(-3, -4);
  p();
  const g = c.createRadialGradient(-w * 0.2, -h * 0.25, 1, 0, 0, w * 0.75);
  g.addColorStop(0, col[0]);
  g.addColorStop(0.6, col[1]);
  g.addColorStop(1, col[2]);
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = "rgba(255,255,255,0.35)";
  c.lineWidth = 1;
  c.stroke();
  c.beginPath();
  c.arc(0, 0, Math.min(w, h) * 0.07, 0, TAU);
  c.fillStyle = col[2];
  c.fill();
  for (const [cx, cy] of [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ]) {
    c.beginPath();
    c.arc(cx, cy, 2.4, 0, TAU);
    c.fillStyle = "#e9c57c";
    c.fill();
  }
  c.restore();
}

function nest(c: Ctx) {
  const { x, y } = NEST;
  // Headboard: a tall gilded crescent standing behind, and sheer drapes.
  const hy = y - 150;
  glow(c, x, hy, 260, 220, [220, 200, 255], 0.2);
  const mg = c.createLinearGradient(x - 150, hy - 150, x + 150, hy + 150);
  mg.addColorStop(0, "#fff2c8");
  mg.addColorStop(0.45, "#e2bb72");
  mg.addColorStop(1, "#7d5a30");
  crescent(c, x, hy, 150, 52, -40, 138, mg);
  crescent(c, x, hy, 136, 52, -40, 132, "rgba(70,50,30,0.25)");
  for (const [sx, sy, s] of [
    [x + 70, hy - 70, 13],
    [x + 105, hy - 10, 9],
    [x + 40, hy - 110, 7],
  ]) {
    starPath(c, sx, sy, s, 0.45);
    c.fillStyle = "#f4dc9e";
    c.fill();
    glow(c, sx, sy, s * 3, s * 3, [255, 225, 160], 0.3);
  }
  // Star charms hung from the crescent on threads.
  for (const [dx, len, sz] of [
    [-40, 70, 7],
    [10, 104, 9],
    [62, 60, 6],
  ]) {
    const tx = x + dx,
      ty = hy - 80 + Math.abs(dx) * 0.5;
    c.strokeStyle = "rgba(240,220,170,0.6)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(tx, ty);
    c.lineTo(tx, ty + len);
    c.stroke();
    starPath(c, tx, ty + len + sz, sz, 0.45);
    c.fillStyle = "#f6dc96";
    c.fill();
    glow(c, tx, ty + len + sz, sz * 3, sz * 3, [255, 225, 160], 0.35);
  }
  // The big round cushion: a soft drum, tufted.
  const rx = 175,
    ry = 70,
    th = 36;
  c.beginPath();
  c.ellipse(x, y + th, rx, ry, 0, 0, Math.PI);
  c.lineTo(x - rx, y);
  c.ellipse(x, y, rx, ry, 0, Math.PI, 0, true);
  c.closePath();
  const sg = c.createLinearGradient(x - rx, 0, x + rx, 0);
  sg.addColorStop(0, "#9d8ad4");
  sg.addColorStop(1, "#5b4a94");
  c.fillStyle = sg;
  c.fill();
  // Piping.
  c.strokeStyle = "#e2bb72";
  c.lineWidth = 2.4;
  c.beginPath();
  c.ellipse(x, y + 2, rx, ry, 0, 0, Math.PI);
  c.stroke();
  ellipse(c, x, y, rx, ry);
  const tg = c.createRadialGradient(x - 60, y - 30, 10, x, y, rx);
  tg.addColorStop(0, "#e6dcfa");
  tg.addColorStop(0.6, "#b7a6e4");
  tg.addColorStop(1, "#8c78c6");
  c.fillStyle = tg;
  c.fill();
  // Tufts: buttons with dimples.
  for (const [u, v] of [
    [0, 0],
    [-0.5, -0.2],
    [0.5, -0.2],
    [-0.5, 0.35],
    [0.5, 0.35],
    [0, -0.55],
    [0, 0.6],
    [-0.82, 0.05],
    [0.82, 0.05],
  ]) {
    const bx = x + u * rx * 0.85,
      by = y + v * ry * 0.85;
    blob(c, bx + 2, by + 2, 18, 10, [70, 50, 130], 0.3);
    c.beginPath();
    c.arc(bx, by, 3, 0, TAU);
    c.fillStyle = "#e9c57c";
    c.fill();
  }
  // Pillows round the back and a spare at the front.
  pillow(c, x - 110, y - 40, 70, 48, -0.25, ["#fff6e6", "#efe0c8", "#c9b394"]);
  pillow(c, x - 30, y - 56, 78, 50, 0.08, ["#d9ccff", "#ab98e6", "#7a66b8"]);
  pillow(c, x + 60, y - 50, 74, 50, 0.18, ["#cdeee6", "#94cfc4", "#5f9a92"]);
  pillow(c, x + 130, y - 22, 60, 42, 0.45, ["#fff1c8", "#ecd08c", "#b99550"]);
  pillow(c, x - 150, y + 10, 52, 38, -0.5, ["#e7dcff", "#bfaef0", "#8a76c8"]);
  // A star-sprinkled quilt draped over the front right.
  c.beginPath();
  c.moveTo(x - 20, y + 4);
  c.bezierCurveTo(x + 40, y - 20, x + 120, y - 10, x + 170, y + 12);
  c.bezierCurveTo(x + 190, y + 40, x + 175, y + 70, x + 160, y + 92);
  c.lineTo(x + 130, y + 80);
  c.lineTo(x + 110, y + 98);
  c.lineTo(x + 80, y + 84);
  c.lineTo(x + 50, y + 100);
  c.bezierCurveTo(x + 30, y + 70, x - 10, y + 40, x - 20, y + 4);
  c.closePath();
  const qg = c.createLinearGradient(x, y, x + 180, y + 100);
  qg.addColorStop(0, "#6a7fd0");
  qg.addColorStop(1, "#3d4a92");
  c.fillStyle = qg;
  c.fill();
  c.strokeStyle = "#e2bb72";
  c.lineWidth = 1.6;
  c.stroke();
  const qr = rng(1011);
  c.save();
  c.clip();
  for (let i = 0; i < 18; i++) {
    starPath(c, x - 10 + qr() * 190, y - 10 + qr() * 110, 3 + qr() * 3, 0.45);
    c.fillStyle = "rgba(250,230,170,0.85)";
    c.fill();
  }
  c.restore();
  // Standing lanterns either side.
  for (const lx of [x - 230, x + 230]) {
    c.strokeStyle = "#8e6a38";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(lx, y + 60);
    c.lineTo(lx, y - 10);
    c.stroke();
    c.fillStyle = "#b58a48";
    c.fillRect(lx - 10, y + 56, 20, 5);
    lantern(c, lx, y - 8, 34);
  }
  // A little round table: a teacup, a candle and a stack of books.
  const tx = x + 300,
    ty = y + 58;
  c.fillStyle = "#7a5a34";
  c.fillRect(tx - 3, ty - 36, 6, 36);
  ellipse(c, tx, ty - 38, 32, 12);
  c.fillStyle = "#e9dcf8";
  c.fill();
  c.strokeStyle = GOLD;
  c.lineWidth = 1.4;
  c.stroke();
  // Books.
  for (const [i, col] of ["#5d7fc0", "#a07ad0", "#e2bb72"].entries()) {
    c.fillStyle = col;
    c.fillRect(tx - 24 + i * 1.5, ty - 46 - i * 5, 22, 5);
  }
  // Teacup.
  ellipse(c, tx + 12, ty - 42, 6, 2.5);
  c.fillStyle = "#fff6e6";
  c.fill();
  c.fillStyle = "#f4ecff";
  c.fillRect(tx + 7, ty - 48, 10, 6);
  // Candle.
  c.fillStyle = "#fff4dc";
  c.fillRect(tx + 18, ty - 58, 4, 14);
  glow(c, tx + 20, ty - 62, 26, 26, [255, 220, 160], 0.45);
  c.fillStyle = "#ffe7a0";
  ellipse(c, tx + 20, ty - 62, 2, 4);
  c.fill();
}

// ───────────────────────────── stepping stones & mooring ─────────────────────────────

/** Floating marble stepping stones drifting from the west wall toward an islet. */
function steppingStones(c: Ctx) {
  const r = rng(1021);
  const n = 7;
  for (let i = n - 1; i >= 0; i--) {
    const t = i / (n - 1);
    const x = -150 - t * 400 + Math.sin(t * 3) * 30,
      y = 560 - t * 230 + Math.sin(t * 5) * 20,
      s = 58 - t * 30;
    // Rim thickness.
    ellipse(c, x, y + s * 0.12, s, s * 0.42);
    c.fillStyle = "#6b5a9e";
    c.fill();
    // Faceted underside.
    poly(c, [
      [x - s, y],
      [x - s * 0.4, y + s * 0.45],
      [x + s * 0.1 + (r() - 0.5) * 4, y + s * 0.9],
      [x + s * 0.5, y + s * 0.4],
      [x + s, y],
    ]);
    c.fillStyle = "#4a3a7c";
    c.fill();
    poly(c, [
      [x - s, y],
      [x - s * 0.4, y + s * 0.45],
      [x + s * 0.1, y + s * 0.9],
      [x - s * 0.05, y],
    ]);
    c.fillStyle = "#6c5aa2";
    c.fill();
    glow(c, x, y + s * 0.7, s * 0.8, s * 0.5, [180, 150, 255], 0.3);
    ellipse(c, x, y, s, s * 0.42);
    const g = c.createLinearGradient(x - s, y - s * 0.4, x + s, y + s * 0.4);
    g.addColorStop(0, "#d9cdf3");
    g.addColorStop(1, "#8b7abf");
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = GOLD;
    c.lineWidth = 1.6;
    c.stroke();
    if (i % 2 === 0) {
      sparkPath(c, x, y, s * 0.28, 0.25, 0.42);
      c.fillStyle = "rgba(226,190,120,0.75)";
      c.fill();
    }
    // A wisp trailing beneath.
    blob(c, x + s * 0.3, y + s * 1.3, s * 1.2, s * 0.3, [210, 196, 245], 0.25);
  }
}

/** The airship's mooring rope from the east wall's middle post. */
function mooring(c: Ctx, ax: number, ay: number, bx: number, by: number) {
  c.strokeStyle = "rgba(70,50,60,0.85)";
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(ax, ay);
  c.quadraticCurveTo((ax + bx) / 2, Math.max(ay, by) + 60, bx, by);
  c.stroke();
  c.strokeStyle = "rgba(230,210,180,0.5)";
  c.lineWidth = 0.8;
  c.stroke();
  // Little pennants along the rope.
  for (let k = 1; k < 6; k++) {
    const t = k / 6;
    const mx = (ax + bx) / 2,
      my = Math.max(ay, by) + 60;
    const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx,
      y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * by;
    poly(c, [
      [x - 5, y],
      [x + 5, y],
      [x, y + 12],
    ]);
    c.fillStyle = ["#d9c6ff", "#f6d98e", "#a9e0d6"][k % 3];
    c.fill();
  }
}

// ───────────────────────────── the world ─────────────────────────────

const ISLETS: [number, number, number, number, IsletKind][] = [
  // seed, x, y, size, kind — far ones first.
  [1101, 260, -620, 120, "trees"],
  [1102, 1420, -600, 150, "shrine"],
  [1103, 2060, -470, 110, "bare"],
  [1104, -420, -180, 140, "trees"],
  [1105, 2380, -130, 180, "trees"],
  [1106, -700, 230, 230, "shrine"],
  [1107, -800, 920, 170, "arch"],
  [1108, 2330, 820, 240, "lamp"],
  [1109, -320, 1260, 150, "trees"],
  [1110, 1960, 1240, 140, "bare"],
];

function world(c: Ctx) {
  sky(c);
  moon(c, MOON.x, MOON.y, MOON.r);
  const deckZone = (x: number, y: number, w: number) =>
    x + w / 2 < DECK.x - 40 ||
    x - w / 2 > DECK.x + DECK.w + 40 ||
    y < DECK.y - 20 ||
    y > DECK.y + DECK.h + FACE + 120;
  // Far banks: dim, many.
  cloudLayer(
    c,
    1201,
    170,
    0.54,
    () => CLOUD_FAR,
    () => true,
    0.9,
  );
  // Far islets.
  for (const [seed, x, y, s, k] of ISLETS.slice(0, 3))
    islet(c, seed, x, y, s, k);
  // Mid banks.
  cloudLayer(
    c,
    1202,
    230,
    0.58,
    (y) =>
      toneMix(CLOUD_FAR, CLOUD_MID, 0.55 + clamp01((y + 900) / 2700) * 0.45),
    () => true,
  );
  // Near banks, kept clear of the deck.
  cloudLayer(
    c,
    1203,
    300,
    0.62,
    (y) =>
      toneMix(CLOUD_MID, CLOUD_NEAR, 0.4 + clamp01((y + 900) / 2700) * 0.6),
    (x, y, w) =>
      deckZone(x, y, w) &&
      (x < -200 || x > W + 200 || y > DECK.y + DECK.h + 200),
  );
  for (const [seed, x, y, s, k] of ISLETS.slice(3, 8))
    islet(c, seed, x, y, s, k);
  // The airship, moored to the east wall.
  const ax = 2010,
    ay = 330,
    as = 290;
  airship(c, ax, ay, as, true);
  // Sleeping sheep.
  sleepingSheep(c, 1301, -480, 640, 170, CLOUD_NEAR);
  sleepingSheep(
    c,
    1302,
    2180,
    170,
    150,
    toneMix(CLOUD_MID, CLOUD_NEAR, 0.7),
    true,
  );
  sleepingSheep(
    c,
    1303,
    1980,
    990,
    120,
    toneMix(CLOUD_MID, CLOUD_NEAR, 0.8),
    true,
  );
  // The deck.
  underside(c);
  balcony(c);
  deck(c);
  c.fillStyle = css(MARBLE[1]);
  c.fillRect(0, 0, W, H);
  steppingStones(c);
  shadowLayer(
    c,
    (s) => {
      balustradeShadows(s);
      nestShadows(s);
    },
    0.42,
    10,
    "30,18,70",
  );
  nest(c);
  balustrade(c);
  mooring(c, BAL_E, H / 2 - POST_Z - 8, ax - as * 0.21, ay + as * 0.22 * 1.55);
  // Near islets low in the frame, and foreground clouds over the underside's tip.
  for (const [seed, x, y, s, k] of ISLETS.slice(8)) islet(c, seed, x, y, s, k);
  const fr = rng(1401);
  for (const [x, y, w] of [
    [300, 1520, 520],
    [880, 1580, 620],
    [1420, 1510, 480],
    [-160, 1480, 420],
    [1800, 1470, 440],
  ])
    cumulus(c, fr, x, y, w, w * 0.4, CLOUD_NEAR);
  sleepingSheep(c, 1304, 170, 1300, 130, CLOUD_NEAR);
  // Sparkles in the air.
  const sr = rng(1501);
  for (let i = 0; i < 70; i++) {
    const x = WORLD.x + sr() * WORLD.width,
      y = WORLD.y + sr() * WORLD.height;
    if (
      x > DECK.x - 30 &&
      x < DECK.x + DECK.w + 30 &&
      y > DECK.y - 120 &&
      y < DECK.y + DECK.h + FACE
    )
      continue;
    sparkle(c, x, y, 4 + sr() * 7, sr() < 0.55);
  }
  // Grade and fade to the edge.
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createLinearGradient(-600, -500, W + 600, H + 500);
  g.addColorStop(0, "rgba(255,236,255,0.3)");
  g.addColorStop(1, "rgba(26,16,64,0.3)");
  c.fillStyle = g;
  c.fillRect(WORLD.x, WORLD.y, WORLD.width, WORLD.height);
  c.restore();
  worldVignette(c, EDGE, 1150, 2150, 0.6);
}

function paint(c: Ctx, part: Part) {
  if (part === "court") court(c);
  else world(c);
}

export const cloudDeck: WorldPainter = { paint, edge: css(EDGE) };
