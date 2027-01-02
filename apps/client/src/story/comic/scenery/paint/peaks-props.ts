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

/** A ball of leaves: its middle and its radius. */
interface LeafBall {
  x: number;
  y: number;
  r: number;
}

/**
 * Heaped leaves in one outline: a tree's crown, or a bough over the panel.
 * They are lit from the west and the top about (cx, cy), at the size of a
 * tree `h` tall; `n` leaves a pass.
 */
function leafBalls(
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
