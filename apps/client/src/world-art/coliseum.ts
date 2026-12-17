/**
 * Cragmuff's Coliseum: a sunlit sand court of worn flagstones inside a cut
 * stone wall; tiered stands full of fans under striped awnings, braziers,
 * blue-and-gold banners and an emperor's box; gates on three sides; and past
 * the outer wall a dusty plain with a gladiators' camp, ruined columns,
 * faceted rocks and amber crystals.
 *
 * The court (0..W × 0..H) is flat floor only: stones, sand, cracks, scuffs,
 * straw, faded chalk. Cragmuff's pillars and their rubble are sprites
 * (raid-grumble-pillars.ts) standing on OBSTACLES, so their spots stay plain
 * stone. The middle is mid-value and calm so the charge warnings read.
 */
import { OBSTACLES } from "@arena/shared";
import {
  type Ctx,
  type Part,
  type RGB,
  type WorldPainter,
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
  noiseLayer,
  specks,
  wall,
  ring,
  inGrown,
  courtEdgeShadow,
  glows,
  grade,
  vignette,
  withCourtClipStages,
} from "./kit";
import {
  K,
  SUN,
  ellipse,
  poly,
  shadowLayer,
  boxShadow,
  contact,
  glow,
  texture,
  textureStages,
} from "./brush";
import {
  P,
  lit,
  type Tent,
  makeRock,
  rock,
  rockShadow,
  tuft,
  pebble,
  column,
  columnShadow,
  fallenColumn,
  fallenShadow,
  tent,
  tentShadow,
  box,
  crate,
  barrel,
  sack,
  shield,
  weaponRack,
  rackShadow,
  dummy,
  cart,
  cartShadow,
  urn,
  brazier,
  flame,
  torch,
  crystals,
  ramMark,
  hangingBanner,
  pennants,
  fan,
  ramStatue,
  statueShadow,
  hayBale,
  trough,
  well,
  stall,
  stallShadow,
  fence,
  tree,
  treeShadow,
  makeOldWall,
  oldWall,
  oldWallShadow,
  relic,
} from "./coliseum-parts";

const EDGE = P.edge;

// Ring offsets out from the court's edge.
const WALL_OUT = 64,
  TIER_EDGES = [64, 120, 176, 232, 288, 344],
  OUTER: [number, number] = [344, 404];
/** The inner wall's front face, seen on the far (top) side only. */
const FACE = 30;

// Gates: left and right at mid height, the main gate at the bottom middle.
const GATE_Y0 = 395,
  GATE_Y1 = 505,
  MAIN_X0 = 740,
  MAIN_X1 = 860;
/** The emperor's box on the far side. */
const BOX_X0 = 680,
  BOX_X1 = 920;

// ───────────────────────────── helpers ─────────────────────────────

/** Is (x, y) inside the court's outline grown by d (rounded corners as ring())? */
function inRing(x: number, y: number, d: number) {
  if (x < -d || x > W + d || y < -d || y > H + d) return false;
  const r = Math.max(0, d * 0.55);
  const cx = Math.min(Math.max(x, -d + r), W + d - r),
    cy = Math.min(Math.max(y, -d + r), H + d - r);
  return Math.hypot(x - cx, y - cy) <= r;
}
/** Near a pillar or where its rubble falls (m px round it, more in front). */
function nearPillar(x: number, y: number, m: number) {
  for (const o of OBSTACLES)
    if (
      x > o.x - m &&
      x < o.x + o.w + m &&
      y > o.y - m &&
      y < o.y + o.h + m + 30
    )
      return true;
  return false;
}
function band(c: Ctx, a: number, b: number) {
  c.beginPath();
  ring(c, b);
  ring(c, a);
}

// ───────────────────────────── court floor ─────────────────────────────

const STONES: RGB[] = [
  hex("#8e6e4a"),
  hex("#a5845c"),
  hex("#b7966b"),
  hex("#c6a77c"),
  hex("#d2b78e"),
];
const JOINT = hex("#6e5236"),
  SAND = hex("#d4b07c"),
  SAND_LIGHT = hex("#e2c594");

interface Row {
  y0: number;
  y1: number;
  joints: number[];
  tone: number[];
  cool: number[];
}
const ROWS: Row[] = (() => {
  const r = rng(5);
  const hs: number[] = [];
  for (let i = 0; i < 8; i++) hs.push(96 + r() * 40);
  const k = H / hs.reduce((a, b) => a + b, 0);
  const rows: Row[] = [];
  let y = 0;
  for (const h of hs) {
    const joints = [-r() * 160];
    while (joints[joints.length - 1] < W)
      joints.push(joints[joints.length - 1] + 96 + r() * 120);
    rows.push({
      y0: y,
      y1: y + h * k,
      joints,
      tone: joints.map(() => r()),
      cool: joints.map(() => r()),
    });
    y += h * k;
  }
  rows[rows.length - 1].y1 = H + 50;
  rows[0].y0 = -50;
  return rows;
})();

function stoneAt(x: number, y: number) {
  let j = 0;
  while (j < ROWS.length - 1 && y >= ROWS[j].y1) j++;
  const row = ROWS[j];
  let k = 0;
  while (k < row.joints.length - 2 && x >= row.joints[k + 1]) k++;
  return { row, j, k };
}

/** The court's stones, in three stages (StagedPaint): a third of their texels each. */
function* stones(c: Ctx) {
  yield* textureStages(c, 0, 0, W, H, 2, 3, (x, y) => {
    // Gentle wander of the joints, and a rough chipped edge on top of it.
    const X =
        x +
        (valueNoise(x / 70, y / 70, 3) - 0.5) * 7 +
        (valueNoise(x / 5, y / 5, 31) - 0.5) * 2.2,
      Y =
        y +
        (valueNoise(x / 70 + 40, y / 70, 4) - 0.5) * 7 +
        (valueNoise(x / 5 + 9, y / 5, 32) - 0.5) * 2.2;
    const { row, j, k } = stoneAt(X, Y);
    const dT = Y - row.y0,
      dB = row.y1 - Y,
      dL = X - row.joints[k],
      dR = row.joints[k + 1] - X;
    // Rounded corners: distance to the stone's rounded outline.
    const dx = Math.min(dL, dR),
      dy = Math.min(dT, dB),
      rc = 12;
    const e =
      dx < rc && dy < rc ? rc - Math.hypot(rc - dx, rc - dy) : Math.min(dx, dy);
    const gap = 3 + (valueNoise(x / 46, y / 46, 12) - 0.5) * 2.4;
    const sid = j * 37 + k * 11;
    if (e < gap) {
      // Joints: packed sand, a dark seam where it has settled.
      const s = valueNoise(x / 9, y / 9, 13);
      return mix(JOINT, SAND, clamp01(0.3 + s * 0.4 + (e / gap) * 0.35));
    }
    const mott = fbm(x / 140, y / 140, 7, 3);
    const spot = valueNoise(x / 34 + sid, y / 34, 22);
    const grain = valueNoise(x / 4, y / 4, 9);
    let t =
      0.3 +
      row.tone[k] * 0.36 +
      (mott - 0.5) * 0.3 +
      (spot - 0.5) * 0.14 +
      (fbm(x / 26, y / 26, 25 + (sid % 7), 2) - 0.5) * 0.17 +
      (grain - 0.5) * 0.1;
    // Worn edges: the upper left edges catch the sun, the lower right fall away.
    const bev = 10;
    if (e < bev) {
      const f = (bev - e) / bev;
      const sx = dL < dR ? 0.7 : -1,
        sy = dT < dB ? 1 : -1.2;
      t += f * f * 0.17 * (dx < dy ? sx : sy);
      if (e < gap + 1.6 && (dT < dB ? dy <= dx : false)) t += 0.08;
    }
    // Pores and pits.
    const pore = valueNoise(x / 2.1, y / 2.1, 11);
    if (pore > 0.84) t -= (pore - 0.84) * 1.1;
    const col = ramp(STONES, t);
    // Some stones a paler limestone, some a warmer sandstone.
    const cool = row.cool[k];
    return cool < 0.25
      ? mix(col, [col[0] * 0.95, col[1] * 0.96, col[2] * 0.97 + 8], 0.6)
      : cool > 0.78
        ? [col[0], col[1] * 0.975, col[2] * 0.93]
        : col;
  });
}

/** Sand blown against the walls, in drifts and patches, a little in the middle. */
function sand(c: Ctx) {
  noiseLayer(c, 0, 0, W, H, 4, 130, 9, (n, wx, wy) => {
    const edge = Math.min(wx * 1.2, wy * 1.3, (W - wx) * 1.2, H - wy);
    const corner = Math.min(
      Math.hypot(wx, wy),
      Math.hypot(W - wx, wy),
      Math.hypot(wx, H - wy),
      Math.hypot(W - wx, H - wy),
    );
    const ripple = 0.5 + 0.5 * Math.sin(edge * 0.28 + n * 10);
    const drift = Math.max(0, 1 - edge / 130);
    let a =
      drift * (0.7 + ripple * 0.35) +
      Math.max(0, 1 - corner / 320) * 0.5 +
      clamp01((n - 0.56) * 3) * 0.65;
    if (nearPillar(wx, wy, 6)) a *= 0.55;
    const col = mix(SAND, SAND_LIGHT, ripple * 0.6 * drift + n * 0.2);
    return [col[0], col[1], col[2], Math.min(215, a * 230)];
  });
}

function courtDetail(c: Ctx) {
  const r = rng(303);
  const free = (x: number, y: number, m = 44) =>
    x > 22 && x < W - 22 && y > 22 && y < H - 22 && !nearPillar(x, y, m);
  // Charge drags: long faint grooves where hooves skidded.
  c.lineCap = "round";
  for (const [x0, y0, x1, y1] of [
    [260, 470, 470, 455],
    [1140, 430, 1360, 470],
    [640, 720, 960, 690],
    [700, 175, 900, 210],
  ]) {
    for (const off of [-7, 7]) {
      c.strokeStyle = "rgba(70,46,24,0.09)";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x0, y0 + off);
      c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + off + 10, x1, y1 + off);
      c.stroke();
      c.strokeStyle = "rgba(255,240,210,0.07)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x0, y0 + off + 2.2);
      c.quadraticCurveTo(
        (x0 + x1) / 2,
        (y0 + y1) / 2 + off + 12.2,
        x1,
        y1 + off + 2.2,
      );
      c.stroke();
    }
  }
  // Scuffs where feet turn.
  for (let i = 0; i < 300; i++) {
    const x = 60 + r() * (W - 120),
      y = 60 + r() * (H - 120),
      rad = 6 + r() * 16,
      a = r() * 6.28;
    if (!free(x, y, 20)) continue;
    c.strokeStyle =
      r() < 0.6 ? "rgba(70,44,22,0.07)" : "rgba(255,238,205,0.07)";
    c.lineWidth = 0.8 + r() * 1.6;
    c.beginPath();
    c.ellipse(x, y, rad, rad * K, 0, a, a + 0.6 + r() * 0.9);
    c.stroke();
  }
  // Cracks, following a stone across, with a lit lip.
  for (let i = 0; i < 34; i++) {
    let x = 40 + r() * (W - 80),
      y = 40 + r() * (H - 80);
    if (!free(x, y)) continue;
    const a = r() * 6.28;
    const pts: [number, number][] = [[x, y]];
    for (let s = 0; s < 4 + r() * 4; s++) {
      x += Math.cos(a + (r() - 0.5) * 1.2) * (8 + r() * 12);
      y += Math.sin(a + (r() - 0.5) * 1.2) * (8 + r() * 12);
      pts.push([x, y]);
    }
    for (const [dx, col, w] of [
      [0.9, "rgba(255,240,212,0.12)", 1],
      [0, "rgba(60,40,22,0.26)", 1],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      pts.forEach(([px, py], q) =>
        q ? c.lineTo(px + dx, py + dx) : c.moveTo(px + dx, py + dx),
      );
      c.stroke();
    }
    if (r() < 0.5) {
      const [bx, by] = pts[(pts.length / 2) | 0];
      c.strokeStyle = "rgba(52,34,18,0.3)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx + (r() - 0.5) * 26, by + (r() - 0.5) * 20);
      c.stroke();
    }
  }
  // Stones split in two: a sand-filled break across them.
  for (const row of ROWS)
    for (let k = 0; k < row.joints.length - 1; k++) {
      if (r() > 0.1) continue;
      const a = row.joints[k],
        b = row.joints[k + 1];
      const y0 = Math.max(4, row.y0),
        y1 = Math.min(H - 4, row.y1);
      let x = a + (b - a) * (0.3 + r() * 0.4),
        y = y0 + 3;
      if (!free(x, (y0 + y1) / 2, 50)) continue;
      const pts: [number, number][] = [[x, y]];
      while (y < y1 - 3) {
        y += 8 + r() * 10;
        x += (r() - 0.5) * 20;
        pts.push([x, Math.min(y, y1 - 3)]);
      }
      for (const [d, col, w] of [
        [1.2, "rgba(255,240,212,0.16)", 1.4],
        [0, "rgba(96,70,44,0.3)", 1.8],
      ] as const) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        pts.forEach(([px, py], q) =>
          q ? c.lineTo(px + d, py) : c.moveTo(px + d, py),
        );
        c.stroke();
      }
    }
  // Weathering on every stone: pocks, pale salt bloom, a darker worn hollow.
  for (const row of ROWS)
    for (let k = 0; k < row.joints.length - 1; k++) {
      const a = Math.max(8, row.joints[k] + 8),
        b = Math.min(W - 8, row.joints[k + 1] - 8);
      const y0 = Math.max(8, row.y0 + 8),
        y1 = Math.min(H - 8, row.y1 - 8);
      if (b - a < 20 || y1 - y0 < 20) continue;
      for (let i = 0; i < 12; i++) {
        const x = a + r() * (b - a),
          y = y0 + r() * (y1 - y0);
        if (!free(x, y, 6)) continue;
        const q = r();
        if (q < 0.6) {
          const s = 0.8 + r() * 1.6;
          ellipse(c, x, y, s, s * 0.75);
          c.fillStyle = "rgba(70,48,28,0.26)";
          c.fill();
          ellipse(c, x + 0.6, y + 0.6, s * 0.7, s * 0.5);
          c.fillStyle = "rgba(255,240,214,0.18)";
          c.fill();
        } else if (q < 0.85) {
          ellipse(c, x, y, 3 + r() * 6, 2 + r() * 3, r() * 3);
          c.fillStyle = "rgba(240,226,196,0.1)";
          c.fill();
        } else {
          ellipse(c, x, y, 8 + r() * 14, 5 + r() * 8, r() * 3);
          c.fillStyle = "rgba(80,56,34,0.06)";
          c.fill();
        }
      }
    }
  // Chipped corners where stones meet.
  for (const row of ROWS)
    for (const jx of row.joints) {
      if (r() > 0.35) continue;
      const x = jx + (r() < 0.5 ? 3 : -3),
        y = r() < 0.5 ? row.y0 + 4 : row.y1 - 4;
      if (!free(x, y, 30)) continue;
      const s = 3 + r() * 6;
      poly(c, [
        [x, y],
        [x + (r() - 0.5) * s * 2, y + s * 0.4],
        [x + (r() - 0.5) * s, y - s * 0.6],
      ]);
      c.fillStyle = "rgba(70,48,26,0.28)";
      c.fill();
    }
  // Hoofprints: two trails crossing the sand.
  for (const [x0, y0, ang] of [
    [180, 260, 0.15],
    [1240, 700, -2.9],
  ]) {
    for (let s = 0; s < 14; s++) {
      const x = x0 + Math.cos(ang) * s * 26,
        y = y0 + Math.sin(ang) * s * 26 + (s % 2 ? 7 : -7);
      if (!free(x, y, 24)) continue;
      for (const d of [-2.2, 2.2]) {
        ellipse(c, x + d, y, 2.2, 3, ang);
        c.fillStyle = "rgba(80,54,30,0.13)";
        c.fill();
      }
    }
  }
  // Faded chalk: starting lines by the side gates, and tallies by the wall.
  for (const x of [130, W - 130]) {
    c.strokeStyle = "rgba(236,226,200,0.15)";
    c.lineWidth = 3.2;
    c.beginPath();
    for (let y = GATE_Y0 - 40; y < GATE_Y1 + 40; y += 18) {
      if (r() < 0.2) continue;
      c.moveTo(x + (r() - 0.5) * 2, y);
      c.lineTo(x + (r() - 0.5) * 2, y + 10 + r() * 5);
    }
    c.stroke();
  }
  c.strokeStyle = "rgba(236,226,200,0.14)";
  c.lineWidth = 1.6;
  for (const [tx, ty] of [
    [70, 820],
    [1480, 60],
    [300, 50],
  ]) {
    c.beginPath();
    for (let i = 0; i < 4 + ((r() * 3) | 0); i++) {
      c.moveTo(tx + i * 6, ty);
      c.lineTo(tx + i * 6 + 1, ty + 16);
    }
    c.moveTo(tx - 3, ty + 12);
    c.lineTo(tx + 28, ty + 4);
    c.stroke();
  }
  // Moss in the joints along the shaded far wall and the left wall.
  for (let i = 0; i < 260; i++) {
    const row = ROWS[(r() * ROWS.length) | 0];
    const vertical = r() < 0.5;
    let x: number, y: number;
    if (vertical) {
      x = row.joints[1 + ((r() * (row.joints.length - 2)) | 0)];
      y = row.y0 + r() * (row.y1 - row.y0);
    } else {
      x = r() * W;
      y = row.y1;
    }
    const near = Math.min(y, x * 1.3);
    if (near > 90 || near < 6 || !free(x, y, 20)) continue;
    ellipse(
      c,
      x + (r() - 0.5) * 3,
      y + (r() - 0.5) * 3,
      1.5 + r() * 2.2,
      1 + r() * 1.2,
    );
    c.fillStyle = P.moss[i % 4];
    c.globalAlpha = 0.7;
    c.fill();
    c.globalAlpha = 1;
  }
  // Straw blown in from the gates and the stands, thickest by the walls.
  c.lineCap = "round";
  for (let i = 0; i < 700; i++) {
    let x: number, y: number;
    const z = r();
    if (z < 0.35) {
      // By a gate.
      const side = r() < 0.5 ? 0 : W;
      x = side + (side ? -1 : 1) * Math.abs((r() + r() - 1) * 160);
      y = (GATE_Y0 + GATE_Y1) / 2 + (r() + r() - 1) * 170;
    } else if (z < 0.5) {
      x = (MAIN_X0 + MAIN_X1) / 2 + (r() + r() - 1) * 200;
      y = H - Math.abs((r() + r() - 1) * 120);
    } else {
      // Along any wall.
      const t = r();
      const e = Math.pow(r(), 2) * 70 + 8;
      if (t < 0.25) ((x = r() * W), (y = e));
      else if (t < 0.5) ((x = r() * W), (y = H - e));
      else if (t < 0.75) ((x = e), (y = r() * H));
      else ((x = W - e), (y = r() * H));
    }
    if (!free(x, y, 30)) continue;
    const a = r() * 6.28,
      l = 4 + r() * 8;
    c.strokeStyle =
      r() < 0.5 ? "rgba(226,204,138,0.6)" : "rgba(176,146,80,0.5)";
    c.lineWidth = 0.8 + r() * 0.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * K);
    c.stroke();
  }
  // Pebbles and grit.
  for (let i = 0; i < 260; i++) {
    const x = 30 + r() * (W - 60),
      y = 30 + r() * (H - 60);
    if (!free(x, y, 24)) continue;
    const s = 0.8 + r() * 1.8;
    ellipse(c, x + 0.6, y + 0.6, s, s * 0.7);
    c.fillStyle = "rgba(60,40,22,0.3)";
    c.fill();
    ellipse(c, x, y, s, s * 0.7);
    c.fillStyle = css(mix(hex("#9c8466"), hex("#e0ceac"), r()), 0.9);
    c.fill();
  }
  specks(c, 0, 0, W, H, 5000, 15, [
    "rgba(255,240,205,0.3)",
    "rgba(100,70,40,0.22)",
  ]);
}

/** Thresholds at the gates: worn sills with the portcullis groove. */
function sills(c: Ctx) {
  for (const x of [0, W - 24]) {
    const g = c.createLinearGradient(x, 0, x + 24, 0);
    g.addColorStop(0, css(mix(STONES[3], STONES[2], x ? 0 : 1)));
    g.addColorStop(1, css(mix(STONES[3], STONES[2], x ? 1 : 0)));
    c.fillStyle = g;
    c.fillRect(x, GATE_Y0, 24, GATE_Y1 - GATE_Y0);
    c.fillStyle = "rgba(60,40,22,0.35)";
    c.fillRect(x, GATE_Y0, 24, 1.5);
    c.fillRect(x, GATE_Y1 - 1.5, 24, 1.5);
    c.fillRect(x + (x ? 16 : 6), GATE_Y0, 2, GATE_Y1 - GATE_Y0);
  }
  const g = c.createLinearGradient(0, H - 22, 0, H);
  g.addColorStop(0, css(STONES[3]));
  g.addColorStop(1, css(STONES[2]));
  c.fillStyle = g;
  c.fillRect(MAIN_X0, H - 22, MAIN_X1 - MAIN_X0, 22);
  c.fillStyle = "rgba(60,40,22,0.35)";
  c.fillRect(MAIN_X0, H - 22, MAIN_X1 - MAIN_X0, 1.5);
  c.fillRect(MAIN_X0, H - 8, MAIN_X1 - MAIN_X0, 2);
}

function* court(c: Ctx) {
  yield* withCourtClipStages(c, function* () {
    yield* stones(c);
    yield;
    sand(c);
    sills(c);
    courtDetail(c);
    yield;
    // Sunlight: warm from the upper left, a touch cooler toward the lower right.
    c.save();
    c.globalCompositeOperation = "soft-light";
    const g = c.createRadialGradient(520, 260, 60, 700, 420, 1050);
    g.addColorStop(0, "rgba(255,236,196,0.45)");
    g.addColorStop(1, "rgba(90,70,60,0.25)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.restore();
    // The braziers' warmth spilling over the wall's foot.
    for (const b of BRAZIERS)
      glow(
        c,
        Math.min(W, Math.max(0, b.x)),
        Math.min(H, Math.max(0, b.y)),
        90,
        90 * K,
        [255, 214, 150],
        0.07,
      );
    courtEdgeShadow(c, 1.15);
    // The far wall's face casts a deeper band right at its foot.
    contact(c, 0, 0, W, 16, 0.22, "40,24,12");
  });
}

// ───────────────────────────── the surround: ground ─────────────────────────────

const DUST: RGB[] = [
  hex("#7f6046"),
  hex("#9c7a55"),
  hex("#b48f63"),
  hex("#c6a274"),
  hex("#d3b386"),
];
const PATHS: [number, number][][] = [
  [
    [-410, 450],
    [-560, 470],
    [-720, 432],
    [-860, 400],
    [-1050, 380],
  ],
  [
    [2010, 450],
    [2180, 436],
    [2360, 490],
    [2500, 520],
    [2650, 530],
  ],
  [
    [800, 1300],
    [790, 1420],
    [830, 1560],
    [900, 1850],
  ],
];
function pathDist(x: number, y: number) {
  let best = 1e9;
  for (const p of PATHS)
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i],
        [bx, by] = p[i + 1];
      const dx = bx - ax,
        dy = by - ay;
      const t = clamp01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
      const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < best) best = d;
    }
  return best;
}

function ground(c: Ctx) {
  const { x, y, width, height } = WORLD;
  texture(c, x, y, width, height, 9, (wx, wy) => {
    if (inGrown(wx, wy, OUTER[0] - 20) && inRing(wx, wy, OUTER[0] - 10))
      return DUST[2];
    const n = fbm(wx / 420, wy / 420, 11, 4);
    const fine = valueNoise(wx / 31, wy / 31, 14);
    let col = ramp(DUST, (n - 0.5) * 1.5 + 0.5 + (fine - 0.5) * 0.22);
    // Broad washes: rust-red earth and pale caliche crust.
    const wash = valueNoise(wx / 520, wy / 520, 61);
    if (wash > 0.6)
      col = mix(col, hex("#9a6a48"), clamp01((wash - 0.6) * 3) * 0.35);
    else if (wash < 0.35)
      col = mix(col, hex("#d9c3a0"), clamp01((0.35 - wash) * 3) * 0.3);
    // Wind streaks along the plain.
    const streak = valueNoise(wx / 260, wy / 22, 67);
    col = mix(
      col,
      streak > 0.5 ? hex("#dcc29a") : hex("#8a6a4c"),
      Math.abs(streak - 0.5) * 0.18,
    );
    // Stony, darker ground in patches.
    const st = valueNoise(wx / 150, wy / 150, 23);
    if (st > 0.62) {
      col = mix(col, hex("#8a7258"), clamp01((st - 0.62) * 3) * 0.35);
    }
    // Dry grass shows through in the low spots.
    const gr = valueNoise(wx / 90, wy / 90, 41);
    if (gr > 0.6)
      col = mix(col, hex("#8f8a52"), clamp01((gr - 0.6) * 2.5) * 0.4);
    // Packed paths with two ruts.
    const pd = pathDist(wx, wy);
    if (pd < 42) {
      const k = clamp01((42 - pd) / 18);
      col = mix(col, hex("#cfb184"), k * 0.6);
    }
    return col;
  });
}

// ───────────────────────────── stands & walls ─────────────────────────────

/** Is (x, y) in a cut through the stands (the three gates)? */
function inGateCut(x: number, y: number, m = 0) {
  return (
    ((x < 0 || x > W) && y > GATE_Y0 - m && y < GATE_Y1 + m) ||
    (y > H && x > MAIN_X0 - m && x < MAIN_X1 + m)
  );
}
const AISLES_X = [190, 470, 1130, 1410],
  AISLES_Y = [170, 730];
function inAisle(x: number, y: number) {
  if (y < 0 || y > H)
    for (const a of AISLES_X) if (Math.abs(x - a) < 15) return true;
  if (x < 0 || x > W)
    for (const a of AISLES_Y) if (Math.abs(y - a) < 15) return true;
  return false;
}

/** A point at fraction f round the court's outline grown by d (rounded as ring()). */
function ringPoint(f: number, d: number) {
  const rr = d * 0.55;
  const sw = W + 2 * d - 2 * rr,
    sh = H + 2 * d - 2 * rr,
    arc = (Math.PI / 2) * rr;
  const per = 2 * (sw + sh) + 4 * arc;
  let s = (((f % 1) + 1) % 1) * per;
  const corner = (cx: number, cy: number, a0: number) => {
    const a = a0 + s / rr;
    return { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr };
  };
  if (s < sw) return { x: -d + rr + s, y: -d };
  s -= sw;
  if (s < arc) return corner(W + d - rr, -d + rr, -Math.PI / 2);
  s -= arc;
  if (s < sh) return { x: W + d, y: -d + rr + s };
  s -= sh;
  if (s < arc) return corner(W + d - rr, H + d - rr, 0);
  s -= arc;
  if (s < sw) return { x: W + d - rr - s, y: H + d };
  s -= sw;
  if (s < arc) return corner(-d + rr, H + d - rr, Math.PI / 2);
  s -= arc;
  if (s < sh) return { x: -d, y: H + d - rr - s };
  s -= sh;
  return corner(-d + rr, -d + rr, Math.PI);
}
const ringLength = (d: number) =>
  2 * (W + H + 4 * d - 4 * 0.55 * d) + 2 * Math.PI * 0.55 * d;

function standsBase(c: Ctx) {
  const top = hex("#c7ae8a"),
    riser = hex("#7a6350");
  // Tier tops, a shade darker each step out.
  for (let i = 0; i < TIER_EDGES.length - 1; i++) {
    band(c, TIER_EDGES[i], TIER_EDGES[i + 1]);
    c.fillStyle = css(mix(top, riser, 0.04 + i * 0.05));
    c.fill("evenodd");
  }
  // Weathered stone over all of them.
  c.save();
  band(c, TIER_EDGES[0], OUTER[0]);
  c.clip("evenodd");
  noiseLayer(
    c,
    -OUTER[0],
    -OUTER[0],
    W + 2 * OUTER[0],
    H + 2 * OUTER[0],
    8,
    90,
    41,
    (n) =>
      n > 0.5 ? [255, 246, 226, (n - 0.5) * 90] : [60, 40, 24, (0.5 - n) * 120],
  );
  c.restore();
  for (let i = 0; i < TIER_EDGES.length - 1; i++) {
    const a = TIER_EDGES[i],
      b = TIER_EDGES[i + 1];
    // The riser up to the next tier: a stone face, seen best on the far side.
    band(c, b - 12, b);
    const g = c.createLinearGradient(0, -b, 0, H + b);
    g.addColorStop(0, css(lit(riser, 0.5)));
    g.addColorStop(0.5, css(lit(riser, 0.6)));
    g.addColorStop(1, css(lit(riser, 0.72), 0.75));
    c.fillStyle = g;
    c.fill("evenodd");
    // Block joints in the face.
    c.save();
    c.setLineDash([1.4, 40 + i * 3]);
    c.lineDashOffset = i * 17;
    c.strokeStyle = "rgba(30,18,10,0.22)";
    c.lineWidth = 11;
    c.beginPath();
    ring(c, b - 6);
    c.stroke();
    c.restore();
    // The lip of each step catches the light; its foot is in shade.
    c.strokeStyle = "rgba(255,242,218,0.55)";
    c.lineWidth = 1.6;
    c.beginPath();
    ring(c, b + 0.5);
    c.stroke();
    c.strokeStyle = "rgba(40,24,12,0.35)";
    c.lineWidth = 3;
    c.beginPath();
    ring(c, a + 1.5);
    c.stroke();
    // A wooden bench round each tier, its planks butted every so often.
    c.strokeStyle = css(lit(mix(P.wood, P.woodLight, 0.35), 0.55));
    c.lineWidth = 8;
    c.beginPath();
    ring(c, b - 20);
    c.stroke();
    c.strokeStyle = "rgba(255,236,200,0.3)";
    c.lineWidth = 1;
    c.beginPath();
    ring(c, b - 23);
    c.stroke();
    c.strokeStyle = "rgba(40,24,12,0.45)";
    c.beginPath();
    ring(c, b - 16);
    c.stroke();
    c.save();
    c.strokeStyle = "rgba(40,24,12,0.2)";
    c.setLineDash([1, 52 + i * 5]);
    c.lineWidth = 8;
    c.beginPath();
    ring(c, b - 20);
    c.stroke();
    c.restore();
  }
  // Grime and lichen.
  const r = rng(31);
  for (let i = 0; i < 70; i++) {
    const d = TIER_EDGES[0] + 8 + r() * (OUTER[0] - TIER_EDGES[0] - 16);
    const p = ringPoint(r(), d);
    ellipse(c, p.x, p.y, 6 + r() * 16, 3 + r() * 6, r() * 3);
    c.fillStyle = r() < 0.6 ? "rgba(60,40,24,0.08)" : "rgba(120,130,70,0.1)";
    c.fill();
  }
}

function aisles(c: Ctx) {
  const step = (
    x: number,
    y: number,
    w: number,
    h: number,
    vertical: boolean,
  ) => {
    c.fillStyle = css(hex("#d6c3a2"));
    c.fillRect(x, y, w, h);
    c.fillStyle = "rgba(60,40,22,0.35)";
    if (vertical)
      for (let yy = y; yy < y + h; yy += 9) c.fillRect(x, yy, w, 1.5);
    else for (let xx = x; xx < x + w; xx += 9) c.fillRect(xx, y, 1.5, h);
    c.fillStyle = "rgba(255,244,222,0.3)";
    if (vertical)
      for (let yy = y + 2; yy < y + h; yy += 9) c.fillRect(x, yy, w, 1);
    else for (let xx = x + 2; xx < x + w; xx += 9) c.fillRect(xx, y, 1, h);
    // Curbs.
    c.fillStyle = css(hex("#9a8366"));
    if (vertical) {
      c.fillRect(x - 3, y, 3, h);
      c.fillRect(x + w, y, 3, h);
    } else {
      c.fillRect(x, y - 3, w, 3);
      c.fillRect(x, y + h, w, 3);
    }
  };
  const a = TIER_EDGES[0],
    b = OUTER[0];
  for (const x of AISLES_X) {
    step(x - 13, -b, 26, b - a, true);
    step(x - 13, H + a, 26, b - a, true);
  }
  for (const y of AISLES_Y) {
    step(-b, y - 13, b - a, 26, false);
    step(W + a, y - 13, b - a, 26, false);
  }
}

/** The fans: seated on the benches all round, thickest near the middle of each side. */
function crowd(c: Ctx, shadows: ((s: Ctx) => void)[]) {
  const r = rng(808);
  const spots: { x: number; y: number; back: boolean }[] = [];
  for (let i = 0; i < TIER_EDGES.length - 1; i++) {
    const d = TIER_EDGES[i + 1] - 18;
    const L = ringLength(d);
    for (let s = r() * 8; s < L; s += 12 + r() * 6) {
      const p = ringPoint(s / L, d);
      // Busier near the middle of each side, in clumps of friends.
      const mid =
        p.y < 0 || p.y > H
          ? 1 - Math.abs(p.x - W / 2) / (W / 2 + d)
          : 1 - Math.abs(p.y - H / 2) / (H / 2 + d);
      const clump = valueNoise(s / 60, i * 5, 51);
      if (r() > 0.3 + mid * 0.45 || clump < 0.32) continue;
      spots.push({ x: p.x + (r() - 0.5) * 2, y: p.y + 4, back: p.y > H });
    }
  }
  const keep = spots.filter(
    (s) =>
      !inAisle(s.x, s.y) &&
      !inGateCut(s.x, s.y, 16) &&
      !(s.y < 0 && s.x > BOX_X0 - 16 && s.x < BOX_X1 + 16),
  );
  shadows.push((s) => {
    for (const f of keep) {
      ellipse(s, f.x + 4, f.y + 1, 7, 3.5);
      s.fill();
    }
  });
  keep.sort((p, q) => p.y - q.y);
  return () => {
    for (const f of keep) {
      c.save();
      c.translate(f.x, f.y);
      c.scale(1.3, 1.3);
      fan(c, r, 0, 0, f.back);
      c.restore();
    }
  };
}

/** Striped canvas over the outer tiers on the far and near sides, on masts. */
interface Awning {
  x0: number;
  x1: number;
  side: number;
  stripe: number;
  seed: number;
}
const AWNINGS: Awning[] = (() => {
  const r = rng(61);
  const out: Awning[] = [];
  for (const side of [-1, 1]) {
    let x = 30 + r() * 30;
    while (x < W - 80) {
      const len = 150 + r() * 130;
      const x1 = Math.min(W - 30, x + len);
      const skip =
        side < 0
          ? x1 > BOX_X0 - 30 && x < BOX_X1 + 30
          : x1 > MAIN_X0 - 40 && x < MAIN_X1 + 40;
      if (!skip && x1 - x > 90)
        out.push({
          x0: x,
          x1,
          side,
          stripe: 22 + r() * 14,
          seed: (r() * 1e6) | 0,
        });
      x = x1 + 18 + r() * 50;
      if (skip) x = Math.max(x, (side < 0 ? BOX_X1 : MAIN_X1) + 40);
    }
  }
  return out;
})();
const AWN_Z = 34,
  AWN_D0 = 236,
  AWN_D1 = 344;
function awningShadow(s: Ctx) {
  for (const w of AWNINGS) {
    const y0 = w.side < 0 ? -AWN_D1 : H + AWN_D0,
      y1 = w.side < 0 ? -AWN_D0 : H + AWN_D1;
    const dx = SUN.x * AWN_Z,
      dy = SUN.y * AWN_Z;
    poly(s, [
      [w.x0 + dx, y0 + dy],
      [w.x1 + dx, y0 + dy],
      [w.x1 + dx, y1 + dy + 6],
      [w.x0 + dx, y1 + dy + 6],
    ]);
    s.fill();
  }
}
function awnings(c: Ctx) {
  const blue = hex("#4e5f88"),
    cream = hex("#c9b892"),
    ochre = hex("#b39258");
  for (const w of AWNINGS) {
    const r = rng(w.seed);
    const far = w.side < 0;
    const y0 = (far ? -AWN_D1 : H + AWN_D0) - AWN_Z,
      y1 = (far ? -AWN_D0 : H + AWN_D1) - AWN_Z;
    const n = Math.max(3, Math.round((w.x1 - w.x0) / w.stripe));
    const sw = (w.x1 - w.x0) / n;
    const accent = r() < 0.4 ? ochre : blue;
    for (let i = 0; i < n; i++) {
      const a = w.x0 + i * sw,
        b = a + sw + 0.5;
      const col = mix(i % 2 ? accent : cream, [150, 130, 100], r() * 0.12);
      const sag = 6 + r() * 5;
      const g = c.createLinearGradient(0, y0, 0, y1);
      const j = (r() - 0.5) * 0.06;
      g.addColorStop(0, css(lit(col, (far ? 0.6 : 0.42) + j)));
      g.addColorStop(0.6, css(lit(col, 0.52 + j)));
      g.addColorStop(1, css(lit(col, (far ? 0.4 : 0.6) + j)));
      c.fillStyle = g;
      c.beginPath();
      if (far) {
        c.moveTo(a, y0);
        c.lineTo(b, y0);
        c.lineTo(b, y1);
        c.quadraticCurveTo((a + b) / 2, y1 + sag, a, y1);
      } else {
        c.moveTo(a, y1);
        c.lineTo(b, y1);
        c.lineTo(b, y0);
        c.quadraticCurveTo((a + b) / 2, y0 - sag, a, y0);
      }
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(40,24,12,0.2)";
      c.fillRect(b - 1, y0, 1, y1 - y0);
      // A fold down the strip, and the odd weathered patch.
      c.fillStyle = "rgba(255,248,230,0.1)";
      c.fillRect(a + sw * (0.25 + r() * 0.3), y0, 1.4, y1 - y0);
      if (r() < 0.2) {
        c.fillStyle = "rgba(90,70,40,0.14)";
        c.fillRect(a + 2, y0 + r() * (y1 - y0 - 24), sw - 4, 10 + r() * 14);
      }
      // A muted gold fringe on the court side.
      c.fillStyle = css(mix(P.gold, [120, 90, 50], 0.3), 0.85);
      for (let fx = a + 2; fx < b - 1; fx += 4) {
        const k = Math.sin(((fx - a) / sw) * Math.PI) * sag;
        c.fillRect(fx, far ? y1 + 2 + k : y0 - 5 - k, 1.3, 3);
      }
    }
    // The rope along the mast end.
    c.strokeStyle = "rgba(60,40,24,0.6)";
    c.lineWidth = 1.2;
    c.beginPath();
    const ry = far ? y0 : y1;
    c.moveTo(w.x0, ry);
    c.lineTo(w.x1, ry);
    c.stroke();
  }
}

/** The inner wall: cut blocks on top and, on the far side, its sunlit-from-behind face. */
function innerWall(c: Ctx) {
  wall(c, 0, WALL_OUT, {
    base: hex("#ab9474"),
    light: hex("#dac8a6"),
    dark: hex("#6f5c47"),
    line: P.mortar,
    block: 58,
    courses: 2,
    seed: 7,
  });
  const r = rng(71);
  // The far wall's face: two courses of shaded blocks, moss at its foot.
  const y0 = -FACE;
  c.fillStyle = css(lit(P.stone, 0.32));
  c.fillRect(0, y0, W, FACE);
  for (let k = 0; k < 2; k++) {
    const yy = y0 + k * (FACE / 2);
    let x = -r() * 40;
    while (x < W) {
      const w = 36 + r() * 40;
      c.fillStyle = css(
        lit(mix(P.stone, P.stoneDark, r() * 0.5), 0.36 + r() * 0.12),
      );
      c.fillRect(x + 1, yy + 1, w - 2, FACE / 2 - 2);
      // Chisel marks.
      c.fillStyle = "rgba(255,240,210,0.08)";
      for (let q = 0; q < 3; q++)
        c.fillRect(x + 4 + r() * (w - 10), yy + 3 + r() * 8, 3, 1);
      x += w;
    }
  }
  c.fillStyle = "rgba(255,240,215,0.5)";
  c.fillRect(0, y0, W, 1.5);
  c.fillStyle = "rgba(20,12,6,0.5)";
  c.fillRect(0, -2, W, 2);
  for (let i = 0; i < 70; i++) {
    const x = r() * W;
    ellipse(c, x, -2 - r() * 4, 2 + r() * 5, 1.5 + r() * 2);
    c.fillStyle = P.moss[i % 4];
    c.fill();
  }
  // Iron rings and carved medallions on the face.
  for (let x = 110; x < W; x += 240) {
    if (Math.abs(x - 800) < 140) continue;
    ellipse(c, x, y0 + FACE / 2, 8, 8);
    c.fillStyle = css(lit(P.stone, 0.5));
    c.fill();
    ellipse(c, x, y0 + FACE / 2, 6, 6);
    c.fillStyle = css(lit(P.stone, 0.3));
    c.fill();
    ramMark(c, x, y0 + FACE / 2 - 1, 7, "rgba(230,214,180,0.6)");
  }
  // Moss and cracks on the wall top, more on the shady far side.
  for (let i = 0; i < 160; i++) {
    const f = r();
    let x: number, y: number;
    if (f < 0.5) ((x = r() * W), (y = -FACE - r() * (WALL_OUT - FACE)));
    else if (f < 0.65) ((x = r() * W), (y = H + r() * WALL_OUT));
    else if (f < 0.82) ((x = -r() * WALL_OUT), (y = r() * H));
    else ((x = W + r() * WALL_OUT), (y = r() * H));
    if (inGateCut(x, y, 6)) continue;
    ellipse(c, x, y, 2 + r() * 4, 1.2 + r() * 2);
    c.fillStyle = P.moss[i % 4];
    c.globalAlpha = 0.75;
    c.fill();
    c.globalAlpha = 1;
  }
}

const BRAZIERS = (() => {
  const s: { x: number; y: number }[] = [];
  const m = WALL_OUT / 2;
  for (const fx of [0.1, 0.5, 0.9])
    s.push(
      { x: W * fx, y: -FACE - (WALL_OUT - FACE) / 2 },
      { x: W * fx, y: H + m },
    );
  for (const fy of [0.22, 0.78])
    s.push({ x: -m, y: H * fy }, { x: W + m, y: H * fy });
  s.push(
    { x: -m, y: -m },
    { x: W + m, y: -m },
    { x: -m, y: H + m },
    { x: W + m, y: H + m },
  );
  return s;
})();

/** A flat banner hung outward over the wall top (the near and side walls). */
function flatBanner(c: Ctx, x: number, y: number, nx: number, ny: number) {
  const len = 92,
    half = 26;
  const ox = -nx,
    oy = -ny,
    tx = -oy,
    ty = ox;
  const p = (s: number, t: number): [number, number] => [
    x + ox * s + tx * t,
    y + oy * s + ty * t,
  ];
  const shape = (dx: number, dy: number) => {
    const q = (s: number, t: number) => {
      const [a, b] = p(s, t);
      return [a + dx, b + dy] as [number, number];
    };
    poly(c, [
      q(0, -half),
      q(len, -half),
      q(len - 16, 0),
      q(len, half),
      q(0, half),
    ]);
  };
  shape(7, 9);
  c.fillStyle = "rgba(30,18,8,0.32)";
  c.fill();
  // Folds: bands of light and shade across the cloth.
  shape(0, 0);
  const [g0x, g0y] = p(0, -half),
    [g1x, g1y] = p(0, half);
  const g = c.createLinearGradient(g0x, g0y, g1x, g1y);
  g.addColorStop(0, css(P.blueLight));
  g.addColorStop(0.3, css(P.blue));
  g.addColorStop(0.5, css(P.blueLight));
  g.addColorStop(0.75, css(P.blue));
  g.addColorStop(1, css(P.blueDark));
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = css(P.gold, 0.95);
  c.lineWidth = 2.4;
  c.stroke();
  const [mx, my] = p(len * 0.42, 0);
  ramMark(c, mx, my, 15, css(P.gold));
  const [r0x, r0y] = p(-4, -half - 6),
    [r1x, r1y] = p(-4, half + 6);
  c.strokeStyle = css(P.woodDark);
  c.lineWidth = 5;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(r0x, r0y);
  c.lineTo(r1x, r1y);
  c.stroke();
}

function outerWall(c: Ctx) {
  wall(c, OUTER[0], OUTER[1], {
    base: P.stone,
    light: P.stoneLight,
    dark: P.stoneDark,
    line: P.mortar,
    block: 64,
    courses: 2,
    seed: 63,
  });
  // Merlons along the outer edge of the far side and the two flanks.
  const m = (x: number, y: number, w: number, d: number) =>
    box(c, x, y, w, d, 9, P.stone);
  const e = OUTER[1] - 14;
  for (let x = -OUTER[1] * 0.42; x < W + OUTER[1] * 0.42; x += 30) {
    if (x > BOX_X0 && x < BOX_X1) continue;
    m(x, -e - 2, 15, 10);
  }
  for (let y = -OUTER[1] * 0.42; y < H + OUTER[1] * 0.42; y += 30) {
    if (y > GATE_Y0 - 70 && y < GATE_Y1 + 70) continue;
    m(-e - 6, y, 10, 15);
    m(W + e - 4, y, 10, 15);
  }
}

function buttressShadows(s: Ctx) {
  for (const b of BUTTRESSES) boxShadow(s, b, 40);
}
const BUTTRESSES = (() => {
  const out: { x: number; y: number; w: number; h: number }[] = [];
  const e = OUTER[1];
  for (let x = 100; x < W; x += 230) {
    if (x > BOX_X0 - 60 && x < BOX_X1 + 30) continue;
    out.push({ x: x - 14, y: -e - 26, w: 28, h: 26 });
    if (x < MAIN_X0 - 100 || x > MAIN_X1 + 60)
      out.push({ x: x - 14, y: H + e, w: 28, h: 22 });
  }
  for (const y of [80, 230, 670, 820]) {
    out.push({ x: -e - 26, y: y - 14, w: 26, h: 28 });
    out.push({ x: W + e, y: y - 14, w: 26, h: 28 });
  }
  return out;
})();
function buttresses(c: Ctx) {
  for (const b of BUTTRESSES) {
    box(c, b.x, b.y, b.w, b.h, 40, P.stone);
    c.fillStyle = "rgba(40,24,12,0.3)";
    c.fillRect(b.x, b.y + b.h - 40 + 13, b.w, 1);
    c.fillRect(b.x, b.y + b.h - 40 + 26, b.w, 1);
  }
}

/** A square gate tower: footprint (x, y, w, d), h tall, crenellated, a banner hung on its face. */
function tower(c: Ctx, x: number, y: number, w: number, d: number, h: number) {
  const r = rng((x * 7 + y * 13) | 0);
  box(c, x, y, w, d, h, P.stone);
  // Courses on the front face.
  c.fillStyle = "rgba(40,24,12,0.28)";
  for (let k = 1; k < h / 14; k++) c.fillRect(x, y + d - h + k * 14, w, 1);
  for (let k = 0; k < h / 14; k++) {
    let xx = x + (k % 2) * 10;
    while (xx < x + w) {
      c.fillRect(xx, y + d - h + k * 14, 1, 14);
      xx += 18 + r() * 10;
    }
  }
  // A dark slit window.
  c.fillStyle = "#2a1c12";
  c.fillRect(x + w / 2 - 2.5, y + d - h + 18, 5, 16);
  // Top: a crenellated parapet ring with merlons.
  const t = y - h;
  c.fillStyle = css(lit(P.stone, 0.45));
  c.fillRect(x + 5, t + 5, w - 10, d - 10);
  for (let mx = x; mx < x + w - 4; mx += 12) {
    box(c, mx, t, 8, 5, 7, P.stone);
    box(c, mx, t + d - 5, 8, 5, 7, P.stone);
  }
  // Moss at the foot.
  for (let i = 0; i < 8; i++) {
    ellipse(c, x + r() * w, y + d - 1 - r() * 3, 2 + r() * 3, 1.2 + r() * 1.4);
    c.fillStyle = P.moss[i % 4];
    c.fill();
  }
}

interface Gate {
  towers: { x: number; y: number; w: number; d: number }[];
  h: number;
}
const SIDE_GATES: Gate[] = [-1, 1].map((sd) => {
  const x = sd < 0 ? -OUTER[1] - 34 : W + OUTER[1] - 36;
  return {
    towers: [
      { x, y: GATE_Y0 - 64, w: 70, d: 58 },
      { x, y: GATE_Y1 + 6, w: 70, d: 58 },
    ],
    h: 92,
  };
});
const MAIN_GATE: Gate = {
  towers: [
    { x: MAIN_X0 - 70, y: H + OUTER[1] - 40, w: 66, d: 60 },
    { x: MAIN_X1 + 4, y: H + OUTER[1] - 40, w: 66, d: 60 },
  ],
  h: 96,
};

/** Cuts through the stands for the gates: a sand road between cut walls. */
function gateCuts(c: Ctx) {
  const road = hex("#c7a678");
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -OUTER[1] : W,
      x1 = sd < 0 ? 0 : W + OUTER[1];
    c.fillStyle = css(road);
    c.fillRect(x0, GATE_Y0, x1 - x0, GATE_Y1 - GATE_Y0);
    // Ruts and straw.
    c.fillStyle = "rgba(110,80,50,0.3)";
    c.fillRect(x0, 432, x1 - x0, 3);
    c.fillRect(x0, 468, x1 - x0, 3);
    // Tunnel gloom under the stands, deepest in the middle of the run.
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, "rgba(30,18,10,0.15)");
    g.addColorStop(0.5, "rgba(30,18,10,0.35)");
    g.addColorStop(1, "rgba(30,18,10,0.15)");
    c.fillStyle = g;
    c.fillRect(x0, GATE_Y0, x1 - x0, GATE_Y1 - GATE_Y0);
    // Cut walls either side: the north one shows its sunless face.
    box(c, x0, GATE_Y0 - 16, x1 - x0, 16, 20, P.stone);
    c.fillStyle = css(lit(P.stone, 0.62));
    c.fillRect(x0, GATE_Y1 - 4, x1 - x0, 14);
    c.fillStyle = "rgba(40,24,12,0.4)";
    c.fillRect(x0, GATE_Y1 - 4, x1 - x0, 1.5);
    contact(c, x0, GATE_Y0 + 4, x1 - x0, 14, 0.35);
    // The portcullis, raised into its slot at the court end.
    const px = sd < 0 ? -WALL_OUT / 2 : W + WALL_OUT / 2;
    c.fillStyle = "#2a2220";
    c.fillRect(px - 3, GATE_Y0, 6, GATE_Y1 - GATE_Y0);
    c.fillStyle = "#6a625a";
    for (let y = GATE_Y0 + 6; y < GATE_Y1; y += 10)
      c.fillRect(px - 4, y, 8, 2.4);
    // Jamb stones.
    for (const y of [GATE_Y0 - 10, GATE_Y1 - 2])
      box(c, px - 18, y, 36, 12, 24, P.stoneLight);
  }
  // The main gate's road.
  const y0 = H,
    y1 = H + OUTER[1];
  c.fillStyle = css(road);
  c.fillRect(MAIN_X0, y0, MAIN_X1 - MAIN_X0, y1 - y0);
  c.fillStyle = "rgba(110,80,50,0.3)";
  c.fillRect(782, y0, 3, y1 - y0);
  c.fillRect(815, y0, 3, y1 - y0);
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "rgba(30,18,10,0.12)");
  g.addColorStop(0.5, "rgba(30,18,10,0.32)");
  g.addColorStop(1, "rgba(30,18,10,0.12)");
  c.fillStyle = g;
  c.fillRect(MAIN_X0, y0, MAIN_X1 - MAIN_X0, y1 - y0);
  c.fillStyle = css(lit(P.stone, 0.66));
  c.fillRect(MAIN_X0 - 14, y0, 14, y1 - y0);
  c.fillRect(MAIN_X1, y0, 14, y1 - y0);
  c.fillStyle = "rgba(40,24,12,0.4)";
  c.fillRect(MAIN_X0 - 1, y0, 1.5, y1 - y0);
  c.fillRect(MAIN_X1, y0, 1.5, y1 - y0);
  c.fillStyle = "#2a2220";
  c.fillRect(MAIN_X0, H + WALL_OUT / 2 - 3, MAIN_X1 - MAIN_X0, 6);
  c.fillStyle = "#6a625a";
  for (let x = MAIN_X0 + 6; x < MAIN_X1; x += 10)
    c.fillRect(x, H + WALL_OUT / 2 - 4, 2.4, 8);
}

function gatehouseShadows(s: Ctx) {
  for (const g of [...SIDE_GATES, MAIN_GATE])
    for (const t of g.towers)
      boxShadow(s, { x: t.x, y: t.y, w: t.w, h: t.d }, g.h);
  // The arches between them.
  for (const g of SIDE_GATES) {
    const [a, b] = g.towers;
    boxShadow(
      s,
      { x: a.x + 10, y: a.y + a.d, w: a.w - 20, h: b.y - a.y - a.d },
      g.h,
    );
  }
}
function gatehouses(c: Ctx) {
  for (const g of SIDE_GATES) {
    const [a, b] = g.towers;
    tower(c, a.x, a.y, a.w, a.d, g.h);
    // The arch across the road, seen from above: a walkway between the towers.
    const ax = a.x + 10,
      aw = a.w - 20,
      ay0 = a.y + a.d - g.h,
      ay1 = b.y - g.h + 6;
    c.fillStyle = css(lit(P.stone, 0.6));
    c.fillRect(ax, ay0, aw, ay1 - ay0);
    c.fillStyle = "rgba(40,24,12,0.35)";
    for (let y = ay0 + 10; y < ay1; y += 12) c.fillRect(ax, y, aw, 1);
    c.fillRect(ax, ay0, 2, ay1 - ay0);
    c.fillRect(ax + aw - 2, ay0, 2, ay1 - ay0);
    tower(c, b.x, b.y, b.w, b.d, g.h);
    // A banner hung from the walkway, down the arch's front.
    hangingBanner(c, ax + aw / 2, b.y - g.h + 8, 22, 46);
  }
  // Main gate: an arch facing us, with the road running under it.
  const [a, b] = MAIN_GATE.towers;
  const h = MAIN_GATE.h;
  const fy = a.y + a.d; // the facade's foot
  const ax0 = a.x + a.w,
    ax1 = b.x;
  // Top of the span.
  c.fillStyle = css(lit(P.stone, 0.66));
  c.fillRect(ax0, a.y - h, ax1 - ax0, a.d);
  // Facade.
  c.fillStyle = css(lit(P.stone, 0.4));
  c.fillRect(ax0, fy - h, ax1 - ax0, h);
  const cx = (ax0 + ax1) / 2,
    ar = (ax1 - ax0) / 2 - 12;
  c.beginPath();
  c.moveTo(cx - ar, fy);
  c.lineTo(cx - ar, fy - h * 0.48);
  c.arc(cx, fy - h * 0.48, ar, Math.PI, 0);
  c.lineTo(cx + ar, fy);
  c.closePath();
  const g = c.createLinearGradient(0, fy - h, 0, fy);
  g.addColorStop(0, "#1e140c");
  g.addColorStop(1, "#5a4430");
  c.fillStyle = g;
  c.fill();
  // Voussoirs and keystone.
  c.strokeStyle = "rgba(255,240,215,0.3)";
  c.lineWidth = 1;
  for (let i = 0; i <= 8; i++) {
    const t = Math.PI + (i / 8) * Math.PI;
    c.beginPath();
    c.moveTo(cx + Math.cos(t) * ar, fy - h * 0.48 + Math.sin(t) * ar);
    c.lineTo(
      cx + Math.cos(t) * (ar + 10),
      fy - h * 0.48 + Math.sin(t) * (ar + 10),
    );
    c.stroke();
  }
  poly(c, [
    [cx - 7, fy - h * 0.48 - ar - 12],
    [cx + 7, fy - h * 0.48 - ar - 12],
    [cx + 5, fy - h * 0.48 - ar + 2],
    [cx - 5, fy - h * 0.48 - ar + 2],
  ]);
  c.fillStyle = css(lit(P.stone, 0.7));
  c.fill();
  ramMark(c, cx, fy - h * 0.48 - ar - 5, 7, css(P.gold));
  tower(c, a.x, a.y, a.w, a.d, h);
  tower(c, b.x, b.y, b.w, b.d, h);
  for (const t of [a, b])
    hangingBanner(c, t.x + t.w / 2, t.y + t.d - h + 40, 22, 40);
  // Torches either side of the arch.
  torch(c, ax0 + 6, fy + 4, 26);
  torch(c, ax1 - 6, fy + 4, 26);
}

/** The emperor's box: a marble dais in the far stands under a blue canopy. */
const CANOPY = { x: 730, y: -262, w: 140, d: 104, z: 60 };
function imperialShadow(s: Ctx) {
  const k = CANOPY;
  boxShadow(s, { x: k.x, y: k.y, w: k.w, h: k.d }, k.z);
}
function imperialBox(c: Ctx) {
  const x0 = BOX_X0,
    x1 = BOX_X1,
    y0 = -OUTER[0],
    y1 = -WALL_OUT;
  // Marble floor: pale slabs with grey veins.
  c.fillStyle = "#e3d8c4";
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const r = rng(99);
  c.strokeStyle = "rgba(120,110,100,0.25)";
  c.lineWidth = 0.8;
  for (let i = 0; i < 18; i++) {
    c.beginPath();
    let x = x0 + r() * (x1 - x0),
      y = y0 + r() * (y1 - y0);
    c.moveTo(x, y);
    for (let k = 0; k < 4; k++)
      c.lineTo((x += (r() - 0.3) * 30), (y += (r() - 0.5) * 16));
    c.stroke();
  }
  c.strokeStyle = "rgba(90,70,50,0.3)";
  for (let x = x0; x <= x1; x += 40) {
    c.beginPath();
    c.moveTo(x, y0);
    c.lineTo(x, y1);
    c.stroke();
  }
  for (let y = y0; y <= y1; y += 40) {
    c.beginPath();
    c.moveTo(x0, y);
    c.lineTo(x1, y);
    c.stroke();
  }
  // Steps down to the wall.
  for (let k = 0; k < 3; k++) {
    c.fillStyle = css(lit(hex("#d8ccb4"), 0.45 - k * 0.04));
    c.fillRect(x0 + 10, y1 - 12 - k * 10, x1 - x0 - 20, 4);
  }
  // Blue carpet with a gold border.
  c.fillStyle = css(P.blue);
  c.fillRect(780, y0 + 40, 40, y1 - y0 - 40);
  c.strokeStyle = css(P.gold);
  c.lineWidth = 2;
  c.strokeRect(781, y0 + 40, 38, y1 - y0 - 41);
  // Balustrade with posts at the front and sides.
  c.fillStyle = css(lit(hex("#e6dccb"), 0.6));
  c.fillRect(x0, y1 - 8, 100, 6);
  c.fillRect(x1 - 100, y1 - 8, 100, 6);
  for (let x = x0; x <= x0 + 100; x += 12)
    box(c, x - 2, y1 - 6, 4, 3, 12, hex("#e6dccb"));
  for (let x = x1 - 100; x <= x1; x += 12)
    box(c, x - 2, y1 - 6, 4, 3, 12, hex("#e6dccb"));
  // Side walls of the box.
  box(c, x0 - 12, y0, 12, y1 - y0, 18, P.stoneLight);
  box(c, x1, y0, 12, y1 - y0, 18, P.stoneLight);
  // Couches and the throne.
  for (const [sx, sy] of [
    [720, -200],
    [850, -200],
    [720, -140],
    [850, -140],
  ])
    box(c, sx, sy, 34, 16, 9, hex("#8a5a8a"));
  box(c, 784, -232, 32, 22, 12, P.goldDark);
  c.fillStyle = css(P.gold);
  c.fillRect(784, -262, 32, 18);
  ellipse(c, 800, -258, 13, 8);
  c.fillStyle = css(P.blueLight);
  c.fill();
  // The canopy on four gilt posts.
  const k = CANOPY;
  for (const [px, py] of [
    [k.x, k.y],
    [k.x + k.w, k.y],
    [k.x, k.y + k.d],
    [k.x + k.w, k.y + k.d],
  ]) {
    c.fillStyle = css(P.goldDark);
    c.fillRect(px - 2.5, py - k.z, 5, k.z);
    c.fillStyle = css(P.gold);
    c.fillRect(px - 2.5, py - k.z, 2, k.z);
  }
  const ty = k.y - k.z;
  const cg = c.createLinearGradient(0, ty, 0, ty + k.d);
  cg.addColorStop(0, css(mix(P.blueLight, P.cream, 0.15)));
  cg.addColorStop(1, css(mix(P.blue, P.blueDark, 0.3)));
  c.fillStyle = cg;
  c.fillRect(k.x - 6, ty - 4, k.w + 12, k.d + 4);
  // Gathered folds radiating from the middle.
  c.strokeStyle = "rgba(20,30,70,0.35)";
  c.lineWidth = 1.2;
  for (let i = 0; i <= 10; i++) {
    c.beginPath();
    c.moveTo(k.x + k.w / 2, ty + k.d / 2);
    const t = i / 10;
    c.lineTo(k.x - 6 + t * (k.w + 12), ty - 4);
    c.moveTo(k.x + k.w / 2, ty + k.d / 2);
    c.lineTo(k.x - 6 + t * (k.w + 12), ty + k.d);
    c.stroke();
  }
  ellipse(c, k.x + k.w / 2, ty + k.d / 2, 18, 12);
  c.fillStyle = css(P.gold);
  c.fill();
  ramMark(c, k.x + k.w / 2, ty + k.d / 2 - 1, 11, css(P.goldDark));
  // Valance with gold tassels on the court side.
  c.fillStyle = css(P.blueDark);
  c.fillRect(k.x - 6, ty + k.d, k.w + 12, 8);
  c.fillStyle = css(P.gold);
  for (let x = k.x - 4; x < k.x + k.w + 6; x += 10) {
    ellipse(c, x, ty + k.d + 11, 2, 3);
    c.fill();
  }
  c.strokeStyle = css(P.gold);
  c.lineWidth = 1.6;
  c.strokeRect(k.x - 6, ty - 4, k.w + 12, k.d + 12);
  // Banners on the wall face either side.
  for (const x of [BOX_X0 + 18, BOX_X1 - 18])
    hangingBanner(c, x, -WALL_OUT + 4, 24, 52);
}

/** Corner platforms in the stands: a great brazier and urns. */
function corners(c: Ctx) {
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const d = 150;
    const x = sx < 0 ? -d : W + d,
      y = sy < 0 ? -d : H + d;
    ellipse(c, x, y, 54, 54 * K);
    c.fillStyle = css(lit(hex("#cdb898"), 0.6));
    c.fill();
    c.strokeStyle = "rgba(60,40,22,0.45)";
    c.lineWidth = 2;
    c.stroke();
    ellipse(c, x, y, 46, 46 * K);
    c.strokeStyle = "rgba(255,240,215,0.35)";
    c.lineWidth = 1;
    c.stroke();
    brazier(c, x, y + 4, 1.5);
    for (const a of [0.6, 2.5, 3.8, 5.6])
      urn(
        c,
        x + Math.cos(a) * 38,
        y + Math.sin(a) * 38 * K + 4,
        6,
        hex("#b07a4c"),
      );
  }
}

// ───────────────────────────── the surround: props ─────────────────────────────

type Prop = { y: number; draw: () => void; shadow?: (s: Ctx) => void };

function surroundProps(c: Ctx) {
  const r = rng(4242);
  const props: Prop[] = [];
  const taken: [number, number, number][] = [];
  const clear = (x: number, y: number, rad: number) => {
    if (inRing(x, y, OUTER[1] + 30 + rad * 0.5)) return false;
    if (pathDist(x, y) < 34 + rad * 0.6) return false;
    for (const [tx, ty, tr] of taken)
      if (Math.hypot(x - tx, y - ty) < rad + tr) return false;
    return true;
  };
  const take = (x: number, y: number, rad: number) => taken.push([x, y, rad]);

  // Gladiators' camp on the left.
  const tents: Tent[] = [
    { x: -640, y: 230, L: 92, D: 0, Z: 74, stripe: P.blue, round: true },
    {
      x: -840,
      y: 300,
      L: 74,
      D: 0,
      Z: 60,
      stripe: hex("#b68a4c"),
      round: true,
    },
    { x: -610, y: 700, L: 116, D: 48, Z: 46, stripe: P.blue, round: false },
    {
      x: -820,
      y: 800,
      L: 94,
      D: 42,
      Z: 40,
      stripe: hex("#7d8a52"),
      round: false,
    },
    {
      x: -760,
      y: 120,
      L: 100,
      D: 44,
      Z: 42,
      stripe: hex("#b68a4c"),
      round: false,
    },
    // Merchants by the main gate and the right road.
    { x: 560, y: 1440, L: 96, D: 42, Z: 40, stripe: P.blue, round: false },
    {
      x: 1080,
      y: 1430,
      L: 80,
      D: 0,
      Z: 62,
      stripe: hex("#b68a4c"),
      round: true,
    },
    { x: 2300, y: 680, L: 80, D: 0, Z: 60, stripe: P.blue, round: true },
  ];
  for (const t of tents) {
    take(t.x, t.y, t.L * 0.7);
    props.push({
      y: t.y + (t.round ? t.L * K * 0.5 : t.D / 2),
      draw: () => tent(c, r, t),
      shadow: (s) => tentShadow(s, t),
    });
  }
  for (const [x, y, w] of [
    [-540, 330, 50],
    [-520, 600, 44],
    [2120, 330, 46],
  ]) {
    take(x + w / 2, y, w * 0.7);
    props.push({
      y,
      draw: () => weaponRack(c, r, x, y, w),
      shadow: (s) => rackShadow(s, x, y, w),
    });
  }
  for (const [x, y] of [
    [-660, 540],
    [-720, 575],
    [-640, 610],
  ]) {
    take(x, y, 20);
    props.push({
      y,
      draw: () => dummy(c, r, x, y),
      shadow: (s) => {
        s.fillRect(x, y - 3, 20, 5);
        ellipse(s, x + 18, y + 1, 10, 6);
        s.fill();
      },
    });
  }
  // A campfire ringed with stones.
  {
    const x = -760,
      y = 660;
    take(x, y, 30);
    props.push({
      y,
      draw: () => {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          pebble(c, r, x + Math.cos(a) * 16, y + Math.sin(a) * 16 * K, 4.5);
        }
        c.strokeStyle = css(P.woodDark);
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x - 9, y + 3);
        c.lineTo(x + 8, y - 3);
        c.moveTo(x - 7, y - 3);
        c.lineTo(x + 9, y + 3);
        c.stroke();
        flame(c, x, y, 7, 16);
      },
    });
  }
  // The cart on the left road, crates and barrels round the tents.
  props.push({
    y: 452,
    draw: () => cart(c, r, -900, 452),
    shadow: (s) => cartShadow(s, -900, 452),
  });
  take(-870, 440, 40);
  const stack = (x: number, y: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const px = x + (r() - 0.5) * 50,
        py = y + (r() - 0.5) * 30;
      if (!clear(px, py, 14)) continue;
      take(px, py, 14);
      const kind = r();
      if (kind < 0.45) {
        const sz = 16 + r() * 8;
        props.push({
          y: py + sz * K,
          draw: () => crate(c, r, px, py, sz),
          shadow: (s) =>
            boxShadow(s, { x: px, y: py, w: sz, h: sz * K }, sz * 0.8),
        });
      } else if (kind < 0.8) {
        const rad = 7 + r() * 3;
        props.push({
          y: py,
          draw: () => barrel(c, r, px, py, rad),
          shadow: (s) => {
            ellipse(s, px + SUN.x * rad * 1.4, py + 1, rad * 1.3, rad * K);
            s.fill();
          },
        });
      } else {
        props.push({ y: py, draw: () => sack(c, r, px, py, 10) });
      }
    }
  };
  stack(-700, 290, 5);
  stack(-520, 770, 5);
  stack(-900, 690, 4);
  stack(-560, 140, 4);
  stack(640, 1400, 4);
  stack(1000, 1460, 3);
  stack(2250, 600, 3);
  stack(2150, 260, 3);
  // Shields leaning on the camp's barrels: a few stray ones on the ground.
  for (const [x, y] of [
    [-580, 420],
    [-900, 560],
  ])
    props.push({ y, draw: () => shield(c, x, y - 7, 9, 0.55) });

  // Bronze rams guard each gate.
  for (const [x, y, f] of [
    [-490, 352, 1],
    [-490, 586, 1],
    [W + 490, 352, -1],
    [W + 490, 586, -1],
    [624, H + 448, 1],
    [976, H + 448, -1],
  ]) {
    take(x, y - 12, 30);
    props.push({
      y,
      draw: () => ramStatue(c, x, y, f),
      shadow: (s) => statueShadow(s, x, y),
    });
  }
  // The training yard's fence round the dummies.
  {
    const pts: [number, number][] = [
      [-600, 515],
      [-770, 515],
      [-770, 645],
      [-590, 645],
    ];
    props.push({ y: 515, draw: () => fence(c, pts.slice(0, 2), r) });
    props.push({ y: 645, draw: () => fence(c, pts.slice(1), r) });
    take(-680, 580, 40);
  }
  // Yard odds and ends: bales, troughs, a well, stalls.
  const yard: [string, number, number][] = [
    ["hay", -900, 560],
    ["hay", -880, 600],
    ["hay", -930, 610],
    ["hay", 2150, 700],
    ["trough", -540, 520],
    ["trough", 2090, 520],
    ["well", -470, 880],
    ["well", 2440, 180],
    ["stall", 420, 1370],
    ["stall", 1140, 1350],
    ["stall", 2160, 960],
    ["hay", 1240, 1380],
    ["hay", 350, 1420],
  ];
  for (const [kind, x, y] of yard) {
    if (!clear(x, y, 24)) continue;
    take(x, y, kind === "stall" ? 46 : 26);
    if (kind === "hay")
      props.push({
        y,
        draw: () => hayBale(c, r, x, y),
        shadow: (s) => boxShadow(s, { x, y: y - 16, w: 30, h: 16 }, 14),
      });
    else if (kind === "trough")
      props.push({
        y,
        draw: () => trough(c, x, y),
        shadow: (s) => boxShadow(s, { x, y: y - 18, w: 46, h: 18 }, 12),
      });
    else if (kind === "well")
      props.push({
        y,
        draw: () => well(c, x, y),
        shadow: (s) => {
          ellipse(s, x + 8, y + 1, 22, 13);
          s.fill();
        },
      });
    else
      props.push({
        y,
        draw: () => stall(c, r, x, y, x > W ? P.blue : hex("#b68a4c")),
        shadow: (s) => stallShadow(s, x, y),
      });
  }
  // More of the camp: tents further out.
  for (const t of [
    { x: -930, y: 420, L: 84, D: 38, Z: 36, stripe: P.blue, round: false },
    { x: -500, y: 1060, L: 90, D: 0, Z: 66, stripe: P.blue, round: true },
    {
      x: 2520,
      y: 960,
      L: 96,
      D: 42,
      Z: 40,
      stripe: hex("#b68a4c"),
      round: false,
    },
    {
      x: -560,
      y: -160,
      L: 80,
      D: 0,
      Z: 60,
      stripe: hex("#7d8a52"),
      round: true,
    },
  ] as Tent[]) {
    if (!clear(t.x, t.y, t.L * 0.6)) continue;
    take(t.x, t.y, t.L * 0.7);
    props.push({
      y: t.y + (t.round ? t.L * K * 0.5 : t.D / 2),
      draw: () => tent(c, r, t),
      shadow: (s) => tentShadow(s, t),
    });
  }
  // Ruins on the right: a colonnade, standing stumps, fallen drums.
  const cols: [number, number, number, number, boolean][] = [
    [2120, 90, 15, 92, true],
    [2200, 90, 15, 92, true],
    [2280, 92, 15, 50, false],
    [2360, 95, 15, 28, false],
    [2150, 820, 14, 64, false],
    [2240, 812, 14, 88, true],
    [2420, 300, 16, 40, false],
    [-420 - 380, -470, 15, 70, false],
    [300, -520, 14, 46, false],
    [1300, -500, 15, 80, true],
    [1900, 1390, 14, 50, false],
  ];
  for (const [x, y, rad, h, cap] of cols) {
    take(x, y, rad * 2.2);
    props.push({
      y,
      draw: () => column(c, r, x, y, rad, h, cap),
      shadow: (s) => columnShadow(s, x, y, rad, h),
    });
  }
  // The lintel still resting on the first two columns.
  props.push({
    y: 92,
    draw: () => {
      const ty = 90 - 10 - 92 - 5 - 16 - 14;
      box(c, 2096, ty, 128, 14, 12, P.stone);
      c.fillStyle = "rgba(40,24,12,0.3)";
      c.fillRect(2096, ty + 14 - 12 + 4, 128, 1);
    },
  });
  for (const [x, y, len, rad, ang] of [
    [2150, 300, 150, 13, 0.25],
    [2330, 600, 110, 12, -0.5],
    [2050, 980, 120, 12, 0.1],
    [-560, -460, 120, 12, -0.2],
    [1500, 1440, 110, 12, 0.3],
  ]) {
    take(x + Math.cos(ang) * len * 0.5, y, len * 0.55);
    props.push({
      y: y + 6,
      draw: () => fallenColumn(c, r, x, y, len, rad, ang),
      shadow: (s) => fallenShadow(s, x, y, len, rad, ang),
    });
  }

  // Olive trees, singly and in pairs.
  for (const [x, y, sz] of [
    [-520, 60, 40],
    [-960, 230, 46],
    [-860, 980, 44],
    [-460, 1180, 40],
    [2140, -150, 44],
    [2500, 230, 40],
    [2480, 760, 46],
    [2120, 1130, 42],
    [200, -560, 40],
    [1500, -600, 44],
    [1640, 1420, 40],
    [-180, 1420, 42],
    [-950, -300, 44],
    [2550, -420, 42],
  ]) {
    if (!clear(x, y, sz * 0.6)) continue;
    take(x, y, sz * 0.7);
    props.push({
      y,
      draw: () => tree(c, r, x, y, sz),
      shadow: (s) => treeShadow(s, x, y, sz),
    });
  }
  // Runs of an old wall, half fallen.
  for (const [x, y, len] of [
    [2300, 360, 170],
    [2180, 1220, 200],
    [-980, 760, 120],
    [-300, -480, 180],
    [1000, -470, 160],
    [-760, 1300, 180],
  ]) {
    if (!clear(x + len / 2, y, len * 0.3)) continue;
    const k = makeOldWall(r, x, y, len);
    take(x + len * 0.25, y, len * 0.3);
    take(x + len * 0.75, y, len * 0.3);
    props.push({
      y,
      draw: () => oldWall(c, r, k),
      shadow: (s) => oldWallShadow(s, k),
    });
  }
  // Old weapons left in the dust.
  for (let i = 0; i < 18; i++) {
    const x = -950 + r() * 3500,
      y = -600 + r() * 2100;
    if (!clear(x, y, 14)) continue;
    take(x, y, 14);
    props.push({ y, draw: () => relic(c, r, x, y) });
  }
  // Amber crystals: the four corners and a few outcrops.
  for (const [x, y, s] of [
    [-390, -390, 60],
    [W + 390, -390, 60],
    [-390, H + 390, 58],
    [W + 390, H + 390, 60],
    [2400, 560, 34],
    [-920, 980, 30],
    [2560, -60, 34],
    [-940, -60, 30],
  ]) {
    take(x, y, s * 1.4);
    // A few rocks round each.
    for (let i = 0; i < 5; i++) {
      const a = r() * 6.28,
        d = s * (0.8 + r() * 0.6);
      const k = makeRock(
        r,
        x + Math.cos(a) * d,
        y + Math.sin(a) * d * K + 4,
        s * (0.22 + r() * 0.2),
        hex("#9a8670"),
      );
      props.push({
        y: k.y,
        draw: () => rock(c, k),
        shadow: (sh) => rockShadow(sh, k),
      });
    }
    props.push({
      y: y + 2,
      draw: () => crystals(c, r, x, y, s),
      shadow: (sh) => {
        ellipse(sh, x + SUN.x * s, y + 3, s * 0.9, s * 0.4);
        sh.fill();
      },
    });
  }

  // Rocks: outcrops of a few, and strays.
  const rockCols = [
    hex("#9a8670"),
    hex("#a89070"),
    hex("#8c7a68"),
    hex("#b09a7c"),
  ];
  const outcrop = (x: number, y: number, n: number, big: number) => {
    for (let i = 0; i < n; i++) {
      const s = big * (i === 0 ? 1 : 0.35 + r() * 0.5);
      const px = x + (i === 0 ? 0 : (r() - 0.5) * big * 2.4),
        py = y + (i === 0 ? 0 : (r() - 0.5) * big * 1.2);
      if (!clear(px, py, s * 0.9)) continue;
      take(px, py, s * 0.9);
      const k = makeRock(
        r,
        px,
        py,
        s,
        rockCols[(r() * 4) | 0],
        0.5 + r() * 0.4,
      );
      props.push({
        y: py,
        draw: () => rock(c, k),
        shadow: (sh) => rockShadow(sh, k),
      });
    }
  };
  for (const [x, y, n, b] of [
    [2450, 400, 5, 40],
    [2100, 560, 4, 30],
    [2500, 860, 4, 36],
    [2350, 1100, 4, 40],
    [-900, 470 - 300, 3, 32],
    [-560, 980, 4, 34],
    [-950, 900, 3, 30],
    [-300, -560, 4, 36],
    [700, -540, 3, 30],
    [1700, -560, 4, 38],
    [200, 1450, 4, 34],
    [1400, 1350 + 30, 3, 30],
    [-500, 1250, 4, 36],
    [2150, 1300, 4, 36],
    [-700, -300, 4, 34],
    [2350, -300, 4, 38],
  ])
    outcrop(x, y, n, b);
  for (let i = 0; i < 420; i++) {
    const x = WORLD.x + r() * WORLD.width,
      y = WORLD.y + r() * WORLD.height;
    const s = 5 + r() * r() * 22;
    if (!clear(x, y, s)) continue;
    take(x, y, s);
    const k = makeRock(r, x, y, s, rockCols[(r() * 4) | 0], 0.4 + r() * 0.4);
    props.push({
      y,
      draw: () => rock(c, k),
      shadow: (sh) => rockShadow(sh, k),
    });
  }

  // One shadow layer for everything standing on the plain.
  shadowLayer(
    c,
    (s) => {
      for (const p of props) p.shadow?.(s);
      gatehouseShadows(s);
      buttressShadows(s);
    },
    0.42,
    10,
    "40,24,10",
  );
  props.sort((a, b) => a.y - b.y);
  return () => {
    for (const p of props) p.draw();
  };
}

/** Grass, pebbles and scrub on the plain (flat enough to need no shadow pass). */
function scrub(c: Ctx) {
  const r = rng(515);
  for (let i = 0; i < 3600; i++) {
    const x = WORLD.x + r() * WORLD.width,
      y = WORLD.y + r() * WORLD.height;
    if (inRing(x, y, OUTER[1] + 16)) continue;
    const pd = pathDist(x, y);
    if (pd < 26) continue;
    // Grass grows thicker in the low, greener spots.
    const g = valueNoise(x / 90, y / 90, 41);
    const v = r();
    if (v < 0.25 + g * 0.5) tuft(c, r, x, y, 6 + r() * 9);
    else if (v < 0.85) pebble(c, r, x, y, 1.4 + r() * 2.6);
    else {
      // A dry thorny shrub.
      const s = 8 + r() * 8;
      ellipse(c, x + 3, y + 2, s, s * 0.5);
      c.fillStyle = "rgba(50,34,18,0.28)";
      c.fill();
      for (let k = 0; k < 12; k++) {
        const a = r() * 6.28,
          d = r() * s * 0.7;
        ellipse(
          c,
          x + Math.cos(a) * d,
          y - s * 0.4 + Math.sin(a) * d * 0.6,
          2.4 + r() * 2,
          1.8 + r() * 1.4,
        );
        c.fillStyle = css(
          lit(mix(hex("#7a7a3e"), hex("#a39a5a"), r()), 0.35 + r() * 0.4),
        );
        c.fill();
      }
    }
  }
  // Clumps of dry grass.
  for (let i = 0; i < 160; i++) {
    const x = WORLD.x + r() * WORLD.width,
      y = WORLD.y + r() * WORLD.height;
    if (inRing(x, y, OUTER[1] + 40) || pathDist(x, y) < 40) continue;
    const n = 6 + ((r() * 10) | 0);
    for (let k = 0; k < n; k++)
      tuft(c, r, x + (r() - 0.5) * 50, y + (r() - 0.5) * 26, 8 + r() * 10);
  }
  // Wheel ruts along the roads.
  for (const p of PATHS)
    for (const off of [-12, 12]) {
      c.strokeStyle = "rgba(100,72,46,0.28)";
      c.lineWidth = 3;
      c.lineJoin = "round";
      c.beginPath();
      p.forEach(([x, y], i) => {
        const q = p[Math.min(p.length - 1, i + 1)],
          o = p[Math.max(0, i - 1)];
        const dx = q[0] - o[0],
          dy = q[1] - o[1],
          l = Math.hypot(dx, dy) || 1;
        const px = x - (dy / l) * off,
          py = y + (dx / l) * off;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      });
      c.stroke();
      c.strokeStyle = "rgba(240,220,180,0.18)";
      c.lineWidth = 1;
      c.stroke();
    }
  // Gravel strewn over the stony patches.
  for (let i = 0; i < 5000; i++) {
    const x = WORLD.x + r() * WORLD.width,
      y = WORLD.y + r() * WORLD.height;
    const st = valueNoise(x / 150, y / 150, 23);
    if (st < 0.6 || r() > (st - 0.6) * 3 || inRing(x, y, OUTER[1] + 12))
      continue;
    pebble(c, r, x, y, 1.2 + r() * r() * 4);
  }
  // Footprints and cart tracks' scuffs along the roads.
  c.fillStyle = "rgba(90,64,40,0.1)";
  for (let i = 0; i < 160; i++) {
    const p = PATHS[(r() * PATHS.length) | 0];
    const k = (r() * (p.length - 1)) | 0,
      t = r();
    const x = p[k][0] + (p[k + 1][0] - p[k][0]) * t + (r() - 0.5) * 30,
      y = p[k][1] + (p[k + 1][1] - p[k][1]) * t + (r() - 0.5) * 30;
    if (inRing(x, y, OUTER[1] + 10)) continue;
    ellipse(c, x, y, 1.6, 2.2, r());
    c.fill();
  }
}

// ───────────────────────────── world ─────────────────────────────

function* world(c: Ctx) {
  ground(c);
  yield;
  scrub(c);
  const drawProps = surroundProps(c);
  // Outer wall, its shadow and buttresses, the stands, the inner wall.
  buttresses(c);
  yield;
  outerWall(c);
  standsBase(c);
  aisles(c);
  gateCuts(c);
  innerWall(c);
  // The court itself is never seen here: a plain fill under the court bake.
  c.fillStyle = css(STONES[2]);
  c.fillRect(0, 0, W, H);
  // Stand-level shadows: fans, awnings, the canopy.
  const shadows: ((s: Ctx) => void)[] = [];
  const drawCrowd = crowd(c, shadows);
  shadowLayer(
    c,
    (s) => {
      for (const f of shadows) f(s);
      awningShadow(s);
      imperialShadow(s);
    },
    0.36,
    8,
    "40,24,10",
  );
  imperialBox(c);
  yield;
  drawCrowd();
  corners(c);
  awnings(c);
  // Masts with pennants along the far side's outer wall.
  const mastY = -OUTER[1] + 20;
  const masts: number[] = [];
  for (let x = 40; x <= W - 40; x += 196)
    if (x < BOX_X0 - 20 || x > BOX_X1 + 20) masts.push(x);
  const pr = rng(9);
  for (let i = 0; i < masts.length - 1; i++)
    if (masts[i + 1] - masts[i] < 260)
      pennants(c, pr, masts[i], mastY - 58, masts[i + 1], mastY - 58, 14);
  for (const x of masts) {
    c.fillStyle = css(P.woodDark);
    c.fillRect(x - 2.5, mastY - 66, 5, 66);
    c.fillStyle = css(lit(P.wood, 0.7));
    c.fillRect(x - 2.5, mastY - 66, 1.5, 66);
    ellipse(c, x, mastY - 67, 3.5, 3.5);
    c.fillStyle = css(P.gold);
    c.fill();
  }
  // Banners and braziers on the inner wall.
  for (const fx of [0.3, 0.7]) {
    hangingBanner(c, W * fx, -WALL_OUT + 6, 28, 56);
    flatBanner(c, W * fx, H + WALL_OUT / 2, 0, -1);
  }
  for (const y of [GATE_Y0 - 70, GATE_Y1 + 70]) {
    flatBanner(c, -WALL_OUT / 2, y, 1, 0);
    flatBanner(c, W + WALL_OUT / 2, y, -1, 0);
  }
  for (const b of BRAZIERS) brazier(c, b.x, b.y + 8);
  // Torches on the outer wall top of the flanks.
  for (const y of [120, 300, 600, 780]) {
    torch(c, -OUTER[0] - 30, y + 10, 24);
    torch(c, W + OUTER[0] + 30, y + 10, 24);
  }
  gatehouses(c);
  drawProps();
  // Light: fire glows, then the sun's grade and the fall to the edge colour.
  glows(
    c,
    BRAZIERS.map((b) => ({ x: b.x, y: b.y - 6 })),
    [255, 170, 70],
    90,
    0.22,
  );
  glows(
    c,
    [
      { x: -390, y: -400 },
      { x: W + 390, y: -400 },
      { x: -390, y: H + 380 },
      { x: W + 390, y: H + 380 },
    ],
    [255, 180, 70],
    130,
    0.25,
  );
  glows(
    c,
    [-1, 1, -1, 1].map((sx, i) => ({
      x: sx < 0 ? -150 : W + 150,
      y: i < 2 ? -150 : H + 150,
    })),
    [255, 170, 70],
    100,
    0.2,
  );
  grade(c, hex("#ffe2aa"), hex("#5a3c28"), 0.3);
  vignette(c, EDGE);
}

function* paint(c: Ctx, part: Part) {
  if (part === "court") {
    yield* court(c);
    return;
  }
  yield* world(c);
}

export const coliseum: WorldPainter = { paint, edge: css(EDGE) };
export type { RGB };
