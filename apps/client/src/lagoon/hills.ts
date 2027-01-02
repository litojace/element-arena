/**
 * The Lagoon Court's four sand hills, each its own dune. The rule is a circle
 * of radius R (../raid-lagoon-pieces.ts): dry sand stops at a shoreline with
 * bays and points inside it, and its shallows fill the rest (foam.ts), so what
 * looks like land is safe. A hill is a field of heights seen from the battle's
 * camera, lit from the top left: its crests stand above its middle, one flank
 * in the sun and the one toward us in shade.
 */
import type { Ctx } from "../raid-map-atlas";
import type { FindName } from "./find-rooms";
import { drawFind } from "./finds";

type Pt = [x: number, y: number];
const TAU = Math.PI * 2;
/** How much a height lifts a point on screen: the floor is seen from above. */
const LIFT = 0.8;
/** The radius the hills are measured at; a Spring Tide's are larger. */
const DRAWN_AT = 78;
/** How far in a bay may cut, and the least wet sand outside the dry. */
export const SHORE = { deepest: 16, least: 2 };
/** A bay cut in the shoreline: where round the hill, how deep, how wide. */
type Bay = [at: number, deep: number, wide: number];
/** A dune: its crest from end to end, its height, and how far each flank runs. */
interface Dune {
  crest: Pt[];
  high: number;
  /** Up the wind, the long flank in the sun. */
  sunny: number;
  /** Down the wind, the steep one in shade. */
  shady: number;
}
export interface Hill {
  /** How far the dry sand stops short of R where no bay cuts it. */
  beach: number;
  bays: Bay[];
  dunes: Dune[];
  /** The way the wind laid its ripples. */
  wind: number;
  /** Which way each of its two cracks runs from the middle, by angle: away
   *  from what lies on it. It bends CRACK_BENDS further. */
  cracks: readonly [number, number];
  /** What lies on it, the furthest from us first, and where its foot is. */
  finds: readonly [name: FindName, at: Pt][];
}

/** How far round a crack turns from its root to its end. */
export const CRACK_BENDS = 0.6;

// ── the four ──
/** In the order of TIDEWYRM.islands. Each has one little scene to know it by,
 *  near an edge: the middle, where fighters stand, is quiet. */
export const HILLS: readonly Hill[] = [
  // A long ridge, tall grass at its foot.
  {
    beach: 4,
    bays: [
      [-2.2, 15, 0.55],
      [0.95, 15, 0.6],
      [-0.5, 3, 0.2],
    ],
    dunes: [
      {
        crest: [
          [-62, 22],
          [-34, 2],
          [-4, -12],
          [28, -34],
          [58, -36],
        ],
        high: 25,
        sunny: 40,
        shady: 46,
      },
    ],
    wind: -0.5,
    cracks: [-1.9, 1.15],
    finds: [
      ["tuft", [40, 20]],
      ["duneGrass", [-39, 28]],
    ],
  },
  // Two humps with a saddle between, and a branch the sea brought.
  {
    beach: 3,
    bays: [
      [-1.72, 16, 0.42],
      [1.45, 16, 0.42],
      [3, 6, 0.25],
    ],
    dunes: [
      {
        crest: [
          [-62, 10],
          [-44, -12],
          [-24, -18],
          [-4, -22],
        ],
        high: 23,
        sunny: 26,
        shady: 40,
      },
      {
        crest: [
          [14, -18],
          [30, -38],
          [50, -32],
          [64, -8],
        ],
        high: 27,
        sunny: 24,
        shady: 42,
      },
    ],
    wind: 0.35,
    cracks: [-2.1, -0.75],
    finds: [
      ["float", [-46, 16]],
      ["driftwood", [16, 32]],
    ],
  },
  // Low and broad, where a child has been digging.
  {
    beach: 2.5,
    bays: [
      [0.3, 15, 0.3],
      [2.45, 11, 0.36],
      [-1.2, 6, 0.3],
    ],
    dunes: [
      {
        crest: [
          [-58, -18],
          [-20, -36],
          [26, -38],
          [56, -20],
        ],
        high: 12,
        sunny: 30,
        shady: 44,
      },
    ],
    wind: -0.15,
    cracks: [-1.0, 1.5],
    finds: [
      ["sandcastle", [-30, 4]],
      ["bucket", [20, 39]],
    ],
  },
  // A crescent, its horns reaching round a hollow on the near side.
  {
    beach: 2.5,
    bays: [
      [1.5, 16, 0.75],
      [-2.4, 10, 0.35],
      [-0.6, 9, 0.35],
    ],
    dunes: [
      {
        crest: [
          [-54, 34],
          [-50, -4],
          [-18, -34],
          [22, -32],
          [50, -2],
          [50, 32],
        ],
        high: 24,
        sunny: 26,
        shady: 42,
      },
    ],
    wind: 0.7,
    cracks: [-2.35, -0.85],
    finds: [
      ["starfish", [-32, 31]],
      ["scallop", [26, 38]],
    ],
  },
];

// ── their shape ──
const between = (from: number, to: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** Where the dry sand ends, by the angle: inside R, in by its bays. */
export function shoreAt(hill: Hill, R: number, a: number) {
  let inset = hill.beach + 0.8 * Math.sin(a * 7) + 0.5 * Math.sin(a * 11 + 2);
  for (const [at, deep, wide] of hill.bays) {
    const off = Math.atan2(Math.sin(a - at), Math.cos(a - at)) / wide;
    inset += deep * Math.exp(-off * off);
  }
  return (
    R - (R / DRAWN_AT) * Math.max(SHORE.least, Math.min(SHORE.deepest, inset))
  );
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
/** A crest as a smooth curve through its points. */
function curveOf(points: Pt[]): Pt[] {
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))],
    steps = 10,
    out: Pt[] = [];
  for (let i = 0; i < points.length - 1; i++)
    for (let s = 0; s < steps; s++) {
      const t = s / steps,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const on = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push([on(0), on(1)]);
    }
  out.push(at(points.length - 1));
  return out;
}
/** A dune's crest as x, y, x, y… (asked at every texel: made once, flat). */
const curves = new Map<Dune, Float64Array>();
/** How high one dune is at a point, in the units it is measured in. */
function duneAt(dune: Dune, x: number, y: number) {
  let curve = curves.get(dune);
  if (!curve) {
    curve = Float64Array.from(curveOf(dune.crest).flat());
    curves.set(dune, curve);
  }
  const last = curve.length / 2 - 1;
  let least = Infinity,
    along = 0,
    side = 0;
  for (let i = 0; i < last; i++) {
    const px = x - curve[2 * i],
      py = y - curve[2 * i + 1],
      dx = curve[2 * i + 2] - curve[2 * i],
      dy = curve[2 * i + 3] - curve[2 * i + 1],
      raw = (px * dx + py * dy) / (dx * dx + dy * dy),
      t = raw < 0 ? 0 : raw > 1 ? 1 : raw,
      ox = px - dx * t,
      oy = py - dy * t,
      off = ox * ox + oy * oy;
    if (off >= least) continue;
    least = off;
    along = (i + t) / last;
    side = dx * py - dy * px;
  }
  const near = Math.sqrt(least);
  // It runs out thin at both ends: lower, and its shaded flank narrower.
  const ends = between(0, 0.45, along) * (1 - between(0.55, 1, along)),
    shady = dune.shady * (0.65 + 0.35 * ends),
    // A wind-blown edge: round into the sun; down the other side steepest just
    // under the crest, easing out to nothing at its foot.
    flank =
      side < 0
        ? 1 - between(0, dune.sunny, near)
        : Math.max(0, 1 - near / shady) ** 2;
  return dune.high * ends * flank;
}
/** How high the sand is over the floor at a point of the floor. */
export function heightAt(hill: Hill, R: number, x: number, y: number) {
  const k = R / DRAWN_AT,
    inland = (shoreAt(hill, R, Math.atan2(y, x)) - Math.hypot(x, y)) / k;
  if (inland <= 0) return 0;
  const dunes = hill.dunes.map((dune) => duneAt(dune, x / k, y / k));
  return (
    k *
    (4 * between(0, 22, inland) + between(0, 14, inland) * Math.max(...dunes))
  );
}

// ── painting one ──
type Rgb = [number, number, number];
const SHADE: Rgb = [174, 126, 80],
  MID: Rgb = [232, 196, 136],
  LIGHT: Rgb = [255, 246, 214],
  WET: Rgb = [140, 104, 66];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
/** The light left on a slope turned right away from the sun: never a pit. */
const DARKEST = -0.38;
const SUN = { x: -0.5, y: -0.5, up: 0.707 };
/** Lets heights run into their neighbors along a row (1) or a column (n). */
function settle(high: Float32Array, step: number) {
  const were = high.slice();
  for (let i = 2 * step; i < high.length - 2 * step; i++)
    high[i] =
      (were[i - 2 * step] +
        were[i - step] +
        were[i] +
        were[i + step] +
        were[i + 2 * step]) /
      5;
}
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
  for (const step of [1, n, 1, n]) settle(high, step);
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
        between(8, 20, inland),
      grain = (((Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1) + 1) % 1;
    // A crest stands over the sand both up and down the sun's way.
    const crest = h(i, j) - (h(i - 4, j - 4) + h(i + 4, j + 4)) / 2,
      slope = (-dx * SUN.x - dy * SUN.y + SUN.up) / long,
      lit =
        slope -
        0.1 * shaded(i, j) +
        0.12 * Math.max(0, Math.min(1, crest)) +
        (0.03 + 0.05 * Math.max(0, 0.6 - slope)) * ripple +
        0.05 * (grain - 0.5);
    const dry =
      lit < 0.68
        ? mix(SHADE, MID, Math.max(0, (lit - DARKEST) / (0.68 - DARKEST)))
        : mix(MID, LIGHT, Math.min(1, (lit - 0.68) / 0.26));
    return mix(mix(dry, WET, 0.5), dry, between(0, 7, inland));
  };
  // From the nearest sand back: what is behind shows only above it.
  for (let i = 0; i < n; i++) {
    let top = n;
    for (let j = n - 1; j >= 0; j--) {
      const to = Math.max(0, Math.round(j - h(i, j) * LIFT * k));
      if (to >= top) continue;
      const [x, y] = [unit(i), unit(j)],
        inland = shoreAt(hill, R, Math.atan2(y, x)) - Math.hypot(x, y);
      if (inland <= 0) continue;
      // The last of it thins into the water.
      const solid = Math.min(1, (inland * k) / 1.5);
      const [r, g, b] = colorOf(i, j);
      for (let y = Math.min(top - 1, j); y >= to; y--) {
        const o = (y * n + i) * 4;
        image.data[o] = r;
        image.data[o + 1] = g;
        image.data[o + 2] = b;
        image.data[o + 3] = y < j ? 255 : 255 * solid;
      }
      top = to;
    }
  }
  c.putImageData(image, 0, 0);
  return canvas;
}

/** One hill standing dry: its sand and what lies on it. */
export function drawHill(c: Ctx, k: number, hill: Hill, R: number) {
  c.save();
  // A crest may stand over its own far shore, never over the circle.
  c.beginPath();
  c.arc(0, 0, R, 0, TAU);
  c.clip();
  c.drawImage(sandPicture(hill, R, k), -R, -R, 2 * R, 2 * R);
  c.restore();
  drawFinds(c, hill, R);
}
/** What lies on a hill, each thing on its own bit of slope. */
export function drawFinds(c: Ctx, hill: Hill, R: number) {
  const size = R / DRAWN_AT;
  for (const [name, [x, y]] of hill.finds)
    drawFind(c, name, [
      x * size,
      y * size - heightAt(hill, R, x * size, y * size) * LIFT,
    ]);
}
