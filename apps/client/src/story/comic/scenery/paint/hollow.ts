/**
 * The Crystal Hollow (chapter 1, panel 9): a cave in the red rock under
 * the Vale, dim, amber crystals standing out of its floor and walls, one
 * shaft of daylight coming down from a hole in the roof on the west.
 * `hollow-far` is the cave's back, `hollow-mid` its floor and the near
 * crystals, `hollow-glow` the crystals' light alone, over them, so a panel
 * can let it rise and fall (docs/scenery-style.md, 3: light is not painted
 * into a picture of things).
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
/** Where the floor meets the back wall. */
const FLOOR = H * 0.7;
/** Rock with the day shut out: the Vale's red, sunk toward violet. */
const DARK: RGB = [46, 27, 40];
const DIM: RGB = [112, 66, 58];

/** The hole in the roof, and where its light lands. */
const SHAFT = { top: W * 0.33, foot: W * 0.45, half: 150 };

/** Cave rock per texel: folds and ledges, dark in the cracks. */
function caveAt(x: number, y: number, seed: number, light: number): RGB {
  const fold = fbm(x / 210 + y / 900, y / 330, seed, 4);
  const ledge = fbm(x / 520, y / 40 + fold * 3, seed + 1, 3);
  const crack = 1 - Math.abs(2 * fbm(x / 120, y / 210, seed + 2, 3) - 1);
  let col = mix(DARK, DIM, clamp01(fold * 1.1 + ledge * 0.7 - 0.55));
  col = tone(col, (ledge - 0.5) * 0.35);
  if (crack > 0.93) col = tone(col, -0.45);
  col = tone(col, (valueNoise(x / 2.4, y / 2.4, seed + 4) - 0.5) * 0.12);
  return mix(col, VALE.rockLit, clamp01(light) * 0.6);
}

/** Light that falls down the shaft, 0 to 1 at a texel. */
const shaftAt = (x: number, y: number) => {
  const cx = SHAFT.top + (SHAFT.foot - SHAFT.top) * (y / FLOOR);
  const d = Math.abs(x - cx) / (SHAFT.half * (0.7 + (y / FLOOR) * 0.7));
  return clamp01(1 - d) ** 1.4;
};

function far(c: Ctx) {
  c.beginPath();
  c.rect(0, 0, W, H);
  grain(c, { x: 0, y: 0, w: W, h: H }, 2.5, (x, y) => {
    // The light grazes the back wall and pools at its foot.
    const lit = shaftAt(x, y) * (0.35 + (y / H) * 0.4);
    const side = clamp01(Math.abs(x / W - 0.5) * 2 - 0.45);
    return [...tone(caveAt(x, y, 5, lit), -side * 0.5), 255];
  });
  // Hanging rock along the roof, darker, its points at every length.
  const r = rng(15);
  for (let row = 0; row < 2; row++) {
    const teeth: [number, number][] = [[0, -10]];
    for (let x = 0; x < W + 60; x += 34 + r() * 62) {
      const open = clamp01(1 - Math.abs(x - SHAFT.top) / 260);
      const len = (40 + r() * r() * 230) * (1 - row * 0.3) * (1 - open);
      teeth.push([x, 26 + row * 16], [x + 13 + r() * 10, 26 + len]);
    }
    teeth.push([W, -10]);
    trace(c, teeth);
    grain(c, { x: 0, y: 0, w: W, h: 330 }, 2.5, (x, y) => [
      ...tone(caveAt(x, y, 9 + row, shaftAt(x, y) * 0.4), -0.42 + row * 0.16),
      255,
    ]);
    trace(c, teeth);
    ink(c, 2, 0.6);
  }
  // Far crystals, small in the dark at the wall's foot.
  for (const [k, s, seed] of [
    [0.24, 60, 1],
    [0.385, 44, 2],
    [0.52, 52, 3],
    [0.585, 76, 4],
    [0.705, 58, 5],
  ] as const)
    crystalCluster(c, W * k, FLOOR + 12, s, seed, 0.45);
}

/**
 * A cluster of amber crystals growing out of (x, y), its tallest `s` high:
 * six-sided prisms fanning out, each with a lit, a clear and a dark face,
 * a pale edge and its cut tip. `dim` sinks it into the dark.
 */
export function crystalCluster(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  dim = 0,
) {
  const r = rng(seed * 31 + 7);
  const n = 6 + Math.floor(r() * 3);
  const shards = Array.from({ length: n }, (_, i) => {
    const out = (i / (n - 1) - 0.5) * 2;
    return {
      out,
      lean: out * 0.62 + (r() - 0.5) * 0.16,
      len: s * (1 - Math.abs(out) * 0.52) * (0.78 + r() * 0.3),
      half: s * (0.075 + r() * 0.045),
    };
  }).sort((a, b) => Math.abs(b.out) - Math.abs(a.out));
  const fade = (col: RGB) => mix(col, DARK, dim);
  for (const { out, lean, len, half } of shards) {
    c.save();
    c.translate(x + out * s * 0.3, y);
    c.rotate(lean);
    const cut = len - half * 1.9;
    const faces: [number, number, RGB][] = [
      [-1, -0.38, [255, 232, 158]],
      [-0.38, 0.45, [250, 188, 82]],
      [0.45, 1, [184, 102, 38]],
    ];
    for (const [a, b, col] of faces) {
      const face: [number, number][] = [
        [a * half, half * 0.6],
        [a * half * 1.08, -cut],
        [half * 0.12, -len],
        [b * half * 1.08, -cut],
        [b * half, half * 0.6],
      ];
      trace(c, face);
      const g = c.createLinearGradient(0, 0, 0, -len);
      // Clear at the tip, dark where it grows out of the rock.
      g.addColorStop(0, css(fade(tone(col, -0.5))));
      g.addColorStop(0.35, css(fade(col)));
      g.addColorStop(1, css(fade(tone(col, 0.35))));
      c.fillStyle = g;
      c.fill();
    }
    // A flaw inside and the light along the front edge.
    c.beginPath();
    c.moveTo(-half * 0.1, -cut * 0.35);
    c.lineTo(half * 0.24, -cut * 0.62);
    c.lineWidth = pen(Math.max(1.4, half * 0.12));
    c.strokeStyle = css(fade([255, 240, 200]), 0.6);
    c.stroke();
    c.beginPath();
    c.moveTo(-half * 0.38, -half * 0.4);
    c.lineTo(-half * 0.41, -cut);
    c.stroke();
    trace(c, [
      [-half, half * 0.6],
      [-half * 1.08, -cut],
      [half * 0.12, -len],
      [half * 1.08, -cut],
      [half, half * 0.6],
    ]);
    ink(c, 2.2, 0.8);
    c.restore();
  }
  // Broken rock round its root.
  for (let i = 0; i < 8; i++)
    rubble(
      c,
      x + (i / 7 - 0.5) * s * 1.05,
      y + r() * s * 0.05,
      s * (0.055 + r() * 0.05),
      seed * 9 + i,
    );
}

/** A lump of the cave's own dark rock, its top lit by the crystals. */
function rubble(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed);
  const pts: [number, number][] = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const far = s * (0.8 + r() * 0.35);
    pts.push([x + Math.cos(a) * far, y + Math.sin(a) * far * 0.62]);
  }
  trace(c, pts);
  const g = c.createLinearGradient(0, y - s * 0.7, 0, y + s * 0.6);
  g.addColorStop(0, css(tone(mix(DIM, VALE.rockLit, 0.45), 0.1)));
  g.addColorStop(1, css(DARK));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.8, 0.7);
}

/** The near crystals: x, foot, height, seed. The cast stands between them. */
const NEAR: readonly [number, number, number, number][] = [
  [0.215, 0.83, 330, 11],
  [0.275, 0.88, 170, 12],
  [0.755, 0.82, 300, 13],
  [0.82, 0.88, 380, 14],
  [0.695, 0.79, 120, 15],
];

function mid(c: Ctx) {
  // The floor: uneven rock, the shaft's pool of light on it.
  const edge = (x: number) =>
    FLOOR + (fbm(x / 190, 2, 6, 3) - 0.5) * 46 + Math.abs(x / W - 0.5) * 20;
  const floor = () => {
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, edge(x));
    c.lineTo(W, H);
    c.closePath();
  };
  floor();
  grain(c, { x: 0, y: FLOOR - 40, w: W, h: H - FLOOR + 40 }, 2, (x, y) => {
    const pool = clamp01(
      1 - Math.hypot((x - SHAFT.foot - 60) / 520, (y - H * 0.83) / 105),
    );
    const slab = fbm(x / 160, y / 26, 7, 4);
    let col = mix(DARK, DIM, clamp01(slab * 1.5 - 0.3));
    col = tone(col, (fbm(x / 20, y / 6, 8, 3) - 0.5) * 0.4);
    col = tone(col, (valueNoise(x / 1.9, y / 1.9, 10) - 0.5) * 0.16);
    if (y - edge(x) < 9) col = tone(col, 0.1);
    col = mix(col, VALE.road, pool ** 0.8 * 0.62);
    // Darker toward the frame's foot and sides.
    col = tone(col, -clamp01((y - H * 0.88) / (H * 0.16)) * 0.4);
    return [...tone(col, -clamp01(Math.abs(x / W - 0.5) * 2 - 0.5) * 0.5), 255];
  });
  floor();
  ink(c, 1.8, 0.45);
  for (const [k, y, s, seed] of [
    [0.33, 0.765, 30, 91],
    [0.645, 0.76, 26, 92],
    [0.6, 0.9, 20, 93],
  ] as const)
    rubble(c, W * k, H * y, s, seed);
  const r = rng(19);
  for (let i = 0; i < 60; i++)
    rubble(c, r() * W, H * (0.76 + r() * 0.22), 2.5 + r() * 6, 700 + i);
  for (const [k, y, s, seed] of NEAR) crystalCluster(c, W * k, H * y, s, seed);
}

/** Only light: the crystals' and the shaft's. See-through everywhere else. */
function glow(c: Ctx) {
  c.beginPath();
  c.moveTo(SHAFT.top - SHAFT.half * 0.6, 0);
  c.lineTo(SHAFT.top + SHAFT.half * 0.6, 0);
  c.lineTo(SHAFT.foot + SHAFT.half * 1.7, H * 0.86);
  c.lineTo(SHAFT.foot - SHAFT.half * 0.8, H * 0.86);
  c.closePath();
  c.save();
  c.filter = "blur(26px)";
  const g = c.createLinearGradient(0, 0, 0, H * 0.86);
  g.addColorStop(0, "rgba(255,240,206,.5)");
  g.addColorStop(1, "rgba(255,226,170,.06)");
  c.fillStyle = g;
  c.fill();
  c.restore();
  for (const [k, y, s] of NEAR)
    bloom(c, W * k, H * y - s * 0.45, s * 1.25, s * 0.95, VALE.amber, 0.4);
  for (const k of [0.24, 0.52, 0.585])
    bloom(c, W * k, FLOOR - 16, 120, 80, VALE.amber, 0.22);
}

export const HOLLOW_SET = {
  id: "hollow",
  pictures: {
    "hollow-far": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: far },
    "hollow-mid": { w: W, h: H, scale: DEN_SCALE, paint: mid },
    // All soft light: half the pixels hold it.
    "hollow-glow": { w: W, h: H, scale: DEN_SCALE / 2, paint: glow },
  },
} satisfies ScenerySet;
