/**
 * Candlewax Peaks' things (chapter 6): chestnut trees in their autumn
 * colours, the lantern festival's poles and cords, paper lanterns with a
 * wish folded in each, and the cold offering urn by the road with a
 * spider's web across it.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";
import { fadeAcross } from "./peaks-houses";
import { waxColour } from "./peaks-wax";

/** A ball of leaves: its middle and its radius. */
export interface LeafBall {
  x: number;
  y: number;
  r: number;
}

/**
 * Heaped leaves in one outline: a tree's crown, or a bough over the panel.
 * They are lit from the west and the top about (cx, cy), at the size of a
 * tree `h` tall; `n` leaves a pass.
 */
export function leafBalls(
  c: Ctx,
  balls: readonly LeafBall[],
  o: {
    cx: number;
    cy: number;
    h: number;
    n: number;
    line: number;
    r: () => number;
  },
  light: PeaksLight,
  far = 0,
) {
  const { cx, cy, h, n, line, r } = o;
  const all = () => {
    c.beginPath();
    for (const b of balls) {
      c.moveTo(b.x + b.r, b.y);
      c.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    }
  };
  // One outline round the whole crown: the rim under the fills.
  all();
  c.lineWidth = pen(line * 2);
  c.strokeStyle = css(PEAKS.basaltDeep, 0.85 * (1 - far));
  c.stroke();
  all();
  c.fillStyle = css(aired(light, PEAKS.leafDeep, -0.1, far));
  c.fill();
  c.save();
  all();
  c.clip();
  // Leaves: long, five to a hand, lit toward the west and the top.
  for (let pass = 0; pass < 3; pass++)
    for (let i = 0; i < n; i++) {
      const b = balls[Math.floor(r() * balls.length)];
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r()) * b.r;
      const lx = b.x + Math.cos(a) * d,
        ly = b.y + Math.sin(a) * d;
      const lit = clamp01(
        0.46 -
          ((lx - cx) / h) * 0.95 -
          ((ly - cy) / h) * 1.25 -
          (Math.hypot(lx - b.x + b.r * 0.3, ly - b.y + b.r * 0.4) / b.r) *
            0.24 +
          pass * 0.1,
      );
      if (pass && lit < pass * 0.22) continue;
      const col =
        lit < 0.42
          ? mix(PEAKS.leafDeep, PEAKS.leaf, lit / 0.42)
          : mix(PEAKS.leaf, PEAKS.leafLit, (lit - 0.42) / 0.5);
      const size = h * (0.02 + r() * 0.013);
      c.beginPath();
      c.ellipse(lx, ly, size * 1.35, size * 0.6, r() * Math.PI, 0, Math.PI * 2);
      c.fillStyle = css(aired(light, col, (r() - 0.5) * 0.24, far));
      c.fill();
    }
  c.restore();
}

/** A chestnut tree: a forked trunk and heaped leaves, `h` tall in all. */
export function chestnutTree(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const r = rng(seed);
  const line = Math.min(2.4, 1 + h / 170);
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + h * 0.16, y, h * 0.42, h * 0.045, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.45 * (1 - far),
    h * 0.03,
  );
  const t = h * 0.055;
  const trunk = () => {
    c.beginPath();
    c.moveTo(x - t * 1.7, y);
    c.quadraticCurveTo(x - t * 0.8, y - h * 0.08, x - t * 0.8, y - h * 0.2);
    c.lineTo(x - h * 0.17, y - h * 0.46);
    c.lineTo(x - h * 0.11, y - h * 0.48);
    c.lineTo(x - t * 0.1, y - h * 0.31);
    c.lineTo(x + h * 0.13, y - h * 0.5);
    c.lineTo(x + h * 0.18, y - h * 0.46);
    c.lineTo(x + t * 0.95, y - h * 0.19);
    c.quadraticCurveTo(x + t * 0.9, y - h * 0.07, x + t * 1.9, y);
    c.closePath();
  };
  trunk();
  grain(
    c,
    { x: x - h * 0.2, y: y - h * 0.5, w: h * 0.4, h: h * 0.5 },
    Math.max(1.2, h / 260),
    (tx, ty) => {
      const ridge = fbm(
        tx / (t * 0.3) + ty / (h * 0.3),
        ty / (h * 0.12),
        seed,
        3,
      );
      return [
        ...aired(
          light,
          PEAKS.bark,
          0.14 - ((tx - x) / t) * 0.22 + (ridge - 0.5) * 0.8,
          far,
        ),
        255,
      ];
    },
  );
  trunk();
  ink(c, line, 0.8 * (1 - far));
  // The crown: balls of leaves, the back ones first and darker.
  const cx = x,
    cy = y - h * 0.63;
  const balls: LeafBall[] = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + r() * 0.4;
    balls.push({
      x: cx + Math.cos(a) * h * 0.27,
      y: cy + Math.sin(a) * h * 0.2,
      r: h * (0.13 + r() * 0.045),
    });
  }
  balls.push({ x: cx - h * 0.05, y: cy - h * 0.05, r: h * 0.22 });
  leafBalls(
    c,
    balls,
    { cx, cy, h, n: Math.round(260 + h * 0.9), line, r },
    light,
    far,
  );
}

/** Where a slack cord hangs, `t` along it from a to b, sagging `sag`. */
export const cordAt = (
  a: readonly [number, number],
  b: readonly [number, number],
  sag: number,
  t: number,
): [number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t),
];

/** A cord hung between two fixings, with bare hooks where lanterns go. */
export function cord(
  c: Ctx,
  a: readonly [number, number],
  b: readonly [number, number],
  sag: number,
  light: PeaksLight,
  o: { hooks?: number; w?: number; far?: number } = {},
) {
  const { hooks = 0, w = 2.4, far = 0 } = o;
  const path = () => {
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const [x, y] = cordAt(a, b, sag, i / 30);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
  };
  path();
  ink(c, w * 1.9, 0.75 * (1 - far));
  path();
  c.lineWidth = pen(w);
  c.strokeStyle = css(aired(light, PEAKS.cord, 0.16, far));
  c.stroke();
  for (let i = 1; i <= hooks; i++) {
    const [x, y] = cordAt(a, b, sag, i / (hooks + 1));
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y + w * 3);
    c.arc(x - w * 1.1, y + w * 3, w * 1.1, 0, Math.PI * 0.9);
    ink(c, w * 0.75, 0.8 * (1 - far));
  }
}

/** A festival pole's hoop: how far out and up its sides are, of its height. */
export const HOOP = { out: 0.13, up: 0.84 } as const;

/** A festival pole: a tall bare mast, a hoop hung round it, bronze cap. */
export function festivalPole(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  light: PeaksLight,
  far = 0,
) {
  const w = h * 0.034;
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + w * 2.4, y, w * 4, w * 0.7, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.5 * (1 - far),
    w * 0.5,
  );
  const line = Math.min(2.2, 1 + h / 260);
  const bar = (x0: number, y0: number, bw: number, bh: number, col: RGB) => {
    c.beginPath();
    c.roundRect(x0, y0, bw, bh, Math.min(bw, bh) * 0.3);
    c.fillStyle =
      bw > bh
        ? css(aired(light, col, 0.1, far))
        : fadeAcross(c, x0, x0 + bw, col, light, far);
    c.fill();
    ink(c, line, 0.8 * (1 - far));
  };
  // A hoop hung round it from its head, as on a maypole: its far half
  // passes behind the pole, its near half in front.
  const hoopY = y - h * HOOP.up,
    hoopW = h * HOOP.out;
  const hoop = (from: number, to: number) => {
    const arc = () => {
      c.beginPath();
      c.ellipse(x, hoopY, hoopW, hoopW * 0.24, 0, from, to);
    };
    arc();
    ink(c, w * 0.62 + 4, 0.8 * (1 - far));
    arc();
    c.lineWidth = pen(w * 0.62 + 1);
    c.strokeStyle = css(aired(light, PEAKS.leafLit, from ? -0.24 : 0.06, far));
    c.stroke();
  };
  const cords = (sides: readonly number[], dy: number) => {
    for (const e of sides) {
      c.beginPath();
      c.moveTo(x, y - h * 0.955);
      c.lineTo(x + e * hoopW, hoopY + dy);
      ink(c, Math.max(1.2, w * 0.14), 0.75 * (1 - far));
    }
  };
  hoop(Math.PI, Math.PI * 2);
  bar(x - w / 2, y - h * 0.97, w, h * 0.97, PEAKS.woodLit);
  cords([-0.98, 0.98], 0);
  cords([-0.42, 0.42], hoopW * 0.2);
  hoop(0, Math.PI);
  for (const v of [0.3, 0.6])
    bar(x - w * 0.68, y - h * v, w * 1.36, w * 0.6, PEAKS.cord);
  bar(x - w * 1.3, y - w * 1.1, w * 2.6, w * 1.1, PEAKS.stone);
  c.beginPath();
  c.arc(x, y - h * 0.985, w * 0.8, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.leafLit, 0.2, far));
  c.fill();
  ink(c, line, 0.8 * (1 - far));
}

/** A paper lantern hung from (x, y): `s` tall, ribbed, a wish inside. */
export function paperLantern(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const w = s * (0.56 + hash01(seed, 3) * 0.14),
    top = y + s * 0.16,
    h = s * 0.72;
  const line = Math.min(2.3, 0.9 + s / 90);
  const inked = (k: number, a: number) => ink(c, line * k, a * (1 - far));
  const tint = [
    PEAKS.paper,
    mix(PEAKS.paper, [226, 142, 74], 0.62),
    mix(PEAKS.paper, [196, 92, 84], 0.55),
  ][Math.floor(hash01(seed, 5) * 3)];
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, top);
  inked(0.9, 0.8);
  const body = () => {
    c.beginPath();
    c.moveTo(x - w * 0.24, top);
    c.bezierCurveTo(
      x - w * 0.62,
      top + h * 0.16,
      x - w * 0.58,
      top + h * 0.86,
      x - w * 0.24,
      top + h,
    );
    c.lineTo(x + w * 0.24, top + h);
    c.bezierCurveTo(
      x + w * 0.58,
      top + h * 0.86,
      x + w * 0.62,
      top + h * 0.16,
      x + w * 0.24,
      top,
    );
    c.closePath();
  };
  body();
  grain(
    c,
    { x: x - w * 0.6, y: top, w: w * 1.2, h },
    Math.max(1.1, s / 150),
    (tx, ty) => {
      const u = (tx - x) / (w * 0.54);
      const rib = ((ty - top) / (h / 8)) % 1;
      const k =
        0.2 -
        u * 0.36 -
        clamp01((rib - 0.8) * 12) * clamp01((1 - rib) * 14) * 0.2 +
        (0.5 - Math.abs(rib - 0.4)) * 0.16 +
        (fbm(tx / (s * 0.09), ty / (s * 0.12), seed, 3) - 0.5) * 0.24;
      return [
        ...aired(
          light,
          mix(tint, PEAKS.paperShade, clamp01(0.1 - k * 1.6) * 0.8),
          k,
          far,
        ),
        255,
      ];
    },
  );
  // The wish, folded small, a shade through the paper.
  c.save();
  body();
  c.clip();
  trace(c, [
    [x - w * 0.17, top + h * 0.74],
    [x + w * 0.13, top + h * 0.68],
    [x + w * 0.18, top + h * 0.9],
    [x - w * 0.12, top + h * 0.96],
  ]);
  c.fillStyle = css(aired(light, PEAKS.paperShade, -0.2, far), 0.42);
  c.fill();
  c.restore();
  body();
  inked(1.15, 0.82);
  for (const [yy, k] of [
    [top, 0.6],
    [top + h, 0.6],
  ]) {
    c.beginPath();
    c.roundRect(x - (w * k) / 2, yy - s * 0.035, w * k, s * 0.07, s * 0.015);
    c.fillStyle = css(aired(light, PEAKS.cord, 0.05, far));
    c.fill();
    inked(1, 0.8);
  }
  c.beginPath();
  c.moveTo(x, top + h + s * 0.035);
  c.lineTo(x, top + h + s * 0.13);
  c.lineWidth = pen(Math.max(1.4, s * 0.035));
  c.strokeStyle = css(aired(light, PEAKS.cord, 0.1, far));
  c.stroke();
}

/**
 * One lantern stood on its foot, its cord slack over its shoulder; `paint`
 * draws it as if it hung.
 */
export function standingLantern(
  c: Ctx,
  x: number,
  foot: number,
  s: number,
  seed: number,
  light: PeaksLight,
  paint: typeof paperLantern = paperLantern,
) {
  // Its body's foot, less the tassel, which lies out on the board.
  const y = foot - s * 0.915;
  c.save();
  c.beginPath();
  c.rect(x - s, y + s * 0.12, s * 2, s * 0.8);
  c.clip();
  paint(c, x, y, s, seed, light);
  c.restore();
  const e = hash01(seed, 9) < 0.5 ? -1 : 1;
  c.beginPath();
  c.moveTo(x, y + s * 0.13);
  c.bezierCurveTo(
    x + e * s * 0.06,
    y - s * 0.02,
    x + e * s * 0.26,
    y + s * 0.02,
    x + e * s * 0.33,
    y + s * 0.3,
  );
  c.lineCap = "round";
  ink(c, 2.6, 0.8);
  c.lineWidth = pen(1.5);
  c.strokeStyle = css(aired(light, PEAKS.cord, 0.2));
  c.stroke();
}

/** The cold offering urn by the road, a web across its mouth. */
export const URN_SIZE = { w: 420, h: 900 } as const;
/** The urn is drawn large and set down at this size, its post off the foot. */
const URN_SCALE = 0.7;
export function offeringUrn(c: Ctx, light: PeaksLight) {
  c.save();
  c.translate(0, URN_SIZE.h - 868 * URN_SCALE - 26);
  c.scale(URN_SCALE, URN_SCALE);
  const x = 262,
    foot = 868,
    r = 188;
  // The basalt post it stands on, off the panel's foot.
  c.beginPath();
  c.rect(x - 150, foot - 52, 300, 120);
  grain(c, { x: x - 150, y: foot - 52, w: 300, h: 120 }, 1.5, (tx, ty) => [
    ...aired(
      light,
      PEAKS.basalt,
      0.16 -
        ((tx - x) / 150) * 0.4 -
        clamp01((ty - foot + 40) / 90) * 0.4 +
        (fbm(tx / 30, ty / 24, 3, 4) - 0.5) * 0.5,
      0,
    ),
    255,
  ]);
  c.beginPath();
  c.rect(x - 150, foot - 52, 300, 120);
  ink(c, 3, 0.85);
  const top = foot - 330;
  const body = () => {
    c.beginPath();
    c.moveTo(x - r * 0.46, foot - 50);
    c.bezierCurveTo(
      x - r * 0.5,
      foot - 96,
      x - r * 1.02,
      foot - 112,
      x - r * 1.03,
      foot - 196,
    );
    c.bezierCurveTo(
      x - r * 1.03,
      foot - 262,
      x - r * 0.82,
      foot - 280,
      x - r * 0.8,
      top + 22,
    );
    c.lineTo(x + r * 0.8, top + 22);
    c.bezierCurveTo(
      x + r * 0.82,
      foot - 280,
      x + r * 1.03,
      foot - 262,
      x + r * 1.03,
      foot - 196,
    );
    c.bezierCurveTo(
      x + r * 1.02,
      foot - 112,
      x + r * 0.5,
      foot - 96,
      x + r * 0.46,
      foot - 50,
    );
    c.closePath();
  };
  body();
  grain(c, { x: x - r * 1.05, y: top, w: r * 2.1, h: 300 }, 1.4, (tx, ty) => {
    const u = (tx - x) / (r * 1.05);
    const turn = Math.asin(Math.max(-1, Math.min(1, u)));
    let k = Math.cos(turn + 0.8) * 0.72 - 0.36;
    // A raised band of flames round its belly, cut in the bronze.
    const v = (ty - (foot - 236)) / 74;
    const at = (turn / Math.PI) * 9;
    const s = at - Math.floor(at);
    if (v > 0 && v < 1) {
      const tongue = Math.abs(s - 0.5 - (1 - v) * 0.12) < v * 0.34;
      k += tongue ? 0.2 : -0.18;
    }
    if (Math.abs(v) < 0.05 || Math.abs(v - 1) < 0.05) k -= 0.34;
    k += (fbm(tx / 26, ty / 30, 5, 4) - 0.5) * 0.5;
    const green = fbm(tx / 60, ty / 44, 9, 3);
    const bronze: RGB =
      green > 0.58
        ? mix([138, 98, 66], [106, 132, 118], clamp01((green - 0.58) * 5) * 0.8)
        : [138, 98, 66];
    return [...aired(light, bronze, k, 0), 255];
  });
  body();
  ink(c, 3.4, 0.88);
  // Two handles, cast in one with it: out of the shoulder, back at the belly.
  for (const e of [-1, 1] as const) {
    const [up, low]: [number, number][] = [
      [x + e * r * 0.93, foot - 244],
      [x + e * r * 0.98, foot - 146],
    ];
    c.beginPath();
    c.moveTo(...up);
    c.bezierCurveTo(
      x + e * r * 1.36,
      foot - 262,
      x + e * r * 1.36,
      foot - 150,
      ...low,
    );
    c.lineCap = "round";
    ink(c, 26, 0.9);
    c.lineWidth = pen(20);
    c.strokeStyle = css(aired(light, [150, 108, 74], e < 0 ? 0.2 : -0.24, 0));
    c.stroke();
    // The plate each end is riveted through.
    for (const [px, py] of [up, low]) {
      c.beginPath();
      c.ellipse(px - e * 4, py, 11, 15, 0, 0, Math.PI * 2);
      c.fillStyle = css(aired(light, [150, 108, 74], e < 0 ? 0.3 : -0.14, 0));
      c.fill();
      ink(c, 2.6, 0.85);
      c.beginPath();
      c.arc(px - e * 4, py, 3.4, 0, Math.PI * 2);
      c.fillStyle = css(aired(light, [106, 74, 52], -0.2, 0));
      c.fill();
    }
  }
  // The mouth: a thick lip, dark inside, grey ash heaped in it.
  const lip = (k: number) => {
    c.beginPath();
    c.ellipse(x, top + 12, r * 0.94 * k, 44 * k, 0, 0, Math.PI * 2);
  };
  lip(1);
  c.fillStyle = fadeAcross(c, x - r, x + r, [152, 110, 76], light);
  c.fill();
  ink(c, 3.2, 0.88);
  lip(0.84);
  c.fillStyle = css(aired(light, PEAKS.basaltDeep, 0, 0));
  c.fill();
  ink(c, 2.4, 0.8);
  c.save();
  lip(0.84);
  c.clip();
  c.beginPath();
  c.ellipse(x + 8, top + 46, r * 0.76, 40, 0, 0, Math.PI * 2);
  c.clip();
  grain(c, { x: x - r, y: top - 4, w: r * 2, h: 90 }, 1.5, (tx, ty) => [
    ...aired(
      light,
      PEAKS.ash,
      (fbm(tx / 16, ty / 7, 12, 4) - 0.52) * 1.1 - 0.04,
      0,
    ),
    255,
  ]);
  c.restore();
  // Old wax, run over the lip and set.
  for (const [u, len, w] of [
    [-0.66, 74, 15],
    [-0.5, 122, 19],
    [-0.3, 60, 14],
    [0.44, 92, 17],
    [0.6, 48, 13],
  ]) {
    const dx = x + u * r * 0.94,
      dy = top + 12 + Math.sqrt(1 - u * u) * 44;
    c.beginPath();
    c.moveTo(dx - w * 1.5, dy - 10);
    c.quadraticCurveTo(dx - w * 0.6, dy + 6, dx - w * 0.6, dy + len * 0.6);
    c.bezierCurveTo(
      dx - w * 0.95,
      dy + len * 0.9,
      dx - w * 0.6,
      dy + len,
      dx,
      dy + len,
    );
    c.bezierCurveTo(
      dx + w * 0.6,
      dy + len,
      dx + w * 0.95,
      dy + len * 0.9,
      dx + w * 0.6,
      dy + len * 0.6,
    );
    c.quadraticCurveTo(dx + w * 0.6, dy + 6, dx + w * 1.5, dy - 10);
    c.quadraticCurveTo(dx, dy - 26, dx - w * 1.5, dy - 10);
    c.closePath();
    c.fillStyle = fadeAcross(c, dx - w, dx + w, waxColour(light, 0, 0), light);
    c.fill();
    ink(c, 2.4, 0.75);
    c.beginPath();
    c.ellipse(
      dx - w * 0.22,
      dy + len * 0.76,
      w * 0.14,
      w * 0.42,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(PEAKS.waxLit, 0.85);
    c.fill();
  }
  webAcross(c, [x, top + 12], [r * 0.84, 37], light);
  c.restore();
}

/** A web spun across the urn's mouth, its spider let down over the side. */
function webAcross(
  c: Ctx,
  at: readonly [number, number],
  [rx, ry]: readonly [number, number],
  light: PeaksLight,
) {
  const hub: [number, number] = [at[0] + rx * 0.16, at[1] - ry * 0.1];
  const anchors = Array.from({ length: 11 }, (_, i): [number, number] => {
    const a = ((i + hash01(i, 21) * 0.5) / 11) * Math.PI * 2;
    return [at[0] + Math.cos(a) * rx, at[1] + Math.sin(a) * ry];
  });
  const silk = (w: number, k: number) => {
    c.lineWidth = pen(w);
    c.lineCap = "round";
    c.strokeStyle = css(aired(light, [255, 240, 222], 0.2, 0), k);
    c.stroke();
  };
  /** The point `k` of the way from the hub to an anchor. */
  const out = (p: readonly [number, number], k: number): [number, number] => [
    hub[0] + (p[0] - hub[0]) * k,
    hub[1] + (p[1] - hub[1]) * k,
  ];
  c.beginPath();
  for (const p of anchors) {
    c.moveTo(...hub);
    c.lineTo(...p);
  }
  silk(2, 0.85);
  for (let ring = 1; ring <= 5; ring++) {
    const k = ring / 5.7;
    c.beginPath();
    anchors.forEach((p, i) => {
      const a = out(p, k),
        b = out(anchors[(i + 1) % anchors.length], k);
      c.moveTo(...a);
      // Each span sags toward the hub.
      c.quadraticCurveTo(
        ...out([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0.86),
        ...b,
      );
    });
    silk(1.7, 0.7);
  }
  // The spider, small and round, on its own thread past the lip.
  const sx = at[0] + rx * 0.16,
    sy = at[1] + 122;
  c.beginPath();
  c.moveTo(sx, at[1] + ry * 1.12);
  c.lineTo(sx, sy);
  silk(1.9, 0.9);
  c.beginPath();
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const lift = -12 + i * 8;
      c.moveTo(sx, sy);
      c.quadraticCurveTo(
        sx + e * 14,
        sy + lift - 7,
        sx + e * 21,
        sy + lift + 6,
      );
    }
  ink(c, 2.8, 0.9);
  c.beginPath();
  c.arc(sx, sy, 11, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.leafDeep, 0.1, 0));
  c.fill();
  ink(c, 2.8, 0.9);
}
