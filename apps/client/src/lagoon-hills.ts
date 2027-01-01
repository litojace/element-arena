/**
 * The Lagoon Court's four sand hills, each its own. The rule is a circle of
 * radius R (raid-lagoon-pieces.ts): dry sand stops at an uneven shoreline just
 * inside it, and wet sand fills the rest, so what looks like land is safe.
 * A hill is a field of heights seen from the battle's camera, lit from the top
 * left: its crown stands above its middle and its near bank shows.
 */
import type { Ctx } from "./raid-map-atlas";

const TAU = Math.PI * 2;
/** How much a height lifts a point on screen: the floor is seen from above. */
const LIFT = 0.8;
/** The radius the hills are measured at; a Spring Tide's are larger. */
const DRAWN_AT = 78;
type Pt = [x: number, y: number];
/** A swell of sand: where, how wide each way, its turn and its height. */
type Swell = [
  x: number,
  y: number,
  rx: number,
  ry: number,
  turn: number,
  high: number,
];
/** A wave of an outline round the hill: how many, how deep, and where. */
type Wave = [times: number, deep: number, from: number];
export interface Hill {
  /** How far the dry sand stops short of R, as waves about its middle. */
  shore: Wave[];
  /** Where its bank rises, in from the shoreline, as waves too. */
  bank: Wave[];
  swells: Swell[];
  /** The way the wind laid its ripples. */
  wind: number;
  props: (c: Ctx, at: (x: number, y: number) => Pt) => void;
}

// ── what lies on them ──
const shade = (c: Ctx, x: number, y: number, rx: number, ry: number) => {
  c.fillStyle = "rgba(92,56,26,0.34)";
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
};
const PEN = "rgba(74,44,26,0.85)";
/** A clump of dune grass rooted at a point; `lean` is where the wind sends it. */
function grass(c: Ctx, [x, y]: Pt, size: number, lean: number) {
  shade(c, x + 4 * size, y + 1.5, 12 * size, 3.6 * size);
  const blades = [
    [-6, -13, -7],
    [-4, -20, -5],
    [-2, -25, -1],
    [0, -28, 2],
    [2, -24, 5],
    [4, -19, 8],
    [5, -12, 10],
    [-1, -17, -3],
    [3, -15, 3],
  ];
  for (const [root, up, out] of blades) {
    const bx = x + root * size,
      tx = bx + (out + lean * -up * 0.3) * size,
      ty = y + up * size,
      mx = bx + out * 0.2 * size,
      my = y + up * 0.62 * size;
    c.beginPath();
    c.moveTo(bx - 1.5 * size, y);
    c.quadraticCurveTo(mx - 1, my, tx, ty);
    c.quadraticCurveTo(mx + 1.6 * size, my, bx + 1.6 * size, y);
    c.closePath();
    const g = c.createLinearGradient(bx, y, tx, ty);
    g.addColorStop(0, "#3c6b3c");
    g.addColorStop(0.55, "#6fa85a");
    g.addColorStop(1, "#cfe296");
    c.fillStyle = g;
    c.strokeStyle = "rgba(34,62,36,0.55)";
    c.lineWidth = 0.9;
    c.stroke();
    c.fill();
  }
}
function scallop(c: Ctx, [x, y]: Pt, size: number, turn: number, tint: string) {
  shade(c, x + 1.6, y + 2.4, 8 * size, 5 * size);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(size, size);
  c.beginPath();
  c.moveTo(0, 5);
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + 0.4 + (i / 8) * (Math.PI - 0.8),
      r = i % 2 ? 9.2 : 8.4;
    c.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r);
  }
  c.closePath();
  const g = c.createRadialGradient(-2, -3, 0, 0, 0, 10);
  g.addColorStop(0, "#fff6ef");
  g.addColorStop(1, tint);
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = PEN;
  c.lineWidth = 1;
  c.stroke();
  c.lineWidth = 0.6;
  c.globalAlpha = 0.5;
  for (const i of [2, 4, 6]) {
    const a = Math.PI + 0.4 + (i / 8) * (Math.PI - 0.8);
    c.beginPath();
    c.moveTo(0, 4);
    c.lineTo(Math.cos(a) * 7.4, 4 + Math.sin(a) * 7.4);
    c.stroke();
  }
  c.restore();
}
function starfish(c: Ctx, [x, y]: Pt, size: number, turn: number) {
  shade(c, x + 1.5, y + 2, 7.5 * size, 5.5 * size);
  c.save();
  c.translate(x, y);
  c.scale(size, size * 0.85);
  c.rotate(turn);
  c.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU,
      [tx, ty] = [Math.cos(a) * 9, Math.sin(a) * 9],
      b = a + TAU / 10;
    if (i) c.quadraticCurveTo(tx, ty, tx, ty);
    else c.moveTo(tx, ty);
    c.quadraticCurveTo(
      Math.cos(b) * 2.2,
      Math.sin(b) * 2.2,
      Math.cos(a + TAU / 5) * 9,
      Math.sin(a + TAU / 5) * 9,
    );
  }
  c.closePath();
  const g = c.createRadialGradient(-2, -2, 0, 0, 0, 10);
  g.addColorStop(0, "#ffc08a");
  g.addColorStop(1, "#e06a45");
  c.lineJoin = "round";
  c.strokeStyle = PEN;
  c.lineWidth = 3.4;
  c.stroke();
  c.strokeStyle = "#e57a50";
  c.lineWidth = 1.6;
  c.stroke();
  c.fillStyle = g;
  c.fill();
  c.restore();
}
/** A bleached branch: round wood, lit along its top, with a broken twig. */
function driftwood(c: Ctx, [x, y]: Pt, size: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.rotate(turn);
  shade(c, 2, 5, 24, 4);
  const log = () => {
    c.beginPath();
    c.moveTo(-22, 1);
    c.quadraticCurveTo(-8, -5, 6, -2);
    c.quadraticCurveTo(16, 0, 23, -5);
    c.lineTo(24, 0);
    c.quadraticCurveTo(14, 6, 2, 4);
    c.quadraticCurveTo(-10, 2, -21, 6);
    c.closePath();
  };
  c.lineCap = "round";
  for (const [wide, color] of [
    [5, "#54382a"],
    [3, "#b39a80"],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(4, -1);
    c.lineTo(11, -11);
    c.stroke();
  }
  log();
  const g = c.createLinearGradient(0, -5, 0, 6);
  g.addColorStop(0, "#dccab0");
  g.addColorStop(0.5, "#b39a80");
  g.addColorStop(1, "#7c6350");
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = PEN;
  c.lineWidth = 1.1;
  c.stroke();
  c.strokeStyle = "rgba(84,56,42,0.5)";
  c.lineWidth = 0.8;
  for (const dy of [0, 2]) {
    c.beginPath();
    c.moveTo(-17, 2 + dy);
    c.quadraticCurveTo(-4, -2 + dy, 12, 0.5 + dy);
    c.stroke();
  }
  c.restore();
}
/** What a child's bucket left: a little tower, and the ring of one that fell. */
function bucketPrint(c: Ctx, [x, y]: Pt, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.strokeStyle = "rgba(122,80,40,0.55)";
  c.lineWidth = 1.6;
  c.beginPath();
  c.ellipse(-22, 4, 8.5, 5.5, 0, 0, TAU);
  c.stroke();
  c.fillStyle = "rgba(122,80,40,0.2)";
  c.fill();
  shade(c, 6, 1, 13, 5);
  const g = c.createLinearGradient(-9, 0, 9, 0);
  g.addColorStop(0, "#f6dfae");
  g.addColorStop(0.55, "#dcb878");
  g.addColorStop(1, "#a87b48");
  c.beginPath();
  c.moveTo(-9, 0);
  c.quadraticCurveTo(0, 5.5, 9, 0);
  c.lineTo(7.2, -13);
  c.quadraticCurveTo(0, -8.5, -7.2, -13);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = PEN;
  c.lineWidth = 1.1;
  c.stroke();
  c.beginPath();
  c.ellipse(0, -13, 7.2, 3.9, 0, 0, TAU);
  c.fillStyle = "#fbeac2";
  c.fill();
  c.stroke();
  c.restore();
}
function pebbles(c: Ctx, [x, y]: Pt) {
  for (const [dx, dy, r] of [
    [0, 0, 3.4],
    [6, 2.5, 2.3],
    [-5, 3, 1.9],
  ]) {
    shade(c, x + dx + 1, y + dy + 1.4, r * 1.1, r * 0.75);
    c.beginPath();
    c.ellipse(x + dx, y + dy, r, r * 0.75, 0, 0, TAU);
    const g = c.createRadialGradient(
      x + dx - r * 0.4,
      y + dy - r * 0.4,
      0,
      x + dx,
      y + dy,
      r * 1.2,
    );
    g.addColorStop(0, "#efe8da");
    g.addColorStop(1, "#8c8172");
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = "rgba(74,44,26,0.55)";
    c.lineWidth = 0.7;
    c.stroke();
  }
}

// ── the four ──
/** In the order of TIDEWYRM.islands. Small things keep to the edges: the
 *  middle, where fighters stand, is quiet. */
export const HILLS: readonly Hill[] = [
  // A long ridge with grass on its back.
  {
    shore: [
      [2, 2.6, 0.6],
      [3, 1.5, 2.1],
      [7, 0.7, 0.4],
    ],
    bank: [
      [2, 4, 0.9],
      [3, 2.6, 4],
      [5, 1.4, 1],
    ],
    swells: [
      [-12, -18, 46, 22, -0.35, 20],
      [26, 4, 26, 20, 0.3, 8],
    ],
    wind: -0.5,
    props: (c, at) => {
      grass(c, at(-34, -26), 1, 0.25);
      grass(c, at(-19, -37), 0.72, 0.3);
      scallop(c, at(40, 32), 1, -0.4, "#eda3b4");
      pebbles(c, at(-44, 24));
    },
  },
  // Two humps with a saddle between, and a branch the sea brought.
  {
    shore: [
      [2, 2, 2.4],
      [3, 2.2, 0.2],
      [5, 0.9, 1.3],
    ],
    bank: [
      [3, 4.4, 1.1],
      [2, 2.4, 2.8],
      [4, 1.6, 0.3],
    ],
    swells: [
      [-27, -10, 27, 24, 0.2, 16],
      [28, -22, 27, 22, -0.2, 20],
    ],
    wind: 0.35,
    props: (c, at) => {
      grass(c, at(33, -32), 0.95, -0.2);
      driftwood(c, at(-28, 39), 0.95, -0.18);
      starfish(c, at(46, 22), 0.95, 0.4);
    },
  },
  // Low and broad, where a child has been digging.
  {
    shore: [
      [3, 2.5, 3.3],
      [2, 1.5, 1.5],
      [6, 0.9, 2.2],
    ],
    bank: [
      [2, 3.2, 2.2],
      [5, 2.3, 0.6],
      [3, 2.8, 5],
    ],
    swells: [
      [4, -14, 52, 30, 0.12, 17],
      [-36, 12, 18, 18, 0, 6],
    ],
    wind: -0.15,
    props: (c, at) => {
      bucketPrint(c, at(30, -30), 1);
      scallop(c, at(-45, 20), 0.85, 0.5, "#f0c48e");
      starfish(c, at(-32, 38), 0.8, 1.1);
      grass(c, at(-40, -24), 0.62, 0.2);
    },
  },
  // A crescent: the wind has hollowed its near side.
  {
    shore: [
      [2, 2.4, 3.9],
      [3, 1.9, 4.6],
      [5, 1, 3],
    ],
    bank: [
      [3, 3.4, 3.1],
      [2, 3.6, 0.1],
      [5, 1.5, 2.2],
    ],
    swells: [
      [-30, -6, 26, 32, 0.5, 17],
      [8, -30, 40, 20, 0.15, 19],
    ],
    wind: 0.7,
    props: (c, at) => {
      grass(c, at(-36, -22), 0.9, 0.35);
      grass(c, at(6, -43), 0.6, 0.3);
      pebbles(c, at(44, 28));
      scallop(c, at(-26, 44), 0.8, -0.2, "#c9b4dc");
      driftwood(c, at(40, -22), 0.55, 0.5);
    },
  },
];

// ── their shape ──
const waves = (list: Wave[], a: number) =>
  list.reduce((sum, [n, deep, from]) => sum + deep * Math.sin(a * n + from), 0);
const between = (from: number, to: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** Where the dry sand ends, by the angle: within 9 of R, never past it. */
export function shoreAt(hill: Hill, R: number, a: number) {
  const k = R / DRAWN_AT;
  return R - k * Math.max(0.5, Math.min(9, 4.8 + 1.5 * waves(hill.shore, a)));
}
/** The dry sand's outline, `inset` further in. */
export function shorePath(c: Ctx, hill: Hill, R: number, inset = 0) {
  c.beginPath();
  for (let a = 0; a < TAU; a += 0.05) {
    const r = shoreAt(hill, R, a) - inset;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.closePath();
}
/** How high the sand is over the floor at a point of the floor. */
export function heightAt(hill: Hill, R: number, x: number, y: number) {
  const k = R / DRAWN_AT,
    a = Math.atan2(y, x),
    inland = (shoreAt(hill, R, a) - Math.hypot(x, y)) / k;
  if (inland <= 0) return 0;
  // Cut steep by the sea where the beach is narrow, a long slope where it's wide.
  const bank = Math.max(3.5, Math.min(19, 10 + 1.9 * waves(hill.bank, a))),
    steep = between(20, 5, bank),
    up = between(bank, bank + 13 - 9 * steep, inland),
    // Its middle knows nothing of the way the edge turns, or it would crease.
    lip = 4 * (steep + (0.5 - steep) * between(14, 40, inland));
  let swell = 0;
  for (const [sx, sy, rx, ry, turn, high] of hill.swells) {
    const dx = x / k - sx,
      dy = y / k - sy,
      [cos, sin] = [Math.cos(turn), Math.sin(turn)],
      u = (dx * cos + dy * sin) / rx,
      v = (dy * cos - dx * sin) / ry;
    swell += high * Math.exp(-(u * u + v * v));
  }
  return k * (between(0, bank, inland) * 1.6 + up * (2 + lip + swell));
}

// ── painting one ──
type Rgb = [number, number, number];
const SHADE: Rgb = [150, 102, 62],
  MID: Rgb = [232, 196, 136],
  LIGHT: Rgb = [255, 246, 214],
  WET: Rgb = [140, 104, 66];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const SUN = { x: -0.5, y: -0.5, up: 0.707 };
/** The sand of a hill at `k` texels a unit, as a picture `2R` units wide. */
function sandPicture(hill: Hill, R: number, k: number) {
  const n = Math.ceil(2 * R * k),
    canvas = document.createElement("canvas");
  canvas.width = canvas.height = n;
  const c = canvas.getContext("2d")!,
    image = c.createImageData(n, n),
    high = new Float32Array(n * n),
    unit = (i: number) => (i + 0.5) / k - R;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      high[j * n + i] = heightAt(hill, R, unit(i), unit(j));
  const inside = (i: number) => Math.max(0, Math.min(n - 1, Math.round(i)));
  const h = (i: number, j: number) => high[inside(j) * n + inside(i)],
    [cw, sw] = [Math.cos(hill.wind), Math.sin(hill.wind)];
  /** Is a taller bit of it between this point and the sun? 0 no, 1 wholly. */
  const shaded = (i: number, j: number) => {
    let most = 0;
    for (let s = 2; s <= 14; s += 3)
      most = Math.max(most, h(i - s * k * 0.7, j - s * k * 0.7) - h(i, j) - s);
    return Math.min(1, most / 2.5);
  };
  const colorOf = (i: number, j: number): Rgb => {
    const [x, y] = [unit(i), unit(j)],
      a = Math.atan2(y, x),
      inland = shoreAt(hill, R, a) - Math.hypot(x, y),
      dx = ((h(i + 1, j) - h(i - 1, j)) * k) / 2,
      dy = ((h(i, j + 1) - h(i, j - 1)) * k) / 2,
      long = Math.hypot(dx, dy, 1),
      u = x * cw + y * sw,
      v = y * cw - x * sw,
      ripple =
        Math.sin(v * 0.92 + Math.sin(u * 0.07 + 1) * 1.6) *
        between(14, 24, inland),
      grain = (((Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1) + 1) % 1;
    const lit =
      (-dx * SUN.x - dy * SUN.y + SUN.up) / long -
      0.3 * shaded(i, j) +
      0.045 * ripple +
      0.05 * (grain - 0.5);
    const dry =
      lit < 0.68
        ? mix(SHADE, MID, Math.max(0, (lit - 0.12) / 0.56))
        : mix(MID, LIGHT, Math.min(1, (lit - 0.68) / 0.26));
    return mix(mix(dry, WET, 0.62), dry, between(0.5, 9, inland));
  };
  // From the nearest sand back: what is behind shows only above it.
  for (let i = 0; i < n; i++) {
    let top = n;
    for (let j = n - 1; j >= 0; j--) {
      const to = Math.max(0, Math.round(j - h(i, j) * LIFT * k));
      if (to >= top) continue;
      if (Math.hypot(unit(i), unit(j)) > R) continue;
      const [r, g, b] = colorOf(i, j);
      for (let y = Math.min(top - 1, j); y >= to; y--) {
        const o = (y * n + i) * 4;
        image.data[o] = r;
        image.data[o + 1] = g;
        image.data[o + 2] = b;
        image.data[o + 3] = 255;
      }
      top = to;
    }
  }
  c.putImageData(image, 0, 0);
  return canvas;
}

/** One hill standing dry: wet sand out to exactly R, its sand, what lies on it. */
export function drawHill(c: Ctx, k: number, hill: Hill, R: number) {
  const size = R / DRAWN_AT;
  c.save();
  c.beginPath();
  c.arc(0, 0, R, 0, TAU);
  c.clip();
  // A skin of water over the sand, out to R.
  c.fillStyle = "rgba(150,118,78,0.9)";
  c.fillRect(-R, -R, 2 * R, 2 * R);
  const sand = sandPicture(hill, R, k);
  c.drawImage(sand, -R, -R, 2 * R, 2 * R);
  // The last wave's lace, left along the dry sand.
  c.lineJoin = "round";
  for (const [inset, wide, color] of [
    [-3.2, 5, "rgba(196,232,222,0.42)"],
    [-1.2, 1.6, "rgba(255,255,255,0.85)"],
    [1.6, 1.4, "rgba(92,60,34,0.3)"],
  ] as const) {
    shorePath(c, hill, R, inset);
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke();
  }
  c.restore();
  c.save();
  hill.props(c, (x, y) => [
    x * size,
    y * size - heightAt(hill, R, x * size, y * size) * LIFT,
  ]);
  c.restore();
}
