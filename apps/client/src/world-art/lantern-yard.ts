/**
 * Inkpurr's Lantern Yard: moonlit violet flagstones, one per Grasping Hands
 * tile (8 × 5), inside a low dark wall with ivy and lantern niches; beyond
 * it a night garden of cobbled paths, clipped hedges with cats' eyes,
 * topiary, flower beds, trees, a lily pond under a stone bridge, a teahouse,
 * stone lanterns and strings of paper lanterns throwing amber pools.
 *
 * The court stays flat and calm: stone, joints, moss, petals, faint ink and
 * moonlight only. The yard's lantern posts, their light and the night are
 * gameplay pieces drawn over it (raid-yard-pieces.ts), so no warm pools are
 * painted where they stand. Props live in lantern-yard-parts.ts.
 */
import {
  type Ctx,
  type Part,
  type WorldPainter,
  type RGB,
  W,
  H,
  WORLD,
  rng,
  valueNoise,
  fbm,
  hex,
  mix,
  css,
  ramp,
  clamp01,
  inGrown,
  courtEdgeShadow,
  grade,
  vignette,
} from "./kit";
import { K, SUN, ellipse, poly, moss, shadowLayer } from "./brush";
import { GLOOMSHADE } from "../../../../packages/shared/src/raid";
import {
  type Light,
  type ShadowFn,
  type Hedge,
  type Tree,
  TAU,
  AMBER,
  POND,
  BRIDGE,
  TEA,
  GATE,
  WALL_T,
  WALL_Z,
  jitterBlob,
  softBlob,
  rock,
  rockShadow,
  wallShadow,
  paintWall,
  pillars,
  cobbles,
  steppingStones,
  paverPath,
  hedge,
  hedgeShadow,
  catEyes,
  topiaryBall,
  topiaryShadow,
  catTopiary,
  flowerBed,
  meadow,
  tree,
  treeShadow,
  toro,
  toroShadow,
  pole,
  lanternString,
  pondWater,
  pondRim,
  bridge,
  bridgeShadow,
  teahouse,
  teahouseShadow,
  bamboo,
  fireflies,
  shrub,
  shrubShadow,
  fern,
} from "./lantern-yard-parts";

const EDGE = hex("#120f26");
const COLS = GLOOMSHADE.hands.cols,
  ROWS = GLOOMSHADE.hands.rows;
const TW = W / COLS,
  TH = H / ROWS;
/** Half the joint between two stones. */
const INSET = 6;
const HOME = GLOOMSHADE.home;

// ───────────────────────────── the court ─────────────────────────────

/** Violet slate, dark to light: the yard's mid tone sits in the middle. */
const STONE: RGB[] = [
  hex("#38345f"),
  hex("#47427a"),
  hex("#565190"),
  hex("#66619f"),
  hex("#7671ad"),
  hex("#8984bb"),
];
const PLUM = hex("#6e5288"),
  SLATE = hex("#566a9c");
const MOSS_J: RGB[] = [
  hex("#26363a"),
  hex("#344a46"),
  hex("#45604f"),
  hex("#587456"),
];
const BED: [RGB, RGB] = [hex("#15122a"), hex("#262140")];

/** How near the court's wall a point is (1 at the wall, 0 past 260 px in). */
const edgeness = (x: number, y: number) =>
  clamp01(1 - Math.min(x, W - x, y, H - y) / 260);
/** 1 at the boss's home rings, fading out by 330 px. */
const centreness = (x: number, y: number) =>
  clamp01(1 - Math.hypot(x - HOME.x, y - HOME.y) / 330);

interface Stone {
  i: number;
  j: number;
  x: number;
  y: number;
  tone: number;
  hue: number;
  strata: number;
  path: Path2D;
}

/** One stone per tile: a rounded rect whose edges wander a few px. */
function stoneShape(i: number, j: number, r: () => number): Path2D {
  const x0 = i * TW + INSET,
    y0 = j * TH + INSET,
    x1 = (i + 1) * TW - INSET,
    y1 = (j + 1) * TH - INSET;
  const R = 13 + r() * 6;
  const pts: [number, number][] = [];
  const wob = (s: number, k: number) =>
    (valueNoise(s / 26, k * 3.7, 41) - 0.5) * 6;
  const seg = 7;
  // Top, right, bottom, left, each from corner arc to corner arc.
  for (let k = 0; k <= seg; k++) {
    const x = x0 + R + ((x1 - x0 - 2 * R) * k) / seg;
    pts.push([x, y0 + wob(x, j * 9 + i)]);
  }
  for (let k = 0; k <= 4; k++) {
    const a = -Math.PI / 2 + (k / 4) * (Math.PI / 2);
    pts.push([x1 - R + Math.cos(a) * R, y0 + R + Math.sin(a) * R]);
  }
  for (let k = 0; k <= seg; k++) {
    const y = y0 + R + ((y1 - y0 - 2 * R) * k) / seg;
    pts.push([x1 + wob(y, i * 13 + j + 50), y]);
  }
  for (let k = 0; k <= 4; k++) {
    const a = (k / 4) * (Math.PI / 2);
    pts.push([x1 - R + Math.cos(a) * R, y1 - R + Math.sin(a) * R]);
  }
  for (let k = 0; k <= seg; k++) {
    const x = x1 - R - ((x1 - x0 - 2 * R) * k) / seg;
    pts.push([x, y1 + wob(x, j * 9 + i + 100)]);
  }
  for (let k = 0; k <= 4; k++) {
    const a = Math.PI / 2 + (k / 4) * (Math.PI / 2);
    pts.push([x0 + R + Math.cos(a) * R, y1 - R + Math.sin(a) * R]);
  }
  for (let k = 0; k <= seg; k++) {
    const y = y1 - R - ((y1 - y0 - 2 * R) * k) / seg;
    pts.push([x0 + wob(y, i * 13 + j + 150), y]);
  }
  for (let k = 0; k <= 4; k++) {
    const a = Math.PI + (k / 4) * (Math.PI / 2);
    pts.push([x0 + R + Math.cos(a) * R, y0 + R + Math.sin(a) * R]);
  }
  const p = new Path2D();
  pts.forEach(([x, y], k) => (k ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
}

function makeStones(): Stone[] {
  const r = rng(611);
  const out: Stone[] = [];
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++)
      out.push({
        i,
        j,
        x: i * TW,
        y: j * TH,
        tone: r(),
        hue: r() * 2 - 1,
        strata: r() * Math.PI,
        path: stoneShape(i, j, r),
      });
  return out;
}

/**
 * The stone and joint materials in one pass at `cell` world px per texel:
 * the stones' texture laid everywhere, then the joints' texture through a
 * clip of everything that isn't stone.
 */
function* materials(c: Ctx, stones: Stone[], cell: number) {
  const tw = Math.ceil(W / cell),
    th = Math.ceil(H / cell);
  const a = document.createElement("canvas"),
    b = document.createElement("canvas");
  a.width = b.width = tw;
  a.height = b.height = th;
  const ga = a.getContext("2d")!,
    gb = b.getContext("2d")!;
  const ia = ga.createImageData(tw, th),
    ib = gb.createImageData(tw, th);
  for (let jy = 0; jy < th; jy++) {
    // Half the rows in each of two stages (StagedPaint).
    if (jy === th >> 1) yield;
    for (let ix = 0; ix < tw; ix++) {
      const x = (ix + 0.5) * cell,
        y = (jy + 0.5) * cell;
      const i = Math.min(COLS - 1, (x / TW) | 0),
        j = Math.min(ROWS - 1, (y / TH) | 0);
      const s = stones[j * COLS + i];
      const ef = edgeness(x, y),
        cf = centreness(x, y);
      const calm = 1 - cf * 0.45;
      const m = fbm(x / 85, y / 85, 71, 3);
      const g = valueNoise(x / 6.5, y / 6.5, 73);
      const ca = Math.cos(s.strata),
        sa = Math.sin(s.strata);
      const band = Math.sin(
        (x * ca + y * sa) / 11 + valueNoise(x / 70, y / 70, 74) * 7,
      );
      const u = x - s.x,
        v = y - s.y;
      const lean = 0.5 - (u / TW + v / TH) / 2;
      let t =
        0.5 +
        (s.tone - 0.5) * 0.28 +
        ((m - 0.5) * 0.36 + (g - 0.5) * 0.13 + band * 0.025) * calm +
        lean * 0.06 -
        ef * 0.07 +
        cf * 0.02;
      let col = ramp(STONE, t);
      col = mix(col, s.hue > 0 ? PLUM : SLATE, Math.abs(s.hue) * 0.16);
      // Moss creeping onto the stone from its joints, near the wall.
      const dEdge = Math.min(u, TW - u, v, TH - v) - INSET;
      if (ef > 0.15 && dEdge < 20) {
        const mm = fbm(x / 34, y / 34, 77, 2);
        const mossOn =
          clamp01((mm - 0.6 + ef * 0.22) * 5) * (1 - dEdge / 20) * ef;
        if (mossOn > 0) col = mix(col, ramp(MOSS_J, mm), mossOn * 0.75);
      }
      const k = (jy * tw + ix) * 4;
      ia.data[k] = col[0];
      ia.data[k + 1] = col[1];
      ia.data[k + 2] = col[2];
      ia.data[k + 3] = 255;
      // Joint: dark bed, grit, moss thick near the wall and thin mid-court.
      const n = valueNoise(x / 9, y / 9, 81);
      let bed = mix(BED[0], BED[1], n * 0.8 + g * 0.2);
      const jm = fbm(x / 46, y / 46, 79, 2);
      const amt = clamp01((jm - 0.52 + ef * 0.3 - cf * 0.15) * 3.2);
      bed = mix(bed, ramp(MOSS_J, jm * 0.8 + n * 0.3), amt * 0.85);
      t = 0;
      ib.data[k] = bed[0];
      ib.data[k + 1] = bed[1];
      ib.data[k + 2] = bed[2];
      ib.data[k + 3] = 255;
    }
  }
  ga.putImageData(ia, 0, 0);
  gb.putImageData(ib, 0, 0);
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(a, 0, 0, tw * cell, th * cell);
  c.beginPath();
  c.rect(0, 0, W, H);
  const all = new Path2D();
  all.rect(0, 0, W, H);
  for (const s of stones) all.addPath(s.path);
  c.clip(all, "evenodd");
  c.drawImage(b, 0, 0, tw * cell, th * cell);
  c.restore();
  a.width = a.height = b.width = b.height = 0;
}

function crack(
  c: Ctx,
  x: number,
  y: number,
  len: number,
  ang: number,
  r: () => number,
  branch = true,
) {
  const pts: [number, number][] = [[x, y]];
  let px = x,
    py = y;
  for (let k = 0; k < 6; k++) {
    ang += (r() - 0.5) * 0.9;
    px += (Math.cos(ang) * len) / 6;
    py += (Math.sin(ang) * len) / 6;
    pts.push([px, py]);
  }
  const line = (dx: number, dy: number, col: string, w: number) => {
    c.beginPath();
    pts.forEach(([a, b], k) =>
      k ? c.lineTo(a + dx, b + dy) : c.moveTo(a + dx, b + dy),
    );
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  line(0.8, 0.9, "rgba(190,184,232,0.18)", 1);
  line(0, 0, "rgba(18,12,36,0.55)", 1.1);
  if (branch && r() < 0.6) {
    const [bx, by] = pts[2 + ((r() * 3) | 0)];
    crack(c, bx, by, len * 0.4, ang + (r() < 0.5 ? 0.9 : -0.9), r, false);
  }
}

/** Mason's marks cut into a few stones: a crescent, a star, a cat's ears, a spiral. */
function masonMark(c: Ctx, x: number, y: number, kind: number) {
  const draw = (dx: number, dy: number, col: string) => {
    c.save();
    c.translate(x + dx, y + dy);
    c.strokeStyle = col;
    c.lineWidth = 1.6;
    c.lineCap = "round";
    c.beginPath();
    if (kind === 0) {
      c.arc(0, 0, 9, 0.6, TAU - 0.6);
      c.arc(4, 0, 7, TAU - 0.9, 0.9, true);
    } else if (kind === 1) {
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k * 4 * Math.PI) / 5;
        k
          ? c.lineTo(Math.cos(a) * 9, Math.sin(a) * 9)
          : c.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      }
      c.closePath();
    } else if (kind === 2) {
      c.moveTo(-10, 6);
      c.lineTo(-6, -7);
      c.lineTo(-1, 0);
      c.lineTo(1, 0);
      c.lineTo(6, -7);
      c.lineTo(10, 6);
    } else {
      for (let k = 0; k < 40; k++) {
        const a = k * 0.32,
          rr = k * 0.25;
        k ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(0, 0);
      }
    }
    c.stroke();
    c.restore();
  };
  draw(0.9, 1, "rgba(190,184,232,0.16)");
  draw(0, 0, "rgba(20,14,40,0.38)");
}

/** Surface life on each stone, inside its outline: bevel, pores, wear, lichen, chips, cracks. */
function stoneDetail(c: Ctx, stones: Stone[]) {
  const r = rng(631);
  const marks = new Map([
    [9, 0],
    [14, 2],
    [25, 1],
    [30, 3],
    [3, 2],
    [36, 0],
  ]);
  const grit = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  for (const s of stones) {
    const cx = s.x + TW / 2,
      cy = s.y + TH / 2;
    const ef = edgeness(cx, cy),
      cf = centreness(cx, cy);
    c.save();
    c.clip(s.path);
    // Bevel: the lit upper-left edge, the shaded lower-right.
    c.lineWidth = 5;
    c.save();
    c.translate(2, 2);
    c.strokeStyle = "rgba(206,200,246,0.22)";
    c.stroke(s.path);
    c.translate(-4, -4);
    c.strokeStyle = "rgba(12,8,30,0.4)";
    c.stroke(s.path);
    c.restore();
    // Damp edge: a faint darker band inside the rim toward the lower right.
    const dg = c.createLinearGradient(s.x, s.y, s.x + TW, s.y + TH);
    dg.addColorStop(0.6, "rgba(16,10,36,0)");
    dg.addColorStop(1, "rgba(16,10,36,0.14)");
    c.fillStyle = dg;
    c.fillRect(s.x, s.y, TW, TH);
    // Wear: soft lighter and darker patches.
    for (let k = 0; k < 4; k++) {
      softBlob(
        c,
        s.x + 20 + r() * (TW - 40),
        s.y + 20 + r() * (TH - 40),
        18 + r() * 36,
        14 + r() * 26,
        r() < 0.5 ? [16, 10, 36] : [200, 196, 240],
        0.07,
      );
    }
    // Pores and grit.
    for (let k = 0; k < 280; k++) {
      const q = r();
      const sz = 0.6 + r() * 1.2;
      (q < 0.45 ? grit[0] : q < 0.9 ? grit[1] : grit[2]).rect(
        s.x + r() * TW,
        s.y + r() * TH,
        sz,
        sz * (0.6 + r() * 0.6),
      );
    }
    // A pale quartz vein across some stones.
    if (r() < 0.45) {
      let vx = s.x + r() * TW,
        vy = s.y + INSET;
      let va = Math.PI / 2 + (r() - 0.5) * 1.6;
      c.beginPath();
      c.moveTo(vx, vy);
      for (let k = 0; k < 12; k++) {
        va += (r() - 0.5) * 0.5;
        vx += Math.cos(va) * 16;
        vy += Math.sin(va) * 16;
        c.lineTo(vx, vy);
      }
      c.strokeStyle = "rgba(196,190,236,0.1)";
      c.lineWidth = 1.6 + r() * 1.6;
      c.stroke();
    }
    // Lichen rosettes near the wall.
    const nl = Math.round(ef * ef * 7 * r());
    for (let k = 0; k < nl; k++) {
      const lx = s.x + 12 + r() * (TW - 24),
        ly = s.y + 12 + r() * (TH - 24);
      if (Math.min(lx, W - lx, ly, H - ly) > 200) continue;
      const lr = 3 + r() * 8;
      ellipse(c, lx, ly, lr, lr * 0.85);
      c.fillStyle = "rgba(150,168,150,0.16)";
      c.fill();
      c.strokeStyle = "rgba(176,190,164,0.14)";
      c.lineWidth = 1;
      c.stroke();
      ellipse(c, lx, ly, lr * 0.4, lr * 0.34);
      c.fillStyle = "rgba(120,136,120,0.25)";
      c.fill();
    }
    // A chipped corner on some.
    if (r() < 0.3) {
      const corner = (r() * 4) | 0;
      const qx = corner % 2 ? s.x + TW - INSET : s.x + INSET,
        qy = corner > 1 ? s.y + TH - INSET : s.y + INSET;
      const dx = corner % 2 ? -1 : 1,
        dy = corner > 1 ? -1 : 1;
      const cs = 8 + r() * 10;
      poly(c, [
        [qx, qy],
        [qx + dx * cs * 1.4, qy],
        [qx + dx * cs * 0.5, qy + dy * cs * 0.5],
        [qx, qy + dy * cs * 1.2],
      ]);
      c.fillStyle = "rgba(22,18,44,0.55)";
      c.fill();
      c.strokeStyle = "rgba(190,184,232,0.2)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(qx + dx * cs * 1.4, qy);
      c.lineTo(qx + dx * cs * 0.5, qy + dy * cs * 0.5);
      c.stroke();
    }
    // Cracks: fewer in the middle.
    const ncr = r() < 0.55 - cf * 0.35 ? 1 + (r() < 0.25 ? 1 : 0) : 0;
    for (let k = 0; k < ncr; k++) {
      const fromTop = r() < 0.5;
      const sx = fromTop ? s.x + 30 + r() * (TW - 60) : s.x + INSET + 1,
        sy = fromTop ? s.y + INSET + 1 : s.y + 30 + r() * (TH - 60);
      crack(
        c,
        sx,
        sy,
        50 + r() * 70,
        fromTop ? Math.PI / 2 + (r() - 0.5) * 0.8 : (r() - 0.5) * 0.8,
        r,
      );
    }
    const mk = marks.get(s.j * COLS + s.i);
    if (mk !== undefined)
      masonMark(c, s.x + 34 + r() * (TW - 68), s.y + 34 + r() * (TH - 68), mk);
    c.restore();
  }
  // Pores and grit, in one fill per tone (joints swallow theirs unseen).
  const tones = [
    "rgba(200,194,240,0.14)",
    "rgba(14,10,32,0.18)",
    "rgba(150,170,190,0.2)",
    "rgba(20,14,44,0.16)",
  ];
  grit.forEach((p, k) => {
    c.fillStyle = tones[k];
    c.fill(p);
  });
}

/** Moss cushions in the corners where four stones meet, thicker toward the wall. */
function jointMoss(c: Ctx) {
  const r = rng(641);
  const greens = ["#2d433e", "#3a5548", "#4a6852", "#24363a"];
  for (let j = 0; j <= ROWS; j++)
    for (let i = 0; i <= COLS; i++) {
      const x = i * TW,
        y = j * TH;
      const ef = edgeness(
        Math.min(W - 1, Math.max(1, x)),
        Math.min(H - 1, Math.max(1, y)),
      );
      if (centreness(x, y) > 0.3) continue;
      const n = Math.round(1 + ef * 3 * r());
      for (let k = 0; k < n; k++)
        moss(
          c,
          r,
          x + (r() - 0.5) * 16,
          y + (r() - 0.5) * 14,
          6 + r() * 7 * (0.5 + ef),
          greens,
        );
    }
  // Tufts along the joints near the wall.
  for (let k = 0; k < 260; k++) {
    const along = r() < 0.5;
    const x = along ? r() * W : Math.round(r() * COLS) * TW,
      y = along ? Math.round(r() * ROWS) * TH : r() * H;
    const ef = edgeness(
      Math.min(W - 1, Math.max(1, x)),
      Math.min(H - 1, Math.max(1, y)),
    );
    if (r() > ef * 1.2 || centreness(x, y) > 0.2) continue;
    ellipse(
      c,
      x + (r() - 0.5) * 6,
      y + (r() - 0.5) * 6,
      2 + r() * 4,
      1.5 + r() * 2.5,
    );
    c.fillStyle = greens[(r() * 4) | 0];
    c.fill();
  }
}

/** A cat's ink paw prints: a walk across the stones, the ink fading. */
function pawTrail(
  c: Ctx,
  pts: [number, number][],
  a0: number,
  a1: number,
  r: () => number,
) {
  const L: number[] = [0];
  for (let k = 1; k < pts.length; k++)
    L.push(
      L[k - 1] +
        Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]),
    );
  const total = L[L.length - 1];
  let side = 1;
  for (let d = 0; d < total; d += 24) {
    let k = 1;
    while (k < L.length - 1 && L[k] < d) k++;
    const t = (d - L[k - 1]) / (L[k] - L[k - 1]);
    const [x0, y0] = pts[k - 1],
      [x1, y1] = pts[k];
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const x = x0 + (x1 - x0) * t - Math.sin(ang) * 6 * side,
      y = y0 + (y1 - y0) * t + Math.cos(ang) * 6 * side;
    side = -side;
    const a = a0 + (a1 - a0) * (d / total);
    c.save();
    c.translate(x, y);
    c.rotate(ang + Math.PI / 2 + (r() - 0.5) * 0.2);
    c.fillStyle = `rgba(22,12,46,${a})`;
    ellipse(c, 0, 2, 4.2, 3.6);
    c.fill();
    for (const [tx, ty] of [
      [-4.4, -2.6],
      [-1.5, -5],
      [1.5, -5],
      [4.4, -2.6],
    ]) {
      ellipse(c, tx, ty, 1.5, 1.8);
      c.fill();
    }
    c.restore();
  }
}

/** A dried ink splash: a pool with a darker drying ring, droplets flung from it. */
function inkSplat(c: Ctx, x: number, y: number, s: number, r: () => number) {
  const p = jitterBlob(x, y, s, s * 0.8, r, 12, 0.3);
  c.fillStyle = "rgba(22,12,46,0.18)";
  c.fill(p);
  c.strokeStyle = "rgba(18,8,40,0.22)";
  c.lineWidth = 1.6;
  c.stroke(p);
  for (let k = 0; k < 12; k++) {
    const a = r() * TAU,
      d = s * (1.1 + r() * 1.2);
    ellipse(
      c,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * 0.8,
      1 + r() * 2.6,
      0.8 + r() * 2,
    );
    c.fillStyle = "rgba(22,12,46,0.2)";
    c.fill();
  }
}

/** Fallen petals and a few leaves, drifted against the wall, sparse in the middle. */
function petals(c: Ctx) {
  const r = rng(651);
  const cols = [
    "rgba(232,190,214,0.78)",
    "rgba(214,178,226,0.75)",
    "rgba(240,206,224,0.72)",
    "rgba(200,170,220,0.7)",
  ];
  for (let k = 0; k < 900; k++) {
    const x = r() * W,
      y = r() * H;
    const ef = edgeness(x, y);
    if (r() > ef * ef * 1.1 + 0.03) continue;
    if (Math.hypot(x - HOME.x, y - HOME.y) < 200) continue;
    const s = 2.6 + r() * 2.2,
      a = r() * TAU;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    ellipse(c, 0.6, 0.8, s, s * 0.55);
    c.fillStyle = "rgba(14,8,30,0.22)";
    c.fill();
    c.beginPath();
    c.moveTo(-s, 0);
    c.quadraticCurveTo(0, -s * 0.9, s, -s * 0.15);
    c.lineTo(s * 0.7, 0.2);
    c.lineTo(s, s * 0.2);
    c.quadraticCurveTo(0, s * 0.9, -s, 0);
    c.fillStyle = cols[(r() * cols.length) | 0];
    c.fill();
    c.restore();
  }
  // Leaves: plum maple stars and dull-gold ginkgo fans.
  for (let k = 0; k < 120; k++) {
    const x = r() * W,
      y = r() * H;
    const ef = edgeness(x, y);
    if (r() > ef * ef * 0.9 || Math.hypot(x - HOME.x, y - HOME.y) < 220)
      continue;
    c.save();
    c.translate(x, y);
    c.rotate(r() * TAU);
    if (r() < 0.55) {
      const s = 5 + r() * 3;
      c.beginPath();
      for (let q = 0; q < 5; q++) {
        const aa = (q / 5) * TAU;
        c.lineTo(Math.cos(aa) * s, Math.sin(aa) * s);
        c.lineTo(
          Math.cos(aa + 0.63) * s * 0.42,
          Math.sin(aa + 0.63) * s * 0.42,
        );
      }
      c.closePath();
      c.fillStyle = r() < 0.5 ? "rgba(92,66,96,0.7)" : "rgba(74,56,90,0.7)";
      c.fill();
    } else {
      const s = 5 + r() * 2;
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, s, -Math.PI * 0.85, -Math.PI * 0.15);
      c.closePath();
      c.fillStyle = "rgba(170,150,90,0.6)";
      c.fill();
      c.strokeStyle = "rgba(170,150,90,0.6)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, s * 0.6);
      c.stroke();
    }
    c.restore();
  }
}

function* court(c: Ctx) {
  c.save();
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  const stones = makeStones();
  yield* materials(c, stones, 4);
  yield;
  stoneDetail(c, stones);
  jointMoss(c);
  // Ink: Inkpurr has been walking about.
  const r = rng(661);
  pawTrail(
    c,
    [
      [-10, 500],
      [120, 470],
      [260, 455],
      [420, 430],
      [560, 418],
    ],
    0.24,
    0.05,
    r,
  );
  pawTrail(
    c,
    [
      [1610, 540],
      [1520, 500],
      [1450, 470],
      [1380, 430],
    ],
    0.22,
    0.06,
    r,
  );
  inkSplat(c, 110, 110, 16, r);
  inkSplat(c, 1500, 820, 13, r);
  inkSplat(c, 1010, 862, 10, r);
  inkSplat(c, 640, 36, 9, r);
  petals(c);
  // Shadows of the wall and its pillars, toward the lower right.
  const reach = SUN.x * WALL_Z;
  const lg = c.createLinearGradient(0, 0, reach + 10, 0);
  lg.addColorStop(0, "rgba(8,6,24,0.4)");
  lg.addColorStop(1, "rgba(8,6,24,0)");
  c.fillStyle = lg;
  c.fillRect(0, 0, reach + 10, H);
  for (const p of pillars()) {
    if (p.x > 0 && p.y > 0) continue;
    const sx = p.x + p.s + (SUN.x * p.z) / 2,
      sy = p.y + p.s * 0.2 + (SUN.y * p.z) / 2;
    softBlob(
      c,
      sx,
      Math.max(sy, p.y < 0 ? 4 : sy),
      (SUN.x * p.z) / 2 + p.s,
      p.s + 6,
      [8, 6, 24],
      0.32,
    );
  }
  // Moonlight: cool from the upper left, the far corner a touch deeper.
  const mg = c.createRadialGradient(200, -150, 100, 520, 260, 1500);
  mg.addColorStop(0, "rgba(206,214,255,0.12)");
  mg.addColorStop(0.45, "rgba(170,170,230,0.03)");
  mg.addColorStop(1, "rgba(8,6,28,0.2)");
  c.fillStyle = mg;
  c.fillRect(0, 0, W, H);
  // Warm spill from the niches in the pillars facing the court.
  for (const p of pillars())
    if (p.y < 0) softBlob(c, p.x, 6, 64, 30, AMBER, 0.1);
  courtEdgeShadow(c, 0.75, [8, 6, 22]);
  c.restore();
}

// ───────────────────────────── the garden ─────────────────────────────

const GRASS: RGB[] = [
  hex("#151530"),
  hex("#1c1d3c"),
  hex("#232848"),
  hex("#2a3350"),
  hex("#33404f"),
];
const MORTAR: RGB[] = [hex("#141228"), hex("#1f1c36"), hex("#2a3a3a")];
const RING_IN = WALL_T,
  RING_OUT = 172;

function ground(c: Ctx) {
  const { x, y, width, height } = WORLD;
  const cell = 10;
  const tw = Math.ceil(width / cell),
    th = Math.ceil(height / cell);
  const cv = document.createElement("canvas");
  cv.width = tw;
  cv.height = th;
  const g = cv.getContext("2d")!;
  const img = g.createImageData(tw, th);
  for (let j = 0; j < th; j++)
    for (let i = 0; i < tw; i++) {
      const wx = x + (i + 0.5) * cell,
        wy = y + (j + 0.5) * cell;
      let col: RGB;
      if (inGrown(wx, wy, RING_OUT + 6)) {
        const n = valueNoise(wx / 30, wy / 30, 91);
        col = mix(MORTAR[0], MORTAR[1], n);
        if (fbm(wx / 60, wy / 60, 92, 2) > 0.55) col = mix(col, MORTAR[2], 0.6);
      } else {
        const n = fbm(wx / 260, wy / 260, 93, 3);
        const f = valueNoise(wx / 22, wy / 22, 94);
        const near = clamp01(
          1 - (Math.max(-wx, wx - W, -wy, wy - H) - RING_OUT) / 700,
        );
        col = ramp(GRASS, n * 0.8 + f * 0.25 + near * 0.15 - 0.1);
        // Mossy hollows and worn, earthy patches.
        const patch = fbm(wx / 130, wy / 130, 95, 2);
        if (patch > 0.56)
          col = mix(col, [44, 70, 74], Math.min(0.55, (patch - 0.56) * 3));
        else if (patch < 0.36)
          col = mix(col, [40, 30, 52], Math.min(0.5, (0.36 - patch) * 3));
      }
      const k = (j * tw + i) * 4;
      img.data[k] = col[0];
      img.data[k + 1] = col[1];
      img.data[k + 2] = col[2];
      img.data[k + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(cv, x, y, tw * cell, th * cell);
  c.restore();
  cv.width = cv.height = 0;
}

const HEDGES: Hedge[] = [
  { x: -150, y: -312, w: 330, d: 56, h: 52, eyes: [120] },
  { x: 200, y: -318, w: 370, d: 56, h: 54 },
  { x: 1030, y: -318, w: 370, d: 56, h: 54, eyes: [250] },
  { x: 1420, y: -312, w: 330, d: 56, h: 52 },
  { x: -150, y: 1216, w: 330, d: 56, h: 52 },
  { x: 200, y: 1222, w: 380, d: 56, h: 54, eyes: [90] },
  { x: 1020, y: 1222, w: 380, d: 56, h: 54 },
  { x: 1420, y: 1216, w: 330, d: 56, h: 52, eyes: [200] },
  // Low hedges framing the pond's lawn and the teahouse path.
  { x: -330, y: -150, w: 40, d: 280, h: 40 },
  { x: -330, y: 790, w: 40, d: 290, h: 40, eyes: [] },
  { x: 1830, y: 780, w: 40, d: 300, h: 40 },
  { x: 1830, y: -150, w: 40, d: 250, h: 40 },
];
const TREES: Tree[] = [
  { x: -280, y: -250, r: 130, z: 170, kind: "cherry" },
  { x: 1890, y: -240, r: 125, z: 165, kind: "maple" },
  { x: -290, y: 1170, r: 120, z: 150, kind: "pine" },
  { x: 1900, y: 1170, r: 130, z: 170, kind: "cherry" },
  { x: 120, y: -520, r: 140, z: 170, kind: "maple" },
  { x: 560, y: -640, r: 120, z: 150, kind: "pine" },
  { x: 1080, y: -620, r: 135, z: 170, kind: "cherry" },
  { x: 1470, y: -500, r: 140, z: 175, kind: "maple" },
  { x: -820, y: 230, r: 120, z: 150, kind: "willow" },
  { x: -700, y: 820, r: 120, z: 160, kind: "maple" },
  { x: -820, y: -200, r: 130, z: 160, kind: "pine" },
  { x: 1980, y: 60, r: 110, z: 150, kind: "maple" },
  { x: 2420, y: 860, r: 130, z: 165, kind: "cherry" },
  { x: 2470, y: 60, r: 120, z: 150, kind: "pine" },
  { x: 260, y: 1480, r: 140, z: 170, kind: "cherry" },
  { x: 700, y: 1600, r: 120, z: 150, kind: "pine" },
  { x: 1340, y: 1460, r: 140, z: 175, kind: "maple" },
  { x: -620, y: 1450, r: 130, z: 160, kind: "cherry" },
  { x: 2200, y: 1430, r: 130, z: 160, kind: "pine" },
];
const BALLS: [number, number, number][] = [
  [-250, 200, 22],
  [-250, 700, 22],
  [1850, 640, 20],
  [420, -200, 18],
  [1180, -200, 18],
  [420, 1110, 18],
  [1180, 1110, 18],
  [-470, 140, 16],
  [-420, 790, 16],
];
const CATS: [number, number, number, number][] = [
  [688, -232, 34, -1],
  [912, -232, 34, 1],
  [688, 1180, 34, -1],
  [912, 1180, 34, 1],
];
const TOROS: [number, number, number][] = [
  [700, -330, 1],
  [900, -330, 1],
  [690, 1030, 0.95],
  [910, 1030, 0.95],
  [2010, 700, 0.9],
  [2210, 700, 0.9],
  [-360, 640, 1],
  [-360, 300, 0.9],
];
const RING_POLE = 160;
const STRINGS: [number, number][][] = [
  [
    [-RING_POLE, -RING_POLE],
    [300, -RING_POLE],
    [GATE.x0 - 70, -RING_POLE],
  ],
  [
    [GATE.x1 + 70, -RING_POLE],
    [1300, -RING_POLE],
    [W + RING_POLE, -RING_POLE],
  ],
  [
    [-RING_POLE, H + RING_POLE + 10],
    [300, H + RING_POLE + 10],
    [GATE.x0 - 70, H + RING_POLE + 10],
  ],
  [
    [GATE.x1 + 70, H + RING_POLE + 10],
    [1300, H + RING_POLE + 10],
    [W + RING_POLE, H + RING_POLE + 10],
  ],
  [
    [-RING_POLE, -RING_POLE],
    [-RING_POLE, 300],
  ],
  [
    [-RING_POLE, 640],
    [-RING_POLE, H + RING_POLE + 10],
  ],
  [
    [W + RING_POLE, -RING_POLE],
    [W + RING_POLE, 330],
  ],
  [
    [W + RING_POLE, 600],
    [W + RING_POLE, H + RING_POLE + 10],
  ],
];
const STRING_Z = 118;
const BEDS: [number, number, number, number][] = [
  [-130, -240, 300, 44],
  [215, -246, 340, 44],
  [1045, -246, 340, 44],
  [1430, -240, 300, 44],
  [-130, 1090, 300, 44],
  [215, 1090, 340, 44],
  [1045, 1090, 340, 44],
  [1430, 1090, 300, 44],
  [-520, 60, 200, 50],
  [-520, 820, 190, 50],
  [1880, 150, 70, 300],
  [2340, 300, 70, 260],
];

/** Is a ground point already taken by a hedge, bed, tree, topiary or lantern? */
function taken(x: number, y: number, pad: number) {
  if (offCourtOrPath(x, y)) return true;
  for (const h of HEDGES)
    if (
      x > h.x - pad &&
      x < h.x + h.w + pad &&
      y > h.y - h.h - pad &&
      y < h.y + h.d + pad
    )
      return true;
  for (const [bx, by, bw, bd] of BEDS)
    if (x > bx - pad && x < bx + bw + pad && y > by - pad && y < by + bd + pad)
      return true;
  for (const t of TREES)
    if (Math.hypot(x - t.x, (y - t.y) * 1.6) < t.r * 0.35 + pad) return true;
  for (const [bx, by, br] of BALLS)
    if (Math.hypot(x - bx, y - by) < br + pad) return true;
  for (const [bx, by] of TOROS)
    if (Math.hypot(x - bx, y - by) < 30 + pad) return true;
  for (const st of STRINGS)
    for (const [px, py] of st)
      if (Math.hypot(x - px, y - py) < 10 + pad) return true;
  if (x > 2400 && x < 2580 && y > 360 && y < 700) return true;
  return false;
}

/** Shrubs, ferns and rock groups over the lawn, kept off paths and props. */
function scatter() {
  const r = rng(771);
  const shrubs: [number, number, number, number][] = [];
  const ferns: [number, number, number][] = [];
  const rocks: [number, number, number][] = [];
  const near = (x: number, y: number, d: number) =>
    [...shrubs, ...rocks].some(([a, b, q]) => Math.hypot(x - a, y - b) < q + d);
  const pick = (pad: number) => {
    for (let k = 0; k < 40; k++) {
      // Most within 700 px of the court: what the camera shows.
      const x = -900 + r() * 3400,
        y = -800 + r() * 2500;
      const d = Math.max(-x, x - W, -y, y - H);
      if (d > 750 && r() < 0.7) continue;
      if (!taken(x, y, pad) && !near(x, y, pad)) return [x, y] as const;
    }
    return null;
  };
  for (let k = 0; k < 70; k++) {
    const p = pick(30);
    if (p) shrubs.push([p[0], p[1], 24 + r() * 26, r()]);
  }
  for (let k = 0; k < 14; k++) {
    const p = pick(40);
    if (!p) continue;
    const n = 1 + ((r() * 3) | 0);
    for (let q = 0; q < n; q++)
      rocks.push([
        p[0] + (r() - 0.5) * 50,
        p[1] + (r() - 0.5) * 24,
        10 + r() * (q ? 12 : 22),
      ]);
  }
  for (let k = 0; k < 70; k++) {
    const p = pick(14);
    if (p) ferns.push([p[0], p[1], 14 + r() * 10]);
  }
  return { shrubs, ferns, rocks };
}

const offCourtOrPath = (x: number, y: number) =>
  inGrown(x, y, RING_OUT + 4) ||
  (x > 740 && x < 860 && (y < -170 || y > H + 170)) ||
  Math.hypot((x - POND.x) / (POND.rx + 30), (y - POND.y) / (POND.ry + 30)) <
    1 ||
  (x > TEA.x0 - 40 && x < TEA.x1 + 40 && y > TEA.y0 - 140 && y < TEA.y1 + 60);

function garden(c: Ctx) {
  const lights: Light[] = [];
  const r = rng(701);
  ground(c);
  // Ground cover: tufts and wildflowers.
  meadow(
    c,
    WORLD.x + 120,
    WORLD.y + 120,
    WORLD.width - 240,
    WORLD.height - 240,
    6000,
    r,
    offCourtOrPath,
  );
  // Paths.
  cobbles(c, RING_IN - 2, RING_OUT, 711);
  paverPath(c, 762, 838, -900, -RING_OUT + 4, r);
  paverPath(c, 762, 838, H + RING_OUT - 4, WORLD.y + WORLD.height, r);
  steppingStones(
    c,
    [
      [-RING_OUT - 18, 452],
      [BRIDGE.x0 + 8, BRIDGE.y],
    ],
    40,
    18,
    r,
  );
  steppingStones(
    c,
    [
      [BRIDGE.x1 - 30, BRIDGE.y + 4],
      [-1000, 500],
    ],
    44,
    18,
    r,
  );
  steppingStones(
    c,
    [
      [W + RING_OUT + 18, 452],
      [1840, 560],
      [1910, 650],
      [2040, 668],
      [2110, 660],
    ],
    40,
    18,
    r,
  );
  for (const [x, y, w, d] of BEDS) flowerBed(c, x, y, w, d, r);
  pondWater(c, r);
  // Court interior: never seen in "all" (the court floor covers it).
  c.fillStyle = "#4a4580";
  c.fillRect(0, 0, W, H);

  // Shadows, all in one blurred layer.
  const rim = pondRim();
  const { shrubs, ferns, rocks } = scatter();
  const sh: ShadowFn[] = [];
  for (const t of TREES) sh.push((s) => treeShadow(s, t));
  for (const h of HEDGES) sh.push((s) => hedgeShadow(s, h));
  for (const [x, y, rr] of BALLS)
    sh.push((s) => topiaryShadow(s, x, y, rr, rr * 2));
  for (const [x, y, s0] of CATS)
    sh.push((s) => topiaryShadow(s, x, y, s0, s0 * 3));
  for (const [x, y, sc] of TOROS) sh.push((s) => toroShadow(s, x, y, sc));
  for (const [x, y, rr] of rim)
    sh.push((s) => rockShadow(s, x, y, rr, rr * 0.7));
  for (const [x, y, rr] of rocks)
    sh.push((s) => rockShadow(s, x, y, rr, rr * 0.9));
  for (const [x, y, rr] of shrubs) sh.push((s) => shrubShadow(s, x, y, rr));
  for (const st of STRINGS)
    for (const [x, y] of st)
      sh.push((s) => {
        s.lineWidth = 5;
        s.beginPath();
        s.moveTo(x, y);
        s.lineTo(x + SUN.x * STRING_Z, y + SUN.y * STRING_Z);
        s.stroke();
      });
  for (const st of STRINGS)
    lanternString(null, st, STRING_Z, 721 + st[0][0] + st[0][1], lights, sh);
  bamboo(null, 2470, 420, 14, 731, sh);
  bamboo(null, 2500, 640, 10, 732, sh);
  sh.push(wallShadow, bridgeShadow, teahouseShadow);
  shadowLayer(c, (s) => sh.forEach((f) => f(s)), 0.5, 18, "4,4,18");

  // Props, back to front by their foot.
  const props: [number, () => void][] = [];
  for (const t of TREES)
    props.push([t.y, () => tree(c, t, rng(t.x * 7 + t.y))]);
  for (const h of HEDGES)
    props.push([h.y + h.d, () => hedge(c, h, rng(h.x + h.y * 3), lights)]);
  for (const [x, y, rr] of BALLS)
    props.push([y, () => topiaryBall(c, x, y, rr, rng(x + y))]);
  for (const [x, y, s0, f] of CATS)
    props.push([y, () => catTopiary(c, x, y, s0, rng(x * 3 + y), f)]);
  for (const [x, y, sc] of TOROS)
    props.push([y, () => toro(c, x, y, sc, lights)]);
  for (const [x, y, rr] of rim)
    props.push([y, () => rock(c, x, y, rr, rr * 0.7, rng(x * 5 + y))]);
  for (const [x, y, rr] of rocks)
    props.push([
      y,
      () => rock(c, x, y, rr, rr * 0.9, rng(x * 3 + y * 7), undefined, 0.5),
    ]);
  for (const [x, y, rr, b] of shrubs)
    props.push([y, () => shrub(c, x, y, rr, rng(x * 11 + y), b > 0.5)]);
  for (const [x, y, ss] of ferns)
    props.push([y - 1, () => fern(c, x, y, ss, rng(x + y * 13))]);
  for (const st of STRINGS) {
    for (const [x, y] of st) props.push([y, () => pole(c, x, y, STRING_Z)]);
    const ym = Math.max(...st.map((p) => p[1]));
    props.push([
      ym + 0.5,
      () =>
        lanternString(c, st, STRING_Z, 721 + st[0][0] + st[0][1], lights, []),
    ]);
  }
  props.push([BRIDGE.y + BRIDGE.half, () => bridge(c)]);
  props.push([TEA.y1, () => teahouse(c, r, lights)]);
  props.push([420, () => bamboo(c, 2470, 420, 14, 731, [])]);
  props.push([640, () => bamboo(c, 2500, 640, 10, 732, [])]);
  props.push([H / 2, () => paintWall(c, 741, lights)]);
  // Eyes under shrubs and among the reeds.
  for (const [x, y] of [
    [-300, 900],
    [-840, 600],
    [2350, 640],
    [380, -420],
  ] as [number, number][])
    props.push([y, () => catEyes(c, x, y, 1, lights, r)]);
  props.sort((a, b) => a[0] - b[0]);
  for (const [, draw] of props) draw();

  // Light: amber pools on the ground, halos round each flame.
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const l of lights) {
    const col = l.col ?? AMBER;
    if (l.r > 0) softBlob(c, l.x, l.y, l.r, l.r * K, col, l.a);
    else softBlob(c, l.x, l.y, 28, 28, col, l.a * 0.6);
  }
  c.restore();
  // Fireflies and low mist.
  const fr = rng(751);
  const flies: [number, number][] = [];
  while (flies.length < 170) {
    const x = WORLD.x + 150 + fr() * (WORLD.width - 300),
      y = WORLD.y + 150 + fr() * (WORLD.height - 300);
    if (inGrown(x, y, RING_OUT - 20)) continue;
    // More near the pond and the hedges.
    const nearPond = Math.hypot((x - POND.x) / 500, (y - POND.y) / 400) < 1;
    if (!nearPond && fr() < 0.4) continue;
    flies.push([x, y]);
  }
  fireflies(c, flies);
  for (let k = 0; k < 16; k++) {
    const x = WORLD.x + fr() * WORLD.width,
      y = WORLD.y + fr() * WORLD.height;
    if (inGrown(x, y, 260)) continue;
    softBlob(c, x, y, 260 + fr() * 200, 70 + fr() * 50, [90, 96, 160], 0.1);
  }
}

function* paint(c: Ctx, part: Part) {
  if (part === "court") {
    yield* court(c);
    return;
  }
  garden(c);
  grade(c, hex("#b8c2ff"), hex("#0a0820"), 0.3);
  vignette(c, EDGE, 1000, 2150, 0.72);
}

export const lanternYard: WorldPainter = { paint, edge: css(EDGE) };
