/**
 * The hill Inkwell Gardens climbs, seen from the water: where a place on it
 * lands in the picture, its paths, grass and pond, and the quay at its foot.
 */
import { FRAME } from "../vale-frame";
import {
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  rng,
  texture,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { GARDEN } from "./gardens-palette";
import { stoneBlock } from "./gardens-build";
import { lilies, petals } from "./gardens-plants";

const { w: W, h: H } = FRAME;

/** The line the ground would rise to if the hill went on for ever. */
const RISE = 96;
/** How fast it falls away from that line toward the eye. */
const DEEP = 566;

/** The farthest and nearest ground: the Yard's wall, the quay's edge. */
export const CREST = 2.45;

export const QUAY = 0.94;

/** How many units deep one step of `z` is, for round things on the ground. */
const DEPTH = 1100;

/** Ground at (x, z), `h` up from it: x across, z 1 at the quay, more = farther. */
export const at = (x: number, z: number, h = 0): [number, number] => [
  W / 2 + x / z,
  RISE + DEEP / z - h / z,
];

/** The x that shows at `part` of the picture's width, at depth z. */
export const across = (part: number, z: number) => (part - 0.5) * W * z;

/** The depth whose ground, `h` up, shows at height y. */
export const depthAt = (y: number, h = 0) => (DEEP - h) / (y - RISE);

export type Bend = readonly [number, number];

/** Paths: bends on the ground (x, z), and half their width. */
const PATHS: readonly { bends: readonly Bend[]; half: number }[] = [
  // From the quay up to the Yard's gate.
  {
    bends: [
      [across(0.445, 1), 0.98],
      [across(0.43, 1.1), 1.1],
      [across(0.385, 1.3), 1.3],
      [across(0.405, 1.55), 1.55],
      [across(0.425, 1.85), 1.85],
      [across(0.42, 2.15), 2.15],
      [across(0.43, CREST), CREST],
    ],
    half: 92,
  },
  // Along the quay.
  {
    bends: [
      [across(-0.1, 1), 1],
      [across(1.1, 1), 1],
    ],
    half: 70,
  },
  // To the teahouse's step.
  {
    bends: [
      [across(0.39, 1.24), 1.24],
      [across(0.3, 1.3), 1.3],
      [across(0.22, 1.34), 1.34],
    ],
    half: 60,
  },
  // To the bridge.
  {
    bends: [
      [across(0.4, 1.16), 1.16],
      [across(0.56, 1.14), 1.14],
      [across(0.7, 1.2), 1.2],
    ],
    half: 52,
  },
];

export function pathNear(x: number, z: number) {
  let best = 1e9;
  for (const { bends, half } of PATHS)
    for (let i = 0; i < bends.length - 1; i++) {
      const [ax, az] = bends[i],
        [bx, bz] = bends[i + 1];
      const dx = bx - ax,
        dz = (bz - az) * DEPTH;
      const px = x - ax,
        pz = (z - az) * DEPTH;
      const t = clamp01((px * dx + pz * dz) / (dx * dx + dz * dz));
      best = Math.min(best, Math.hypot(px - dx * t, pz - dz * t) - half);
    }
  return best;
}

/** Cobbles: rounded stones set close, by the nearest of jittered points. */
export function cobbleAt(
  x: number,
  y: number,
  size: number,
): { edge: number; id: number } {
  const gx = Math.floor(x / size),
    gy = Math.floor(y / size);
  let a = 9,
    b = 9,
    id = 0;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const cx = gx + i + 0.5 + (hash01(gx + i, gy + j) - 0.5) * 0.62,
        cy = gy + j + 0.5 + (hash01(gy + j + 90, gx + i) - 0.5) * 0.62;
      const d = Math.hypot(x / size - cx, y / size - cy);
      if (d < a) {
        b = a;
        a = d;
        id = hash01(gx + i + 7, gy + j + 3);
      } else if (d < b) b = d;
    }
  return { edge: b - a, id };
}

/** The pond: its middle on the ground, and its half sizes. */
export const POND = { x: across(0.775, 1.34), z: 1.34, rx: 420, rz: 0.17 };

export const inPond = (x: number, z: number) =>
  Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) +
  (fbm(x / 160, z * 8, 51, 2) - 0.5) * 0.24;

/** The land from the crest down to the quay's edge. */
export function ground(c: Ctx) {
  const top = at(0, CREST)[1] - 6,
    foot = at(0, QUAY)[1];
  texture(c, 0, top, W, foot - top, 2, (px, py) => {
    const z = DEEP / (py - RISE),
      x = (px - W / 2) * z,
      d = z * DEPTH;
    const far = clamp01((z - 1) / 1.5);
    const p = pathNear(x, z) + (fbm(x / 60, d / 60, 5, 2) - 0.5) * 34;
    const water = inPond(x, z);
    let col: RGB;
    if (water < 1) {
      const n = fbm(x / 130, d / 34, 17, 3);
      col = mix(GARDEN.waterDeep, GARDEN.water, clamp01(n * 1.3));
      if (water > 0.9) col = mix(col, GARDEN.stoneDeep, (water - 0.9) * 8);
    } else if (p < 0) {
      const { edge, id } = cobbleAt(x, d, 30);
      col = tone(GARDEN.cobble, (id - 0.5) * 0.36 + 0.06);
      col = tone(col, (valueNoise(x / 5, d / 5, 9) - 0.5) * 0.18);
      if (edge < 0.16)
        col = mix(GARDEN.cobbleJoint, col, clamp01(edge / 0.16) * 0.8);
      // Moss gathers at the path's sides.
      if (p > -26) col = mix(col, GARDEN.moss, clamp01((p + 26) / 26) * 0.55);
    } else {
      const clump = fbm(x / 34, d / 22, 3, 3) - 0.5,
        patch = fbm(x / 330, d / 240, 8, 3);
      col = mix(
        GARDEN.grassDeep,
        GARDEN.grass,
        clamp01(0.4 + clump * 1.5 + (patch - 0.5) * 1.4),
      );
      if (clump > 0.1) col = mix(col, GARDEN.grassLit, clump * 1.6);
      // Trodden and darker where the path begins, and round the pond.
      if (p < 22) col = tone(col, -0.22 * (1 - p / 22));
      if (water < 1.14)
        col = mix(GARDEN.stoneShade, col, clamp01((water - 1) * 7));
    }
    return [...mix(col, GARDEN.mist, far * 0.34), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
}

/** The quay's stone face, and the lake in front of it. */
export function shore(c: Ctx) {
  const y0 = at(0, QUAY)[1] - 2,
    y1 = y0 + 46;
  // The lake first: long low ripples, darker toward the eye.
  texture(c, 0, y1 - 6, W, H - y1 + 8, 2, (x, y) => {
    const v = (y - y1) / (H - y1);
    const n = fbm(x / (150 + v * 120), y / (9 + v * 12), 23, 4);
    let col = mix(GARDEN.water, GARDEN.waterDeep, clamp01(0.2 + v * 0.7));
    col = tone(col, (n - 0.5) * 0.55);
    return [...col, 255] as [number, number, number, number];
  });
  c.fillStyle = css(GARDEN.stoneDeep);
  c.fillRect(0, y0, W, y1 - y0);
  const r = rng(12);
  for (let x = -20; x < W + 60;) {
    const w = 62 + r() * 58;
    for (let row = 0; row < 2; row++) {
      const off = row ? 30 : 0;
      stoneBlock(
        c,
        [
          [x + off, y0 + row * 23],
          [x + off + w, y0 + row * 23],
          [x + off + w, y0 + row * 23 + 23],
          [x + off, y0 + row * 23 + 23],
        ],
        Math.round(x) + row,
        -0.22 - row * 0.1,
        row ? 0.2 : 0.06,
        1.6,
      );
    }
    x += w;
  }
  // The coping stones along its lip, lit.
  for (let x = -30; x < W + 60;) {
    const w = 90 + r() * 60;
    stoneBlock(
      c,
      [
        [x, y0 - 9],
        [x + w, y0 - 9],
        [x + w, y0 + 5],
        [x, y0 + 5],
      ],
      Math.round(x) + 500,
      0.22,
      0.04,
      1.8,
    );
    x += w;
  }
  lilies(c, W * 0.62, H - 34, 330, 26, 16, 3);
  lilies(c, W * 0.87, H - 58, 260, 22, 12, 4);
  petals(c, W * 0.2, H - 40, 520, 34, 90, 8, 4);
  petals(c, W * 0.75, H - 50, 420, 28, 50, 9, 4);
}
